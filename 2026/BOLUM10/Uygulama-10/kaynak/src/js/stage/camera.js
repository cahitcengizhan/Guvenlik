// Kamera: SVG viewBox'ı GSAP ile animasyonlanır; paket ve flood katmanları aynı dönüşümü kullanır.
// cam: 'all' | { to: düğüm | [x, y] | [düğüm, düğüm…], zoom }. Yakınlaşma en fazla 2,4×.
import { RM } from '../core/motion.js';
import { clamp } from './geom.js';

export const CAM_DUR = 0.9;

export class Camera {
  constructor(sc) {
    this.sc = sc;
    this.x = 0; this.y = 0; this.w = sc.W; this.h = sc.H;
  }

  apply() {
    const sc = this.sc;
    sc.svg.setAttribute('viewBox', `${this.x.toFixed(2)} ${this.y.toFixed(2)} ${this.w.toFixed(2)} ${this.h.toFixed(2)}`);
    sc.view = sc.mapping();
    sc.pk.dirty = true;
    sc.balloon?.place();
  }

  // Hedefin viewBox'ı.
  frame(cam) {
    const { W, H } = this.sc;
    if (!cam || cam === 'all') return { x: 0, y: 0, w: W, h: H };
    let cx, cy, z = cam.zoom || 1.6;
    const to = cam.to;
    if (Array.isArray(to) && typeof to[0] === 'string') {
      const pts = to.map(id => this.sc.p(id));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const pad = cam.pad ?? 150;
      const bw = Math.max(...xs) - Math.min(...xs) + pad * 2, bh = Math.max(...ys) - Math.min(...ys) + pad * 2;
      cx = (Math.max(...xs) + Math.min(...xs)) / 2; cy = (Math.max(...ys) + Math.min(...ys)) / 2;
      z = Math.min(cam.zoom || 2.4, W / bw, H / bh);
    } else {
      [cx, cy] = this.sc.p(to);
    }
    z = Math.min(2.4, Math.max(0.5, z));
    const w = W / z, h = H / z;
    // Yakınlaşmada sahne dışına taşma; uzaklaşmada (z < 1) merkezde kal.
    const x = z >= 1 ? clamp(cx - w / 2, 0, W - w) : cx - w / 2;
    const y = z >= 1 ? clamp(cy - h / 2, 0, H - h) : cy - h / 2;
    return { x, y, w, h };
  }

  set(cam) { Object.assign(this, this.frame(cam)); this.apply(); }

  // Zaman çizgisine kamera hareketi ekler; süresini döndürür. Hareketi azalt açıksa kamera kıpırdamaz.
  tween(tl, cam, at) {
    if (RM.on || cam === undefined) return 0;
    const f = this.frame(cam);
    tl.to(this, { ...f, duration: CAM_DUR, ease: 'power2.inOut', onUpdate: () => this.apply() }, at);
    return CAM_DUR;
  }
}
