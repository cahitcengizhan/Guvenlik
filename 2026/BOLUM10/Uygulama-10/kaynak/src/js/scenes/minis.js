// Gerçek olay kartlarının küçük animasyonları (V3_ICERIK.md "Mini animasyon"). Her biri SVG çizer ve
// kendi zaman çizgisine animasyon ekler: mini(svg, tl, labels). Kart açılınca oynar, geri gelince son hâlde görünür.
import { esc, mulberry32 } from '../core/util.js';
import { MINIS2 } from './minis-102.js';
import { MINIS3 } from './minis-103.js';
import { MINIS_OLAY } from './minis-olay.js';

const NS = 'http://www.w3.org/2000/svg';
const put = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
const txt = (x, y, s, t, cls = '', a = 'middle', w = 600) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" class="${cls}">${esc(t)}</text>`;
export const VIEW = '0 0 400 400';
// Haritalı mini (WannaCry) 4:3 görsel kutusunu doldurur (lab.css .incident__visual.is-map).
export const VIEWS = { wannacry: '0 0 533 400' };

export const MINIS = {
  // GitHub 2018: hat tüpü dolar; zaman çizgisinde 10. dakikada kalkan kapanır, tüp boşalır.
  github(svg, tl) {
    put(svg, `<rect class="tube" x="150" y="40" width="100" height="250" rx="22"/>`);
    const fill = put(svg, `<rect class="tube__v" x="150" y="290" width="100" height="0" rx="22"/>`);
    put(svg, `<path class="axis" d="M40 340 H360"/>${txt(40, 370, 15, '0 dk', 't-mute', 'start')}${txt(253, 370, 15, '10 dk', 't-mute')}${txt(360, 370, 15, '15 dk', 't-mute', 'end')}`);
    const mk = put(svg, `<circle class="axis__mk" cx="40" cy="340" r="9"/>`);
    const sh = put(svg, `<path class="fx-hex" d="M200 20 L318 88 L318 222 L200 290 L82 222 L82 88 Z" style="opacity:0"/>`);
    sh.style.strokeDasharray = 820; sh.style.strokeDashoffset = 820;
    tl.to(mk, { attr: { cx: 253 }, duration: 2.2, ease: 'none' }, 0.2)
      .to(fill, { attr: { y: 40, height: 250 }, duration: 1.4, ease: 'power2.in' }, 0.2)
      .to(sh, { opacity: 1, strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, 2.4)
      .to(fill, { attr: { y: 250, height: 40 }, duration: 0.9, ease: 'power2.out' }, 2.8)
      .to(mk, { attr: { cx: 360 }, duration: 1, ease: 'none' }, 2.4);
  },
  // Panix 1996: eski tip terminalde SYN_RECV satırları akarak ekranı doldurur.
  synrecv(svg, tl) {
    put(svg, `<rect class="crt" x="20" y="30" width="360" height="330" rx="14"/>`);
    const r = mulberry32(1996);
    for (let i = 0; i < 13; i++) {
      const ip = `203.0.113.${1 + Math.floor(r() * 250)}:${1024 + Math.floor(r() * 60000)}`;
      const line = put(svg, txt(38, 62 + i * 23, 14, `SYN_RECV  ${ip}`, 'crt__t t-m', 'start', 500));
      line.style.opacity = 0;
      tl.to(line, { opacity: 1, duration: 0.05 }, 0.2 + i * 0.16);
    }
  },
};

Object.assign(MINIS, MINIS2, MINIS3, MINIS_OLAY);

export function miniSvg(name, labels) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', VIEWS[name] || VIEW);
  svg.setAttribute('class', 'mini');
  svg.setAttribute('aria-hidden', 'true');
  const tl = window.gsap.timeline({ paused: true });
  try { MINIS[name]?.(svg, tl, labels || {}); } catch (e) { console.error(e); }
  return { svg, tl };
}
