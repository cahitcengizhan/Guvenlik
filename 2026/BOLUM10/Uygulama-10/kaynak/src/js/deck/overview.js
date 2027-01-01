// Esc ile açılan konu haritası: bütün bölümler ve konular; tıklanan yere gidilir.
import { $, esc } from '../core/util.js';
import { STEPS, PARTS, TOPICS, FINAL, indexOf, topicStart } from './steps.js';
import { goTo, current } from './deck.js';
import { isDone } from './step-types/summary.js';
import { glossaryHTML, bindGlossary } from './glossary-page.js';

const item = (i, no, title, extra = '') => {
  const s = STEPS[i], cur = current();
  const here = cur && (cur.seg === s.seg);
  return `<li><button type="button" class="ov__item${here ? ' is-here' : ''}" data-i="${i}"${here ? ' aria-current="step"' : ''}>
    ${no ? `<span class="ov__no mono">${esc(no)}</span>` : ''}<span class="ov__name">${esc(title)}</span>${extra}</button></li>`;
};

const topicItem = t => item(topicStart(t.id), t.no === 11 ? '★' : String(t.no), t.title,
  isDone(t) ? '<span class="ov__done"><span aria-hidden="true">✓</span> tamamlandı</span>' : '');

function render() {
  const box = $('#overview');
  const plain = (id, label) => item(indexOf(id), '', label);
  box.innerHTML = `<div class="ov" role="dialog" aria-modal="true" aria-labelledby="ov-title">
    <div class="ov__head"><h2 id="ov-title">Konu haritası</h2><button type="button" class="btn" data-close>Kapat <span class="kbd">Esc</span></button></div>
    <div class="ov__grid">
      <section class="ov__col"><h3>Giriş</h3><ol>${plain('acilis', 'Açılış')}${plain('gundem', 'Gündem')}</ol></section>
      ${PARTS.map((p, k) => `<section class="ov__col part-${k + 1}"><h3><button type="button" class="ov__part" data-i="${indexOf('b10' + (k + 1))}">${esc(p.no)} · ${esc(p.title)}</button></h3><ol>
        ${p.topics.map(id => topicItem(TOPICS.find(t => t.id === id))).join('')}
        ${plain('ozet10' + (k + 1), 'Bölüm özeti')}${k === 0 ? plain('radar', 'Etkinlik · Cloudflare Radar') : ''}</ol></section>`).join('')}
      <section class="ov__col"><h3>Final ve kapanış</h3><ol>${topicItem(FINAL)}${plain('matris', 'Kapanış tablosu')}${plain('ozet', 'Final özet kartı')}${plain('quiz', 'Ders sonu quiz’i')}</ol></section>
    </div>
    <div class="ov__foot"><button type="button" class="btn" data-gloss>Terimler sözlüğü</button></div></div>`;
}

export const overviewOpen = () => !$('#overview').hidden;

export function toggleOverview(force) {
  const box = $('#overview');
  const open = force === undefined ? box.hidden : force;
  if (open) { render(); box.hidden = false; (box.querySelector('.is-here') || box.querySelector('button')).focus(); }
  else if (!box.hidden) { box.hidden = true; $('#tb-where').focus(); }
}

export function initOverview() {
  const box = $('#overview');
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('[data-close]')) { toggleOverview(false); return; }
    // Terimler sözlüğü aynı pencerede açılır; “← Konu haritası” geri döner (V3_8 B.2).
    if (e.target.closest('[data-gloss]')) { box.innerHTML = glossaryHTML(); bindGlossary(box); return; }
    if (e.target.closest('[data-back]')) { render(); box.querySelector('[data-gloss]').focus(); return; }
    const b = e.target.closest('[data-i]');
    if (b) { toggleOverview(false); goTo(+b.dataset.i); }
  });
  $('#tb-where').addEventListener('click', () => toggleOverview());
}
