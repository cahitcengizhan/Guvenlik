// FLOW'u düz bir adım listesine açar. Her adım: id (adres eki), type, beat sayısı, bölüm ve süre bilgisi.
import { FLOW, TOPICS, FINAL, HANDOVER } from '../content/flow.js';
import { PARTS } from '../content/parts.js';
import { INTRO, AGENDA } from '../content/intro.js';
import { MATRIX } from '../content/closing.js';

export const TOPIC_STEPS = [
  ['tanim', 'define', 'Nedir?'],
  ['kavram', 'concept', 'Kavram'],
  ['saldiri', 'scene', 'Saldırı'],
  ['onlem', 'scene', 'Önlem'],
  ['olay', 'incident', 'Gerçek olay'],
  ['dene', 'lab', 'Sen dene'],
  ['kart', 'donecard', 'Kart'],
];

export const FINAL_STEPS = [
  ['anlatim', 'chain', 'Anlatım'],
  ['dene', 'lab', 'Sen dene'],
  ['kart', 'donecard', 'Kart'],
];

const count = x => (Array.isArray(x) ? x.length : x || 0);

// Tarayıcı derlemesinde konular açılışta özettir (V3_4 § 2.7): beat sayıları derlemede hesaplanıp __beats ile gelir.
export function topicBeats(t, suf) {
  if (t.__beats) return t.__beats[suf] ?? 0;
  if (suf === 'tanim') return t.define ? 2 : 0;
  if (suf === 'kavram') return t.concept.bullets.length || t.concept.beats || 0;
  if (suf === 'saldiri') return count(t.attack.beats);
  if (suf === 'onlem') return count(t.defense.beats);
  // Gerçek olay tek sayfa, beat yok (V3_8 A).
  if (suf === 'olay') return 0;
  if (suf === 'anlatim') return count(t.story.beats);
  return 0;
}

function plainBeats(f) {
  if (f.type === 'intro') return INTRO.parts.length ? 3 : 0;
  if (f.kind === 'agenda') return AGENDA.footer ? 2 : 1;
  if (f.type === 'recap') return PARTS[f.part].recap.rows.length;
  if (f.type === 'matrix') return Math.ceil(MATRIX.rows.length / 5) + 1;
  return 0;
}

export const STEPS = [];
let part = -1;
for (const f of FLOW) {
  const unit = f.topic || f.final;
  if (unit) {
    part = unit.part - 1;
    const defs = f.final ? FINAL_STEPS : TOPIC_STEPS;
    defs.forEach(([suf, type, label], sub) => STEPS.push({
      id: `${unit.id}-${suf}`, type, label, sub, subCount: defs.length,
      phase: suf === 'saldiri' ? 'attack' : suf === 'onlem' ? 'defense' : undefined,
      topic: unit, isFinal: !!f.final, part, seg: unit.id, speaker: unit.speaker,
      beats: topicBeats(unit, suf),
    }));
  } else {
    if (f.part !== undefined) part = f.part;
    STEPS.push({ ...f, part: f.type === 'intro' || f.kind === 'agenda' ? -1 : part, seg: f.seg || f.id, beats: plainBeats(f) });
  }
}

const INDEX = new Map(STEPS.map((s, i) => [s.id, i]));
export const indexOf = id => (INDEX.has(id) ? INDEX.get(id) : -1);

// Konu haritasında ve 1–9, 0 kısayollarında kullanılan "konunun ilk adımı".
export const topicStart = id => indexOf(`${id}-${id === 'final' ? 'anlatim' : 'tanim'}`);

// Süre bölümleri: konu (bütün adımlarıyla) ya da tek başına adım.
const SEG_MIN = new Map();
for (const f of FLOW) {
  const unit = f.topic || f.final;
  if (unit) SEG_MIN.set(unit.id, unit.minutes);
  else if (f.min) SEG_MIN.set(f.seg || f.id, f.min);
}
export const segMinutes = seg => SEG_MIN.get(seg) || 0;
export const totalMinutes = () => [...SEG_MIN.values()].reduce((a, b) => a + b, 0) + HANDOVER.min;

export const partOf = step => (step.part >= 0 ? PARTS[step.part] : null);
export { TOPICS, FINAL, PARTS, HANDOVER };
