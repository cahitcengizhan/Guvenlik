// Password · Sen dene sahnesi (V3_7_PAROLA_LAB.md § 3): “Sızıntıdan hesaba: bir parolanın yolculuğu”. Üstte üç aşama
// (① Sızıntı → ② Kırma → ③ Giriş), kırma panelinde ekran kartı hızı ve geçen süre çubuğu; altında tek tablo: her satır bir
// kullanıcı, soldan sağa saklanan değer · kırıldı mı? · giriş. MD5'te aynı Hash'li satırlar köşeli parantezle bağlanır.
// Telefonda her satır bir kart (üstte kullanıcı adı, altında üç aşama). Bütün durum paint() ile st'den çizilir:
// store, budget (sn), mfa, stage (0 önce · 1 sızıntı · 2 kırma · 3 giriş · 4 bitti), t (geçen sn), tried, on (vurgulu aşama).
import { T } from '../stage/icons.js';
import { esc } from '../core/util.js';

const PHONE = () => typeof matchMedia === 'function' && matchMedia('(max-width: 759px)').matches;
export const BUDGETS = { 3600: '1 saat', 86400: '1 gün', 2592000: '1 ay', 315360000: '10 yıl' };
export const SPEED = { plain: 0, md5: 1e11, bcrypt: 1e4 };
// Kırıldı mı: düz metinde hepsi; diğerlerinde süre ≤ bütçe.
export const cracked = (u, store, budget) => store === 'plain' || u[store] <= budget;
export function human(s) {
  if (s < 1) return 'anında';
  const u = [[31536000, 'yıl'], [2592000, 'ay'], [86400, 'gün'], [3600, 'saat'], [60, 'dk'], [1, 'sn']].find(([d]) => s >= d);
  return `${Math.round(s / u[0])} ${u[1]}`;
}
export const speedText = v => (v >= 1e9 ? `${Math.round(v / 1e9)} milyar` : v >= 1e6 ? `${Math.round(v / 1e6)} milyon` : Math.round(v).toLocaleString('tr-TR'));

export default {
  id: 'pwlab',
  get w() { return PHONE() ? 720 : 1280; },
  get h() { return PHONE() ? 1560 : 720; },
  label: 'Password laboratuvarı: sızıntı, kırma ve giriş tablosu',
  layout: { db: [200, 80], gpu: [640, 80], shop: [1060, 80], tbl: [640, 400] },
  state: () => ({ store: 'md5', budget: 86400, mfa: 0, stage: 0, t: 0, tried: 0, on: 0, speed: 1e11, salt: 0, flash: '', fin: 0 }),

  render(sc) {
    const ph = sc.W < 1000, L = sc.opts.labels || {}, U = L.users || [];
    sc.ph = ph;
    const W3 = ph ? 216 : 380, X3 = ph ? [12, 252, 492] : [30, 450, 870];
    const head = (i, x) => `<g class="pw-st" id="pwst${i}"><rect class="pw-st__b" x="${x}" y="22" width="${W3}" height="${ph ? 150 : 150}" rx="12"/>` +
      T(x + 14, 54, esc(L.stages?.[i] || ''), { s: ph ? 19 : 22, w: 700, a: 'start' }) + T(x + 14, 80, esc(L.subs?.[i] || ''), { s: ph ? 14 : 17, c: 't-mute', a: 'start' }) + '</g>';
    let s = X3.map((x, i) => head(i, x)).join('') +
      [0, 1].map(i => { const a = X3[i] + W3 + 4, b = X3[i + 1] - 6; return `<path class="pw-arrow" d="M${a} 96 H${b} M${b - 9} 89 L${b} 96 L${b - 9} 103"/>`; }).join('');
    // Kırma paneli: ekran kartı ×8, hız, geçen süre çubuğu; giriş paneli: Multi-Factor Authentication durumu.
    const kx = X3[1] + 14;
    sc.barW = W3 - 28;
    s += T(kx, 110, '', { s: ph ? 14 : 17, w: 600, a: 'start', id: 'pwspeed' }) +
      `<rect class="pw-bar" x="${kx}" y="124" width="${sc.barW}" height="12" rx="6"/><rect class="pw-bar__v" id="pwbar" x="${kx}" y="124" width="0" height="12" rx="6"/>` +
      T(kx, 160, '', { s: ph ? 14 : 16, c: 't-mute', a: 'start', id: 'pwtime' }) +
      (ph ? T(X3[2] + 14, 108, esc(L.mfaName || ''), { s: 13, w: 600, a: 'start' }) + T(X3[2] + 14, 132, '', { s: 15, w: 600, a: 'start', id: 'pwmfa' })
        : T(X3[2] + 14, 110, '', { s: 17, w: 600, a: 'start', id: 'pwmfa' })) +
      // Varsayımlar ⓘ (V3_7 § 4): kırma panelinin başlığında.
      `<g id="pwassume" class="zreal" role="button" tabindex="0">${T(X3[1] + W3 - 14, 54, 'ⓘ', { s: ph ? 20 : 22, w: 700, a: 'end', c: 't-con' })}</g>`;
    if (!ph) {
      const cols = [[40, L.cols?.[0]], [200, L.cols?.[1]], [600, L.cols?.[2]], [960, L.cols?.[3]]];
      s += cols.map(([x, t]) => T(x, 212, esc(t || ''), { s: 16, w: 700, c: 't-mute', a: 'start' })).join('') + `<path class="pw-hr" d="M30 222 H1250"/>`;
      s += U.map((u, i) => { const y = 252 + i * 50; return `<g class="pw-row" id="pwr${i}"><rect class="pw-row__b" x="30" y="${y - 30}" width="1220" height="44" rx="8"/>` +
        T(40, y, esc(u.name), { s: 19, w: 700, a: 'start' }) + T(200, y, '', { s: 17, a: 'start', c: 'mono', id: `pwc${i}a` }) + T(600, y, '', { s: 18, w: 600, a: 'start', id: `pwc${i}b` }) + T(960, y, '', { s: 18, w: 600, a: 'start', id: `pwc${i}c` }) + '</g>'; }).join('');
      s += `<g id="pwsame"><path class="pw-brk" d="M408 232 h8 V290 h-8"/>${T(424, 256, esc(L.same1 || ''), { s: 15, w: 700, a: 'start', c: 't-atk' })}${T(424, 276, esc(L.same2 || ''), { s: 15, w: 700, a: 'start', c: 't-atk' })}</g>`;
      s += `<g id="pwsalt">${T(424, 266, esc(L.saltNote || ''), { s: 15, w: 700, a: 'start', c: 't-def' })}</g>`;
      s += T(40, 628, '', { s: 21, w: 700, a: 'start', id: 'pwsum' });
    } else {
      s += U.map((u, i) => { const y = 196 + i * 182; return `<g class="pw-row" id="pwr${i}"><rect class="pw-row__b" x="12" y="${y}" width="696" height="170" rx="12"/>` +
        T(30, y + 34, esc(u.name), { s: 24, w: 700, a: 'start' }) +
        T(30, y + 72, esc(L.short?.[0] || ''), { s: 16, c: 't-mute', a: 'start' }) + T(210, y + 72, '', { s: 19, a: 'start', c: 'mono', id: `pwc${i}a` }) +
        T(30, y + 108, esc(L.short?.[1] || ''), { s: 16, c: 't-mute', a: 'start' }) + T(210, y + 108, '', { s: 19, w: 600, a: 'start', id: `pwc${i}b` }) +
        T(30, y + 144, esc(L.short?.[2] || ''), { s: 16, c: 't-mute', a: 'start' }) + T(210, y + 144, '', { s: 19, w: 600, a: 'start', id: `pwc${i}c` }) + '</g>'; }).join('');
      s += `<g id="pwsame">${T(690, 230, esc(`${L.same1 || ''} ${L.same2 || ''}`), { s: 15, w: 700, a: 'end', c: 't-atk' })}</g><g id="pwsalt">${T(690, 230, esc(L.saltNote || ''), { s: 15, w: 700, a: 'end', c: 't-def' })}</g>`;
      s += T(20, 1488, '', { s: 22, w: 700, a: 'start', id: 'pwsum' });
    }
    s += `<g id="pwreal" class="zreal" role="button" tabindex="0">${T(sc.W - 24, sc.H - 18, `ⓘ ${L.realLabel || 'Gerçekte'}`, { s: ph ? 20 : 16, w: 700, a: 'end', c: 't-con' })}</g>`;
    return s;
  },

  paint(sc, st) {
    const L = sc.opts.labels || {}, U = L.users || [];
    const plain = st.store === 'plain', done = st.stage >= 4 || !!st.fin;
    for (let i = 0; i < 3; i++) sc.q('#pwst' + i).classList.toggle('is-on', st.on === i + 1);
    sc.q('#pwspeed').textContent = plain ? `${L.gpus} · ${L.noCrack}` : `${L.gpus} · ${speedText(st.speed)} ${L.perSec}`;
    const frac = done ? 1 : st.stage >= 2 ? Math.min(1, Math.log(st.t + 1) / Math.log(st.budget + 1)) : 0;
    sc.q('#pwbar').setAttribute('width', sc.barW * frac);
    sc.q('#pwtime').textContent = `${L.elapsed}: ${done ? BUDGETS[st.budget] : st.stage >= 2 ? human(st.t) : '0'} / ${BUDGETS[st.budget]}`;
    // Telefonda ad üst satırda, durum altında (dar panel).
    sc.q('#pwmfa').textContent = sc.ph ? (st.mfa ? L.on : L.off) : `${L.mfaName}: ${st.mfa ? L.on : L.off}`;
    // Kırılanlar mağazada sırayla denenir (tried); bitince kırılmayanlar yeşil.
    let n = 0;
    U.forEach((u, i) => {
      const a = sc.q(`#pwc${i}a`), b = sc.q(`#pwc${i}b`), c = sc.q(`#pwc${i}c`);
      a.textContent = plain ? (u.pw === '•' ? '••••••••••••••••' : u.pw) + ` · ${L.plainTag}` : st.store === 'md5' ? u.md5h : u.bch;
      a.setAttribute('class', 'mono' + (plain ? ' t-atk' : ''));
      sc.q('#pwr' + i).classList.toggle('is-plain', plain);
      const ok = cracked(u, st.store, st.budget), shown = st.stage >= 2 && (plain || u[st.store] <= st.t || done);
      if (shown && ok) { b.textContent = `✕ ${u.pw === '•' ? '••••••••••••••••' : u.pw} · ${plain ? L.plainWhy : human(u[st.store])}`; b.setAttribute('class', 't-atk'); }
      else if (done && !ok) { b.textContent = `✓ ${L.notCracked} (≈ ${u[st.store + 'T']})`; b.setAttribute('class', 't-def'); }
      else { b.textContent = st.stage >= 2 ? '…' : '—'; b.setAttribute('class', 't-mute'); }
      let ct = st.stage >= 2 ? '' : '—', cc = 't-mute';
      if (ok && st.stage >= 3) { n++; if (done || n <= st.tried) { ct = st.mfa ? `🛡 ${L.stopped}` : `✕ ${L.entered}`; cc = st.mfa ? 't-def' : 't-atk'; } }
      else if (done) ct = `— ${L.noTry}`;
      c.textContent = ct; c.setAttribute('class', cc);
      sc.q('#pwr' + i).classList.toggle('is-flash', String(st.flash).split(',').includes(String(i)));
    });
    sc.q('#pwsame').style.opacity = st.store === 'md5' ? 1 : 0;
    sc.q('#pwsalt').style.opacity = st.store === 'bcrypt' && st.salt ? 1 : 0;
    const k = U.filter(u => cracked(u, st.store, st.budget)).length, g = st.mfa ? 0 : k;
    sc.q('#pwsum').textContent = done ? `${L.sum1.replace('{k}', k)} · ${L.sum2.replace('{g}', g)}` : '';
  },
};
