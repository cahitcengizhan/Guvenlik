// Tanım adımı (V3_1_ANLATIM.md § 1.1): "X nedir?" sorusu, en fazla 2 cümlelik tanım ve 2×2 bilgi kartı; sağ üstte
// konunun sahnedeki ikonu. Beat 1: soru ve tanım. Beat 2: dört kart sırayla (0,15 sn arayla) ve altında “Bu konuda geçen
// terimler” kutusu (V3_8 B.4: adı ve sözlükteki kısa açıklaması, iki sütun).
import { esc } from '../../core/util.js';
import { S, save } from '../../core/state.js';
import { GLOSSARY, TOPIC_TERMS } from '../../content/glossary.js';
import { IC } from '../../stage/icons.js';
import { stepEl, reveal, partClass } from './common.js';

// Konunun sahnedeki ikonu (büyük ve sade).
const ICON = {
  dos: () => IC.cloud('i', 0, 0, { k: 1.5 }), syn: () => IC.server('i', 0, 0, { k: 1.5 }), spoof: () => IC.mail('i', 0, 0, { k: 1.5 }),
  dns: () => IC.records('i', 0, 0, { k: 1.5 }), arp: () => IC.sw('i', 0, 0, { k: 1.2 }), parola: () => IC.db('i', 0, 0, { k: 1.6 }),
  replay: () => IC.attacker('i', 0, 0, { label: '', k: 1.5 }), hijack: () => IC.browser('i', 0, 0, { k: 1.5 }), zeroday: () => IC.c2('i', 0, 0, { label: '', k: 1.7 }),
  bellek: () => IC.records('i', 0, 0, { rows: 3, k: 1.5 }),
};

export default function define(step) {
  const t = step.topic, d = t.define, terms = TOPIC_TERMS[t.id] || [];
  // Kart renkleri: Sonuç saldırı renginde, Kullandığı zayıflık kavram renginde, diğerleri nötr.
  const tone = k => (/^sonuç/i.test(k) ? ' fact--atk' : /zayıflık/i.test(k) ? ' fact--con' : '');
  const el = stepEl('step--define' + partClass(step), `
    <div class="define__head">
      <p class="eyebrow">${t.no} / 10 · Nedir?</p>
      <h1 class="title" data-b="1">${esc(d.q)}</h1>
      <p class="define__def" data-b="1">${esc(d.def)}</p>
    </div>
    <svg class="define__icon" viewBox="-110 -90 220 190" aria-hidden="true">${ICON[t.id]?.() || ''}</svg>
    <dl class="facts">${d.facts.map(f => `<div class="fact${tone(f.k)}" data-b="2"><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}</dl>
    ${terms.length ? `<div class="tbox" data-b="2"><p class="tbox__h">Bu konuda geçen terimler</p><ul class="tbox__list">${terms.map(id => `<li><button type="button" class="term" data-term="${id}">${esc(GLOSSARY[id].name)}</button><span>${esc(GLOSSARY[id].short)}</span></li>`).join('')}</ul></div>` : ''}`);
  // Bir kez gösterilen ipucu (V3_8 B.2): ilk açılan konunun Nedir? adımında.
  if (!S.prefs.termTip) { el.querySelector('.define__head').insertAdjacentHTML('beforeend', '<p class="termtip" role="note" data-b="1">Altı noktalı kelimelere tıkla: anlamı açılır.</p>'); S.prefs.termTip = true; save(); }
  return { el, mode: 'text', show: (b, instant) => reveal(el, b, instant) };
}
