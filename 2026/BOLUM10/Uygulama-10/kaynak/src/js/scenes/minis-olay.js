// Gerçek olay sayfalarının yeniden çizilmiş görselleri (V3_3 § 3.3). Haber ya da kişi fotoğrafı yok; gerçek logolar ve
// arayüzler kopyalanmaz. İmza: mini(svg, tl, labels); görünüm 400×400. Kart açılınca oynar, geri gelince son hâlde.
import { esc, mulberry32 } from '../core/util.js';
import { worldMap, onLand } from '../stage/worldmap.js';

const put = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
const txt = (x, y, s, t, cls = '', a = 'middle', w = 600) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" class="${cls}">${esc(t)}</text>`;
const hide = el => { el.style.opacity = 0; return el; };
const draw = (tl, el, at, dur) => { const n = el.getTotalLength?.() || 600; el.style.strokeDasharray = n; el.style.strokeDashoffset = n; tl.to(el, { strokeDashoffset: 0, duration: dur, ease: 'none' }, at); };

export const MINIS_OLAY = {
  // GitHub, 28 Şubat 2018: bit/sn zaman serisi; 17:21'de dik yükseliş, 1,35 Tbps tepe, 17:26'da Akamai'ye yönlendirme,
  // düşüş ve 18:00 sonrası ≈ 400 Gbps ikinci tepe.
  ghts(svg, tl) {
    const X = m => 50 + (m / 90) * 330, Y = v => 330 - (v / 1.5) * 260;
    put(svg, `<path class="axis" d="M50 330 H380 M50 330 V60"/>` + [0, 30, 60, 90].map(m => txt(X(m), 352, 13, ['17:00', '17:30', '18:00', '18:30'][m / 30], 't-mute')).join('') +
      txt(56, 52, 13, 'Tbps', 't-mute', 'start') + txt(380, 378, 13, 'saat (UTC)', 't-mute', 'end'));
    const pts = [[0, 0.02], [20, 0.02], [21, 1.35], [23, 1.2], [26, 1], [28, 0.3], [30, 0.05], [58, 0.05], [62, 0.4], [66, 0.25], [72, 0.05], [90, 0.03]];
    const line = put(svg, `<path class="ts-line" d="M${pts.map(([m, v]) => `${X(m).toFixed(1)} ${Y(v).toFixed(1)}`).join(' L')}"/>`);
    const mk = hide(put(svg, `<path class="ts-mark" d="M${X(26)} 70 V330"/>`));
    const l1 = hide(put(svg, txt(X(21) + 10, Y(1.35) + 4, 14, '1,35 Tbps', 't-m t-atk', 'start', 700)));
    const l2 = hide(put(svg, txt(X(26) + 8, 120, 13, '17:26 Akamai’ye yönlendirildi', 't-def', 'start', 700)));
    const l3 = hide(put(svg, txt(X(62), Y(0.4) - 12, 13, '≈ 400 Gbps', 't-m t-atk', 'middle', 700)));
    draw(tl, line, 0.2, 2.2);
    tl.to(l1, { opacity: 1, duration: 0.2 }, 0.75).to(mk, { opacity: 1, duration: 0.2 }, 0.95).to(l2, { opacity: 1, duration: 0.2 }, 1.05).to(l3, { opacity: 1, duration: 0.2 }, 1.85);
  },
  // RockYou, 2009: en yaygın 5 parola. Yalnızca bilinen sayılar yazılır; diğer ikisi sırayla, sayısız.
  rockyou(svg, tl) {
    const rows = [['123456', 1, '290.731'], ['12345', 0.27, ''], ['123456789', 0.26, ''], ['Password', 0.213, '61.958'], ['iloveyou', 0.178, '51.622']];
    rows.forEach(([w, f, n], i) => {
      const y = 50 + i * 62;
      put(svg, txt(120, y + 22, 15, w, 't-m', 'end', 700));
      const b = put(svg, `<rect class="bar__v${i ? '' : ' is-full'}" x="132" y="${y}" width="0" height="30" rx="6"/>`);
      tl.to(b, { attr: { width: Math.max(8, 220 * f) }, duration: 0.6, ease: 'power2.out' }, 0.2 + i * 0.15);
      if (n) tl.to(hide(put(svg, txt(140 + Math.max(8, 220 * f), y + 21, 13, n, 't-m', 'start', 700))), { opacity: 1, duration: 0.2 }, 0.7 + i * 0.15);
    });
    put(svg, txt(200, 384, 12, 'Kaynak: Imperva, 2010', 't-mute'));
  },
  // Linus Tech Tips, 23 Mart 2023: "PDF" ekinin gerçek uzantısı .scr; Cookie kartı saldırgana uçar, parola sorulmaz.
  ltt(svg, tl) {
    put(svg, `<rect class="panel-svg" x="14" y="14" width="372" height="126" rx="12"/>${txt(30, 42, 13, 'Konu: Sponsorluk teklifi', 't-m', 'start', 700)}` +
      `<rect class="crow" x="30" y="58" width="56" height="66" rx="6"/>${txt(58, 98, 13, 'PDF', 't-m', 'middle', 800)}` +
      txt(100, 86, 14, 'Sponsorluk teklifi.pdf', 't-m', 'start', 700));
    const ext = hide(put(svg, txt(100, 112, 14, 'gerçek uzantı: .scr', 't-atk', 'start', 800)));
    put(svg, `<rect class="panel-svg" x="14" y="176" width="190" height="150" rx="10"/>${txt(30, 202, 13, 'Çalışanın tarayıcısı', 't-mute', 'start', 700)}` +
      txt(30, 232, 12, 'oturum Cookie’si', 't-m', 'start') + `<rect class="crow" x="30" y="242" width="150" height="30" rx="6"/>`);
    put(svg, `<g transform="translate(322,250)"><path class="ic-b" d="M-22 -6c0-18 9-28 22-28s22 10 22 28z"/><rect class="ic-b" x="-32" y="0" width="64" height="24" rx="5"/></g>${txt(322, 300, 13, 'Saldırgan', 't-atk', 'middle', 700)}`);
    const card = put(svg, `<g class="ckcard"><rect x="0" y="0" width="64" height="26" rx="5"/><text x="32" y="18" font-size="12" font-weight="700" text-anchor="middle">Cookie</text></g>`);
    card.setAttribute('transform', 'translate(60,244)');
    const stamp = hide(put(svg, `<g transform="rotate(-8 250 370)"><rect class="stamp" x="150" y="350" width="200" height="38" rx="6"/>${txt(250, 376, 16, 'Parola sorulmadı', 't-atk', 'middle', 800)}</g>`));
    tl.to(ext, { opacity: 1, duration: 0.25 }, 0.4).to(card, { attr: { transform: 'translate(290,200)' }, duration: 1, ease: 'power1.inOut' }, 0.9).to(stamp, { opacity: 1, duration: 0.3 }, 2);
  },
  // WannaCry, 12 Mayıs 2017 (DUZELTME madde 3): ortak dünya haritası (stage/worldmap.js). Noktalar gerçek etki yoğunluğuna
  // kabaca uyar (en yoğun Avrupa, Rusya, Hindistan, Çin ve Doğu Asya; seyrek Amerika, Afrika, Avustralya) ve hepsi kıta
  // path'inin içinde seçilir. Üç dalgada belirir, sayaç 200.000+'da durur. İngiltere halkayla işaretli, ince çizgiyle
  // haritanın altındaki NHS kutusuna bağlı. Görünüm 533 × 400 (minis.js VIEWS); sağ alt köşe (x ≥ 352, y ≥ 264) olay
  // fotoğrafına bırakılır (incident.js, .iphoto--inset).
  wannacry(svg, tl) {
    const M = worldMap({ x: 6, y: 4, w: 521, h: 208 });
    put(svg, `<path class="land wc-land" d="${M.path}"/>`);
    const r = mulberry32(2017), waves = [[], [], []];
    // [enlem, boylam, ± enlem, ± boylam, nokta sayısı, dalga]
    const ZONES = [[50, 12, 9, 18, 16, 0], [56, 60, 6, 30, 10, 0], [22, 79, 9, 8, 9, 1], [32, 112, 10, 14, 12, 1], [36, 133, 4, 5, 4, 1],
      [40, -95, 9, 22, 4, 2], [-15, -55, 14, 10, 3, 2], [5, 20, 15, 14, 3, 2], [-27, 135, 6, 12, 2, 2]];
    for (const [la, lo, dla, dlo, n, w] of ZONES) {
      for (let k = 0, g = 0; k < n && g < 500; g++) {
        const lat = la + (r() * 2 - 1) * dla, lon = lo + (r() * 2 - 1) * dlo;
        if (!onLand(lat, lon)) continue;
        k++;
        const [x, y] = M.project(lat, lon);
        waves[w].push(hide(put(svg, `<circle class="pulse" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`)));
      }
    }
    const [ux, uy] = M.project(53.5, -2), B = { x: 6, y: 246, w: 330, h: 136 };
    const ring = hide(put(svg, `<circle class="uk-ring" cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="10"/>`));
    const link = hide(put(svg, `<path class="uk-link" d="M${ux.toFixed(1)} ${(uy + 10).toFixed(1)} V${B.y}"/>`));
    const cnt = put(svg, txt(527, 236, 20, '0', 't-m t-atk wc-count', 'end', 700));
    put(svg, `<rect class="panel-svg wc-box" x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="10"/>${txt(B.x + 16, B.y + 28, 17, 'NHS (İngiltere)', 't-mute', 'start', 700)}`);
    const l1 = hide(put(svg, txt(B.x + 16, B.y + 62, 21, '81 / 236 kurum etkilendi', 't-m t-atk', 'start', 700)));
    const l2 = hide(put(svg, `<g>${txt(B.x + 16, B.y + 94, 18, '≈ 19.000 iptal edilen', 't-m', 'start', 600)}${txt(B.x + 16, B.y + 120, 18, 'randevu (tahmin)', 't-m', 'start', 600)}</g>`));
    const o = { v: 0 };
    const show = () => { const v = Math.round(o.v / 1000); cnt.textContent = o.v >= 200000 ? '200.000+ bilgisayar' : `${v ? v + '.000' : 0} bilgisayar`; };
    show();
    waves.forEach((dots, k) => {
      const at = 0.2 + k * 0.9;
      dots.forEach((d, i) => tl.to(d, { opacity: 1, duration: 0.15 }, at + i * 0.025));
      tl.to(o, { v: [70000, 150000, 200000][k], duration: 0.8, ease: 'none', onUpdate: show }, at);
    });
    tl.to(ring, { opacity: 1, duration: 0.3 }, 2.9).to(link, { opacity: 1, duration: 0.3 }, 3.1)
      .to(l1, { opacity: 1, duration: 0.3 }, 3.3).to(l2, { opacity: 1, duration: 0.3 }, 3.5);
  },
};
