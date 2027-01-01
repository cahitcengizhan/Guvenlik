// ARP Poisoning sahnesi (v2 seviye 2): kurban (sol üst) · Switch (orta, 4 port) · Router (sağ üst) · yazıcı ·
// saldırgan (sol alt). Kurbanın ARP tablosu, saldırganın ekranı ve altta kurbanın `arp -a` penceresi.
// Durum: poison (tablo zehirli), mitm (trafik saldırgandan geçiyor), scr saldırgan ekranı (0, 1 parola, 2 şifreli).
import { IC, T, W, G, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
export const MAC = { rtr: 'aa-aa-aa-11-22-01', atk: 'cc-cc-cc-33-44-66', prn: 'bb-bb-bb-55-66-30' };

export default {
  id: 'arp',
  label: 'ARP sahnesi: kurban, Switch, Router, yazıcı, saldırgan ve arp -a penceresi',
  layout: { vic: [150, 150], sw: [600, 330], rtr: [1050, 150], prn: [1050, 470], atk: [150, 500], p3: [624, 342], tbl: [190, 320], scr: [420, 640], cmd: [900, 650] },
  radius: { vic: 70, atk: 74, p3: 34, sw: 90 },
  state: () => ({ poison: 0, mitm: 0, scr: 0, rows: 0, dai: 0 }),

  render(sc) {
    const n = sc.n, L = lb(sc);
    const table = G('tbl', ...n.tbl, `<rect class="panel-svg" x="-150" y="-44" width="300" height="88" rx="10"/>` +
      T(-136, -18, 'ARP tablosu', { s: 15, w: 700, a: 'start', c: 't-mute' }) + `<rect id="trow" class="crow" x="-140" y="-6" width="280" height="40" rx="7"/>` +
      T(-128, 20, '192.168.1.1', { s: 15, w: 700, a: 'start', c: 't-m' }) + T(132, 20, MAC.rtr, { s: 14, a: 'end', c: 't-m', id: 'tmac' }), '', 1);
    const cmdRows = [['192.168.1.1', 'r1'], ['192.168.1.30', 'r2'], ['192.168.1.66', 'r3']];
    return W(sc, 'vic', 'sw', 0, '', 'w-v') + W(sc, 'rtr', 'sw', 0, '', 'w-r') + W(sc, 'prn', 'sw', 0) + W(sc, 'atk', 'sw', 0, '', 'w-a') +
      IC.laptop('vic', ...n.vic, { label: 'Kurban', sub: '192.168.1.10' }) +
      IC.sw('sw', ...n.sw, { ports: 4, sub: 'P1 · P2 · P3 · P4' }) +
      IC.router('rtr', ...n.rtr, { sub: '192.168.1.1' }) +
      IC.records('prn', ...n.prn, { label: 'Yazıcı', sub: '192.168.1.30', rows: 2 }) +
      IC.attacker('atk', ...n.atk, { sub: '192.168.1.66 · P3' }) + table +
      // Saldırganın ekranı.
      `<g><rect class="crt" x="${n.scr[0] - 150}" y="${n.scr[1] - 46}" width="300" height="92" rx="10"/>${T(n.scr[0] - 136, n.scr[1] - 20, 'Saldırganın ekranı', { s: 13, a: 'start', c: 'crt__t' })}` +
      `${T(n.scr[0] - 136, n.scr[1] + 12, '', { s: 16, w: 700, a: 'start', c: 't-m t-atk', id: 'scr-t' })}${T(n.scr[0] - 136, n.scr[1] + 34, '', { s: 12, a: 'start', c: 't-m crt__t', id: 'scr-s' })}</g>` +
      // arp -a penceresi (tanı komutu).
      `<g><rect class="crt" x="${n.cmd[0] - 200}" y="${n.cmd[1] - 62}" width="400" height="124" rx="10"/>${T(n.cmd[0] - 186, n.cmd[1] - 36, 'C:\\> arp -a', { s: 15, a: 'start', c: 't-m crt__t' })}` +
      cmdRows.map(([ip, id], i) => `<g id="${id}">${T(n.cmd[0] - 186, n.cmd[1] - 8 + i * 24, ip, { s: 15, a: 'start', c: 't-m crt__t' })}${T(n.cmd[0] + 186, n.cmd[1] - 8 + i * 24, '', { s: 15, a: 'end', c: 't-m crt__t', id: id + 'm' })}</g>`).join('') + '</g>' +
      `<g id="bytes" style="opacity:0">${pill(n.atk[0] + 160, n.atk[1] - 80, L.bytes || '', 'mute', { s: 14 })}</g>`;
  },

  paint(sc, st) {
    const L = lb(sc);
    sc.q('#tmac').textContent = st.poison ? MAC.atk : MAC.rtr;
    sc.q('#trow').setAttribute('class', 'crow' + (st.poison ? ' is-bad' : ''));
    const rm = { r1: st.poison ? MAC.atk : MAC.rtr, r2: MAC.prn, r3: MAC.atk };
    for (const [id, mac] of Object.entries(rm)) {
      sc.q('#' + id + 'm').textContent = mac;
      const bad = st.rows && st.poison && id !== 'r2';
      sc.q('#' + id).setAttribute('class', bad ? 'is-same' : '');
    }
    const t = sc.q('#scr-t'), s = sc.q('#scr-s');
    if (st.scr === 2) { t.textContent = L.unreadable || ''; s.textContent = L.seen || ''; t.setAttribute('class', 't-m crt__t'); }
    else if (st.scr === 1) { s.textContent = st.scrS || 'HTTP POST /giris'; t.setAttribute('class', 't-m t-atk'); }
    else { t.textContent = ''; s.textContent = ''; }
    sc.q('#w-a').classList.toggle('is-hot', st.mitm > 0);
    sc.q('#w-v').classList.toggle('is-hot', st.mitm > 0);
    sc.q('#bytes').style.opacity = st.scr === 2 ? 1 : 0;
  },

  attack: {
    b1(sc, tl, at) {
      for (let i = 0; i < 2; i++) {
        sc.pk.add(tl, at + i * 0.9, { from: 'vic', to: 'sw', col: 'def', dur: 600, label: i ? '' : 'IP paketi' });
        sc.pk.add(tl, at + i * 0.9 + 0.62, { from: 'sw', to: 'rtr', col: 'def', dur: 700 });
      }
    },
    b2(sc, tl, at) {
      const h = { title: 'ARP cevabı · sahte', f: [['Söylenen', '192.168.1.1 = ' + MAC.atk, 'sahte'], ['Gönderen port', 'P3 (saldırgan)'], ['Sorulmuş mu?', 'hayır']] };
      sc.pk.add(tl, at, { from: 'atk', to: 'sw', col: 'atk', shape: 'diamond', label: 'ARP cevabı', dur: 700, hdr: h });
      sc.pk.add(tl, at + 0.72, { from: 'sw', to: 'vic', col: 'atk', shape: 'diamond', dur: 700, hdr: h });
      tl.call(() => sc.fx.glitchNow('tbl'), null, at + 1.45);
      tl.set(sc.st, { poison: 1 }, at + 1.45);
    },
    b3(sc, tl, at) {
      tl.set(sc.st, { mitm: 1 }, at);
      for (let i = 0; i < 2; i++) {
        const t = at + 0.2 + i * 1.3;
        sc.pk.add(tl, t, { from: 'vic', to: 'sw', col: 'atk', dur: 500 });
        sc.pk.add(tl, t + 0.52, { from: 'sw', to: 'atk', col: 'atk', dur: 500 });
        sc.pk.add(tl, t + 1.05, { from: 'atk', to: 'sw', col: 'atk', dur: 500 });
        sc.pk.add(tl, t + 1.57, { from: 'sw', to: 'rtr', col: 'atk', dur: 600 });
      }
    },
    b4(sc, tl, at) {
      const L = lb(sc);
      sc.pk.add(tl, at, { from: 'sw', to: 'atk', col: 'atk', label: 'HTTP POST /giris', dur: 900, hdr: { title: 'HTTP POST /giris', f: [['Hedef', '203.0.113.10:80'], ['Gövde', L.pwd || '', 'açık metin']] } });
      tl.set(sc.st, { scr: 1 }, at + 0.9);
      sc.fx.type(sc.q('#scr-t'), L.pwd || '', tl, at + 0.95);
      sc.fx.hit('atk', L.leaked, tl, at + 1.4, { dy: -110 });
    },
    b5(sc, tl, at) { tl.set(sc.st, { rows: 1 }, at + 0.2); },
  },

  defense: {
    b1(sc, tl, at) {
      const L = lb(sc);
      sc.fx.heal('atk', tl, at);
      tl.set(sc.st, { scr: 2 }, at + 0.1);
      sc.pk.add(tl, at + 0.1, { from: 'sw', to: 'atk', col: 'mute', label: L.bytes || '', dur: 900 });
      sc.fx.shield('vic', L.https, tl, at + 0.4, { dy: 96 });
    },
    b2(sc, tl, at) {
      sc.fx.shield('p3', lb(sc).dai, tl, at, { r: 34, dy: 96 });
      tl.set(sc.st, { dai: 1 }, at + 0.2);
      sc.pk.add(tl, at + 0.5, { from: 'atk', to: 'sw', col: 'atk', shape: 'diamond', label: 'ARP cevabı', dur: 800, stopAt: 0.84, burst: 10 });
      sc.pk.add(tl, at + 1.4, { from: 'rtr', to: 'sw', col: 'def', shape: 'diamond', label: 'ARP cevabı', dur: 700 });
      sc.pk.add(tl, at + 2.1, { from: 'sw', to: 'vic', col: 'def', shape: 'diamond', dur: 700 });
      tl.set(sc.st, { poison: 0, mitm: 0, rows: 0 }, at + 2.8);
    },
  },
};
