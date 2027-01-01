// Kare süresi ölçer ve otomatik kalite düşürme (V3_SPEC.md § 7.4, § 7.7).
// "Görsel kalite: Otomatik / Yüksek / Düşük". Otomatikte 2 sn boyunca 45 kare/sn'nin altında kalınırsa
// parçacık sayısı yarıya iner; gerekirse bir kez daha (en düşük 0,25).
import { S } from './state.js';
import { emit } from './bus.js';

const P = { auto: 1, fps: 60, frames: 0, acc: 0, low: 0, drops: 0 };
export const perf = P;

export function qualityFactor() {
  const q = S.prefs.quality;
  if (q === 'high') return 1;
  if (q === 'low') return 0.25;
  return P.auto;
}

export const lowQuality = () => S.prefs.quality === 'low' || (S.prefs.quality === 'auto' && P.drops >= 2);

// Her karede gerçek kare süresiyle (ms) çağrılır; yalnızca ağır sahneler (flood, küre) ölçer.
export function sample(dt) {
  if (!dt || dt > 250) return;
  P.frames++; P.acc += dt;
  if (P.acc < 500) return;
  P.fps = (P.frames * 1000) / P.acc;
  P.frames = 0; P.acc = 0;
  if (S.prefs.quality !== 'auto') { P.low = 0; return; }
  P.low = P.fps < 45 ? P.low + 0.5 : 0;
  if (P.low >= 2 && P.drops < 2) {
    P.drops++; P.auto /= 2; P.low = 0;
    emit('quality', P);
  }
}

export function resetAuto() { P.auto = 1; P.drops = 0; P.low = 0; }
