// Cloudflare Radar etkinliği (V3_SPEC.md § 6.8): büyük tıklanabilir adres, 3 numaralı adım ve ekran görüntüsü adları
// (SS-1.1–1.3), alt not ve 7 dakikalık geri sayım. Boşluk başlatır ve durdurur; süre bitince yumuşak bir ses çalar.
import { esc } from '../../core/util.js';
import { play } from '../../core/sound.js';
import { RADAR } from '../../content/closing.js';
import { stepEl } from './common.js';

const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function activity() {
  const el = stepEl('step--activity part-1', `
    <p class="eyebrow">Etkinlik</p>
    <h1 class="title">${esc(RADAR.title)}</h1>
    <a class="activity__link mono" href="${esc(RADAR.url)}" target="_blank" rel="noopener">${esc(RADAR.shown)}</a>
    <ol class="activity__steps">${RADAR.steps.map(([t, ss], i) => `<li><span class="activity__no mono">${i + 1}</span><span>${esc(t)}</span><span class="activity__ss mono">${esc(ss)}</span></li>`).join('')}</ol>
    <p class="activity__foot">${esc(RADAR.foot)}</p>
    <div class="timer"><span class="timer__t mono" aria-live="off">${mmss(RADAR.seconds)}</span>
      <button type="button" class="btn timer__b" aria-pressed="false">Başlat <span class="kbd">Boşluk</span></button></div>`);
  const out = el.querySelector('.timer__t'), btn = el.querySelector('.timer__b');
  let left = RADAR.seconds, iv = 0, end = 0;
  const paint = () => {
    out.textContent = mmss(left);
    out.classList.toggle('is-done', left === 0);
    btn.setAttribute('aria-pressed', !!iv);
    btn.firstChild.textContent = iv ? 'Durdur ' : left === 0 ? 'Yeniden başlat ' : 'Başlat ';
  };
  function toggle() {
    if (iv) { clearInterval(iv); iv = 0; paint(); return; }
    if (left === 0) left = RADAR.seconds;
    end = Date.now() + left * 1000;
    iv = setInterval(() => {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (left === 0) { clearInterval(iv); iv = 0; play('chime'); }
      paint();
    }, 250);
    paint();
  }
  btn.addEventListener('click', toggle);
  return {
    el, mode: 'text', show: () => null,
    onKey(e) { if (e.key === ' ' && !e.target.closest?.('button, a')) { toggle(); return true; } return false; },
    destroy() { clearInterval(iv); },
  };
}
