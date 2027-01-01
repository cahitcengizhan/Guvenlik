// Terim kartı (V3_8 B.3): metindeki terime tıklanınca ya da üzerine gelinince Ad · (varsa) Türkçesi · 1–2 cümle açıklama.
// En çok 320 px, ekrandan taşmaz; Esc ve dışarı tıklama kapatır.
import { $, esc } from '../core/util.js';
import { GLOSSARY } from '../content/glossary.js';
import { linkTerms } from './autoterms.js';

let openFor = null;
let hoverT = 0;

function place(pop, btn) {
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  let x = r.left + r.width / 2 - w / 2, y = r.bottom + 8;
  x = Math.max(8, Math.min(innerWidth - w - 8, x));
  if (y + h > innerHeight - 8) y = r.top - h - 8;
  pop.style.left = x + 'px';
  pop.style.top = Math.max(8, y) + 'px';
}

export function showTerm(btn) {
  const pop = $('#termpop'), t = GLOSSARY[btn.dataset.term];
  if (!t) return;
  pop.innerHTML = `<b>${esc(t.name)}</b>${t.tr ? `<i>${esc(t.tr)}</i>` : ''}<span>${esc(t.def)}</span>`;
  pop.hidden = false;
  pop.classList.remove('termpop--card');
  place(pop, btn);
  openFor = btn;
  btn.setAttribute('aria-describedby', 'termpop');
}

// Aynı kartta serbest içerik (Sen dene kontrollerinin ⓘ kartı). Aynı düğmeye ikinci basış kartı kapatır.
export function showPop(btn, html) {
  if (openFor === btn) { hideTerm(); return; }
  const pop = $('#termpop');
  pop.innerHTML = html;
  linkTerms([pop]);
  pop.hidden = false;
  pop.classList.add('termpop--card');
  place(pop, btn);
  openFor = btn;
  btn.setAttribute('aria-describedby', 'termpop');
}

export function hideTerm() {
  const pop = $('#termpop');
  if (pop.hidden) return false;
  pop.hidden = true;
  openFor?.removeAttribute('aria-describedby');
  openFor = null;
  return true;
}

export function initGlossary() {
  document.addEventListener('click', e => {
    const b = e.target.closest('.term');
    if (b) { if (openFor === b) hideTerm(); else showTerm(b); return; }
    if (e.target.closest('[data-info]')) return; // ⓘ kartını kontrol bileşeni açar/kapatır
    if (!e.target.closest('#termpop')) hideTerm();
  });
  document.addEventListener('pointerover', e => {
    const b = e.target.closest?.('.term');
    if (!b || e.pointerType !== 'mouse') return;
    clearTimeout(hoverT);
    hoverT = setTimeout(() => showTerm(b), 250);
  });
  document.addEventListener('pointerout', e => {
    if (e.target.closest?.('.term') && e.pointerType === 'mouse') { clearTimeout(hoverT); hoverT = setTimeout(hideTerm, 300); }
  });
  document.addEventListener('focusin', e => { if (e.target.matches?.('.term')) showTerm(e.target); });
  addEventListener('resize', hideTerm);
}
