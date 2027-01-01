// N ile açılan konuşmacı notu paneli: not, konuşmacı, hedef süre, konuda geçen süre ve ders toplamı.
// Panel varsayılan olarak kapalıdır ve durumu hatırlanmaz. Süreler yalnızca bu oturumda tutulur.
import { $, esc } from '../core/util.js';
import { on } from '../core/bus.js';
import { segMinutes, HANDOVER } from './steps.js';
import { current } from './deck.js';

const T = { lesson: 0, seg: '', segAt: 0 };
let tick = 0;

// Ders sayacı, açılış adımında → ilk kez basıldığında başlar.
const SKEY = 'bt3051sim3-ders';
try { T.lesson = +sessionStorage.getItem(SKEY) || 0; } catch (e) {}

const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const minTxt = m => m.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' dk';

function noteFor(step) {
  const n = step.topic?.notes || {};
  const key = { define: 'define', concept: 'concept', scene: step.phase, incident: 'incident', lab: 'lab', donecard: 'lab', chain: 'story' }[step.type];
  return (key && n[key]) || step.note || '';
}

function paint() {
  const box = $('#notes');
  if (box.hidden) return;
  const step = current();
  if (!step) return;
  const target = segMinutes(step.seg);
  const spent = T.segAt ? Date.now() - T.segAt : 0;
  const over = target && spent > target * 60000;
  const note = noteFor(step);
  const hand = step.topic?.id === HANDOVER.before && step.sub === 0;
  box.innerHTML = `
    <div class="notes__meta">
      <span class="notes__speaker">${step.speaker}. konuşmacı</span>
      <span>Hedef: <b>${target ? minTxt(target) : '—'}</b></span>
      <span class="${over ? 'is-over' : ''}">Bu bölümde: <b class="mono">${mmss(spent)}</b>${over ? ' · süre aşıldı' : ''}</span>
      <span>Ders: <b class="mono">${T.lesson ? mmss(Date.now() - T.lesson) : 'başlamadı'}</b></span>
    </div>
    ${hand ? `<p class="notes__hand">Konuşmacı değişimi: ${minTxt(HANDOVER.min)}</p>` : ''}
    <p class="notes__text">${note ? esc(note) : 'Bu adım için not henüz eklenmedi.'}</p>`;
}

export function toggleNotes() {
  const box = $('#notes'), btn = $('#btn-notes');
  box.hidden = !box.hidden;
  btn.setAttribute('aria-pressed', !box.hidden);
  document.body.classList.toggle('has-notes', !box.hidden);
  clearInterval(tick);
  if (!box.hidden) { paint(); tick = setInterval(paint, 1000); }
}

export function initNotes() {
  $('#btn-notes').addEventListener('click', toggleNotes);
  on('step', ({ step }) => {
    if (step.seg !== T.seg) { T.seg = step.seg; T.segAt = Date.now(); }
    paint();
  });
  on('advance', ({ step }) => {
    if (T.lesson || step.type !== 'intro') return;
    T.lesson = Date.now();
    try { sessionStorage.setItem(SKEY, String(T.lesson)); } catch (e) {}
  });
}
