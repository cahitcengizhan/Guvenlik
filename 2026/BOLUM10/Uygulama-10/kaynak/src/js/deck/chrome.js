// Üst bar (bölüm · konu · konu içi adım noktaları) ve alt bar (gezinme, duraklat, yavaş, beat çizgisi).
import { $, esc } from '../core/util.js';
import { on } from '../core/bus.js';
import { STEPS, partOf } from './steps.js';
import { deck, goTo, next, prev, seekBeat, togglePause, toggleSlow, current, scrub, endScrub, inspect, canInspect } from './deck.js';

// Beat çizgisinde sürükleme (scrub). Kısa dokunuş çentiğe tıklama sayılır.
function scrubber() {
  const line = $('#beatline');
  let drag = null, skipClick = false;
  const frac = e => { const r = line.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  line.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { x: e.clientX, moved: false };
    line.setPointerCapture(e.pointerId);
  });
  line.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x) < 6) return;
    if (!drag.moved && !scrub(frac(e))) { drag = null; return; }
    drag.moved = true;
    const f = frac(e);
    scrub(f);
    line.style.setProperty('--fill', f);
    line.classList.add('is-scrubbing');
  });
  const end = e => {
    if (!drag) return;
    if (drag.moved) { skipClick = true; endScrub(frac(e)); }
    line.classList.remove('is-scrubbing');
    drag = null;
  };
  line.addEventListener('pointerup', end);
  line.addEventListener('pointercancel', end);
  line.addEventListener('click', e => {
    if (skipClick) { skipClick = false; e.stopImmediatePropagation(); }
  }, true);
}

function title(step) {
  if (step.topic) return step.isFinal ? 'Final · ' + step.topic.title : step.topic.title;
  if (step.type === 'section' && step.part >= 0) return partOf(step).title;
  if (step.type === 'recap') return 'Bölüm özeti';
  return step.label || '';
}

function paintTop({ step, index }) {
  const p = partOf(step);
  $('#tb-part').textContent = p ? p.no : '10';
  $('#tb-title').textContent = title(step);
  document.title = (step.topic ? step.topic.title + ' · ' : '') + 'Siber Saldırı Simülatörü';
  const dots = $('#tb-dots');
  if (!step.topic) { dots.replaceChildren(); dots.hidden = true; return; }
  dots.hidden = false;
  const first = index - step.sub;
  dots.innerHTML = Array.from({ length: step.subCount }, (_, k) => {
    const s = STEPS[first + k];
    const st = k < step.sub ? 'is-past' : k === step.sub ? 'is-now' : '';
    return `<li class="${st}"><button type="button" data-i="${first + k}" aria-label="${esc(s.label)}"${k === step.sub ? ' aria-current="step"' : ''}><span class="dot"></span><span class="dot__label">${esc(s.label)}</span></button></li>`;
  }).join('');
  $('#stagewrap').dataset.part = step.part >= 0 ? step.part + 1 : '';
}

function paintBeats({ b, beats }) {
  const line = $('#beatline');
  line.hidden = !beats;
  line.innerHTML = Array.from({ length: beats }, (_, k) =>
    `<button type="button" class="notch${k < b ? ' is-played' : ''}" data-b="${k + 1}" aria-label="Beat ${k + 1} / ${beats}"></button>`).join('');
  line.style.setProperty('--fill', beats ? b / beats : 0);
  const i = deck.i;
  $('#btn-prev').disabled = i <= 0 && b <= 0;
  $('#btn-next').disabled = i >= STEPS.length - 1 && b >= beats;
  $('#bb-pos').textContent = `${i + 1} / ${STEPS.length}`;
}

function paintTransport(D) {
  const p = $('#btn-pause'), s = $('#btn-slow');
  p.setAttribute('aria-pressed', D.paused);
  p.querySelector('span').textContent = D.paused ? 'Sürdür' : 'Duraklat';
  p.querySelector('i').textContent = D.paused ? '▶' : '❚❚';
  s.setAttribute('aria-pressed', D.slow);
  s.textContent = $('#stagewrap').dataset.mode === 'lab' ? '0,25×' : '0,5×';
}

// Sahneyi kalan alana 16:9 sığdırır; Sen dene'de sahne %64, panel kalanı alır.
// Genişlik ve sahne içi ölçek (--su = sahne yüksekliğinin %1'i) JS'ten verilir. Kap sorgusu
// (container-type: size) kullanılmaz: Chrome, mod değişince sınırlanmış sahneyi yeniden yerleştirmiyordu.
const phone = matchMedia('(max-width: 759px)');
function fit() {
  const wrap = $('#stagewrap'), stage = $('#stage'), panel = $('#panel');
  let sw;
  if (phone.matches) {
    stage.style.width = ''; panel.style.maxHeight = '';
    sw = stage.clientWidth;
  } else {
    const cs = getComputedStyle(wrap);
    const w = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // Sen dene: sahne kutusunda 16:9 sahnenin üstünde durum satırı, altında günlük var (V3_3 § 1.3–1.4); sahne kalan
    // yüksekliğe sığar.
    const lab = wrap.dataset.mode === 'lab';
    const extra = lab ? (stage.querySelector('.lab__head')?.offsetHeight || 48) + (stage.querySelector('.lablog')?.offsetHeight || 80) + 2 : 0;
    sw = Math.floor(Math.min(lab || wrap.dataset.mode === 'narr' ? w * 0.64 - 8 : w, (h - extra) * 16 / 9));
    stage.style.width = sw + 'px';
    panel.style.maxHeight = h + 'px';
  }
  stage.style.setProperty('--su', (sw * 9 / 16 / 100).toFixed(3) + 'px');
}

function watchSize() {
  new ResizeObserver(fit).observe($('#stagewrap'));
  phone.addEventListener('change', fit);
  on('step', fit);
  fit();
}

export function initChrome() {
  watchSize();
  on('step', paintTop);
  on('beat', paintBeats);
  on('transport', paintTransport);
  $('#btn-prev').addEventListener('click', prev);
  $('#btn-next').addEventListener('click', next);
  $('#btn-pause').addEventListener('click', togglePause);
  $('#btn-slow').addEventListener('click', toggleSlow);
  $('#beatline').addEventListener('click', e => { const n = e.target.closest('.notch'); if (n) seekBeat(+n.dataset.b); });
  scrubber();
  $('#btn-mag').addEventListener('click', () => inspect());
  on('step', () => { $('#btn-mag').hidden = !canInspect(); paintTransport(deck); });
  $('#tb-dots').addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (b) goTo(+b.dataset.i);
  });
  paintTransport(deck);
  if (current()) paintTop({ step: current(), index: deck.i });
}
