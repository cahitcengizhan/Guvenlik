// Anlatım balonu (z4): ilgili düğümün yanına iğnelenir, arka plan hafifçe kararır, düğüm vurgulanır.
// Hangi balonun görüneceği sahne durumundadır (st.say = beat sırası, -1 = yok); geri sarınca doğru balon döner.
// Metin balonu sahnedeki metinlerin, tablo satırlarının, sayaçların ve düğümlerin üstüne binmez (V3_2_DUZELTME.md § 3):
// iğnelendiği düğümün sağı, solu, üstü ve altı sırayla denenir; boş yer yoksa sahnenin altında ortalanmış şerit olur.
import { RM } from '../core/motion.js';

// Engel sayılan sahne öğeleri: metinler, düğümler (ikon + etiket), etiket hapları ve tablo satırları.
const BLOCK = 'text, .nd, .pill-svg, .crow, .frow, .hdr-row, .mrow, .urow, .cell';
// Sahnenin üstündeki, sahneye ait olmayan katmanlar (Sen dene rozeti, Adım düğmesi, sahne başlığı).
const CHROME = ':scope > .lab__badge, :scope > .lab__step, :scope > .scene__head';
// Numara rozeti yalnızca metinlerden ve haplardan kaçar (düğümün yanında durması gerekir).
const TEXTS = 'text, .pill-svg';
const PAD = 6;

const shown = el => !el.hidden && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
const area = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

export class Balloon {
  constructor(sc) {
    this.sc = sc; this.cur = -2; this.pin = null;
    this.spot = document.createElement('div');
    this.spot.className = 'spot';
    this.spot.hidden = true;
    this.el = document.createElement('p');
    this.el.className = 'balloon';
    this.el.setAttribute('role', 'status');
    this.el.hidden = true;
    // Sen dene balonu tıklanınca kapanır.
    this.el.addEventListener('click', () => { if (this.flashing) this.hide(); });
    sc.over.append(this.spot, this.el);
  }

  sync() {
    const k = this.sc.st.say ?? -1;
    if (k === this.cur && this.sc.says === this.curSays) return;
    this.cur = k; this.curSays = this.sc.says;
    const b = k >= 0 ? this.sc.says?.[k] : null;
    if (!b || !b.text) { this.el.hidden = true; this.spot.hidden = true; return; }
    // Panel modunda (saldırı ve önlem) metin paneldedir; sahnede yalnızca aktif adımın numarası düğümün yanında görünür.
    this.num = !!this.sc.opts.panel;
    this.el.textContent = this.num ? String(k + 1) : b.text;
    this.el.classList.toggle('balloon--num', this.num);
    this.el.classList.toggle('balloon--flash', !!this.flashing);
    this.pin = b.pin || null;
    this.el.hidden = this.num && !this.pin;
    this.spot.hidden = !this.pin || this.sc.mode === 'lab';
    this.layout();
    if (!RM.on && window.gsap) window.gsap.fromTo(this.el, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
  }

  // Sen dene: görev tamamlanınca çıkan kısa balon. 4 sn görünür, bir sonraki balonla değişir, tıklanınca kapanır.
  // Sahne değişirse (yeni satır, sayaç) ve balon artık bir metnin üstündeyse yeniden yerleşir.
  flash(text, pin, ms = 4000) {
    this.clear();
    this.flashing = true;
    this.sc.says = [{ text, pin }];
    this.cur = -2; this.sc.st.say = 0; this.sync();
    this.timer = setTimeout(() => this.hide(), ms);
    this.watch = setInterval(() => { if (!this.el.hidden && this.blocked()) this.layout(); }, 300);
  }
  hide() { this.clear(); this.sc.st.say = -1; this.sync(); }
  clear() { clearTimeout(this.timer); clearInterval(this.watch); cancelAnimationFrame(this.raf); this.raf = 0; this.flashing = false; }

  // Kamera her karede çağırır; ağır hesap kare başına bir kez yapılır.
  place() {
    if (this.el.hidden || this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.layout(); });
  }

  // Sahnedeki görünür metin öğelerinin kutuları (sahne kabına göre piksel).
  obstacles(sel = BLOCK) {
    const sc = this.sc, hr = sc.host.getBoundingClientRect(), out = [];
    const add = el => {
      if (!shown(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.right < hr.left || r.left > hr.right || r.bottom < hr.top || r.top > hr.bottom) return;
      out.push({ l: r.left - hr.left - PAD, t: r.top - hr.top - PAD, r: r.right - hr.left + PAD, b: r.bottom - hr.top + PAD });
    };
    sc.svg.querySelectorAll(sel).forEach(add);
    for (const el of sc.over.children) if (el !== this.el && el !== this.spot) add(el);
    sc.host.parentElement?.querySelectorAll(CHROME).forEach(add);
    // Paket katmanında (canvas) yükselen kelime hapları: DOM'da olmadıkları için kutuları sahne koordinatından hesaplanır.
    for (const f of sc.pk?.floats || []) {
      const hw = (f.text.length * 17 * 0.6 + 22) / 2, [x1, y1] = sc.toPx([f.x - hw, f.y - 40]), [x2, y2] = sc.toPx([f.x + hw, f.y + 16]);
      out.push({ l: x1 - PAD, t: y1 - PAD, r: x2 + PAD, b: y2 + PAD });
    }
    return out;
  }

  box() {
    const el = this.el, x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0;
    return { l: x, t: y, r: x + el.offsetWidth, b: y + el.offsetHeight };
  }
  blocked() { const b = this.box(); return this.obstacles().some(o => hit(b, o)); }

  layout() {
    if (this.el.hidden) return;
    const sc = this.sc, W = sc.host.clientWidth, H = sc.host.clientHeight, el = this.el;
    if (this.num) return this.placeNum(W, H);
    const pin = this.pin ? sc.toPx(sc.p(this.pin)) : null;
    if (pin) {
      const r = Math.max(60, 95 * (sc.view?.s || 1));
      this.spot.style.background = `radial-gradient(circle at ${pin[0]}px ${pin[1]}px, transparent 0, transparent ${r}px, var(--spot) ${r * 1.9}px)`;
    }
    const obs = this.obstacles(), M = 8;
    const fit = (x, y, w, h) => { x = Math.max(M, Math.min(W - w - M, x)); y = Math.max(M, Math.min(H - h - M, y)); return { l: x, t: y, r: x + w, b: y + h }; };
    const cost = b => obs.reduce((s, o) => s + area(b, o), 0);
    const put = (b, strip) => { el.classList.toggle('balloon--strip', strip); el.style.left = b.l + 'px'; el.style.top = b.t + 'px'; };
    const tries = [];

    el.classList.remove('balloon--strip');
    let w = el.offsetWidth, h = el.offsetHeight;
    if (pin) {
      // İğnelenen düğümün kutusu: düğüm varsa onun alanı, yoksa noktanın çevresi.
      const nd = sc.node(this.pin), hr = sc.host.getBoundingClientRect();
      const rr = nd && shown(nd) ? nd.getBoundingClientRect() : null;
      const k = 40 * (sc.view?.s || 1);
      const N = rr && rr.width ? { l: rr.left - hr.left, t: rr.top - hr.top, r: rr.right - hr.left, b: rr.bottom - hr.top } : { l: pin[0] - k, t: pin[1] - k, r: pin[0] + k, b: pin[1] + k };
      const g = Math.max(10, W * 0.015), cx = (N.l + N.r) / 2, cy = (N.t + N.b) / 2;
      const steps = [0, 1, -1, 2, -2, 3, -3, 4, -4];
      // Sırayla sağ, sol, üst, alt; her yönde düğüme dik eksende kaydırılarak boş alan aranır.
      const dirs = [
        s => [N.r + g, cy - h / 2 + s * h * 0.75],
        s => [N.l - g - w, cy - h / 2 + s * h * 0.75],
        s => [cx - w / 2 + s * w * 0.25, N.t - g - h],
        s => [cx - w / 2 + s * w * 0.25, N.b + g],
      ];
      for (const d of dirs) for (const s of steps) {
        const [x, y] = d(s), b = fit(x, y, w, h);
        if (hit(b, N)) continue;
        const c = cost(b);
        if (!c) return put(b, false);
        tries.push({ b, c, strip: false });
      }
    }
    // Boş yer yoksa: sahnenin alt kenarında ortalanmış şerit.
    el.classList.add('balloon--strip');
    w = el.offsetWidth; h = el.offsetHeight;
    const strip = fit((W - w) / 2, H - h - M, w, h), sc0 = cost(strip);
    if (!sc0) return put(strip, true);
    tries.push({ b: strip, c: sc0, strip: true });
    // Şerit de bir metnin üstündeyse sahnede (düğüme en yakın) boş bir yer aranır; o da yoksa en az örten yer.
    el.classList.remove('balloon--strip');
    w = el.offsetWidth; h = el.offsetHeight;
    const [ax, ay] = pin || [W / 2, H];
    const grid = [];
    for (let y = M; y <= H - h - M; y += Math.max(12, H / 24)) for (let x = M; x <= W - w - M; x += Math.max(12, W / 32)) grid.push({ l: x, t: y, r: x + w, b: y + h });
    grid.sort((a, b) => Math.hypot(a.l + w / 2 - ax, a.t + h / 2 - ay) - Math.hypot(b.l + w / 2 - ax, b.t + h / 2 - ay));
    const free = grid.find(b => !cost(b));
    if (free) return put(free, false);
    const best = tries.sort((a, b) => a.c - b.c)[0];
    put(best.b, best.strip);
  }

  // Numara rozeti düğümün sağ üstünde; orada bir metin varsa düğümün çevresindeki diğer köşeler denenir.
  placeNum(W, H) {
    const sc = this.sc, el = this.el, w = el.offsetWidth, h = el.offsetHeight;
    const [px, py] = sc.toPx(sc.p(this.pin));
    const r = 70 * (sc.view?.s || 1), obs = this.obstacles(TEXTS);
    const at = (dx, dy) => { const x = Math.max(4, Math.min(W - w - 4, px + dx)), y = Math.max(4, Math.min(H - h - 4, py + dy)); return { l: x, t: y, r: x + w, b: y + h }; };
    const spots = [];
    for (const k of [0.75, 1.2, 1.7]) spots.push(at(r * k, -r * k - h), at(-r * k - w, -r * k - h), at(r * k, r * k), at(-r * k - w, r * k), at(r * k * 1.2, -h / 2), at(-r * k * 1.2 - w, -h / 2), at(-w / 2, -r * k * 1.2 - h), at(-w / 2, r * k * 1.2));
    const b = spots.find(q => !obs.some(o => hit(q, o))) || spots[0];
    el.style.left = b.l + 'px';
    el.style.top = b.t + 'px';
    this.spot.style.background = `radial-gradient(circle at ${px}px ${py}px, transparent 0, transparent ${r * 1.3}px, var(--spot) ${r * 2.4}px)`;
  }
}
