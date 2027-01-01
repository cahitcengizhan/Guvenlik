// Replay sahnesi (v2 seviye 9): kullanıcı (ali) · Switch (port yansıtma) · dosya sunucusu · saldırgan ·
// ele geçirilmiş PC. Önlemde nonce, 30 saniyelik kod halkası ve "Yalnızca Kerberos".
// Durum: rec kayıt ışığı, cap yakalanmış kopya, otp kod halkası (0…1), code kod değişimi.
import { IC, T, W, pill } from '../stage/icons.js';

const lb = sc => sc.opts.labels || {};
const OTP = { x: 1000, y: 540, r: 74 };

export default {
  id: 'replay',
  label: 'Replay sahnesi: kullanıcı, Switch, dosya sunucusu, saldırgan ve ele geçirilmiş bilgisayar',
  layout: { user: [140, 190], sw: [540, 190], srv: [1000, 190], atk: [540, 480], pc: [150, 520], otp: [OTP.x, OTP.y], mem: [150, 640] },
  radius: { srv: 80, atk: 74 },
  // recs: Sen dene'de saldırganın kayıt listesi görünür (V3_3 § 2 K7); satır metinlerini laboratuvar yazar.
  state: () => ({ rec: 0, cap: 0, otp: 0, code: 0, mem: 0, sec: 30, recs: 0 }),

  render(sc) {
    const n = sc.n, L = lb(sc), C = 2 * Math.PI * OTP.r;
    return W(sc, 'user', 'sw', 0) + W(sc, 'sw', 'srv', 0) + W(sc, 'sw', 'atk', 0, 'wire--thin', 'w-mirror') + W(sc, 'atk', 'srv', -0.12, '', 'w-as') + W(sc, 'pc', 'srv', -0.18) +
      IC.laptop('user', ...n.user, { label: 'ali', sub: '192.168.10.21' }) +
      IC.sw('sw', ...n.sw, { ports: 4, sub: 'port yansıtma' }) +
      IC.server('srv', ...n.srv, { label: 'Dosya sunucusu', sub: '192.168.10.5' }) +
      IC.attacker('atk', ...n.atk) +
      IC.laptop('pc', ...n.pc, { label: 'Ele geçirilmiş PC', atk: true }) +
      `<g id="recg" style="opacity:0">${pill(n.atk[0] + 150, n.atk[1] - 40, L.rec || '● KAYIT', 'atk', { s: 15 })}</g>` +
      `<g id="capg" style="opacity:0">${pill(n.atk[0] + 150, n.atk[1] + 4, L.auth || 'AUTH ali', 'mute', { s: 14 })}</g>` +
      `<g id="memg" style="opacity:0"><rect class="crt" x="${n.mem[0] - 120}" y="${n.mem[1] - 24}" width="240" height="48" rx="8"/>${T(n.mem[0], n.mem[1] + 6, 'bellek · ' + (L.nt || 'NT Hash'), { s: 15, c: 't-m crt__t' })}</g>` +
      `<g id="otpg" style="opacity:0"><circle class="otp__bg" cx="${OTP.x}" cy="${OTP.y}" r="${OTP.r}"/><circle id="otp-ring" class="otp__ring" cx="${OTP.x}" cy="${OTP.y}" r="${OTP.r}" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:0" transform="rotate(-90 ${OTP.x} ${OTP.y})"/>` +
      `${T(OTP.x, OTP.y + 4, L.code || '482 913', { s: 26, w: 700, c: 't-m', id: 'otp-c' })}${T(OTP.x, OTP.y + 30, '30 sn', { s: 14, c: 't-mute', id: 'otp-s' })}</g>` +
      `<g id="recs" style="opacity:0"><rect class="panel-svg" x="750" y="410" width="250" height="138" rx="12"/>${T(766, 438, 'Saldırganın kayıtları', { s: 16, w: 700, a: 'start' })}` +
      [0, 1, 2].map(k => `<rect class="crow" id="rkb${k}" x="760" y="${450 + k * 31}" width="230" height="27" rx="6"/>${T(772, 469 + k * 31, '', { s: 14, w: 600, a: 'start', c: 't-m', id: 'rk' + k })}`).join('') + '</g>';
  },

  paint(sc, st) {
    sc.q('#recg').style.opacity = st.rec;
    sc.q('#capg').style.opacity = st.cap;
    sc.q('#memg').style.opacity = st.mem;
    sc.q('#otpg').style.opacity = st.otp > 0 ? 1 : 0;
    const C = 2 * Math.PI * OTP.r, f = st.otp % 1;
    sc.q('#otp-ring').style.strokeDashoffset = (C * f).toFixed(1);
    sc.q('#otp-s').textContent = Math.max(0, Math.ceil(30 * (1 - f))) + ' sn';
    sc.q('#otp-c').textContent = st.code ? '907 264' : (lb(sc).code || '482 913');
    sc.q('#w-mirror').classList.toggle('is-hot', st.rec > 0.5);
    sc.q('#recs').style.opacity = st.recs ? 1 : 0;
  },

  attack: {
    b1(sc, tl, at) {
      const L = lb(sc), h = { title: 'Kimlik doğrulama mesajı', f: [['Kullanıcı', 'ali'], ['İçerik', 'şifreli · her seferinde aynı'], ['Zaman damgası', 'yok']] };
      sc.pk.add(tl, at, { from: 'user', to: 'sw', col: 'con', label: L.auth, dur: 800, hdr: h });
      sc.pk.add(tl, at + 0.82, { from: 'sw', to: 'srv', col: 'con', label: L.auth, dur: 900, hdr: h });
      sc.pk.add(tl, at + 0.82, { from: 'sw', to: 'atk', col: 'atk', dur: 900, jit: false });
      tl.to(sc.st, { rec: 1, duration: 0.2 }, at + 0.82);
      tl.to(sc.st, { cap: 1, duration: 0.3 }, at + 1.75);
    },
    b2(sc, tl, at) {
      const L = lb(sc);
      sc.pk.add(tl, at + 0.2, { from: 'atk', to: 'srv', bend: -0.12, col: 'atk', label: L.old, dur: 1200, hdr: { title: 'Kimlik doğrulama mesajı (kayıttan)', f: [['Kullanıcı', 'ali'], ['İçerik', 'aynı şifreli mesaj'], ['Tazelik', 'kontrol edilmedi', 'eski']] } });
      sc.fx.pill('srv', L.accepted, 'atk', tl, at + 1.45, { dy: 128 });
      sc.fx.hit('srv', '', tl, at + 1.45);
    },
    b3(sc, tl, at) {
      const L = lb(sc);
      tl.to(sc.st, { mem: 1, duration: 0.3 }, at);
      sc.pk.add(tl, at + 0.4, { from: 'mem', to: 'pc', col: 'atk', shape: 'diamond', label: L.nt, dur: 600, size: 1.2 });
      sc.pk.add(tl, at + 1.1, { from: 'srv', to: 'pc', bend: 0.18, col: 'con', label: L.challenge, dur: 1000 });
      sc.fx.pill('pc', L.resp, 'atk', tl, at + 2.15, { dy: -92, s: 14 });
      sc.pk.add(tl, at + 2.5, { from: 'pc', to: 'srv', bend: -0.18, col: 'atk', label: 'NTLM yanıtı', dur: 1000 });
      sc.fx.pill('srv', L.nopass, 'atk', tl, at + 3.5, { dy: 166 });
    },
  },

  defense: {
    b1(sc, tl, at) {
      const L = lb(sc);
      sc.fx.heal('srv', tl, at);
      sc.fx.heal('pc', tl, at);
      tl.to(sc.st, { mem: 0, duration: 0.3 }, at);
      sc.pk.add(tl, at + 0.1, { from: 'srv', to: 'sw', col: 'def', label: L.nonce, dur: 700 });
      sc.pk.add(tl, at + 0.82, { from: 'sw', to: 'user', col: 'def', label: L.nonce, dur: 700 });
      sc.pk.add(tl, at + 1.4, { from: 'atk', to: 'srv', bend: -0.12, col: 'atk', label: L.old || '', dur: 1000, stopAt: 0.84, burst: 10 });
      sc.fx.shield('srv', L.rejected, tl, at + 2.2, { dy: 128 });
      sc.fx.pill([sc.n.srv[0] - 230, sc.n.srv[1] + 110], L.used, 'mute', tl, at + 2.3, { dy: 0, s: 14 });
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { otp: 0.001 }, at);
      tl.to(sc.st, { otp: 0.999, duration: 3, ease: 'none' }, at + 0.1);
      tl.set(sc.st, { code: 1, otp: 1.001 }, at + 3.15);
    },
    b3(sc, tl, at) {
      sc.pk.add(tl, at + 0.2, { from: 'pc', to: 'srv', bend: -0.18, col: 'atk', label: lb(sc).negotiate, dur: 1100, stopAt: 0.86, burst: 10 });
      sc.fx.shield('srv', lb(sc).kerberos, tl, at + 1.1, { dy: 150 });
    },
  },
};
