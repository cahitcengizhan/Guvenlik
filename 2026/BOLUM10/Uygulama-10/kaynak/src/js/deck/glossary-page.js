// Terimler sözlüğü (V3_8_OLAYLAR_TERIMLER.md B.2 madde 6): konu haritasının (Esc) altındaki “Terimler sözlüğü” düğmesiyle
// aynı pencerede açılır. Bütün terimler alfabetik; üstte arama kutusu ve konu süzgeci (10.1 / 10.2 / 10.3). Her terimin
// yanında geçtiği konular küçük etiketlerle; etikete basınca o konunun Nedir? adımına gidilir (overview.js data-i).
// Terim → konu dizini derlemede hesaplanır (__TERM_TOPICS__, scripts/topic-meta.mjs); bölüm parçaları yüklenmeden de hazır.
import { esc } from '../core/util.js';
import { GLOSSARY } from '../content/glossary.js';
import { TOPICS, FINAL, PARTS, topicStart } from './steps.js';

const INDEX = typeof __TERM_TOPICS__ === 'object' ? __TERM_TOPICS__ : {};
const UNITS = [...TOPICS, FINAL];
const unit = id => UNITS.find(t => t.id === id);
const partsOf = ids => [...new Set(ids.map(id => PARTS.findIndex(p => p.topics.includes(id))).filter(k => k >= 0))];
const low = s => s.toLocaleLowerCase('tr');

export function glossaryHTML() {
  const rows = Object.entries(GLOSSARY).sort(([, a], [, b]) => a.name.localeCompare(b.name, 'tr')).map(([id, g]) => {
    const where = (INDEX[id] || []).filter(unit);
    const tags = where.map(t => `<button type="button" class="gl__tag" data-i="${topicStart(t)}">${esc(t === 'final' ? 'Final' : unit(t).title)}</button>`).join('');
    return `<li class="gl__row" data-parts="${partsOf(where).join(' ')}" data-text="${esc(low([g.name, g.tr, g.short, g.def].filter(Boolean).join(' ')))}">
      <p class="gl__name"><b>${esc(g.name)}</b>${g.tr ? ` <i>${esc(g.tr)}</i>` : ''}</p><p class="gl__def">${esc(g.def)}</p>${tags ? `<p class="gl__tags">${tags}</p>` : ''}</li>`;
  }).join('');
  return `<div class="ov gl" role="dialog" aria-modal="true" aria-labelledby="gl-title">
    <div class="ov__head"><h2 id="gl-title">Terimler sözlüğü</h2>
      <button type="button" class="btn" data-back>← Konu haritası</button><button type="button" class="btn" data-close>Kapat <span class="kbd">Esc</span></button></div>
    <div class="gl__tools">
      <label class="sr-only" for="gl-q">Terim ara</label><input id="gl-q" class="gl__q" type="search" placeholder="Terim ara" autocomplete="off">
      <div class="gl__parts" role="group" aria-label="Konu süzgeci">${['Hepsi', ...PARTS.map(p => p.no)].map((n, k) => `<button type="button" class="gl__part" data-part="${k - 1}" aria-pressed="${k === 0}">${esc(n)}</button>`).join('')}</div>
      <p class="gl__count" role="status"></p>
    </div>
    <ul class="gl__list">${rows}</ul></div>`;
}

// Arama ve süzgeç: ikisi birlikte uygulanır.
export function bindGlossary(box) {
  const q = box.querySelector('#gl-q'), rows = [...box.querySelectorAll('.gl__row')], count = box.querySelector('.gl__count');
  let part = -1;
  const apply = () => {
    const s = low(q.value.trim());
    let n = 0;
    for (const r of rows) { const ok = (!s || r.dataset.text.includes(s)) && (part < 0 || r.dataset.parts.split(' ').includes(String(part))); r.hidden = !ok; n += ok; }
    count.textContent = `${n} terim`;
  };
  q.addEventListener('input', apply);
  box.querySelector('.gl__parts').addEventListener('click', e => {
    const b = e.target.closest('[data-part]');
    if (!b) return;
    part = +b.dataset.part;
    for (const x of box.querySelectorAll('.gl__part')) x.setAttribute('aria-pressed', String(x === b));
    apply();
  });
  apply();
  q.focus();
}
