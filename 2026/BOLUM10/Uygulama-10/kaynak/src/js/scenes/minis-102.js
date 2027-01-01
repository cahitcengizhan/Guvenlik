// Gerçek olay küçük animasyonları · 10.2 (DNS, ARP, Password, Replay). İmza: mini(svg, tl, labels).
import { esc, mulberry32 } from '../core/util.js';

const put = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
const txt = (x, y, s, t, cls = '', a = 'middle', w = 600) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" class="${cls}">${esc(t)}</text>`;
const hide = el => { el.style.opacity = 0; return el; };

export const MINIS2 = {
  // Kaminsky 2008: var olmayan alt alan adlarıyla yarış tekrar tekrar başlar.
  race(svg, tl) {
    put(svg, `<rect class="crt" x="20" y="40" width="360" height="320" rx="14"/>`);
    const r = mulberry32(2008);
    for (let i = 0; i < 11; i++) {
      const line = hide(put(svg, txt(40, 76 + i * 26, 14, `${Math.floor(r() * 90000) + 10000}.ornekbanka.com ?`, 'crt__t t-m', 'start', 500)));
      tl.to(line, { opacity: 1, duration: 0.05 }, 0.15 + i * 0.15);
    }
  },
  // SSL stripping 2009: https:// → http://, kilit kaybolur; HSTS kalkanı gelir, kilit geri döner.
  strip(svg, tl) {
    put(svg, `<rect class="addr" x="30" y="150" width="340" height="56" rx="28"/>`);
    const lock = put(svg, `<g><rect class="lock__b" x="52" y="172" width="22" height="18" rx="4"/><path class="lock__s" style="stroke-width:4" d="M56 174 v-6 a7 7 0 0 1 14 0 v6"/></g>`);
    const a = put(svg, txt(90, 186, 20, 'https://ornekbanka.com', 't-m', 'start', 700));
    const b = hide(put(svg, txt(90, 186, 20, 'http://ornekbanka.com', 't-m t-atk', 'start', 700)));
    const sh = hide(put(svg, `<g><path class="fx-hex" d="M200 230 L262 266 L262 338 L200 374 L138 338 L138 266 Z"/>${txt(200, 312, 22, 'HSTS', '', 'middle', 700)}</g>`));
    tl.to(a, { opacity: 0, duration: 0.2 }, 0.5).to(b, { opacity: 1, duration: 0.2 }, 0.5).to(lock, { opacity: 0, duration: 0.4 }, 0.6)
      .to(sh, { opacity: 1, duration: 0.4 }, 1.6).to(b, { opacity: 0, duration: 0.2 }, 2).to(a, { opacity: 1, duration: 0.2 }, 2).to(lock, { opacity: 1, duration: 0.3 }, 2.1);
  },
  // RockYou 2009: düz metin parolalar veritabanından akar.
  leak(svg, tl) {
    put(svg, `<path class="ic-b" d="M110 70 v170 c0 18 40 30 90 30 s90 -12 90 -30 v-170"/><ellipse class="ic-b2" cx="200" cy="70" rx="90" ry="30"/>`);
    ['123456', 'password', 'iloveyou', 'princess', 'rockyou', 'abc123'].forEach((w, i) => {
      const t = hide(put(svg, txt(200, 300, 16, w, 't-m t-atk', 'middle', 700)));
      tl.fromTo(t, { opacity: 0, attr: { y: 250 } }, { opacity: 1, attr: { y: 300 + i * 14 }, duration: 0.4, immediateRender: false }, 0.2 + i * 0.25);
    });
  },
  // Microsoft 2024: NTLM kilidi söner, Kerberos bileti ışıyarak yerine geçer.
  ticket(svg, tl) {
    const n = put(svg, `<g><rect class="lock__b" style="fill:var(--s-mute)" x="140" y="160" width="120" height="100" rx="14"/><path class="lock__s" d="M165 165 v-30 a35 35 0 0 1 70 0 v30"/>${txt(200, 225, 22, 'NTLM', '', 'middle', 700)}</g>`);
    const k = hide(put(svg, `<g><rect class="ticket" x="90" y="160" width="220" height="100" rx="14"/>${txt(200, 220, 24, 'Kerberos', '', 'middle', 700)}</g>`));
    tl.to(n, { opacity: 0, duration: 0.6 }, 0.5).to(k, { opacity: 1, duration: 0.6 }, 1);
  },
};
