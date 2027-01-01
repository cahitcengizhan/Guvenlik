// Final özet kartı (#ozet): ad, numara, tarih ve saat; 10 konu ve final, her biri ✓ ya da "yapılmadı". Altında quiz'e geçiş.
import { esc } from '../../core/util.js';
import { S } from '../../core/state.js';
import { on } from '../../core/bus.js';
import { SUMMARY } from '../../content/closing.js';
import { TOPICS, FINAL, indexOf } from '../steps.js';
import { goTo } from '../deck.js';
import { nameBox } from '../../ui/namebox.js';
import { stepEl } from './common.js';

// Bir konu, görevlerinin hepsi yapılıp kontrol sorusu cevaplanınca tamamlanmış sayılır.
export const isDone = t => { const d = S.done[t.id]; return !!d && d.tasks.length >= t.lab.tasks.length && d.quiz > 0; };

export default function summary() {
  const el = stepEl('step--summary', `
    <article class="card card--summary" aria-label="Final özet kartı"></article>
    <div class="card__form"></div>
    <p class="card__tip">Ekran görüntüsü: Windows’ta <b>Win + Shift + S</b>, telefonda güç + ses kısma.</p>
    <button class="btn btn--primary btn--big card__next" type="button" data-go="quiz">${esc(SUMMARY.next)}</button>`);
  // V3_5: dersin son adımı quiz; özet kartından oraya geçilir.
  el.querySelector('[data-go]').addEventListener('click', () => goTo(indexOf('quiz')));
  const card = el.querySelector('.card');
  const box = nameBox({ hint: 'Kartında görünsün: ad soyad · numara' });
  el.querySelector('.card__form').append(box.el);
  const all = [...TOPICS, FINAL];

  function paint() {
    const n = all.filter(isDone).length;
    card.innerHTML = `
      <p class="card__topic">${esc(SUMMARY.title)}</p>
      <p class="card__name">${S.name ? esc(S.name) : '<span class="card__placeholder">Senin adın burada görünecek</span>'}</p>
      <p class="card__no mono">${S.no ? esc(S.no) : '—'} · ${esc(new Date().toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</p>
      <ol class="card__rows">${all.map(t => { const ok = isDone(t); return `<li class="${ok ? 'is-done' : ''}"><span class="mark" aria-hidden="true">${ok ? '✓' : '·'}</span>${t.no === 11 ? 'Final' : t.no + '.'} ${esc(t.title)} <b>${ok ? 'tamamlandı' : 'yapılmadı'}</b></li>`; }).join('')}</ol>
      <p class="card__total"><b>${n} / ${all.length}</b> tamamlandı</p>`;
    el.querySelector('.card__form').hidden = !!S.name;
  }
  paint();
  const offName = on('name', paint);
  return { el, mode: 'card', show: () => null, destroy() { offName(); box.destroy(); } };
}
