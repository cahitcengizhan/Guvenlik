// Spoofing sahnesi (v2 seviye 8, kısaltılmış): saldırganın posta sunucusu → alıcı posta sunucusu → gelen kutusu;
// üstte DNS kutusu (SPF, DKIM, DMARC kayıtları). Etiketler içerik dosyasından (attack/defense.labels).
import { IC, T, W, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
const IN = { x: 820, y: 96, w: 420, h: 300 }, BODY = { x: 820, y: 440, w: 420, h: 236 };

export default {
  id: 'mail',
  label: 'E-posta sahteciliği sahnesi: saldırganın sunucusu, alıcı sunucu, DNS ve gelen kutusu',
  layout: { atk: [150, 300], rcv: [560, 300], dns: [560, 96], inbox: [1030, 230], body: [1030, 560], env: [160, 540], row1: [1030, 200], row2: [1030, 290] },
  radius: { rcv: 72, atk: 72 },
  state: () => ({ env: 0, row1: 0, body: 0, real: 0, p1: 0, p2: 0, ask: 0, rej: 0, row2: 0, seal: 0 }),

  render(sc) {
    const n = sc.n, L = lb(sc);
    const real = L.real || '', [ext, own] = L.parts || ['', ''];
    const head = real.slice(0, Math.max(0, real.length - ext.length - own.length - 2));
    const row = (k, y, name, addr, subj) => `<g id="row${k}" style="opacity:0"><rect class="mrow" x="${IN.x + 14}" y="${y - 30}" width="${IN.w - 28}" height="72" rx="10"/>` +
      T(IN.x + 30, y - 5, esc(name), { s: 18, w: 700, a: 'start' }) + T(IN.x + 30, y + 20, esc(subj), { s: 15, a: 'start', c: 't-mute' }) +
      T(IN.x + IN.w - 30, y - 5, esc(addr), { s: 14, a: 'end', c: 't-m t-mute' }) + '</g>';
    return W(sc, 'atk', 'rcv', 0) + W(sc, 'rcv', 'dns', 0, 'wire--thin') + W(sc, 'rcv', 'inbox', -0.05) +
      IC.mail('atk', ...n.atk, { label: 'Saldırganın', sub: 'posta sunucusu', mono: false, atk: true }) +
      IC.mail('rcv', ...n.rcv, { label: 'Alıcı sunucu', sub: 'ornekuni.edu.tr' }) +
      IC.records('dns', ...n.dns, { label: 'DNS', sub: 'SPF · DKIM · DMARC', mono: false, k: 1.2 }) +
      // Zarf kartı: From satırı daktiloyla yazılır.
      `<g id="env" style="opacity:0"><rect class="env" x="${n.env[0] - 130}" y="${n.env[1] - 62}" width="260" height="124" rx="10"/><path class="env__flap" d="M${n.env[0] - 130} ${n.env[1] - 62} L${n.env[0]} ${n.env[1] + 4} L${n.env[0] + 130} ${n.env[1] - 62}"/>` +
      T(n.env[0] - 116, n.env[1] + 34, 'From:', { s: 16, w: 700, a: 'start' }) + T(n.env[0] - 64, n.env[1] + 34, '', { s: 15, w: 600, a: 'start', c: 't-m t-atk', id: 'env-from' }) + '</g>' +
      // Gelen kutusu.
      `<rect class="panel-svg" x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" rx="14"/>` + T(IN.x + 20, IN.y + 34, 'Gelen kutusu', { s: 19, w: 700, a: 'start' }) +
      row(1, 196, L.name || '', L.from || '', L.subject || '') + row(2, 300, '', L.look || '', L.lookSubject || '') +
      `<g id="rej" style="opacity:0"><path class="strike" d="M${IN.x + 24} 196 H${IN.x + IN.w - 24}"/>${pill(IN.x + IN.w - 110, 160, L.bounced || '', 'atk', { s: 14 })}</g>` +
      `<g id="checks" style="opacity:0">${['SPF', 'DKIM', 'DMARC'].map((c, i) => pill(IN.x + 75 + i * 98, 352, `${c}: ${L.pass || 'pass'}`, 'def', { s: 13 })).join('')}${pill(IN.x + 340, 266, L.warn || '', 'warn', { s: 13 })}</g>` +
      // E-posta gövdesi: görünen bağlantı ve gerçek adres; alan adı sağdan sola.
      `<g id="body" style="opacity:0"><rect class="panel-svg" x="${BODY.x}" y="${BODY.y}" width="${BODY.w}" height="${BODY.h}" rx="14"/>` +
      T(BODY.x + 20, BODY.y + 40, 'Parolanı yenile:', { s: 17, a: 'start' }) +
      T(BODY.x + 20, BODY.y + 82, esc(L.shown || ''), { s: 19, w: 600, a: 'start', c: 'link-svg' }) +
      `<g id="real" style="opacity:0">${T(BODY.x + 20, BODY.y + 130, 'Gerçek adres', { s: 14, a: 'start', c: 't-mute' })}` +
      `<text x="${BODY.x + 20}" y="${BODY.y + 164}" font-size="18" font-weight="700" class="t-m">${esc(head)}.<tspan id="own" class="dom-part">${esc(own)}</tspan>.<tspan id="ext" class="dom-part">${esc(ext)}</tspan></text></g>` +
      `<g id="p1" style="opacity:0">${pill(BODY.x + BODY.w - 60, BODY.y + 206, ext, 'con', { s: 14 })}</g><g id="p2" style="opacity:0">${pill(BODY.x + BODY.w - 190, BODY.y + 206, own, 'atk', { s: 14 })}</g></g>` +
      `<g id="ask" style="opacity:0">${pill(n.rcv[0], n.rcv[1] - 120, L.ask || '', 'con', { s: 14 })}</g>` +
      `<g id="seal" style="opacity:0"><circle class="seal" cx="${n.rcv[0] + 92}" cy="${n.rcv[1] - 44}" r="22"/><path class="seal__x" d="M${n.rcv[0] + 82} ${n.rcv[1] - 54} l20 20 m0 -20 l-20 20"/></g>`;
  },

  paint(sc, st) {
    for (const k of ['env', 'row1', 'body', 'real', 'p1', 'p2', 'ask', 'rej', 'row2', 'seal']) {
      const e = sc.q('#' + k);
      if (e) e.style.opacity = st[k];
    }
    sc.q('#real')?.setAttribute('transform', `translate(0,${(1 - st.real) * -26})`);
    sc.q('#own')?.classList.toggle('is-atk', st.p2 > 0.5);
    sc.q('#ext')?.classList.toggle('is-con', st.p1 > 0.5);
    const r1 = sc.q('#row1 rect');
    if (r1) r1.classList.toggle('is-rej', st.rej > 0.5);
    sc.q('#checks').style.opacity = st.row2;
  },

  attack: {
    b1(sc, tl, at) {
      tl.to(sc.st, { env: 1, duration: 0.4 }, at);
      sc.fx.type(sc.q('#env-from'), lb(sc).from || '', tl, at + 0.4);
    },
    b2(sc, tl, at) {
      const h = { title: 'E-posta (SMTP)', f: [['From', lb(sc).from || ''], ['Gönderen sunucu', '203.0.113.66', 'saldırganın sunucusu'], ['Konu', lb(sc).subject || '']], note: 'From satırı serbest metindir; SMTP bunu doğrulamaz.' };
      sc.pk.add(tl, at, { from: 'atk', to: 'rcv', col: 'atk', shape: 'card', dur: 1100, hdr: h });
      sc.pk.add(tl, at + 1.15, { from: 'rcv', to: 'inbox', bend: -0.05, col: 'atk', shape: 'card', dur: 1000, hdr: h });
      tl.to(sc.st, { row1: 1, duration: 0.4 }, at + 2.15);
    },
    b3(sc, tl, at) {
      tl.to(sc.st, { body: 1, duration: 0.4 }, at);
      tl.to(sc.st, { real: 1, duration: 0.6, ease: 'power2.out' }, at + 0.8);
      tl.to(sc.st, { p1: 1, duration: 0.3 }, at + 1.7);
      tl.to(sc.st, { p2: 1, duration: 0.3 }, at + 2.4);
    },
  },

  defense: {
    b1(sc, tl, at) {
      const L = lb(sc);
      tl.to(sc.st, { ask: 1, duration: 0.3 }, at);
      sc.pk.add(tl, at + 0.4, { from: 'rcv', to: 'dns', col: 'con', label: 'SPF?', dur: 800 });
      sc.pk.add(tl, at + 1.3, { from: 'dns', to: 'rcv', col: 'con', label: 'v=spf1', dur: 800, hdr: { title: 'DNS · SPF kaydı', f: [['Alan adı', 'ornekuni.edu.tr'], ['İzinli sunucular', '192.0.2.25'], ['Gönderen', '203.0.113.66', 'listede yok']] } });
      tl.to(sc.st, { ask: 0, duration: 0.3 }, at + 2.1);
      sc.fx.pill('rcv', L.spf, 'atk', tl, at + 2.15, { dy: 112 });
    },
    b2(sc, tl, at) {
      tl.to(sc.st, { seal: 1, duration: 0.3 }, at + 0.2);
      sc.fx.pill('rcv', lb(sc).dkim, 'atk', tl, at + 0.6, { dy: 150 });
    },
    b3(sc, tl, at) {
      const L = lb(sc);
      sc.fx.pill('rcv', L.dmarc, 'con', tl, at, { dy: 188 });
      sc.fx.shield('rcv', '', tl, at + 0.2);
      sc.pk.add(tl, at + 0.5, { from: 'atk', to: 'rcv', col: 'atk', shape: 'card', dur: 1000, stopAt: 0.82, burst: 10 });
      sc.fx.pill('atk', L.bounced, 'atk', tl, at + 1.5, { dy: 112 });
      tl.to(sc.st, { rej: 1, duration: 0.3 }, at + 1.6);
    },
    b4(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'atk', to: 'rcv', col: 'warn', shape: 'card', dur: 900, hdr: { title: 'E-posta (SMTP)', f: [['From', lb(sc).look || ''], ['SPF · DKIM · DMARC', 'pass']], note: 'Alan adı benzer ama başka birine ait.' } });
      sc.pk.add(tl, at + 0.95, { from: 'rcv', to: 'inbox', bend: -0.05, col: 'warn', shape: 'card', dur: 900 });
      tl.to(sc.st, { row2: 1, duration: 0.4 }, at + 1.85);
    },
  },
};
