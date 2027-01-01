// Geri sarılabilir zaman çizgisi (V3_SPEC.md § 7.3). Bir saldırı ya da önlem adımı tek bir GSAP timeline'ıdır;
// her beat 'b1', 'b2'… etiketiyle başlar. Beat: kamera hareketi → animasyonlar → balon (kamera durunca).
// Durum değişiklikleri tween ya da tl.set ile yapılır; tl.seek() geri alındığında sahne o anki duruma döner.
// show(b): b beat oynamış hâl. Anında (instant) ise o hâle atlar; değilse önceki beat'in sonundan oynatır.
import { RM } from '../core/motion.js';
import { mulberry32, seedOf } from '../core/util.js';

const MIN_BEAT = 1.2;

export function buildStory(sc, beats, runs = {}, key = '') {
  const gsap = window.gsap;
  const tl = gsap.timeline({ paused: true, onUpdate: () => sc.paint() });
  const marks = [0];
  const says = beats.map(b => ({ text: b.say || '', pin: b.pin || camPin(b.cam) }));
  const rnd = mulberry32(seedOf(sc.seed + ':' + key));
  beats.forEach((bt, k) => {
    // Beat'in içeriği önceki beat'in bitiş işaretinden hemen sonra başlar: işarete atlanınca (ya da oynatma
    // işarette durunca) bir sonraki beat'in sıfır süreli ayarları (balonu gizle, akışı aç) uygulanmaz.
    const t0 = marks[k] + 0.002;
    tl.addLabel('b' + (k + 1), t0);
    tl.set(sc.st, { say: -1, beat: k + 1 }, t0);
    const at = t0 + sc.cam.tween(tl, bt.cam, t0);
    const run = runs[bt.id];
    if (run) run(sc, tl, at, { rnd, k, beat: bt });
    tl.set(sc.st, { say: k }, at + 0.05);
    const end = Math.max(tl.duration(), at + MIN_BEAT);
    if (tl.duration() < end) tl.set({}, {}, end);
    marks.push(end);
  });
  return new Story(sc, tl, marks, says);
}

const camPin = cam => (cam && cam !== 'all' ? (Array.isArray(cam.to) && typeof cam.to[0] === 'string' ? cam.to[cam.to.length - 1] : cam.to) : null);

export class Story {
  constructor(sc, tl, marks, says) { this.sc = sc; this.tl = tl; this.marks = marks; this.says = says; }
  get beats() { return this.marks.length - 1; }

  activate() { this.sc.says = this.says; }

  seek(t) {
    this.tl.seek(t, true);
    // Adımın başında balon yoktur (önceki hikâyenin balon numarası bu listede başka bir metne denk gelmesin).
    if (t <= 0.001) { this.sc.st.say = -1; this.sc.st.beat = 0; }
    this.sc.paint();
  }

  // deck.js'in beklediği oynatıcı: progress(1) beat'i bitirir, kill() yalnızca oynatıcıyı durdurur.
  show(b, instant) {
    this.activate();
    b = Math.max(0, Math.min(this.beats, b));
    const to = this.marks[b];
    if (instant || b === 0 || RM.on) { this.seek(to); return null; }
    const from = this.marks[b - 1];
    this.seek(from);
    return this.tl.tweenFromTo(from, to, { ease: 'none' });
  }

  // Beat çizgisinde sürükleme: çentikler eşit aralıklı, zaman çentikler arasında doğrusal.
  scrub(frac) {
    this.activate();
    const n = this.beats, x = Math.max(0, Math.min(1, frac)) * n, k = Math.min(n - 1, Math.floor(x));
    const t = this.marks[k] + (this.marks[k + 1] - this.marks[k]) * (x - k);
    this.seek(t);
  }

  end() { this.seek(this.marks[this.beats]); }
  kill() { this.tl.kill(); }
}
