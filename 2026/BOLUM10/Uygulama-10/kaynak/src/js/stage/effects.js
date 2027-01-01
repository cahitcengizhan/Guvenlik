// Kritik an efektleri (V3_SPEC.md § 7.3): hit, shield, flash, shake, glitch, kelime hapı, sayaç, daktilo.
// tl verilirse efekt zaman çizgisine geri sarılabilir biçimde eklenir; verilmezse hemen oynar (Sen dene).
// Hareketi azalt açıkken glitch, shake ve flash kapanır; renk değişimi ve kelime kalır.
import { RM } from '../core/motion.js';
import { play } from '../core/sound.js';
import { pill } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
const hexPath = (x, y, r) => {
  let d = '';
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1); }
  return d + 'Z';
};

export class Fx {
  constructor(sc) { this.sc = sc; this.g = sc.fxg; this.marks = {}; }

  mark(id) { const k = String(id); return (this.marks[k] = this.marks[k] || { halos: [], pills: [] }); }

  // Kalıcı izleri (kırmızı hâle, kelime hapları) geri alınabilir biçimde söndürür: önlem devreye girince.
  heal(id, tl, at = 0, { pills = true } = {}) {
    const m = this.mark(id), node = this.sc.node(id);
    this.run(tl, at, (t, p) => {
      for (const h of m.halos) t.to(h, { opacity: 0, duration: 0.4 }, p);
      if (pills) for (const e of m.pills) t.to(e, { opacity: 0, duration: 0.3 }, p);
      if (node) t.to(node, { '--hit': 0, duration: 0.4 }, p);
    });
  }

  add(html) {
    const t = document.createElementNS(NS, 'g');
    t.innerHTML = html;
    const el = t.firstElementChild;
    this.g.append(el);
    return el;
  }

  // Zaman çizgisi yoksa geçici bir çizgi açılır; geçici öğeler sonunda silinir.
  run(tl, at, build, temp = []) {
    if (tl) { build(tl, at); return; }
    const t = window.gsap.timeline({ onComplete: () => temp.forEach(e => e.remove()) });
    build(t, 0);
  }

  r(id, o) { return o?.r || this.sc.def.radius?.[id] || 78; }

  // Kalıcı kelime hapı (düğümün üstünde). Sen dene'de 2 sn sonra söner.
  pill(id, word, col, tl, at = 0, o = {}) {
    const [x, y] = this.sc.p(id), dy = o.dy ?? -(this.r(id, o) + 30);
    const el = this.add(pill(x + (o.dx || 0), y + dy, word, col, { hidden: true }));
    if (tl) this.mark(id).pills.push(el);
    this.run(tl, at, (t, p) => {
      t.to(el, { opacity: 1, duration: 0.3 }, p);
      if (!tl) t.to(el, { opacity: 0, duration: 0.4 }, p + 2.2);
    }, [el]);
    return el;
  }

  jitter(id, tl, at) {
    const n = this.sc.node(id)?.querySelector('.shk');
    if (!n || RM.on) return;
    (tl || window.gsap).to(n, { x: 2, duration: 0.04, yoyo: true, repeat: 3, ease: 'none' }, tl ? at : undefined);
  }

  glitchNow(id) {
    if (RM.on) return;
    const n = this.sc.node(id)?.querySelector('.shk');
    if (!n) return;
    n.classList.remove('glitch'); void n.getBBox?.(); n.classList.add('glitch');
    setTimeout(() => n.classList.remove('glitch'), 380);
  }

  shakeNow(amount = 6) {
    if (RM.on) return;
    const a = Math.min(6, amount);
    window.gsap.fromTo(this.sc.layers, { x: 0 }, { keyframes: { x: [-a, a, -a * 0.6, a * 0.6, -a * 0.3, 0] }, duration: 0.4, ease: 'none', clearProps: 'transform' });
  }

  // Saldırı başarılı: düğüm kırmızı yanar, glitch, sahne kenarında kırmızı iç gölge, kelime hapı.
  hit(id, word, tl, at = 0, o = {}) {
    const [x, y] = this.sc.p(id), r = this.r(id, o), node = this.sc.node(id);
    const halo = this.add(`<circle class="fx-halo fx-halo--atk" cx="${x}" cy="${y}" r="${r * 1.05}" style="opacity:0"/>`);
    const edge = this.sc.edge;
    const temp = [halo];
    if (tl) this.mark(id).halos.push(halo);
    this.run(tl, at, (t, p) => {
      t.to(halo, { opacity: 1, duration: 0.25 }, p);
      if (node) t.to(node, { '--hit': 1, duration: 0.25 }, p);
      if (!RM.on && !o.quiet) {
        t.call(() => this.glitchNow(id), null, p);
        t.fromTo(edge, { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, p);
        t.to(edge, { opacity: 0, duration: 0.45 }, p + 0.15);
      }
      t.call(() => play('bad'), null, p);
      if (!tl) { t.to(halo, { opacity: 0, duration: 0.5 }, p + 1.6); if (node) t.to(node, { '--hit': 0, duration: 0.5 }, p + 1.6); }
    }, temp);
    if (word) this.pill(id, word, 'atk', tl, at + 0.1, o);
  }

  // Önlem devrede: yeşil altıgen kalkan kendini çizer (0,5 sn), dışa iki halka, kelime hapı.
  shield(id, word, tl, at = 0, o = {}) {
    const [x, y] = this.sc.p(id), r = this.r(id, o) * 1.12;
    const hex = this.add(`<path class="fx-hex" d="${hexPath(x, y + (o.dy0 || 0), r)}" style="opacity:0"/>`);
    const len = r * 6;
    hex.style.strokeDasharray = len; hex.style.strokeDashoffset = len;
    const waves = RM.on ? [] : [0, 1].map(() => this.add(`<circle class="fx-wave" cx="${x}" cy="${y}" r="${r * 0.8}" style="opacity:0"/>`));
    this.run(tl, at, (t, p) => {
      t.to(hex, { opacity: 1, duration: 0.05 }, p);
      t.to(hex, { strokeDashoffset: 0, duration: RM.on ? 0.05 : 0.5, ease: 'power2.out' }, p);
      waves.forEach((w, i) => {
        t.to(w, { opacity: 0.85, duration: 0.01 }, p + 0.2 + i * 0.22);
        t.to(w, { attr: { r: r * 1.9 }, opacity: 0, duration: 0.9, ease: 'power2.out' }, p + 0.21 + i * 0.22);
      });
      t.call(() => play('good'), null, p);
      if (!tl && !o.keep) t.to(hex, { opacity: 0, duration: 0.6 }, p + 2.4);
    }, [hex, ...waves]);
    if (word) this.pill(id, word, 'def', tl, at + 0.3, o);
    return hex;
  }

  // Bütün sahnede 0,2 sn renkli parlama (opaklık ≤ 0,18).
  flash(kind = 'def', tl, at = 0) {
    if (RM.on) return;
    const el = this.sc.flashEl(kind);
    this.run(tl, at, (t, p) => {
      t.fromTo(el, { opacity: 0 }, { opacity: 0.18, duration: 0.08, immediateRender: false }, p);
      t.to(el, { opacity: 0, duration: 0.14 }, p + 0.08);
    });
  }

  shake(amount = 6, tl, at = 0) {
    if (tl) tl.call(() => this.shakeNow(amount), null, at); else this.shakeNow(amount);
  }

  // Sayılar: 1,2 sn, power2.out. fmt(v) metni üretir. Zaman çizgisinde değer, sahnenin paint()'iyle yazılır
  // (geri sarmada onUpdate çağrılmadığı için).
  count(el, from, to, fmt, tl, at = 0, dur = 1.2) {
    const o = { v: from }, r = () => { el.textContent = fmt(o.v); };
    r();
    if (tl) { this.sc.bind(r); tl.to(o, { v: to, duration: RM.on ? 0.01 : dur, ease: 'power2.out' }, at); }
    else window.gsap.to(o, { v: to, duration: RM.on ? 0.01 : dur, ease: 'power2.out', onUpdate: r });
  }

  // Daktilo: 18 ms/karakter. from verilirse önce o metin silinir.
  type(el, text, tl, at = 0, from = '') {
    const o = { n: 0 }, steps = from.length + text.length;
    const r = () => {
      const n = Math.round(o.n);
      el.textContent = n < from.length ? from.slice(0, from.length - n) : text.slice(0, n - from.length);
    };
    r();
    const v = { n: steps, duration: RM.on ? 0.01 : steps * 0.018, ease: 'none' };
    if (tl) { this.sc.bind(r); tl.to(o, v, at); }
    else window.gsap.to(o, { ...v, onUpdate: r });
  }
}
