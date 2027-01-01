// Sen dene göstergeleri (V3_3 § 1.3–1.4): sahnenin altındaki "Ne oldu?" günlüğü ve sağ üstteki durum etiketi.
// Günlük satırları içerik dosyasından (lab.log) gelir; satırın başındaki işaret türünü belirler:
// ⚠ saldırı (kırmızı) · 🛡 önlem (yeşil) · ✓ sonuç iyi (yeşil) · ℹ bilgi (mavi, varsayılan).
import { esc } from '../core/util.js';

const KIND = { '⚠': 'atk', '🛡': 'def', '✓': 'ok', 'ℹ': 'info' };
const ICON = { atk: '⚠', def: '🛡', ok: '✓', info: 'ℹ' };
export const WORD = { ok: 'SALDIRI BAŞARILI', blocked: 'ENGELLENDİ', idle: 'SALDIRI YOK', partial: 'KISMEN' };
export const fill = (s, v = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));

export class LabLog {
  constructor(el, spec = {}) {
    this.el = el; this.spec = spec; this.rows = []; this.mute = false;
    el.setAttribute('role', 'log'); el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-label', 'Ne oldu?');
  }

  // İçerikteki satır: lab.log[anahtar], {yer tutucular} doldurulur. Anahtar yoksa konsola uyarı (testler yakalar).
  key(k, v) {
    const s = this.spec[k];
    if (s == null) { console.warn('lab.log anahtarı yok: ' + k); return; }
    this.add(fill(s, v));
  }

  add(text) {
    if (this.mute || !text) return;
    let t = String(text).trim(), kind = 'info';
    const first = [...t][0];
    if (KIND[first]) { kind = KIND[first]; t = t.slice(first.length).replace(/^️/, '').trim(); }
    const top = this.rows[0];
    // Canlı döngüde aynı olay art arda gelirse yeni satır yerine sayaç artar.
    if (top && top.t === t) { top.n++; this.paintTop(); return; }
    const li = document.createElement('li');
    li.className = `lablog__row is-${kind}`;
    li.innerHTML = `<span class="lablog__ic" aria-hidden="true">${ICON[kind]}</span><span class="lablog__t">${esc(t)}</span>`;
    this.el.prepend(li);
    this.rows.unshift({ t, kind, n: 1, li });
    this.trim();
  }

  paintTop() {
    const r = this.rows[0];
    let b = r.li.querySelector('.lablog__n');
    if (!b) { b = document.createElement('b'); b.className = 'lablog__n'; r.li.querySelector('.lablog__t').append(' ', b); }
    b.textContent = '×' + r.n;
  }

  // En fazla 3 satır; şeride tam sığmayan eski satırlar kesilmez, kaldırılır (en yeni satır her zaman kalır).
  trim() {
    while (this.rows.length > 3) this.rows.pop().li.remove();
    this.rows.forEach((r, i) => r.li.classList.toggle('is-old', i > 0));
    while (this.rows.length > 1 && this.el.scrollHeight > this.el.clientHeight + 1) this.rows.pop().li.remove();
  }

  clear() { this.rows = []; this.el.replaceChildren(); }
  last() { return this.rows[0]?.t || ''; }
}

export class LabStatus {
  constructor(el, spec = {}) { this.el = el; this.spec = spec; this.kind = ''; this.reason = ''; }

  // kind: ok | blocked | idle | partial. key: blocked için önlem kimliği (status.blocked[key]); diğerlerinde
  // status[key] ya da doğrudan metin. Değişmediyse yeniden çizilmez.
  set(kind, key, vars) {
    const S = this.spec;
    let r = kind === 'blocked' ? (S.blocked?.[key] ?? (typeof S.blocked === 'string' ? S.blocked : '')) : key != null ? (S[key] ?? key) : S[kind];
    r = fill(r || '', vars);
    if (kind === this.kind && r === this.reason) return;
    this.kind = kind; this.reason = r;
    this.el.className = 'labstatus is-' + kind;
    this.el.dataset.state = kind;
    this.el.innerHTML = `<b class="labstatus__w">${WORD[kind]}</b>${r ? `<span class="labstatus__r">${esc(r)}</span>` : ''}`;
  }
}
