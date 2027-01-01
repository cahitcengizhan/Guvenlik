// Tek kontrol sorusu: 3 seçenek. Yanlışta doğru seçenek gösterilir, geri bildirim tek cümle; yeniden denenebilir.
// Kayıt: 1 ilk denemede doğru, 2 sonra doğru, 0 cevaplanmadı (V3_SPEC.md § 5).
import { esc } from '../core/util.js';
import { play } from '../core/sound.js';

export function quizBox(q, rec, onChange) {
  const el = document.createElement('section');
  el.className = 'quiz';
  el.setAttribute('aria-label', 'Kontrol sorusu');
  let tries = 0;
  el.innerHTML = `<h3 class="quiz__h">Kontrol sorusu</h3><p class="quiz__q">${esc(q.q)}</p>
    <div class="quiz__o">${q.o.map((o, i) => `<button type="button" class="quiz__opt" data-o="${i}"><span class="quiz__mark" aria-hidden="true"></span><span>${esc(o)}</span></button>`).join('')}</div>
    <p class="quiz__fb" role="status"></p>`;
  const opts = [...el.querySelectorAll('.quiz__opt')], fb = el.querySelector('.quiz__fb');

  function mark(chosen) {
    opts.forEach((b, i) => {
      b.classList.toggle('is-right', i === q.a && (chosen === q.a || chosen !== null));
      b.classList.toggle('is-wrong', i === chosen && chosen !== q.a);
      b.querySelector('.quiz__mark').textContent = i === q.a && chosen !== null ? '✓' : i === chosen ? '✕' : '';
      b.setAttribute('aria-pressed', i === chosen);
    });
  }

  function answer(i) {
    tries++;
    const ok = i === q.a;
    mark(i);
    fb.innerHTML = `<b>${ok ? 'Doğru.' : 'Yanlış. Doğru cevap işaretlendi.'}</b> ${esc(q.fb)}`;
    fb.className = 'quiz__fb ' + (ok ? 'is-ok' : 'is-bad');
    play(ok ? 'good' : 'bad');
    if (ok && !rec.quiz) { rec.quiz = tries === 1 ? 1 : 2; onChange(); }
    else if (!ok && !rec.quiz && tries === 1) onChange();
  }

  el.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) answer(+b.dataset.o); });
  // Daha önce cevaplandıysa doğru hâl görünür.
  if (rec.quiz) { mark(q.a); fb.innerHTML = `<b>${rec.quiz === 1 ? 'İlk denemede doğru.' : 'İkinci denemede doğru.'}</b> ${esc(q.fb)}`; fb.className = 'quiz__fb is-ok'; }
  return el;
}
