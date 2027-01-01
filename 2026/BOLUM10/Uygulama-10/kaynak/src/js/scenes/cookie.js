// Hijacking sahnesi (v2 seviye 4): kurbanın tarayıcısı (geliştirici araçlarında Cookie tablosu) · forum sunucusu ·
// saldırganın sunucusu (gelen veriler) · saldırganın tarayıcısı. Durum: script, got, inside, httponly, empty, invalid.
import { IC, T, W, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
const VB = { x: 40, y: 70, w: 500, h: 420 }, AB = { x: 700, y: 420, w: 540, h: 260 };

export default {
  id: 'cookie',
  label: 'Hijacking sahnesi: kurbanın tarayıcısı, forum sunucusu, saldırganın sunucusu ve tarayıcısı',
  layout: { vic: [290, 280], page: [290, 230], tbl: [290, 440], site: [780, 230], evil: [1110, 150], abr: [970, 550], door: [560, 250], wifi: [625, 395], sniff: [625, 565], evilsite: [155, 600], acct: [415, 600] },
  radius: { page: 120, abr: 120, evil: 74 },
  // wifi: Sen dene'de açık Wi-Fi ve dinleyici görünür (V3_3 § 2 K8); url: adres çubuğu http:// olur.
  // csrf: Sen dene'de kötü site ve hesap ayarları görünür (V3_3 § 2 K8, SameSite); acct: e-posta adresi değişti.
  state: () => ({ script: 0, got: 0, inside: 0, httponly: 0, empty: 0, invalid: 0, http: 0, wifi: 0, url: 0, csrf: 0, acct: 0 }),

  render(sc) {
    const L = lb(sc);
    const n = sc.n;
    return W(sc, 'door', 'site', 0) + W(sc, 'site', 'evil', 0) + W(sc, 'evil', 'abr', 0.1) +
      // Açık Wi-Fi: kurban → Wi-Fi → forum yolu ve onu dinleyen ikinci saldırgan (Secure senaryosu).
      `<g id="wifi-g" style="opacity:0">${W(sc, 'door', 'wifi', -0.1, 'wire--thin')}${W(sc, 'wifi', 'site', -0.1, 'wire--thin')}${W(sc, 'wifi', 'sniff', 0, 'wire--thin', 'w-sniff')}` +
      `<g data-n="wifi" class="nd"><circle class="ic-b" cx="${n.wifi[0]}" cy="${n.wifi[1]}" r="34"/>` +
      [12, 21, 30].map(r => `<path class="ic-l" d="M${n.wifi[0] - r * 0.7} ${n.wifi[1] + 8 - r * 0.7} A${r} ${r} 0 0 1 ${n.wifi[0] + r * 0.7} ${n.wifi[1] + 8 - r * 0.7}"/>`).join('') +
      `<circle cx="${n.wifi[0]}" cy="${n.wifi[1] + 10}" r="4" class="ic-b2"/></g>${T(n.wifi[0], n.wifi[1] + 54, 'Açık Wi-Fi', { s: 15, w: 700 })}` +
      IC.attacker('sniff', ...n.sniff, { label: 'Wi-Fi dinleyicisi', k: 1.1 }) + '</g>' +
      // Kötü site (CSRF) ve forumdaki hesap ayarları.
      `<g id="csrf-g" style="opacity:0"><rect class="panel-svg" x="40" y="525" width="235" height="150" rx="12"/><rect class="addr" x="52" y="537" width="211" height="28" rx="14"/>` +
      T(66, 556, 'kötü-site.example', { s: 14, a: 'start', c: 't-m t-atk' }) + T(157, 598, '“Hediye kazandınız!”', { s: 15, w: 700 }) + T(157, 626, 'başka sekmede açık', { s: 13, c: 't-mute' }) +
      `<g data-n="evilsite" class="nd"></g><g data-n="acct" class="nd"></g>` +
      `<rect class="panel-svg" x="292" y="525" width="248" height="150" rx="12"/>${T(306, 553, 'Forum · hesap ayarları', { s: 14, w: 700, a: 'start', c: 't-mute' })}` +
      T(306, 590, 'E-posta adresi', { s: 13, a: 'start', c: 't-mute' }) + T(306, 616, '', { s: 14, w: 700, a: 'start', c: 't-m', id: 'acct-mail' }) + T(306, 648, '', { s: 13, w: 700, a: 'start', id: 'acct-note' }) + '</g>' +
      // Kurbanın tarayıcısı: forum sayfası, yorumlar ve geliştirici araçlarındaki Cookie tablosu.
      `<rect class="panel-svg" x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" rx="14"/><rect class="addr" x="${VB.x + 16}" y="${VB.y + 14}" width="${VB.w - 32}" height="32" rx="16"/>` +
      T(VB.x + 34, VB.y + 36, 'https://ornek-forum.com', { s: 15, a: 'start', c: 't-m', id: 'vurl' }) + T(VB.x + 20, VB.y + 78, 'Kurbanın tarayıcısı · kurban_01', { s: 15, w: 700, a: 'start', c: 't-mute' }) +
      [0, 1].map(i => `<rect class="crow" x="${VB.x + 20}" y="${VB.y + 96 + i * 66}" width="${VB.w - 40}" height="56" rx="8"/>${T(VB.x + 34, VB.y + 120 + i * 66, i ? 'deniz_k: Katılıyorum.' : 'mert_a: Güzel yazı!', { s: 15, a: 'start' })}`).join('') +
      `<g id="script" style="opacity:0">${T(VB.x + 34, VB.y + 142 + 66, esc(L.script || ''), { s: 13, w: 700, a: 'start', c: 't-m t-atk' })}</g>` +
      `<g id="empty" style="opacity:0">${T(VB.x + 34, VB.y + 250, esc(L.empty || ''), { s: 15, w: 700, a: 'start', c: 't-m t-def' })}</g>` +
      `<rect class="crt" x="${VB.x + 20}" y="${VB.y + 290}" width="${VB.w - 40}" height="110" rx="8"/>${T(VB.x + 34, VB.y + 314, 'Geliştirici araçları · Cookie', { s: 13, a: 'start', c: 'crt__t' })}` +
      T(VB.x + 34, VB.y + 346, 'Ad          Değer          HttpOnly  Secure', { s: 13, a: 'start', c: 't-m crt__t' }) +
      T(VB.x + 34, VB.y + 374, '', { s: 13, a: 'start', c: 't-m crt__t', id: 'crow' }) +
      IC.server('site', ...sc.n.site, { label: 'Forum sunucusu', sub: 'ornek-forum.com' }) +
      IC.server('evil', ...sc.n.evil, { label: 'Saldırganın sunucusu', sub: 'gelen veriler', atk: true }) +
      `<g id="got" style="opacity:0">${pill(sc.n.evil[0] - 10, sc.n.evil[1] + 130, L.cookie || '', 'atk', { s: 14 })}</g>` +
      // Saldırganın tarayıcısı.
      `<rect class="panel-svg" x="${AB.x}" y="${AB.y}" width="${AB.w}" height="${AB.h}" rx="14"/><rect class="addr" x="${AB.x + 16}" y="${AB.y + 14}" width="${AB.w - 32}" height="32" rx="16"/>` +
      T(AB.x + 34, AB.y + 36, 'https://ornek-forum.com', { s: 15, a: 'start', c: 't-m' }) + T(AB.x + 20, AB.y + 78, 'Saldırganın tarayıcısı', { s: 15, w: 700, a: 'start', c: 't-atk' }) +
      `<g id="inside" style="opacity:0">${T(AB.x + AB.w / 2, AB.y + 150, esc(L.hello || ''), { s: 26, w: 700 })}${pill(AB.x + AB.w / 2, AB.y + 205, L.nopass || '', 'atk', { s: 16 })}</g>` +
      `<g id="invalid" style="opacity:0"><rect class="page is-bad" x="${AB.x + 20}" y="${AB.y + 100}" width="${AB.w - 40}" height="140" rx="8"/>${T(AB.x + AB.w / 2, AB.y + 180, esc(L.invalid || ''), { s: 24, w: 700, c: 't-atk' })}</g>`;
  },

  paint(sc, st) {
    for (const k of ['script', 'got', 'inside', 'empty', 'invalid']) sc.q('#' + k).style.opacity = st[k];
    sc.q('#crow').textContent = `oturum      a81f3c…        ${st.httponly ? '✓' : '—'}         ${st.http ? '✓' : '—'}`;
    sc.q('#vurl').textContent = st.http === 2 || st.url ? 'http://ornek-forum.com' : 'https://ornek-forum.com';
    sc.q('#wifi-g').style.opacity = st.wifi ? 1 : 0;
    sc.q('#csrf-g').style.opacity = st.csrf ? 1 : 0;
    sc.q('#acct-mail').textContent = st.acct ? 'saldirgan@kotu.example' : 'kurban_01@ornek.com';
    sc.q('#acct-mail').setAttribute('class', 't-m ' + (st.acct ? 't-atk' : ''));
    sc.q('#acct-note').textContent = st.acct ? 'Kurbanın adına değiştirildi' : '';
    sc.q('#acct-note').setAttribute('class', st.acct ? 't-atk' : '');
  },

  attack: {
    b1(sc, tl, at) { tl.to(sc.st, { script: 1, duration: 0.4 }, at + 0.2); },
    b2(sc, tl, at) {
      sc.pk.add(tl, at + 0.3, { from: 'page', to: 'evil', bend: -0.25, col: 'atk', shape: 'card', label: lb(sc).cookie, dur: 1500, hdr: { title: 'XSS · çalınan Cookie', f: [['Cookie', 'oturum=a81f3c…'], ['Hedef', 'saldırganın sunucusu'], ['HttpOnly', 'yok', 'betik okuyabildi']] } });
      tl.to(sc.st, { got: 1, duration: 0.3 }, at + 1.85);
    },
    b3(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'evil', to: 'abr', bend: 0.1, col: 'atk', shape: 'card', label: lb(sc).cookie, dur: 900 });
      tl.to(sc.st, { inside: 1, duration: 0.4 }, at + 1);
      sc.fx.hit('abr', '', tl, at + 1.1);
    },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.heal('abr', tl, at);
      tl.set(sc.st, { httponly: 1, inside: 0, got: 0 }, at);
      tl.to(sc.st, { empty: 1, duration: 0.3 }, at + 0.5);
      sc.fx.shield('page', lb(sc).blocked, tl, at + 0.6, { r: 110, dy: 140 });
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { http: 2 }, at);
      sc.pk.add(tl, at + 0.2, { from: 'door', to: 'site', col: 'con', label: 'http://', dur: 900 });
      sc.pk.add(tl, at + 0.2, { from: 'door', to: 'site', col: 'atk', shape: 'card', label: 'Cookie', dur: 900, stopAt: 0.12, burst: 0 });
    },
    b3(sc, tl, at) {
      tl.set(sc.st, { http: 1, inside: 1 }, at);
      sc.pk.add(tl, at + 0.1, { from: 'door', to: 'site', col: 'con', label: lb(sc).logout, dur: 800 });
      sc.pk.add(tl, at + 1, { from: 'abr', to: 'site', bend: -0.1, col: 'atk', shape: 'card', label: lb(sc).cookie, dur: 1000, stopAt: 0.5, burst: 16 });
      tl.set(sc.st, { inside: 0 }, at + 1.8);
      tl.to(sc.st, { invalid: 1, duration: 0.3 }, at + 1.8);
    },
  },
};
