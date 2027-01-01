// js/content/ altındaki metinleri § 1.3 sınırlarına göre tarar.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CONTENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/js/content');

// **kalın** işaretleri ve term() çıktısındaki HTML etiketleri kelime sayısına girmez.
const plain = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/\*\*/g, '');
const list = x => (Array.isArray(x) ? x : []);
const words = s => plain(s).trim().split(/\s+/).filter(Boolean).length;
const sentences = s => plain(s).split(/[.!?…](?=\s|$)/).map(x => x.trim()).filter(Boolean).length;

const problems = [];
let missing = 0;
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const max = (where, s, n, label) => { if (s != null && words(s) > n) bad(where, `${label} ${words(s)} kelime (sınır ${n}): “${plain(s)}”`); };

function checkTopic(t, file) {
  const w = k => `${file} › ${k}`;
  max(w('title'), t.title, 7, 'başlık');
  // V3_1_ANLATIM.md § 1.5: tanım, bilgi kartları, kavram girişi ve en fazla 4 madde.
  if (t.define) {
    max(w('define.q'), t.define.q, 7, 'başlık');
    max(w('define.def'), t.define.def, 45, 'tanım');
    if (sentences(t.define.def) > 2) bad(w('define.def'), `${sentences(t.define.def)} cümle (sınır 2)`);
    if ((t.define.facts || []).length !== 4) bad(w('define.facts'), `${(t.define.facts || []).length} kart (4 olmalı)`);
    (t.define.facts || []).forEach((f, i) => max(w(`define.facts[${i}]`), f.v, 12, 'kart değeri'));
  } else if (t.concept) bad(w('define'), 'tanım adımı yok');
  if (t.concept) {
    max(w('concept.title'), t.concept.title, 7, 'başlık');
    max(w('concept.lead'), t.concept.lead, 16, 'giriş');
    const b = t.concept.bullets || [];
    if (b.length > 4) bad(w('concept.bullets'), `${b.length} madde (sınır 4)`);
    b.forEach((x, i) => max(w(`concept.bullets[${i}]`), x, 22, 'madde'));
  }
  // Saldırı ve önlem: amaç, panel adımları (≤ 2 cümle, ≤ 40 kelime), "Neden işe yarar?".
  if (t.attack?.title) max(w('attack.title'), t.attack.title, 7, 'başlık');
  for (const part of ['attack', 'defense']) if (t[part]?.goal !== undefined) max(w(`${part}.goal`), t[part].goal, 16, 'amaç');
  if (t.defense?.why !== undefined) max(w('defense.why'), t.defense.why, 25, '“Neden işe yarar?”');
  for (const part of ['attack', 'defense']) for (const [i, beat] of list(t[part]?.beats).entries()) {
    if (!beat.say) continue;
    max(w(`${part}.beats[${i}].say`), beat.say, 40, 'panel adımı');
    if (sentences(beat.say) > 2) bad(w(`${part}.beats[${i}].say`), `${sentences(beat.say)} cümle (sınır 2)`);
  }
  for (const inc of [].concat(t.incident || [])) {
    for (const k of ['what', 'why']) if (inc[k] && sentences(inc[k]) > 1) bad(w(`incident.${k}`), 'tek satır olmalı');
    // V3_8 A: tek olay, tek sayfa; “Ne oldu?” anlatımı en çok 7 cümle; üç kutu (zayıflık, önlem, bu konuyla bağı) dolu.
    if (inc.story) {
      if (sentences(inc.story) > (inc.storyMax || 7)) bad(w('incident.story'), `${sentences(inc.story)} cümle (sınır ${inc.storyMax || 7})`);
      for (const k of ['weak', 'fix', 'link']) if (!inc[k]) bad(w('incident.' + k), 'boş');
      if (inc.timeline || inc.lesson) bad(w('incident'), 'zaman çizelgesi ve ders kaldırıldı (V3_8 A)');
      if (!list(inc.sources).length) bad(w('incident.sources'), 'kaynak yok');
    }
  }
  const lab = t.lab;
  if (lab) {
    const ctl = id => list(lab.controls).find(c => c.id === id);
    const done1 = (where, s) => { if (sentences(s) > 1) bad(where, `${sentences(s)} cümle (tek cümle olmalı)`); else max(where, s, 13, 'done'); /* V3_7'deki t1 balonu 13 kelime */ };
    for (const task of lab.tasks || []) {
      if (task.text == null) { missing++; continue; }
      const where = w(`lab.tasks.${task.id}`);
      max(where, task.text, 12, 'görev');
      if (sentences(task.text) > 1) bad(where, 'tek cümle olmalı');
      // Yönlendirici görev basılacak kontrolü kalın yazar; hedef görev (goal) ve "bekle" görevi kontrol söylemez.
      if (!task.goal && task.target !== 'stage' && !/\*\*[^*]+\*\*/.test(task.text)) bad(where, 'basılacak düğme **kalın** yazılmalı');
      if (task.goal) {
        max(`${where}.hint`, task.hint, 16, 'ipucu');
        if (!task.hint) bad(where, 'hedef görevde ipucu (hint) yok');
        if (!list(task.accept).length) bad(where, 'hedef görevde kabul edilen kontrol (accept) yok');
      }
      // V3_2 § 1 ve V3_3 § 1.6: balonda görünen kısa sonuç cümlesi tek cümle; hedef görevde kontrole göre değişebilir.
      if (typeof task.done === 'string') done1(`${where}.done`, task.done);
      else if (task.done && typeof task.done === 'object') Object.entries(task.done).forEach(([k, s]) => done1(`${where}.done.${k}`, s));
      else if (task.goal) list(task.accept).forEach(c => { if (ctl(c)?.done) done1(`${where} › ${c}.done`, ctl(c).done); else bad(where, `kabul edilen “${c}” kontrolünün done metni yok`); });
      else bad(where, 'done metni yok');
    }
    // V3_3 § 1.8: her kontrolün açıklaması (info) ve ⓘ kartı; günlük satırı, meydan okuma ve cevabı sınırları.
    for (const c of list(lab.controls)) {
      const where = w(`lab.controls.${c.id}`);
      // bare: V3_6'da açıkça açıklama satırı ('info') ya da satır ve ⓘ ('both') olmayan kontroller (Baştan, Özel gecikme).
      if (!c.info) { if (!c.bare) bad(where, 'açıklama satırı (info) yok'); } else max(`${where}.info`, c.info, 16, 'info');
      if (c.bare !== 'both' && (!c.what || !c.against || !c.effect)) bad(where, 'ⓘ kartı eksik (what / against / effect)');
      for (const k of ['what', 'against', 'effect']) max(`${where}.${k}`, c[k], 20, k);
    }
    for (const [k, s] of Object.entries(lab.log || {})) max(w(`lab.log.${k}`), s.replace(/^[⚠🛡✓ℹ]\S*\s*/u, ''), 24, 'günlük satırı');
    if (t.lab.lab && list(lab.challenges).length !== 2) bad(w('lab.challenges'), `${list(lab.challenges).length} meydan okuma (2 olmalı)`);
    list(lab.challenges).forEach(c => { max(w(`lab.challenges.${c.id}`), c.text, 22, 'meydan okuma'); max(w(`lab.challenges.${c.id}.answer`), c.answer, 30, 'cevap'); });
    if (!lab.status) bad(w('lab.status'), 'durum metinleri yok');
    const q = lab.quiz;
    if (q) {
      max(w('lab.quiz.q'), q.q, 18, 'soru');
      if ((q.o || []).length !== 3) bad(w('lab.quiz.o'), `${(q.o || []).length} seçenek (3 olmalı)`);
      (q.o || []).forEach((o, i) => max(w(`lab.quiz.o[${i}]`), o, 12, 'seçenek'));
      if (q.fb && sentences(q.fb) > 2) bad(w('lab.quiz.fb'), 'geri bildirim en çok iki cümle (V3_6)');
    }
  }
  for (const [k, n] of Object.entries(t.notes || {})) if (sentences(n) > 8) bad(w(`notes.${k}`), `${sentences(n)} cümle (sınır 8)`);
}

const files = [];
const walk = d => {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p);
  }
};
walk(path.join(CONTENT, 'topics'));

for (const f of files) {
  const mod = await import(pathToFileURL(f).href);
  if (mod.default && typeof mod.default === 'object') checkTopic(mod.default, path.relative(CONTENT, f));
}
problems.forEach(p => console.log('AŞIM ' + p));
console.log(`\n${files.length} içerik dosyası tarandı · ${problems.length} aşım${missing ? ` · metni henüz yazılmamış ${missing} görev` : ''}`);
process.exit(problems.length ? 1 : 0);
