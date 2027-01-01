// Paket katmanı (z2 üstü canvas): Bézier paketleri, solan iz, varışta "oturma", engellenince sekme ve dağılma.
// İki tür paket: zaman çizgisi paketleri (anlatım, geri sarılabilir: t, s, sh GSAP ile tweenlenir) ve
// serbest paketler (Sen dene: send() ile, Eng saatiyle ilerler). Halka ve kısa yazılar da burada çizilir.
import { RM } from '../core/motion.js';
import { mulberry32, seedOf } from '../core/util.js';
import { bez, curve } from './geom.js';

const MAX_FREE = 400;
const TRAIL = 7;
const MAX_LABELS = 6;

export class Packets {
  constructor(sc, canvas) {
    this.sc = sc; this.cv = canvas; this.g = canvas.getContext('2d');
    this.tlp = []; this.free = []; this.rings = []; this.floats = [];
    this.dirty = true; this.n = 0; this.lastHdr = null; this.dpr = 1;
  }

  resize(w, h) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr);
    this.dirty = true;
  }

  make(o) {
    const sc = this.sc, a = sc.p(o.from), b = sc.p(o.to);
    const p = {
      c: curve(a, b, o.bend || 0), t: 0, s: 0, sh: 0, dur: Math.max(60, o.dur || 900),
      shape: o.shape || 'circle', col: o.col || 'con', label: o.label || '', hdr: o.hdr || null,
      size: o.size || 1, stopAt: o.stopAt || 0, burst: o.burst ?? 12, to: o.to, seed: seedOf(sc.seed + ':' + this.n++),
      born: performance.now(), hold: false,
    };
    if (p.hdr) this.lastHdr = p;
    return p;
  }

  // Zaman çizgisi paketi: at anında çıkar. Varış ya da engellenme durumu zaman çizgisinin içindedir.
  add(tl, at, o) {
    const p = this.make(o), d = p.dur / 1000;
    this.tlp.push(p);
    p.i = this.tlp.length; // st.mag için 1 tabanlı sıra
    if (p.stopAt) {
      tl.to(p, { t: p.stopAt, duration: d * p.stopAt, ease: 'power1.in' }, at);
      tl.to(p, { t: Math.max(0.01, p.stopAt - 0.05), duration: 0.25, ease: 'power2.out' }, at + d * p.stopAt);
      tl.to(p, { sh: 1, duration: 0.55, ease: 'power1.out' }, at + d * p.stopAt + 0.25);
    } else {
      tl.to(p, { t: 1, duration: d, ease: o.ease || 'power1.inOut' }, at);
      tl.to(p, { s: 1, duration: 0.18, ease: 'none' }, at + d);
      if (o.jit !== false && typeof o.to === 'string') this.sc.fx.jitter(o.to, tl, at + d);
    }
    p.end = at + d + (p.stopAt ? 0.8 : 0.18);
    return p;
  }

  // Serbest paket (Sen dene). Promise 'ok' | 'blocked' | 'drop' ile çözülür.
  send(o) {
    return new Promise(res => {
      if (this.free.length >= MAX_FREE) { res('drop'); return; }
      const p = this.make(o);
      p.res = res; p.free = true;
      this.free.push(p); this.dirty = true;
    });
  }

  clearFree() { for (const p of this.free) p.res?.('drop'); this.free = []; this.dirty = true; }

  // Sen dene: halka ve kısa yazı (anlatım modunda effects.js SVG kullanır).
  ring(at, col = 'con', r1 = 90, dur = 900, w = 6) {
    if (RM.on) return;
    const [x, y] = this.sc.p(at);
    this.rings.push({ x, y, r0: 10, r1, t: 0, dur, col, w }); this.dirty = true;
  }
  float(at, text, col = 'atk', dur = 1700) {
    const [x, y] = this.sc.p(at);
    this.floats.push({ x, y: y - 70, text, col, t: 0, dur }); this.dirty = true;
  }

  live() { return this.tlp.concat(this.free).filter(p => p.t > 0 && p.s === 0 && p.sh === 0 && p.t < 1); }
  posOf(p) { return bez(p.c, Math.min(p.t, 1)); }

  tick(sdt, dt) {
    const live = this.free.length + this.tlp.length + this.floats.length;
    if (live !== this.nLive) { this.nLive = live; this.sc.host.dataset.pk = live; }
    if (this.free.length) {
      for (let i = this.free.length - 1; i >= 0; i--) {
        const p = this.free[i];
        if (p.hold) continue;
        if (p.sh > 0) { p.sh += sdt / 550; if (p.sh >= 1) this.free.splice(i, 1); continue; }
        if (p.s > 0) { p.s += sdt / 180; if (p.s >= 1) this.free.splice(i, 1); continue; }
        p.t += sdt / p.dur;
        const end = p.stopAt || 1;
        if (p.t >= end) {
          p.t = end;
          if (p.stopAt) { p.sh = 0.001; p.res('blocked'); }
          else { p.s = 0.001; p.res('ok'); }
          if (this.sc.mag.forPacket(p)) this.sc.mag.close();
        }
      }
      this.dirty = true;
    }
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.t += dt; if (r.t >= r.dur) this.rings.splice(i, 1); }
    for (let i = this.floats.length - 1; i >= 0; i--) { const f = this.floats[i]; f.t += dt; if (f.t >= f.dur) this.floats.splice(i, 1); }
    if (this.rings.length || this.floats.length) this.dirty = true;
    if (this.dirty) this.draw();
  }

  color(name) { return this.sc.color(name); }

  draw() {
    const g = this.g, v = this.sc.view, d = this.dpr;
    this.dirty = false;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    if (!v) return;
    g.setTransform(v.s * d, 0, 0, v.s * d, v.tx * d, v.ty * d);
    const all = this.tlp.length ? this.tlp.concat(this.free) : this.free;
    const moving = all.filter(p => p.t > 0 && p.s === 0 && p.sh === 0 && p.t < 1);
    const trails = !RM.on && moving.length < 80;
    let labels = 0;
    for (const p of all) {
      if (p.sh > 0 && p.sh < 1) this.drawShatter(g, p);
      else if (p.s > 0 && p.s < 1) this.drawPk(g, p, bez(p.c, 1), p.s < 0.4 ? 1 + 0.25 * p.s / 0.4 : 1.25 * (1 - (p.s - 0.4) / 0.6), false);
    }
    for (const p of moving) {
      const col = this.color(p.col), r = 9 * p.size;
      if (trails) {
        g.fillStyle = col;
        for (let i = 1; i <= TRAIL; i++) {
          const t0 = p.t - i * 0.022;
          if (t0 <= 0) break;
          const [x, y] = bez(p.c, t0);
          g.globalAlpha = 0.34 * (1 - i / (TRAIL + 1));
          g.beginPath(); g.arc(x, y, r * (1 - i * 0.08), 0, 6.283); g.fill();
        }
        g.globalAlpha = 1;
      }
      const showLabel = p.label && labels < MAX_LABELS;
      if (showLabel) labels++;
      this.drawPk(g, p, bez(p.c, p.t), 1, showLabel);
    }
    for (const r of this.rings) {
      const f = r.t / r.dur;
      g.globalAlpha = (1 - f) * 0.9; g.strokeStyle = this.color(r.col); g.lineWidth = r.w * (1 - f) + 1.5;
      g.beginPath(); g.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * (1 - (1 - f) * (1 - f)), 0, 6.283); g.stroke();
    }
    for (const f of this.floats) {
      const u = f.t / f.dur, y = f.y - 22 * u;
      g.globalAlpha = u < 0.8 ? 1 : (1 - u) / 0.2;
      g.font = '700 17px Inter, sans-serif';
      const w = g.measureText(f.text).width + 22;
      g.fillStyle = this.color('pill-' + f.col);
      g.beginPath(); rrect(g, f.x - w / 2, y - 15, w, 30, 15); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.text, f.x, y + 1);
    }
    g.globalAlpha = 1;
    if (this.free.some(p => !p.hold) || this.rings.length || this.floats.length) this.dirty = true;
  }

  drawPk(g, p, [x, y], k, label) {
    const col = this.color(p.col), r = 9 * p.size * k;
    g.fillStyle = col;
    g.beginPath();
    if (p.shape === 'diamond') { g.moveTo(x, y - r * 1.3); g.lineTo(x + r * 1.3, y); g.lineTo(x, y + r * 1.3); g.lineTo(x - r * 1.3, y); g.closePath(); }
    else if (p.shape === 'square') { const s = r * 1.1; rrect(g, x - s, y - s, s * 2, s * 2, 3); }
    else if (p.shape === 'block') { const s = r * 1.4; rrect(g, x - s * 1.3, y - s, s * 2.6, s * 2, 4); }
    else if (p.shape === 'card') { rrect(g, x - 20 * k, y - 12 * k, 40 * k, 24 * k, 4); }
    else g.arc(x, y, r, 0, 6.283);
    g.fill();
    if (p.hdr) { g.lineWidth = 2.2; g.strokeStyle = this.color('s-fill'); g.stroke(); }
    if (label) {
      g.font = '600 15px "JetBrains Mono", monospace';
      const w = g.measureText(p.label).width + 12, ty = y - r - 26;
      g.fillStyle = this.color('pill-' + (p.col === 'mute' ? 'mute' : p.col)); g.globalAlpha = 0.94;
      g.beginPath(); rrect(g, x - w / 2, ty, w, 21, 5); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(p.label, x, ty + 11);
    }
  }

  drawShatter(g, p) {
    if (RM.on) return;
    const [x0, y0] = bez(p.c, p.stopAt || 1), f = p.sh, rnd = mulberry32(p.seed);
    g.fillStyle = this.color(p.col);
    for (let i = 0; i < p.burst; i++) {
      const an = rnd() * 6.283, sp = 20 + rnd() * 46, sz = 2 + rnd() * 3;
      g.globalAlpha = Math.max(0, 1 - f);
      g.fillRect(x0 + Math.cos(an) * sp * f - sz / 2, y0 + Math.sin(an) * sp * f + 26 * f * f - sz / 2, sz, sz);
    }
    g.globalAlpha = 1;
  }
}

function rrect(g, x, y, w, h, r) {
  if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
}
