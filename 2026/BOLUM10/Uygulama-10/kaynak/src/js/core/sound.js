// WebAudio sesleri (v2'deki Snd). Ses ancak kullanıcı bir kez etkileşince çalabilir.
import { S } from './state.js';

let ctx = null;
const P = {
  tick: [1300, 1300, 0.025, 'square', 0.03],
  bad: [260, 170, 0.16, 'sawtooth', 0.05],
  good: [620, 930, 0.14, 'sine', 0.07],
  done: [520, 1040, 0.3, 'triangle', 0.08],
  chime: [880, 660, 0.6, 'sine', 0.06],
};

export function play(kind) {
  if (!S.prefs.sound) return;
  // Sen dene'deki canlı döngüler kullanıcı dokunmadan da olay üretir; etkileşimden önce ses denenmez (tarayıcı uyarısı yok).
  if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    const [f0, f1, dur, type, vol] = P[kind] || P.tick;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch (e) {}
}
