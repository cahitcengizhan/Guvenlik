// Memory / Buffer sahnesi (v2 seviye 5): solda kaynak kod ve girdi, ortada Stack kulesi, sağda EIP ve bellek haritası.
// Bu bir simülasyondur; girdiler yalnızca kutulara yazılan karakterlerdir. Durum: inp (0 kısa, 1 uzun, 2 seçilmiş),
// n yazılan bayt, can canary, eip (0 main, 1 çöktü, 2 admin_paneli, 3 boşluk), aslr, nx, big.
import { T, G, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
// Kule: aşağıdan yukarı 16 bayt buffer (4×4), canary (4), kayıtlı EBP (4), dönüş adresi (4). Hücre 34×30.
const SX = 560, SY = 610, CW = 34, CH = 30;
const ROWS = [['buf', 4], ['can', 1], ['ebp', 1], ['ret', 1]];
export const INPUTS = { 0: 'Ali', 1: 'A'.repeat(40), 2: 'A'.repeat(20) + '\u0091\u0012@\u0000' };
const ADDR = ['91', '12', '40', '00'];

function cells(canary) {
  // Baytların yazıldığı sıra: buffer 16, (canary 4), EBP 4, dönüş adresi 4.
  const list = [];
  let row = 0;
  for (const [kind, rows] of ROWS) {
    if (kind === 'can' && !canary) continue; // canary yokken üst katlar bir sıra aşağıdadır
    for (let r = 0; r < rows; r++, row++) for (let c = 0; c < 4; c++) list.push({ kind, x: SX + c * CW, y: SY - row * (CH + 4), k: list.length });
  }
  return list;
}

export default {
  id: 'stack',
  label: 'Buffer overflow sahnesi: kaynak kod, Stack kulesi, EIP ve bellek haritası',
  layout: { code: [240, 240], stk: [628, 470], ret: [628, 380], eip: [1040, 120], map: [1080, 420], big: [640, 360] },
  radius: { stk: 150, map: 150, ret: 70 },
  // safe: Sen dene'de güvenli kopyalama (kod satırı fgets olur); addr: admin_paneli() adresi görünür (ASLR'de değişir).
  state: () => ({ inp: 0, n: 0, can: 0, eip: 0, jump: 0, aslr: 0, nx: 0, big: 0, smash: 0, segv: 0, safe: 0, addr: 0 }),

  render(sc) {
    const L = lb(sc);
    const code = ['void giris() {', '  char ad[16];', '  gets(ad);', '  // ad ekrana yazılır', '}'];
    let tower = '';
    for (const c of [...cells(true)]) tower += `<rect class="cell cell--${c.kind}" data-k="${c.kind}" x="${c.x}" y="${c.y}" width="${CW - 4}" height="${CH}" rx="4"/>`;
    const lab = (t, y, id) => T(SX + 4 * CW + 14, y, t, { s: 15, w: 600, a: 'start', c: 't-mute', id });
    const blocks = [['main()', 0], ['giris()', 1], [L.admin || 'admin_paneli()', 2], ['Stack', 3], ['Heap', 4]];
    return `<rect class="panel-svg" x="40" y="90" width="400" height="230" rx="12"/>` + T(56, 118, 'C kaynak kodu', { s: 15, w: 700, a: 'start', c: 't-mute' }) +
      code.map((l, i) => T(60, 152 + i * 30, esc(l), { s: 17, a: 'start', c: 't-m' + (i === 2 ? ' t-atk' : ''), id: i === 2 ? 'code-gets' : undefined })).join('') +
      `<rect class="panel-svg" x="40" y="350" width="400" height="90" rx="12"/>${T(56, 378, 'Girdi', { s: 15, w: 700, a: 'start', c: 't-mute' })}${T(56, 414, '', { s: 16, a: 'start', c: 't-m', id: 'inp-t' })}${T(424, 378, '', { s: 14, a: 'end', c: 't-m t-mute', id: 'inp-n' })}` +
      G('stk', 0, 0, `<g id="tower">${tower}</g><g id="chars"></g>` +
        lab('ad[16] · buffer', SY - 40, 'l-buf') + lab('canary', SY - 4 * (CH + 4) + 20, 'l-can') + lab('kayıtlı EBP', SY - 4 * (CH + 4) + 20, 'l-ebp') + lab('dönüş adresi', SY - 5 * (CH + 4) + 20, 'l-ret') +
        `<g id="nx" style="opacity:0"><rect class="nx" x="${SX - 12}" y="${SY - 145}" width="${4 * CW + 20}" height="60" rx="8" transform="rotate(-8 ${SX + 60} ${SY - 115})"/>${T(SX + 64, SY - 106, L.nx || '', { s: 16, w: 700, c: 't-def' })}</g>`, '', 1) +
      `<g><rect class="panel-svg" x="930" y="90" width="260" height="64" rx="10"/>${T(948, 130, '', { s: 19, w: 700, a: 'start', c: 't-m', id: 'eip-t' })}</g>` +
      `<g id="map"><rect class="panel-svg" x="940" y="220" width="280" height="400" rx="12"/>${T(956, 248, 'Bellek haritası', { s: 15, w: 700, a: 'start', c: 't-mute' })}` +
      blocks.map(([t, i]) => `<g class="mblk" id="mb${i}" transform="translate(960,${270 + i * 66})"><rect class="mblk__r${i === 2 ? ' is-admin' : ''}" width="240" height="54" rx="8"/>${T(14, 34, esc(t), { s: 17, w: 700, a: 'start', c: 't-m' })}${i === 2 ? T(14, 49, '', { s: 11, a: 'start', c: 't-m t-mute', id: 'mb2a' }) : ''}</g>`).join('') + '</g>' +
      `<path id="jump" class="jump" d="" style="opacity:0"/>` +
      `<g id="segv" style="opacity:0">${pill(SX + 70, 160, L.segv || '', 'atk', { s: 15 })}</g><g id="smash" style="opacity:0">${pill(SX + 70, 160, L.smash || '', 'def', { s: 14 })}</g>` +
      `<g id="big" style="opacity:0"><rect class="panel-svg" x="380" y="250" width="520" height="220" rx="16"/>${T(640, 360, esc(L.big || ''), { s: 90, w: 700, c: 't-atk' })}${T(640, 430, esc(L.langs || ''), { s: 26, w: 700 })}</g>`;
  },

  paint(sc, st) {
    const L = lb(sc), inp = INPUTS[st.inp] || '', n = Math.min(Math.round(st.n), inp.length);
    const list = cells(!!st.can);
    sc.qa('.cell--can').forEach(c => { c.style.display = st.can ? '' : 'none'; });
    sc.q('#l-can').style.opacity = st.can;
    // Canary varken üst katlar bir sıra yukarı kayar.
    const shift = st.can ? -(CH + 4) : 0;
    sc.qa('.cell--ebp, .cell--ret').forEach(c => c.setAttribute('transform', `translate(0,${st.can ? 0 : CH + 4})`));
    sc.q('#l-ebp').setAttribute('transform', `translate(0,${st.can ? -(CH + 4) : 0})`);
    sc.q('#l-ret').setAttribute('transform', `translate(0,${shift})`);
    let ch = '';
    const over = { ebp: false, can: false, ret: false };
    for (let i = 0; i < n && i < list.length; i++) {
      const c = list[i], b = inp[i], hex = st.inp === 2 && i >= 20 ? ADDR[i - 20] : null;
      if (c.kind !== 'buf') over[c.kind] = true;
      ch += `<text x="${c.x + (CW - 4) / 2}" y="${c.y + 21}" text-anchor="middle" font-size="${hex ? 13 : 16}" font-weight="700" class="t-m${c.kind === 'buf' ? '' : ' t-atk'}">${hex || esc(b)}</text>`;
    }
    sc.q('#chars').innerHTML = ch;
    sc.qa('.cell').forEach(c => c.classList.toggle('is-hit', over[c.dataset.k] === true));
    // Uzun girdi kesilmez: 24 karakterden sonrası ikinci satıra geçer (V3_2_DUZELTME.md § 5).
    const shown = inp.length > 24 ? inp : st.inp === 2 ? (L.crafted || '') : inp, it = sc.q('#inp-t');
    if (it.dataset.v !== shown) {
      it.dataset.v = shown;
      it.innerHTML = shown.length > 24 ? `<tspan x="56" y="402">${esc(shown.slice(0, 24))}</tspan><tspan x="56" y="426">${esc(shown.slice(24))}</tspan>` : esc(shown);
    }
    sc.q('#inp-n').textContent = inp ? inp.length + ' bayt' : '';
    const e = sc.q('#eip-t');
    e.textContent = st.eip === 1 ? (L.eip || '') : st.eip === 2 ? 'EIP → ' + (L.admin || '') : st.eip === 3 ? 'EIP → ?' : 'EIP → main()';
    e.setAttribute('class', 't-m ' + (st.eip === 0 ? 't-def' : 't-atk'));
    sc.q('#segv').style.opacity = st.segv;
    sc.q('#smash').style.opacity = st.smash;
    sc.q('#nx').style.opacity = st.nx;
    sc.q('#big').style.opacity = st.big;
    const g = sc.q('#code-gets');
    g.textContent = st.safe ? '  fgets(ad, 16, stdin);' : '  gets(ad);';
    g.setAttribute('class', 't-m ' + (st.safe ? 't-def' : 't-atk'));
    sc.q('#mb2a').textContent = st.addr ? (st.aslr > 0.5 ? 'adres 0x7F3A9C12 · ASLR' : 'adres 0x00401291') : '';
    // ASLR: bloklar yer değiştirir.
    const ord = st.aslr > 0.5 ? [3, 0, 4, 1, 2] : [0, 1, 2, 3, 4];
    ord.forEach((b, slot) => sc.q('#mb' + b).setAttribute('transform', `translate(960,${270 + slot * 66})`));
    const j = sc.q('#jump');
    j.style.opacity = st.jump ? 1 : 0;
    j.setAttribute('class', 'jump' + (st.jump === 1 ? ' is-ok' : ''));
    if (st.jump) {
      const target = st.jump === 1 ? 0 : st.jump === 2 ? 2 : -1;
      const slot = target < 0 ? 5.2 : ord.indexOf(target);
      // Ok "dönüş adresi" etiketinin bittiği yerden çıkar; etiketin üstünden geçmez.
      const lw = sc.q('#l-ret').getComputedTextLength?.() || 100;
      const y1 = 270 + slot * 66 + 27, y0 = SY - 5 * (CH + 4) + 15 + shift, x0 = SX + 4 * CW + 24 + lw;
      j.setAttribute('d', `M${x0} ${y0} C ${x0 + 60} ${y0}, 880 ${y1}, 958 ${y1}`);
    }
  },

  attack: {
    b1(sc, tl, at) {
      tl.set(sc.st, { inp: 0, n: 0, eip: 0, jump: 0 }, at);
      tl.to(sc.st, { n: 3, duration: 0.6, ease: 'none' }, at + 0.2);
      tl.set(sc.st, { jump: 1 }, at + 1);
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { inp: 1, n: 0, jump: 0 }, at);
      tl.to(sc.st, { n: 40, duration: 2, ease: 'none' }, at + 0.2);
      tl.set(sc.st, { eip: 1 }, at + 2.2);
      tl.call(() => sc.fx.glitchNow('stk'), null, at + 2.2);
      tl.to(sc.st, { segv: 1, duration: 0.3 }, at + 2.3);
    },
    b3(sc, tl, at) {
      tl.set(sc.st, { inp: 2, n: 0, segv: 0, eip: 0 }, at);
      tl.to(sc.st, { n: 24, duration: 1.4, ease: 'none' }, at + 0.2);
      tl.set(sc.st, { eip: 2, jump: 2 }, at + 1.7);
      // Hap, EIP kutusu ile bellek haritası arasında (haritanın başlığını örtmez).
      sc.fx.hit('map', lb(sc).unauth, tl, at + 1.9, { r: 150, dy: -230 });
    },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.heal('map', tl, at);
      tl.set(sc.st, { can: 1, inp: 1, n: 0, eip: 0, jump: 0 }, at);
      tl.to(sc.st, { n: 40, duration: 1.8, ease: 'none' }, at + 0.3);
      tl.to(sc.st, { smash: 1, duration: 0.3 }, at + 1.1);
      sc.fx.shield('stk', '', tl, at + 1.1);
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { smash: 0, inp: 2, n: 24, can: 0 }, at);
      tl.set(sc.st, { aslr: 1 }, at + 0.4);
      tl.set(sc.st, { jump: 3, eip: 3 }, at + 0.9);
    },
    b3(sc, tl, at) { tl.set(sc.st, { jump: 0, eip: 0, n: 0 }, at); tl.to(sc.st, { nx: 1, duration: 0.3 }, at + 0.3); },
    b4(sc, tl, at) { tl.to(sc.st, { big: 1, duration: 0.5 }, at + 0.2); },
  },
};
