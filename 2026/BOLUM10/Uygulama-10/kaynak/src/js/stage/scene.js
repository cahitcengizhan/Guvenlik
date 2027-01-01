// SVG sahne (v2'deki Scene). Katmanlar: z0 ızgara (CSS) · z1 flood · z2 SVG (kablolar, düğümler, efektler) ve
// paket canvas'ı · z4 HTML üst katman (balon, büyüteç). Kamera z1 ve z2'ye aynı matrisle uygulanır.
// Sahne tanımı (scenes/*.js): { label, layout, radius?, state(), render(sc), paint(sc, st) }.
import { addTicker } from '../core/engine.js';
import { on } from '../core/bus.js';
import { Camera } from './camera.js';
import { Packets } from './packets.js';
import { Fx } from './effects.js';
import { Mag } from './magnifier.js';
import { Balloon } from './balloon.js';
import { Flood } from './flood.js';

export const VW = 1280, VH = 720;

const DEFS = `<defs>
  <filter id="fx-rgb" x="-30%" y="-30%" width="160%" height="160%">
    <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>
    <feOffset in="r" dx="-5" result="r2"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb"/>
    <feOffset in="gb" dx="4" result="gb2"/>
    <feBlend in="r2" in2="gb2" mode="screen"/>
  </filter>
  <radialGradient id="fx-halo-atk"><stop offset="0" stop-color="var(--atk)" stop-opacity=".42"/><stop offset="1" stop-color="var(--atk)" stop-opacity="0"/></radialGradient>
  <radialGradient id="fx-halo-def"><stop offset="0" stop-color="var(--def)" stop-opacity=".36"/><stop offset="1" stop-color="var(--def)" stop-opacity="0"/></radialGradient>
</defs>`;

export class Scene {
  constructor(host, def, opts = {}) {
    this.host = host; this.def = def; this.opts = opts; this.mode = opts.mode || 'story'; this.seed = opts.seed || def.id || 'sc';
    this.W = def.w || VW; this.H = def.h || VH;
    this.n = { ...def.layout };
    this.st = Object.assign({ say: -1, mag: 0, beat: 0 }, def.state ? def.state(opts) : {});
    this.binds = []; this.ev = {}; this.cols = {}; this.says = [];
    host.classList.add('scene');
    host.innerHTML = `<div class="scene__layers">
        <div class="scene__flood" aria-hidden="true"></div>
        <svg class="scene__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.W} ${this.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${def.label || 'Sahne'}">${DEFS}<g class="scene__base"></g><g class="scene__fx"></g></svg>
        <canvas class="scene__pk" aria-hidden="true"></canvas>
      </div>
      <div class="scene__edge" aria-hidden="true"></div>
      <div class="scene__over"></div>`;
    this.layers = host.querySelector('.scene__layers');
    this.floodHost = host.querySelector('.scene__flood');
    this.svg = host.querySelector('svg');
    this.base = host.querySelector('.scene__base');
    this.fxg = host.querySelector('.scene__fx');
    this.edge = host.querySelector('.scene__edge');
    this.over = host.querySelector('.scene__over');
    this.cam = new Camera(this);
    this.view = this.mapping();
    this.pk = new Packets(this, host.querySelector('.scene__pk'));
    this.fx = new Fx(this);
    this.mag = new Mag(this);
    this.balloon = new Balloon(this);
    this.base.innerHTML = def.render(this);
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(host);
    this.offPrefs = on('prefs', () => { this.cols = {}; this.pk.dirty = true; this.flood?.recolor?.(); });
    this.offTick = addTicker((sdt, dt) => this.tick(sdt, dt));
    this.paint();
  }

  // Sahne birimi ↔ piksel (viewBox "meet" yerleşimi).
  mapping() {
    const c = this.cam, w = this.host.clientWidth || this.W, h = this.host.clientHeight || this.H;
    const s = Math.min(w / c.w, h / c.h), ox = (w - c.w * s) / 2, oy = (h - c.h * s) / 2;
    return { s, tx: ox - c.x * s, ty: oy - c.y * s, w, h };
  }
  toPx([x, y]) { const v = this.view; return [v.tx + x * v.s, v.ty + y * v.s]; }
  fromPx(cx, cy) {
    const r = this.host.getBoundingClientRect(), v = this.view;
    return [(cx - r.left - v.tx) / v.s, (cy - r.top - v.ty) / v.s];
  }

  fit() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.pk.resize(w, h);
    this.flood?.resize(w, h);
    this.cam.apply();
    this.mag.place();
  }

  p(id) { return Array.isArray(id) ? id : this.n[id] || [this.W / 2, this.H / 2]; }
  node(id) { return this.base.querySelector(`[data-n="${id}"]`); }
  q(sel) { return this.svg.querySelector(sel); }
  qa(sel) { return [...this.svg.querySelectorAll(sel)]; }

  // Renkler CSS değişkenlerinden okunur (tema değişince önbellek boşalır).
  color(name) {
    if (!this.cols[name]) {
      const key = name === 'mute' ? 's-mute' : name;
      this.cols[name] = getComputedStyle(this.host).getPropertyValue('--' + key).trim() || '#888';
    }
    return this.cols[name];
  }
  flashEl(kind) {
    let el = this.host.querySelector('.scene__flash--' + kind);
    if (!el) { el = document.createElement('div'); el.className = 'scene__flash scene__flash--' + kind; el.setAttribute('aria-hidden', 'true'); this.host.append(el); }
    return el;
  }

  // paint(): sahne durumunu (st) DOM'a yazar. Zaman çizgisi her güncellemede ve her atlamadan sonra çağırır.
  bind(fn) { this.binds.push(fn); }
  paint() {
    this.cam.apply();
    try { this.def.paint?.(this, this.st); } catch (e) { console.error(e); }
    for (const f of this.binds) f();
    this.balloon.sync();
    this.mag.sync();
    this.flood?.sync?.(this.st);
    this.pk.dirty = true;
  }
  rebuild() { this.base.innerHTML = this.def.render(this); this.paint(); }

  // Flood akışları sahne durumundan istenir: { id: spec | null }. Katman ilk akışta kurulur.
  streams(map) {
    if (!this.flood) {
      if (!Object.values(map).some(Boolean)) return;
      this.flood = new Flood(this);
    }
    this.flood.want(map);
  }

  on(ev, fn) { (this.ev[ev] = this.ev[ev] || []).push(fn); }
  emit(ev, x) { (this.ev[ev] || []).forEach(f => { try { f(x); } catch (e) { console.error(e); } }); }

  tick(sdt, dt) {
    if (!this.host.isConnected) return;
    this.onTick?.(sdt, dt);
    this.flood?.tick(this.mode === 'lab' ? sdt : dt, dt);
    this.pk.tick(this.mode === 'lab' ? sdt : 0, dt);
  }

  destroy() {
    this.offTick(); this.offPrefs(); this.ro.disconnect();
    this.mag.close();
    this.pk.clearFree();
    try { this.flood?.destroy(); } catch (e) {}
    this.flood = null;
    window.gsap?.killTweensOf(this.cam);
  }
}
