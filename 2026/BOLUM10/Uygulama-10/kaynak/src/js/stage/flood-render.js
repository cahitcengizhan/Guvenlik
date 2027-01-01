// Flood çizicileri: PixiJS (tek ParticleContainer, tek doku: kodla çizilmiş yuvarlak, renk tint ile) ve
// aynı arayüzlü Canvas2D yedeği (en fazla 1.200 parçacık). İkisi de flood.js'in SoA dizilerinden okur.
let pixiP = null;

// vendor/pixi.min.js ilk ihtiyaçta yüklenir; ardından eval kullanmayan eklenti (CSP: unsafe-eval yok).
// Pixi 8'in tarayıcı paketindeki eval'siz eklenti, parçacık güncelleme yamasını kendi içindeki kopya sınıfa uyguluyor;
// Pixi'nin kullandığı PIXI.ParticleBuffer'a uygulamıyor. CSP'de unsafe-eval olmadığı için yama burada doğru sınıfa yapılır.
function patchPixi(P) {
  if (P?.ParticleBuffer && P.generateParticleUpdatePolyfill && !P.ParticleBuffer.prototype.__noEval) {
    Object.assign(P.ParticleBuffer.prototype, { generateParticleUpdate: P.generateParticleUpdatePolyfill, __noEval: true });
  }
  return P;
}

export function loadPixi() {
  if (window.PIXI?.ParticleContainer) return Promise.resolve(patchPixi(window.PIXI));
  if (pixiP) return pixiP;
  const add = src => new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => res(true); s.onerror = () => res(false);
    document.head.append(s);
  });
  // Dosya adları hash'lidir (V3_4 § 2.6); build.mjs derlemede yazar.
  pixiP = add(__PIXI_URL__).then(ok => (ok ? add(__PIXI_EVAL_URL__) : false)).then(() => window.PIXI?.ParticleContainer ? patchPixi(window.PIXI) : null);
  return pixiP;
}

export function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

const hexNum = s => {
  s = String(s).trim();
  if (s.startsWith('#')) { const h = s.length === 4 ? s.slice(1).split('').map(c => c + c).join('') : s.slice(1, 7); return parseInt(h, 16); }
  const m = s.match(/\d+/g);
  return m ? (+m[0] << 16) | (+m[1] << 8) | +m[2] : 0xC2412D;
};

export class CanvasRender {
  constructor(host) {
    this.kind = 'canvas'; this.max = 1200;
    this.cv = document.createElement('canvas');
    this.g = this.cv.getContext('2d');
    host.append(this.cv);
  }
  resize(w, h) { this.dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); }
  draw(F, v) {
    const g = this.g, d = this.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    if (!F.n) return;
    g.setTransform(v.s * d, 0, 0, v.s * d, v.tx * d, v.ty * d);
    let last = -1;
    for (let i = 0; i < F.n; i++) {
      const c = F.col[i];
      if (c !== last) { g.fillStyle = F.colStr[c]; last = c; }
      g.globalAlpha = F.a[i];
      const r = F.sz[i];
      g.fillRect(F.x[i] - r, F.y[i] - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
  destroy() { this.cv.remove(); }
}

export class PixiRender {
  static async create(host, w, h) {
    const PIXI = await loadPixi();
    if (!PIXI || !webglOk()) return null;
    const r = new PixiRender();
    r.kind = 'pixi'; r.max = 8000; r.PIXI = PIXI;
    const app = new PIXI.Application();
    try {
      await app.init({ width: w, height: h, backgroundAlpha: 0, antialias: false, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, preference: 'webgl', autoStart: false, sharedTicker: false });
    } catch (e) { try { app.destroy(); } catch (x) {} return null; }
    r.app = app;
    host.append(app.canvas);
    const dot = document.createElement('canvas');
    dot.width = dot.height = 16;
    const g = dot.getContext('2d');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(8, 8, 7.5, 0, 6.283); g.fill();
    r.tex = PIXI.Texture.from(dot);
    r.box = new PIXI.ParticleContainer({ dynamicProperties: { position: true, vertex: true, color: true, rotation: false, uvs: false } });
    app.stage.addChild(r.box);
    r.pool = [];
    return r;
  }
  resize(w, h) { this.app?.renderer.resize(w, h); }
  draw(F, v) {
    const kids = this.box.particleChildren, P = this.PIXI;
    while (this.pool.length < F.n) this.pool.push(new P.Particle({ texture: this.tex, anchorX: 0.5, anchorY: 0.5 }));
    if (kids.length !== F.n) {
      if (kids.length > F.n) kids.length = F.n;
      else for (let i = kids.length; i < F.n; i++) kids.push(this.pool[i]);
      this.box.update();
    }
    for (let i = 0; i < F.n; i++) {
      const p = kids[i], s = F.sz[i] / 8;
      p.x = F.x[i]; p.y = F.y[i]; p.scaleX = p.scaleY = s;
      if (p._ci !== F.col[i]) { p.tint = F.colNum[F.col[i]]; p._ci = F.col[i]; }
      if (p._a !== F.a[i]) { p.alpha = F.a[i]; p._a = F.a[i]; }
    }
    this.box.position.set(v.tx, v.ty);
    this.box.scale.set(v.s);
    this.app.renderer.render(this.app.stage);
  }
  destroy() {
    try { this.app.destroy({ removeView: true }, { children: true }); } catch (e) {}
    this.pool = [];
  }
}

export { hexNum };
