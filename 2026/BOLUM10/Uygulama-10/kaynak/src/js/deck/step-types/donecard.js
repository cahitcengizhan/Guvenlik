// Tamamlandı kartı: ekran görüntüsü kanıtı. Kart tek ekrana sığar; ipucu satırı kartın dışında durur.
import { esc } from '../../core/util.js';
import { S } from '../../core/state.js';
import { on } from '../../core/bus.js';
import { nameBox } from '../../ui/namebox.js';
import { stepEl, partClass } from './common.js';

const QUIZ_WORD = { 1: 'İlk denemede doğru', 2: 'İkinci denemede doğru' };
const stamp = () => new Date().toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function donecard(step) {
  const t = step.topic;
  const el = stepEl('step--card' + partClass(step), `
    <article class="card" aria-label="Tamamlandı kartı"></article>
    <div class="card__form"></div>
    <p class="card__tip">Ekran görüntüsü: Windows’ta <b>Win + Shift + S</b>, telefonda güç + ses kısma.</p>`);
  const card = el.querySelector('.card');
  const box = nameBox({ hint: 'Kartında görünsün: ad soyad · numara' });
  el.querySelector('.card__form').append(box.el);

  function paint() {
    const d = S.done[t.id] || { tasks: [], quiz: 0 };
    const head = t.no === 11 ? 'Final · ' + t.title : `${t.no} / 10 · ${t.title}`;
    card.innerHTML = `
      <p class="card__topic">${esc(head)}</p>
      <p class="card__name">${S.name ? esc(S.name) : '<span class="card__placeholder">Senin adın burada görünecek</span>'}</p>
      <p class="card__no mono">${S.no ? esc(S.no) : '—'} · <span class="card__time">${esc(stamp())}</span></p>
      <ul class="card__tasks">${t.lab.tasks.map((x, i) => {
        const ok = d.tasks.includes(x.id);
        const text = x.text ? x.text.replace(/\*\*/g, '') : `Görev ${i + 1}`;
        return `<li class="${ok ? 'is-done' : ''}"><span class="mark" aria-hidden="true">${ok ? '✓' : '·'}</span><span class="card__task">${esc(text)}</span><b>${ok ? 'yapıldı' : 'yapılmadı'}</b></li>`;
      }).join('')}</ul>
      <p class="card__quiz">Kontrol sorusu: <b>${QUIZ_WORD[d.quiz] || 'Cevaplanmadı'}</b></p>
      ${(d.ch || []).length ? `<p class="card__quiz card__chal">Meydan okumalar: <b>${d.ch.length} / ${(t.lab.challenges || []).length}</b></p>` : ''}
      <p class="card__learned">Öğrendiğim: ${esc(t.lab.learned)}</p>`;
    el.querySelector('.card__form').hidden = !!S.name;
  }
  paint();
  // Saat dakikada bir güncellenir; ad kaydedilince kart yeniden çizilir.
  const timer = setInterval(() => { const c = card.querySelector('.card__time'); if (c) c.textContent = stamp(); }, 15000);
  const offName = on('name', paint);

  return { el, mode: 'card', show: () => null, destroy() { clearInterval(timer); offName(); box.destroy(); } };
}
