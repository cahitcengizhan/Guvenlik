// Password sahnesi (v2 seviye 3; parola kartları yok): 6 kullanıcılı sızmış tablo · 8 ekran kartlı düzenek ·
// tahmin hızı sayacı · kelime makarası · logaritmik zaman çizgisi. Tablo örnek kullanıcılardan oluşur.
// Durum: mode (0 MD5, 1 bcrypt), cr0…cr5 kırıldı, same aynı Hash vurgusu, gpu, rate, tbar zaman çubuğu.
import { IC, T, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
// Örnek kullanıcılar; parolalar yalnızca sahnenin bildiği örneklerdir (öğrenciden parola istenmez).
export const USERS = [
  ['ayse.k', '123456', 'e10adc3949ba…f883e', '$2b$12$', 'Q7xXc9Lm2', 'T1v…'],
  ['emre.s', '123456', 'e10adc3949ba…f883e', '$2b$12$', 'b8RkP0zA4', 'Xp2…'],
  ['mert.a', 'qwerty123', '3fc0a7acf087…4b8b1', '$2b$12$', 'u3NwE6qJ1', 'Lm8…'],
  ['zeynep.b', 'galatasaray', 'c6728117c52b…a2429', '$2b$12$', 'Hh5sY2dK7', 'q0R…'],
  ['can.d', 'T7#qL9!x', 'bdc89dc6feaa…4423b', '$2b$12$', 'pZ1oV8tM3', 'Fe4…'],
  ['elif.t', 'mavi-kedi-balkonda-uyuyor', '23d6a9a0ef9b…ed9b7', '$2b$12$', 'k9WcA4nB6', 'Yd1…'],
];
export const WORDS = ['123456', 'password', '12345678', 'qwerty123', 'iloveyou', '111111', 'galatasaray', 'fenerbahce', 'abc123', 'sifre123', 'besiktas', 'admin'];
const TB = { x: 60, y: 90, w: 600, rh: 62 }, RIG = { x: 760, y: 90 }, TL = { x: 720, y: 560, w: 500 };
// Logaritmik zaman ekseni: 1 sn … 1 milyon yıl; v = log10(saniye).
const AX = [[0, '1 sn'], [3.56, '1 saat'], [4.94, '1 gün'], [7.5, '1 yıl'], [10.5, '1.000 yıl'], [13.5, '1 milyon yıl']];
const tx = v => TL.x + (v / 13.5) * TL.w;
export const T18H = Math.log10(18 * 3600), T21K = Math.log10(21000 * 31557600);
// Sen dene: süre çubuğu genişliği (v = log10(saniye), eksenin sonunda kesilir).
export const timeW = v => Math.max(4, Math.min(TL.w, (Math.max(0, v) / 13.5) * TL.w));

export default {
  id: 'hash',
  label: 'Parola sahnesi: sızmış tablo, ekran kartlı düzenek, tahmin sayacı ve zaman çizgisi',
  layout: { tbl: [360, 290], rig: [960, 200], time: [970, 600], reel: [1180, 330], cnt: [880, 390] },
  radius: { tbl: 150 },
  state: () => { const s = { mode: 0, same: 0, gpu: 0, rate: 0, tbar: 0, reel: 0, flood: 0, slow: 0 }; USERS.forEach((_, i) => { s['cr' + i] = 0; }); return s; },

  render(sc) {
    const L = lb(sc);
    const rows = USERS.map((u, i) => {
      const y = TB.y + 48 + i * TB.rh;
      return `<g class="urow" id="u${i}"><rect class="crow" x="${TB.x}" y="${y}" width="${TB.w}" height="${TB.rh - 10}" rx="8"/>` +
        T(TB.x + 16, y + 33, u[0], { s: 18, w: 700, a: 'start' }) +
        `<text x="${TB.x + 150}" y="${y + 33}" font-size="16" class="t-m" id="h${i}">${esc(u[2])}</text>` +
        `<g id="ck${i}" style="opacity:0">${pill(TB.x + TB.w - 70, y + 26, L.cracked || 'Kırıldı', 'atk', { s: 13 })}${T(TB.x + TB.w - 150, y + 33, esc(u[1]), { s: 15, w: 700, a: 'end', c: 't-m t-atk' })}</g></g>`;
    }).join('');
    const gpus = Array.from({ length: 8 }, (_, i) => IC.gpu(RIG.x + (i % 4) * 118, RIG.y + 40 + Math.floor(i / 4) * 78, i)).join('');
    const axis = AX.map(([v, t]) => `<path class="tick" d="M${tx(v)} ${TL.y + 18} v10"/>${T(tx(v), TL.y + 50, t, { s: 13, c: 't-mute' })}`).join('');
    return `<rect class="panel-svg" x="${TB.x - 16}" y="${TB.y - 10}" width="${TB.w + 32}" height="${48 + USERS.length * TB.rh + 10}" rx="14"/>` +
      T(TB.x, TB.y + 26, 'Sızmış tablo', { s: 19, w: 700, a: 'start' }) + T(TB.x + 150, TB.y + 26, '', { s: 15, a: 'start', c: 't-mute', id: 'algo' }) + rows +
      `<g transform="translate(0,0)">${gpus.replace(/<g transform="translate\(([\d.]+),([\d.]+)\)">/g, (m, x, y) => `<g transform="translate(${x},${y}) scale(1.5)">`)}</g>` +
      T(RIG.x + 175, RIG.y - 6, 'Ekran kartlı düzenek', { s: 17, w: 700 }) +
      `<g id="cntg" style="opacity:0">${T(880, 390, '', { s: 30, w: 700, c: 't-m t-atk', id: 'cnt' })}${T(880, 416, 'tahmin', { s: 14, c: 't-mute' })}</g>` +
      `<g id="reel" style="opacity:0"><rect class="crt" x="1120" y="250" width="140" height="160" rx="10"/>${WORDS.slice(0, 6).map((w, i) => T(1190, 282 + i * 24, esc(w), { s: 14, c: 't-m crt__t reel-w', id: 'rw' + i })).join('')}</g>` +
      `<g><path class="axis" d="M${TL.x} ${TL.y + 18} H${TL.x + TL.w}"/>${axis}<rect id="tbar" class="tbar" x="${TL.x}" y="${TL.y - 6}" width="0" height="22" rx="6"/>` +
      `${T(TL.x, TL.y - 22, '', { s: 16, w: 700, a: 'start', c: 't-m', id: 'tlab' })}</g>` +
      // Sen dene (V3_3 § 2 K6): örnek parolanın MD5 ve bcrypt süreleri ayrı çubuklarda; tablonun altında giriş denemeleri.
      `<g id="samp" style="opacity:0">${T(TL.x, TL.y - 80, '', { s: 18, w: 700, a: 'start', id: 'smp-t' })}` +
      `${T(TL.x, TL.y - 56, '', { s: 14, w: 700, a: 'start', c: 't-m t-atk', id: 'smp-mt' })}<rect id="smp-m" class="tbar" x="${TL.x}" y="${TL.y - 49}" width="0" height="10" rx="4"/>` +
      `${T(TL.x, TL.y - 24, '', { s: 14, w: 700, a: 'start', c: 't-m t-def', id: 'smp-bt' })}<rect id="smp-b" class="tbar is-ok" x="${TL.x}" y="${TL.y - 17}" width="0" height="10" rx="4"/></g>` +
      `<g id="logins" style="opacity:0"><rect class="panel-svg" x="${TB.x - 16}" y="${TB.y + 448}" width="${TB.w + 32}" height="146" rx="14"/>${T(TB.x, TB.y + 476, 'Giriş denemesi', { s: 17, w: 700, a: 'start' })}` +
      [0, 1, 2, 3].map(k => T(TB.x, TB.y + 506 + k * 26, '', { s: 15, w: 600, a: 'start', c: 't-m', id: 'lg' + k })).join('') + '</g>';
  },

  paint(sc, st) {
    const L = lb(sc);
    USERS.forEach((u, i) => {
      const h = sc.q('#h' + i);
      if (st.mode) {
        if (!h.dataset.b) { h.dataset.b = 1; h.innerHTML = `${esc(u[3])}<tspan class="salt">${esc(u[4])}</tspan>${esc(u[5])}`; }
      } else if (h.dataset.b) { delete h.dataset.b; h.textContent = u[2]; }
      sc.q('#ck' + i).style.opacity = st['cr' + i];
      sc.q('#u' + i + ' rect').setAttribute('class', 'crow' + (st['cr' + i] > 0.5 ? ' is-bad' : st.same && !st.mode && i < 2 ? ' is-warn' : ''));
    });
    sc.q('#algo').textContent = st.mode ? 'bcrypt · her kullanıcıya ayrı Salt' : 'MD5 · Salt yok';
    sc.qa('.gpu-bar').forEach((b, i) => { const v = Math.max(0, Math.min(1, st.gpu * (0.7 + (i % 3) * 0.12))); b.setAttribute('height', 16 * v); b.setAttribute('y', -8 + 16 * (1 - v)); });
    sc.qa('.fan').forEach(f => f.classList.toggle('is-on', st.gpu > 0.2));
    sc.q('#cntg').style.opacity = st.rate > 0 ? 1 : 0;
    // Sen dene: hız göstergesi sayarak değişir (rv = log10(deneme/sn)).
    sc.q('#cnt').textContent = st.rv ? Math.round(10 ** st.rv).toLocaleString('tr-TR') + ' / sn' : st.mode ? (L.rate2 || '10.000 / sn') : (L.rate || '');
    sc.q('#samp').style.opacity = st.samp ? 1 : 0;
    sc.q('#logins').style.opacity = st.logins ? 1 : 0;
    sc.q('#reel').style.opacity = st.reel;
    const rk = Math.floor(st.reel * 60) % WORDS.length;
    for (let i = 0; i < 6; i++) sc.q('#rw' + i).textContent = WORDS[(rk + i) % WORDS.length];
    const v = Math.max(0, st.tbar) * 13.5;
    sc.q('#tbar').setAttribute('width', Math.max(0, tx(v) - TL.x));
    sc.q('#tbar').setAttribute('class', 'tbar' + (st.mode ? ' is-ok' : ''));
    sc.q('#tlab').textContent = st.tbar > 0 ? (st.mode ? L.time2 : L.time) || '' : '';
    sc.streams({ rain: st.flood ? { from: 'rig', to: 'tbl', rate: st.flood, col: 'warn', size: 2, spread: 70, curve: -0.1, speed: 520 } : null });
  },

  attack: {
    b1(sc, tl, at) { tl.to(sc.st, { same: 1, duration: 0.3 }, at + 0.3); },
    b2(sc, tl, at) {
      tl.to(sc.st, { gpu: 1, duration: 1.2, ease: 'power2.out' }, at);
      tl.set(sc.st, { rate: 1, flood: 1600 }, at + 0.4);
      tl.to(sc.st, { reel: 1, duration: 2.5, ease: 'none' }, at + 0.4);
    },
    b3(sc, tl, at) {
      [[0, 0], [1, 0], [2, 0.6], [3, 1.2]].forEach(([i, d]) => tl.to(sc.st, { ['cr' + i]: 1, duration: 0.25 }, at + 0.3 + d));
      sc.fx.hit('tbl', '', tl, at + 1.6, { quiet: false, r: 140 });
    },
    b4(sc, tl, at) { tl.to(sc.st, { tbar: T18H / 13.5, duration: 1.4, ease: 'power2.out' }, at + 0.2); },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.heal('tbl', tl, at);
      tl.set(sc.st, { mode: 1, same: 0, cr0: 0, cr1: 0, cr2: 0, cr3: 0, tbar: 0, flood: 0 }, at + 0.2);
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { flood: 90 }, at);
      tl.to(sc.st, { gpu: 0.35, duration: 0.8 }, at);
      tl.to(sc.st, { tbar: T21K / 13.5, duration: 1.8, ease: 'power2.out' }, at + 0.4);
    },
    b3(sc, tl, at) {
      tl.to(sc.st, { cr0: 1, cr1: 1, duration: 0.3 }, at + 0.4);
    },
  },
};
