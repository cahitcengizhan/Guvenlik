// Adım türlerinin ortak parçaları: kap öğesi, beat'e göre gösterme, yer tutucu.
import { $$, esc } from '../../core/util.js';
import { RM } from '../../core/motion.js';

export function stepEl(cls, html) {
  const el = document.createElement('div');
  el.className = 'step ' + cls;
  el.innerHTML = html;
  return el;
}

// data-b="k" taşıyan öğe, en az k beat oynamışsa görünür. Yeni açılan öğeler yumuşakça gelir.
// Gizli öğe yerini korur (visibility), böylece beat'ler arasında düzen kaymaz.
export function reveal(root, b, instant) {
  const items = $$('[data-b]', root);
  for (const x of items) x.classList.toggle('is-hidden', +x.dataset.b > b);
  const gsap = window.gsap;
  if (instant || RM.on || !gsap) return null;
  const fresh = items.filter(x => +x.dataset.b === b);
  if (!fresh.length) return null;
  return gsap.timeline().fromTo(fresh, { autoAlpha: 0, y: 18 }, {
    autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.14, ease: 'power2.out', clearProps: 'transform,opacity,visibility',
  });
}

// Sonraki aşamalarda dolacak alanlar için açıkça işaretlenmiş yer tutucu.
export const todo = (what, stage) => `<p class="todo">${esc(what)} · ${esc(stage)}</p>`;

// Beat çipleri: sahne motoru gelmeden önce beat'lerin sırasını görünür kılar.
export const beatChips = (n, label = 'Beat') =>
  `<ol class="chips" aria-label="${label}ler">${Array.from({ length: n }, (_, i) => `<li data-b="${i + 1}">${label} ${i + 1}</li>`).join('')}</ol>`;

export const partClass = step => (step.part >= 0 ? ` part-${step.part + 1}` : '');
