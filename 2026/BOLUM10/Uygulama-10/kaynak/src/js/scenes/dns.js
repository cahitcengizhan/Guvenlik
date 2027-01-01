// DNS sahnesi (v2 seviye 7): kurban · DNS Resolver (önbellek tablosuyla) · yetkili sunucu · saldırgan; altta kurbanın
// tarayıcısı, sağ altta olasılık paneli. Durum: row önbellek satırı (0 boş, 1 doğru, 2 zehirli), page tarayıcı sayfası.
import { IC, T, W, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
export const REAL = '198.51.100.20', FAKE = '203.0.113.66';
const CACHE = { x: 380, y: 400, w: 290, h: 92 }, WEB = { x: 70, y: 470, w: 420, h: 220 }, PROB = { x: 760, y: 560, w: 440, h: 120 };

export const dhdr = {
  q: port => ({ title: 'DNS sorusu', f: [['Soru', 'ornekbanka.com A?'], ['TXID', '0x4F2A (gizli)'], ['Kaynak port', port ? 'rastgele (gizli)' : '53']] }),
  fake: tx => ({ title: 'DNS cevabı · sahte', f: [['Cevap', 'ornekbanka.com = ' + FAKE, 'sahte'], ['TXID', tx], ['İmza', 'yok']], note: 'Saldırgan doğru TXID’yi tahmin etmeye çalışıyor.' }),
  real: signed => ({ title: 'DNS cevabı · yetkili sunucu', f: [['Cevap', 'ornekbanka.com = ' + REAL], ['TXID', '0x4F2A'], ['İmza', signed ? 'DNSSEC · geçerli' : 'yok']] }),
};

export default {
  id: 'dns',
  label: 'DNS sahnesi: kurban, DNS Resolver ve önbelleği, yetkili sunucu, saldırgan ve kurbanın tarayıcısı',
  layout: { vic: [130, 230], res: [520, 230], auth: [1030, 120], atk: [1030, 400], web: [280, 580], prob: [980, 620], cache: [525, 446] },
  radius: { res: 80 },
  state: () => ({ row: 0, ttl: 300, page: 0, odds: 0, port: 0, tunnel: 0, sealed: 0, lock: 1, flood: 0 }),

  render(sc) {
    const n = sc.n, L = lb(sc);
    return W(sc, 'vic', 'res', 0, '', 'w-vr') + W(sc, 'res', 'auth', -0.05) + W(sc, 'atk', 'res', 0.05, 'wire--atk', 'w-ar') +
      `<path id="tunnel" class="tunnel" d="M${n.vic[0] + 60},${n.vic[1]} L${n.res[0] - 70},${n.res[1]}" style="opacity:0"/>` +
      IC.laptop('vic', ...n.vic, { label: 'Kurban', sub: '192.168.1.20' }) +
      IC.server('res', ...n.res, { label: 'DNS Resolver', sub: '192.0.2.53' }) +
      IC.server('auth', ...n.auth, { label: 'Yetkili sunucu', sub: 'ornekbanka.com' }) +
      IC.attacker('atk', ...n.atk, { sub: FAKE }) +
      // Önbellek tablosu.
      `<g><rect class="panel-svg" x="${CACHE.x}" y="${CACHE.y}" width="${CACHE.w}" height="${CACHE.h}" rx="10"/>${T(CACHE.x + 14, CACHE.y + 26, 'Önbellek', { s: 16, w: 700, a: 'start', c: 't-mute' })}` +
      `<rect id="row" class="crow" x="${CACHE.x + 10}" y="${CACHE.y + 38}" width="${CACHE.w - 20}" height="42" rx="7"/>` +
      `${T(CACHE.x + 22, CACHE.y + 65, '', { s: 14, w: 700, a: 'start', c: 't-m', id: 'row-t' })}${T(CACHE.x + CACHE.w - 18, CACHE.y + 26, '', { s: 14, a: 'end', c: 't-m t-mute', id: 'ttl' })}</g>` +
      // Sen dene: TTL 20 sn'ye kısaltıldı (V3_3 § 2 K4); not önbellek panelinin sağ altında.
      T(CACHE.x + CACHE.w, CACHE.y + CACHE.h + 20, '', { s: 13, a: 'end', c: 't-mute', id: 'ttl-note' }) +
      // Kurbanın tarayıcısı.
      `<g id="web"><rect class="panel-svg" x="${WEB.x}" y="${WEB.y}" width="${WEB.w}" height="${WEB.h}" rx="12"/><rect class="addr" x="${WEB.x + 14}" y="${WEB.y + 14}" width="${WEB.w - 28}" height="34" rx="17"/>` +
      `${T(WEB.x + 32, WEB.y + 37, esc(L.site || ''), { s: 16, w: 600, a: 'start', c: 't-m' })}<rect id="pg" class="page" x="${WEB.x + 14}" y="${WEB.y + 60}" width="${WEB.w - 28}" height="${WEB.h - 74}" rx="8"/>` +
      `${T(WEB.x + WEB.w / 2, WEB.y + 118, '', { s: 20, w: 700, id: 'pg-t' })}${T(WEB.x + WEB.w / 2, WEB.y + 150, '', { s: 14, c: 't-mute', id: 'pg-s' })}` +
      `<g id="pg-form" style="opacity:0"><rect class="field" x="${WEB.x + 110}" y="${WEB.y + 164}" width="200" height="24" rx="5"/></g></g>` +
      // Olasılık paneli (önlem).
      `<g id="prob" style="opacity:0"><rect class="panel-svg" x="${PROB.x}" y="${PROB.y}" width="${PROB.w}" height="${PROB.h}" rx="12"/>${T(PROB.x + 20, PROB.y + 32, 'Tutturma olasılığı', { s: 16, w: 700, a: 'start', c: 't-mute' })}` +
      `${T(PROB.x + 20, PROB.y + 80, '1 / 65.536', { s: 30, w: 700, a: 'start', c: 't-m', id: 'odds' })}${pill(PROB.x + PROB.w - 80, PROB.y + 32, L.port || 'port ????', 'con', { s: 14, id: 'port-lock' })}</g>` +
      `<g id="txlock">${pill(n.res[0] + 180, n.res[1] - 110, L.lock || 'TXID ????', 'con', { s: 15 })}</g>` +
      `<g id="tun-l" style="opacity:0">${pill((n.vic[0] + n.res[0]) / 2, n.vic[1] - 36, L.tunnel || '', 'def', { s: 15 })}</g>`;
  },

  paint(sc, st) {
    const row = sc.q('#row'), t = sc.q('#row-t');
    row.setAttribute('class', 'crow' + (st.row === 2 ? ' is-bad' : st.row === 1 ? ' is-ok' : ''));
    t.textContent = st.row ? `ornekbanka.com → ${st.row === 2 ? FAKE : REAL}` : '— boş —';
    sc.q('#ttl').textContent = st.row ? `TTL ${Math.round(st.ttl)}` : '';
    sc.q('#ttl-note').textContent = st.ttlNote ? 'TTL simülasyon için kısaltıldı' : '';
    const pg = sc.q('#pg'), L = lb(sc);
    pg.setAttribute('class', 'page' + (st.page === 2 ? ' is-bad' : st.page === 1 ? ' is-ok' : ''));
    sc.q('#pg-t').textContent = st.page === 2 ? 'Giriş yap' : st.page === 1 ? 'ornekbanka' : '';
    sc.q('#pg-s').textContent = st.page === 2 ? (L.where || '') : st.page === 1 ? `Bağlanılan sunucu: ${REAL}` : '';
    sc.q('#pg-s').setAttribute('class', st.page === 2 ? 't-atk' : 't-mute');
    sc.q('#pg-form').style.opacity = st.page ? 1 : 0;
    sc.q('#prob').style.opacity = st.odds > 0 ? 1 : 0;
    sc.q('#odds').textContent = st.odds >= 1 ? '1 / 4,3 milyar' : '1 / ' + Math.round(65536 + (4294967296 - 65536) * st.odds * st.odds).toLocaleString('tr-TR');
    sc.q('#port-lock').style.opacity = st.port;
    sc.q('#txlock').style.opacity = st.lock;
    sc.q('#tunnel').style.opacity = st.tunnel;
    sc.q('#tun-l').style.opacity = st.tunnel;
    sc.q('#w-ar')?.classList.toggle('is-hot', st.flood > 0);
    sc.streams({ fan: st.flood ? { from: 'atk', to: 'res', rate: st.flood, col: 'atk', size: 2, spread: 46, curve: 0.05, speed: 420, stopAt: st.sealed ? 0.88 : 0 } : null });
  },

  attack: {
    b1(sc, tl, at) {
      sc.pk.add(tl, at + 0.2, { from: 'res', to: 'auth', bend: -0.05, col: 'con', label: lb(sc).lock || 'TXID ????', dur: 1300, hdr: dhdr.q(false) });
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { flood: 900 }, at);
      for (let i = 0; i < 10; i++) {
        const tx = '0x' + (i + 1).toString(16).toUpperCase().padStart(4, '0');
        sc.pk.add(tl, at + 0.2 + i * 0.18, { from: 'atk', to: 'res', bend: -0.25 + i * 0.05, col: 'atk', label: i < 5 ? 'TXID ' + tx : '', dur: 1100, size: 0.85, jit: false, hdr: dhdr.fake(tx) });
      }
    },
    b3(sc, tl, at) {
      const L = lb(sc);
      sc.pk.add(tl, at + 0.2, { from: 'atk', to: 'res', col: 'atk', label: 'TXID 0x4F2A', dur: 1800, hdr: dhdr.fake('0x4F2A · eşleşti') });
      tl.set(sc.st, { row: 2, ttl: 300 }, at + 2);
      sc.fx.hit('res', L.poisoned, tl, at + 2);
      tl.to(sc.st, { ttl: 298, duration: 2, ease: 'none' }, at + 2);
      sc.pk.add(tl, at + 1.2, { from: 'auth', to: 'res', bend: 0.05, col: 'def', label: 'TXID 0x4F2A', dur: 1500, stopAt: 0.86, hdr: dhdr.real(false) });
      sc.fx.pill([sc.n.res[0] + 170, sc.n.res[1] - 40], L.late, 'mute', tl, at + 2.5, { dy: 0, s: 15 });
    },
    b4(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'vic', to: 'res', col: 'con', label: 'ornekbanka.com?', dur: 700 });
      sc.pk.add(tl, at + 0.75, { from: 'res', to: 'vic', col: 'atk', label: FAKE, dur: 700 });
      tl.set(sc.st, { page: 2 }, at + 1.5);
    },
  },

  defense: {
    b1(sc, tl, at) {
      tl.set(sc.st, { odds: 0.001 }, at);
      tl.to(sc.st, { port: 1, duration: 0.3 }, at + 0.2);
      tl.to(sc.st, { odds: 1, duration: 1.4, ease: 'power2.in' }, at + 0.4);
    },
    b2(sc, tl, at) {
      sc.fx.heal('res', tl, at);
      sc.fx.shield('res', lb(sc).dnssec, tl, at, { dy: 112 });
      tl.set(sc.st, { sealed: 1 }, at + 0.3);
      for (let i = 0; i < 5; i++) sc.pk.add(tl, at + 0.4 + i * 0.25, { from: 'atk', to: 'res', bend: -0.1 + i * 0.05, col: 'atk', dur: 900, stopAt: 0.85, burst: 8, size: 0.85 });
      sc.pk.add(tl, at + 0.6, { from: 'auth', to: 'res', bend: 0.05, col: 'def', label: lb(sc).signed || 'imzalı', dur: 1200, hdr: dhdr.real(true) });
      tl.set(sc.st, { row: 1, ttl: 300, page: 1 }, at + 1.8);
    },
    b3(sc, tl, at) { tl.to(sc.st, { tunnel: 1, duration: 0.6 }, at); },
  },
};
