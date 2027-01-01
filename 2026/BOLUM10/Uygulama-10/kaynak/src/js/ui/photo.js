// Gerçek olay fotoğrafları (DUZELTME_LISTESI madde 4, V3_8 A.2). Fotoğrafın altında yazı yok. Temsilî fotoğraflarda
// (Panix, Kaminsky, WannaCry) sol üst köşede “Temsilî” etiketi; sağ alt köşede küçük, yarı saydam ⓘ: basınca ya da
// üzerine gelince tek satır künye baloncuğu (yazar · lisans · Wikimedia Commons). Esc ya da dışarı tıklama kapatır.
// Bütün künyeler Ayarlar → Görsel kaynakları'nda da listelenir (credit() orada da kullanılır).
import { esc } from '../core/util.js';

const a = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
export const credit = f => `Fotoğraf: ${esc(f.author)} · ${a(f.licenseUrl, f.license)} · ${a(f.page, 'Wikimedia Commons')}`;

export const photoFigure = (f, variant = '') => `
  <figure class="iphoto${variant ? ' iphoto--' + variant : ''}">
    <img src="${esc(f.src)}" alt="${esc(f.alt)}" width="960" height="720" decoding="async">
    ${f.rep ? '<span class="iphoto__rep">Temsilî</span>' : ''}
    <button type="button" class="iphoto__info" aria-label="Fotoğraf künyesi" aria-expanded="false">ⓘ</button>
    <span class="iphoto__credit" role="tooltip" hidden>${credit(f)}</span>
  </figure>`;

// Baloncukları bağlar; dönen işlev dinleyicileri kaldırır.
export function bindPhotos(root) {
  const figs = [...root.querySelectorAll('.iphoto')];
  if (!figs.length) return () => {};
  const parts = f => [f.querySelector('.iphoto__info'), f.querySelector('.iphoto__credit')];
  const isOpen = () => figs.some(f => !parts(f)[1].hidden);
  const close = () => figs.forEach(f => { const [b, c] = parts(f); c.hidden = true; b.setAttribute('aria-expanded', 'false'); });
  const open = f => { close(); const [b, c] = parts(f); c.hidden = false; b.setAttribute('aria-expanded', 'true'); };
  for (const f of figs) {
    const [b, c] = parts(f);
    b.addEventListener('click', e => { e.stopPropagation(); if (c.hidden) open(f); else close(); });
    b.addEventListener('mouseenter', () => open(f));
    f.addEventListener('mouseleave', close);
  }
  const onDown = e => { if (!e.target.closest('.iphoto__info, .iphoto__credit')) close(); };
  // Esc yalnızca baloncuğu kapatır; konu haritasını açmaz (yakalama aşamasında durdurulur).
  const onKey = e => { if (e.key === 'Escape' && isOpen()) { close(); e.stopPropagation(); e.preventDefault(); } };
  document.addEventListener('pointerdown', onDown);
  document.addEventListener('keydown', onKey, true);
  return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey, true); };
}
