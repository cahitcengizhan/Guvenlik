// Gerçek olay küçük animasyonları · 10.3 (Hijacking, Zero-Day, Memory / Buffer). İmza: mini(svg, tl, labels).
import { esc } from '../core/util.js';

const put = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
const txt = (x, y, s, t, cls = '', a = 'middle', w = 600) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" class="${cls}">${esc(t)}</text>`;
const hide = el => { el.style.opacity = 0; return el; };
export const MINIS3 = {
  // Linus Tech Tips 2023: kanal sayfasına Cookie kartı uçar, kanal ele geçirilir.
  channel(svg, tl) {
    put(svg, `<rect class="tube" x="40" y="80" width="320" height="230" rx="14"/><circle class="ic-b" cx="110" cy="150" r="34"/>${txt(160, 145, 20, 'Kanal', '', 'start', 700)}${txt(160, 172, 15, '15 milyon abone', 't-mute', 'start')}`);
    const c = put(svg, `<g><rect class="stuff--no" x="-60" y="240" width="120" height="40" rx="8"/>${txt(0, 266, 15, 'Cookie', 't-m', 'middle', 700)}</g>`);
    const st = hide(put(svg, `<g><rect class="page is-bad" x="70" y="210" width="260" height="70" rx="10"/>${txt(200, 252, 18, 'ele geçirildi', 't-atk', 'middle', 700)}</g>`));
    tl.fromTo(c, { x: 0 }, { x: 200, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, 0.2).to(c, { opacity: 0, duration: 0.2 }, 1).to(st, { opacity: 1, duration: 0.3 }, 1.1);
  },
  // Heartbleed 2014: "kedi (4 bayt) · uzunluk: 64"; sunucu belleğinden 64 kutu kırmızı yanıp geri gönderilir.
  heartbleed(svg, tl, lb) {
    put(svg, txt(200, 50, 16, lb.req || '', 't-m', 'middle', 700));
    const boxes = [];
    for (let i = 0; i < 64; i++) boxes.push(put(svg, `<rect class="cell cell--buf" x="${40 + (i % 16) * 20}" y="${80 + Math.floor(i / 16) * 24}" width="17" height="20" rx="3"/>`));
    boxes.forEach((b, i) => tl.to(b, { attr: { class: i < 4 ? 'cell cell--buf is-ok' : 'cell is-hit' }, duration: 0.01 }, 0.3 + i * 0.02));
    (lb.leaks || []).forEach((l, i) => { const t = hide(put(svg, txt(200, 240 + i * 34, 16, l, 't-m t-atk', 'middle', 700))); tl.to(t, { opacity: 1, duration: 0.2 }, 1.7 + i * 0.25); });
  },
};
