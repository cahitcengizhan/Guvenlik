// Sen dene kontrolleri: düğme, aç/kapa, segment, kaydırıcı. Etiketler ve açıklamalar içerik dosyasından gelir.
// V3_3 § 1.1: her kontrolün altında her zaman görünen tek satırlık açıklama (info) ve yanında ⓘ düğmesi; ⓘ terim
// kartıyla aynı bileşende "Ne? · Neye karşı? · Açınca ne değişir?" kartını açar. Eski "Ayarlar" açılır kutusu yok:
// adv: true olan kontroller varsayılan olarak açık "Gelişmiş" bölümündedir.
// Aç/kapa kontrolüne ekranda "anahtar" denmez; kontrolün adı ve durumu ("Açık" / "Kapalı") yazılır.
import { esc } from '../core/util.js';
import { play } from '../core/sound.js';
import { showPop } from './glossary-pop.js';

// Kaydırıcı değeri: fmt verilirse ({n} değer, {z} değer + offset; ör. “90 gün → gün 190”), yoksa değer + birim.
const out = (c, v) => (c.fmt ? c.fmt.replace('{n}', v).replace('{z}', +v + (c.offset || 0)) : v + (c.unit ? ' ' + c.unit : ''));

function control(c) {
  if (c.kind === 'toggle') {
    return `<button type="button" class="toggle ctl" data-ctl="${c.id}" role="switch" aria-checked="${!!c.on}">` +
      `<span class="toggle__track" aria-hidden="true"><span class="toggle__dot"></span></span>` +
      `<span class="toggle__label">${esc(c.label)}</span><span class="toggle__state">${c.on ? 'Açık' : 'Kapalı'}</span></button>`;
  }
  if (c.kind === 'seg') {
    return `<div class="segctl ctl${c.options.length > 3 ? ' segctl--many' : ''}" data-ctl="${c.id}" role="group" aria-label="${esc(c.label)}"><span class="segctl__label">${esc(c.label)}</span>` +
      `<span class="seg">${c.options.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(c.value)}">${esc(t)}</button>`).join('')}</span></div>`;
  }
  if (c.kind === 'range') {
    return `<label class="rng ctl" data-ctl="${c.id}"><span class="rng__label">${esc(c.label)}</span>` +
      `<input type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output class="mono">${esc(out(c, c.value))}</output></label>`;
  }
  return `<button type="button" class="btn ctl${c.col ? ' btn--' + c.col : ''}" data-ctl="${c.id}" aria-pressed="false">${esc(c.label)}</button>`;
}

// Kontrol + ⓘ + açıklama satırı + (gerekirse) durum notu.
const box = c => `<div class="ctlbox" data-box="${c.id}"><div class="ctlbox__row">${control(c)}` +
  (c.what ? `<button type="button" class="ctl__i" data-info="${c.id}" aria-label="${esc(c.label)}: ayrıntı" aria-haspopup="dialog">ⓘ</button>` : '') +
  `</div>${c.info ? `<p class="ctl__info">${esc(c.info)}</p>` : ''}<p class="ctl__note" hidden></p></div>`;

export class Controls {
  constructor(root, list) {
    this.root = root; this.spec = {}; this.h = {}; this.v = {}; this.onAny = null;
    for (const c of list) { this.spec[c.id] = c; this.v[c.id] = c.kind === 'toggle' ? !!c.on : c.value; }
    const main = list.filter(c => !c.adv), adv = list.filter(c => c.adv);
    root.innerHTML = `<div class="ctls">${main.map(box).join('')}</div>` +
      (adv.length ? `<details class="ctls__adv" open><summary>Gelişmiş</summary><div class="ctls">${adv.map(box).join('')}</div></details>` : '');
    root.addEventListener('click', e => this.click(e));
    root.addEventListener('input', e => {
      const b = e.target.closest('.rng');
      if (!b) return;
      const id = b.dataset.ctl, c = this.spec[id], v = +e.target.value;
      this.v[id] = v;
      b.querySelector('output').textContent = out(c, v);
      if (!c.onRelease) this.fire(id, v);
    });
    // Bırakınca çalışan kaydırıcılar (Zero-Day yama gecikmesi).
    root.addEventListener('change', e => {
      const b = e.target.closest('.rng');
      if (b && this.spec[b.dataset.ctl]?.onRelease) this.fire(b.dataset.ctl, +e.target.value);
    });
  }

  click(e) {
    const info = e.target.closest('[data-info]');
    if (info) { this.card(info); return; }
    const t = e.target.closest('[data-ctl], [data-v]');
    if (!t) return;
    const b = e.target.closest('[data-ctl]');
    if (!b || b.disabled) return;
    const id = b.dataset.ctl, c = this.spec[id];
    if (!c || b.classList.contains('is-off')) return; // laboratuvarın kendi eklediği öğe ya da soluk kontrol
    if (c.kind === 'toggle') { this.set(id, !this.v[id]); play('tick'); this.fire(id, this.v[id]); }
    else if (c.kind === 'seg') {
      const s = e.target.closest('[data-v]');
      if (!s) return;
      const v = isNaN(+s.dataset.v) ? s.dataset.v : +s.dataset.v;
      this.set(id, v); this.fire(id, v);
    } else if (c.kind !== 'range') { play('tick'); this.fire(id); }
  }

  // ⓘ kartı: Ne? · Neye karşı? · Açınca ne değişir? (soru metni kontrolden kontrole değişebilir: effectQ).
  card(btn) {
    const c = this.spec[btn.dataset.info];
    if (!c) return;
    const row = (k, v) => (v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '');
    showPop(btn, `<b>${esc(c.label)}</b><dl class="infocard">${row('Ne?', c.what)}${row('Neye karşı?', c.against)}${row(c.effectQ || 'Açınca ne değişir?', c.effect)}</dl>`);
  }

  on(id, fn) { (this.h[id] = this.h[id] || []).push(fn); }
  fire(id, v) {
    for (const f of this.h[id] || []) { try { f(v); } catch (err) { console.error(err); } }
    try { this.onAny?.(id, v); } catch (err) { console.error(err); }
  }
  el(id) { return this.root.querySelector(`[data-ctl="${id}"]`); }
  get(id) { return this.v[id]; }
  ids() { return Object.keys(this.spec); }

  // Arayüzü değere göre günceller (olay tetiklemez).
  set(id, v) {
    const c = this.spec[id], el = this.el(id);
    if (!c || !el) return;
    this.v[id] = v;
    if (c.kind === 'toggle') {
      el.setAttribute('aria-checked', !!v);
      el.querySelector('.toggle__state').textContent = v ? 'Açık' : 'Kapalı';
    } else if (c.kind === 'seg') {
      el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v) === String(v)));
    } else if (c.kind === 'range') {
      el.querySelector('input').value = v;
      el.querySelector('output').textContent = out(c, v);
    } else {
      el.setAttribute('aria-pressed', !!v);
      el.textContent = v && c.alt ? c.alt : c.label;
    }
  }

  // Soluk kontrol: tıklanmaz, altında neden soluk olduğu yazar.
  disable(id, off = true, why = '') {
    const el = this.el(id);
    if (!el) return;
    el.classList.toggle('is-off', off);
    if (el.tagName === 'BUTTON') el.disabled = off && !why;
    this.note(id, off ? why : '');
  }
  note(id, text) {
    const n = this.root.querySelector(`[data-box="${id}"] .ctl__note`);
    if (n) { n.textContent = text || ''; n.hidden = !text; }
  }
}
