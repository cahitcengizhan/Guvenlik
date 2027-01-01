// Paket başlığı büyüteci (v2'deki hover/openMag/renderMag/placeMag/inspectLast).
// Paketin üzerine gelince ya da dokununca başlık alanları görünür; dokununca sabitlenir.
// Anlatım modunda bir beat büyüteci kendiliğinden açabilir (sahne durumu: st.mag = paket).
import { esc } from '../core/util.js';
import { clamp } from './geom.js';

export class Mag {
  constructor(sc) {
    this.sc = sc; this.m = null;
    const h = sc.host;
    h.addEventListener('pointermove', e => this.hover(e, false));
    h.addEventListener('pointerdown', e => this.hover(e, true));
    h.addEventListener('pointerleave', () => { if (this.m && !this.m.pin) this.close(); });
  }

  forPacket(p) { return this.m && this.m.p === p; }

  hover(e, press) {
    if (e.target.closest?.('.mag, .balloon, button, input')) return;
    const [x, y] = this.sc.fromPx(e.clientX, e.clientY);
    let best = null, bd = 30 / Math.max(0.4, this.sc.view?.s || 1) + 8;
    for (const p of this.sc.pk.live()) {
      if (!p.hdr) continue;
      const [px, py] = this.sc.pk.posOf(p), d = Math.hypot(px - x, py - y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { this.open(best, press); if (press) e.preventDefault(); }
    else if (this.m && !this.m.pin && !press) this.close();
  }

  open(p, pin, hdr = p?.hdr) {
    if (this.m && this.m.p === p && p) {
      if (pin && !this.m.pin) { this.m.pin = true; p.hold = true; this.render(); }
      return;
    }
    this.close();
    const el = document.createElement('div');
    el.className = 'mag'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Paket başlığı');
    this.sc.over.append(el);
    this.m = { el, p, pin: !!pin, hdr, at: p ? this.sc.pk.posOf(p) : null };
    if (pin && p) p.hold = true;
    this.render(); this.place();
    this.sc.emit('inspect', hdr);
  }

  render() {
    const m = this.m, h = m.hdr;
    m.el.innerHTML = `<h4><span>${esc(h.title || 'Paket')}</span>${m.pin ? '<button class="mag__x" type="button" aria-label="Büyüteci kapat">✕</button>' : ''}</h4>
      <table>${h.f.map(f => `<tr><td>${esc(f[0])}</td><td class="${f[2] ? 'is-bad' : ''}">${esc(f[1])}${f[2] ? ' · ' + esc(f[2]) : ''}</td></tr>`).join('')}</table>
      ${h.note ? `<p class="mag__note">${esc(h.note)}</p>` : ''}${m.pin ? '' : '<p class="mag__note">Sabitlemek için pakete dokun.</p>'}`;
    const x = m.el.querySelector('.mag__x');
    if (x) x.onclick = () => this.close();
  }

  place() {
    const m = this.m;
    if (!m) return;
    const host = this.sc.host, W = host.clientWidth, H = host.clientHeight, w = m.el.offsetWidth, h = m.el.offsetHeight;
    let x = W / 2 - w / 2, y = 10;
    const at = m.p && m.p.t > 0 && m.p.t < 1 ? this.sc.pk.posOf(m.p) : m.at;
    if (at) {
      const [px, py] = this.sc.toPx(at);
      x = px + 18; y = py - h - 14;
      if (x + w > W - 6) x = px - w - 18;
      if (y < 6) y = py + 18;
      m.at = at;
    }
    m.el.style.left = clamp(x, 6, Math.max(6, W - w - 6)) + 'px';
    m.el.style.top = clamp(y, 6, Math.max(6, H - h - 6)) + 'px';
  }

  close() {
    if (!this.m) return;
    if (this.m.p) this.m.p.hold = false;
    this.m.el.remove();
    this.m = null;
  }

  // Alt bardaki "Son paket": canlı ya da en son başlıklı paketi gösterir.
  inspectLast() {
    const live = this.sc.pk.live().filter(p => p.hdr).sort((a, b) => b.born - a.born)[0];
    if (live) { this.open(live, true); return true; }
    const last = this.sc.pk.lastHdr;
    if (last) { this.close(); this.open(null, true, last.hdr); return true; }
    return false;
  }

  // Anlatım: st.mag bir zaman çizgisi paketini gösteriyorsa büyüteç ona sabitlenir.
  sync() {
    const k = this.sc.st.mag, want = k ? this.sc.pk.tlp[k - 1] : null;
    if (want && want !== this.auto) {
      this.auto = want;
      this.open(want, true);
      this.m.auto = true;
    } else if (!want && this.auto) {
      this.auto = null;
      if (this.m?.auto) this.close();
    }
    if (this.m && this.m.p && !this.m.pin) this.place();
    else if (this.m?.auto) this.place();
  }
}
