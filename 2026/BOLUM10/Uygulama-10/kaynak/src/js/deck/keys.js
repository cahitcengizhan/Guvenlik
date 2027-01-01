// Klavye (sunum kumandası dahil) ve dokunma kısayolları (V3_SPEC.md § 4.2).
import { $ } from '../core/util.js';
import { next, prev, replay, togglePause, toggleSlow, goTo, viewKey } from './deck.js';
import { topicStart, TOPICS } from './steps.js';
import { toggleOverview, overviewOpen } from './overview.js';
import { toggleNotes } from './notes.js';
import { toggleTheme, toggleSettings } from '../ui/settings.js';
import { hideTerm } from '../ui/glossary-pop.js';

const typing = t => t.closest?.('input, textarea, select, [contenteditable="true"]');
// Boşluk, panel ve açılır pencerelerdeki düğmelerde düğmenin kendi işini yapar.
const ownSpace = t => t.closest?.('#panel button, #settings button, #overview button, .namebox button, .term');
const desktop = matchMedia('(pointer: fine)');

function fullscreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  } catch (e) {}
}

function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (hideTerm() || toggleSettings(false)) return;
    toggleOverview();
    return;
  }
  if (typing(e.target)) return;
  if (overviewOpen()) return;
  if (viewKey(e)) { e.preventDefault(); return; }
  const k = e.key;
  let done = true;
  if (k === 'ArrowRight' || k === 'PageDown') next();
  else if (k === 'ArrowLeft' || k === 'PageUp') prev();
  else if (k === ' ') { if (ownSpace(e.target)) return; next(); }
  else if (k === 'p' || k === 'P') togglePause();
  else if (k === 's' || k === 'S') toggleSlow();
  else if (k === 'r' || k === 'R') replay();
  else if (k === 'n' || k === 'N') toggleNotes();
  else if (k === 'f' || k === 'F') fullscreen();
  else if (k === 't' || k === 'T') toggleTheme();
  else if (/^[0-9]$/.test(k) && desktop.matches) {
    const t = TOPICS[k === '0' ? 9 : +k - 1];
    goTo(topicStart(t.id));
  } else done = false;
  if (done) e.preventDefault();
}

// Sahnede sola kaydırma ileri, sağa kaydırma geri gider. Yalnızca dokunmatik.
function swipe() {
  const el = $('#stage');
  let x0 = 0, y0 = 0, t0 = 0, id = null;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || e.target.closest('button, input, a, .term')) return;
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
  });
  el.addEventListener('pointerup', e => {
    if (e.pointerId !== id) return;
    id = null;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * 0.6 && performance.now() - t0 < 700) (dx < 0 ? next : prev)();
  });
  el.addEventListener('pointercancel', () => { id = null; });
}

export function initKeys() {
  document.addEventListener('keydown', onKey);
  swipe();
}
