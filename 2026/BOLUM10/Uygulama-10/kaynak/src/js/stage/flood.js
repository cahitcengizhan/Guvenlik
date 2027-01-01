// Flood katmanı (V3_SPEC.md § 7.4): binlerce parçacık kablo eğrisini izler, yanal sapma ve hafif dalgalanma
// vardır, varışta hedefin "kapısında" yok olur; stopAt varsa kalkan çizgisinde sekip dağılır.
// API: fl.stream({ id, from, to, rate, col, size, spread, curve, stopAt, speed }) · fl.setRate(id, n) ·
//      fl.stop(id) · fl.clear() · fl.burst({ at, n, col }) · fl.want({ id: spec | null }) (sahne durumundan).
// Çizim PixiJS ile (WebGL), yoksa Canvas2D yedeğiyle (en fazla 1.200 parçacık). Parçacıklar sahne
// koordinatlarında tutulur ve kamera matrisiyle çizilir.
import { RM } from '../core/motion.js';
import { mulberry32, seedOf } from '../core/util.js';
import { qualityFactor, sample } from '../core/perf.js';
import { bez, curve } from './geom.js';
import { CanvasRender, PixiRender, hexNum } from './flood-render.js';

const MAX = 8000, LUT = 96;

export class Flood {
  constructor(sc, { max = MAX } = {}) {
    this.sc = sc; this.cap = max;
    this.streams = new Map(); this.n = 0;
    this.x = new Float32Array(max); this.y = new Float32Array(max); this.a = new Float32Array(max);
    this.u = new Float32Array(max); this.spd = new Float32Array(max); this.off = new Float32Array(max);
    this.ph = new Float32Array(max); this.sz = new Float32Array(max); this.vx = new Float32Array(max); this.vy = new Float32Array(max);
    this.life = new Float32Array(max); this.st = new Uint8Array(max); this.si = new Uint16Array(max); this.col = new Uint8Array(max);
    this.cols = []; this.colStr = []; this.colNum = [];
    this.rnd = mulberry32(seedOf(sc.seed + ':flood'));
    this.r = new CanvasRender(sc.floodHost);
    this.r.resize(sc.host.clientWidth, sc.host.clientHeight);
    this.ready = PixiRender.create(sc.floodHost, sc.host.clientWidth, sc.host.clientHeight).then(p => {
      if (!p || this.dead) { p?.destroy(); return; }
      this.r.destroy(); this.r = p;
    });
  }

  get kind() { return this.r.kind; }
  get limit() { return Math.max(60, Math.floor(Math.min(this.cap, this.r.max) * qualityFactor())); }

  colorIndex(name) {
    let i = this.cols.indexOf(name);
    if (i < 0) { i = this.cols.length; this.cols.push(name); }
    const css = this.sc.color(name);
    this.colStr[i] = css; this.colNum[i] = hexNum(css);
    return i;
  }
  recolor() { this.cols.forEach((n, i) => { const css = this.sc.color(n); this.colStr[i] = css; this.colNum[i] = hexNum(css); }); }

  // Kablo eğrisi örnek tablosu: konum ve normal.
  lut(from, to, bend) {
    const c = curve(this.sc.p(from), this.sc.p(to), bend), t = new Float32Array(LUT * 4);
    for (let i = 0; i < LUT; i++) {
      const u = i / (LUT - 1), [x, y] = bez(c, u), [x1, y1] = bez(c, Math.min(1, u + 0.01)), [x0, y0] = bez(c, Math.max(0, u - 0.01));
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      t[i * 4] = x; t[i * 4 + 1] = y; t[i * 4 + 2] = -dy / l; t[i * 4 + 3] = dx / l;
    }
    let len = 0;
    for (let i = 1; i < LUT; i++) len += Math.hypot(t[i * 4] - t[i * 4 - 4], t[i * 4 + 1] - t[i * 4 - 3]);
    return { t, len };
  }

  stream(o) {
    const id = o.id || o.from + '>' + o.to;
    const old = this.streams.get(id);
    const key = `${o.from}|${o.to}|${o.curve || 0}`;
    const s = Object.assign(old || { acc: 0 }, {
      id, rate: o.rate ?? 1000, size: o.size ?? 2.5, spread: o.spread ?? 30, stopAt: o.stopAt || 0,
      speed: o.speed || 520, ci: this.colorIndex(o.col || 'atk'), idx: old?.idx ?? this.streams.size,
    });
    if (!old || old.key !== key) { const L = this.lut(o.from, o.to, o.curve || 0); s.lut = L.t; s.len = L.len; s.key = key; }
    this.streams.set(id, s);
    return id;
  }
  setRate(id, n) { const s = this.streams.get(id); if (s) s.rate = n; }
  stop(id) { const s = this.streams.get(id); if (s) s.rate = 0; }
  clear() { this.streams.clear(); this.n = 0; }

  // Sahne durumundan istenen akışlar: { id: spec | null }. Olmayan akış durur, parçacıklar yolunu tamamlar.
  want(map) {
    for (const [id, spec] of Object.entries(map)) {
      if (spec) this.stream({ id, ...spec });
      else this.stop(id);
    }
  }

  burst({ at, n = 200, col = 'atk', size = 2.4, speed = 160 }) {
    const [x0, y0] = this.sc.p(at), ci = this.colorIndex(col);
    for (let k = 0; k < n && this.n < this.limit; k++) {
      const i = this.n++, an = this.rnd() * 6.283, sp = speed * (0.3 + this.rnd());
      this.st[i] = 2; this.x[i] = x0; this.y[i] = y0; this.vx[i] = Math.cos(an) * sp; this.vy[i] = Math.sin(an) * sp;
      this.life[i] = 0.5 + this.rnd() * 0.5; this.sz[i] = size; this.col[i] = ci; this.a[i] = 1; this.si[i] = 65535;
    }
  }

  emit(s, i) {
    const r = this.rnd;
    this.st[i] = 1; this.si[i] = s.idx; this.u[i] = 0;
    this.spd[i] = (s.speed * (0.8 + r() * 0.4)) / Math.max(1, s.len);
    const g = (r() + r() + r() - 1.5) / 1.5; // yaklaşık normal dağılım
    this.off[i] = g * s.spread; this.ph[i] = r() * 6.283;
    this.sz[i] = s.size * (0.75 + r() * 0.5); this.col[i] = s.ci; this.a[i] = 1;
  }

  kill(i) {
    const j = --this.n;
    if (i === j) return;
    for (const A of [this.x, this.y, this.a, this.u, this.spd, this.off, this.ph, this.sz, this.vx, this.vy, this.life, this.st, this.si, this.col]) A[i] = A[j];
  }

  tick(sdt, dt) {
    if (this.dead) return;
    const sec = sdt / 1000;
    const byIdx = [];
    for (const s of this.streams.values()) byIdx[s.idx] = s;
    if (this.streams.size || this.n) sample(dt);
    const lim = this.limit;
    // Yeni parçacıklar (hareketi azaltılmışken akış seyrek ve yavaştır).
    if (sec > 0) for (const s of this.streams.values()) {
      if (!s.rate) continue;
      s.acc += s.rate * sec * qualityFactor() * (RM.on ? 0.15 : 1);
      while (s.acc >= 1 && this.n < lim) { s.acc -= 1; this.emit(s, this.n++); }
      if (s.acc > 1) s.acc = 0;
    }
    for (let i = this.n - 1; i >= 0; i--) {
      if (this.st[i] === 2) {
        this.life[i] -= sec * 1.6;
        if (this.life[i] <= 0) { this.kill(i); continue; }
        this.x[i] += this.vx[i] * sec; this.y[i] += this.vy[i] * sec; this.vy[i] += 140 * sec;
        this.a[i] = Math.min(1, this.life[i] * 1.6);
        continue;
      }
      const s = byIdx[this.si[i]];
      if (!s) { this.kill(i); continue; }
      let u = this.u[i] + this.spd[i] * sec * (RM.on ? 0.35 : 1);
      if (s.stopAt && u >= s.stopAt) {
        // Kalkan çizgisinde seker ve dağılır.
        const L = s.lut, k = Math.min(LUT - 1, Math.floor(s.stopAt * (LUT - 1))) * 4;
        this.st[i] = 2; this.life[i] = 0.45; this.vx[i] = -L[k + 3] * 0 - (L[k + 4] - L[k] || -1) * 30 * (0.5 + this.rnd()) + (this.rnd() - 0.5) * 120;
        this.vy[i] = (this.rnd() - 0.5) * 160;
        continue;
      }
      if (u >= 1) { this.kill(i); continue; }
      this.u[i] = u;
      const L = s.lut, f = u * (LUT - 1), k = Math.floor(f), w = f - k, a = k * 4, b = Math.min(LUT - 1, k + 1) * 4;
      const wob = this.off[i] * (1 + 0.25 * Math.sin(this.ph[i] + u * 9));
      // Uçlarda sapma daralır: parçacık kabloya biner, kapıda toplanır.
      const taper = Math.min(1, u * 6, (1 - u) * 5);
      this.x[i] = L[a] + (L[b] - L[a]) * w + L[a + 2] * wob * taper;
      this.y[i] = L[a + 1] + (L[b + 1] - L[a + 1]) * w + L[a + 3] * wob * taper;
      this.a[i] = u > 0.9 ? (1 - u) * 10 : 1;
    }
    this.r.draw(this, this.sc.view);
    // Test ve tanı için: parçacık sayısı ve çizici türü (yarım saniyede bir).
    this.stamp = (this.stamp || 0) + dt;
    if (this.stamp > 500) { this.stamp = 0; const h = this.sc.floodHost.dataset; h.n = this.n; h.r = this.r.kind; }
  }

  resize(w, h) { this.r.resize(w, h); }
  sync() {}
  destroy() { this.dead = true; this.r.destroy(); this.streams.clear(); this.n = 0; }
}
