// Gerçek olay (V3_8_OLAYLAR_TERIMLER.md A): her konuda tek olay, tek sayfa, beat yok; ileri basınca Sen dene açılır.
// Solda başlık ve büyük sayı, “Ne oldu?” anlatımı ve kaynaklar; sağda görsel (yeniden çizilmiş SVG ya da Wikimedia Commons
// fotoğrafı) ve altında “Kullanılan zayıflık”, “İşe yarayacak önlem”, “Bu konuyla bağı” kutuları. Fotoğraf künyesi
// fotoğrafın ⓘ baloncuğunda ve Ayarlar → Görsel kaynakları'nda (DUZELTME_LISTESI madde 4). WannaCry'da asıl görsel dünya
// haritasıdır (madde 3), fotoğraf köşede küçük durur.
import { esc } from '../../core/util.js';
import { RM } from '../../core/motion.js';
import { miniSvg } from '../../scenes/minis.js';
import { photoFigure, bindPhotos } from '../../ui/photo.js';
import { stepEl, partClass } from './common.js';

export function statText(st, v = st.to) {
  if (!st) return '';
  if (st.shown) return st.shown;
  if (st.kind === 'year') return String(Math.round(v));
  const d = st.dec || 0;
  const num = v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
  return (st.pre || '') + num + (st.post || '') + (st.unit ? ' ' + st.unit : '');
}

const link = ([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`;
// Haritalı görsellerde fotoğraf görselin yerini almaz, köşede küçük durur.
const MAPS = new Set(['wannacry']);

export default function incident(step) {
  const t = step.topic, x = t.incident;
  const inset = !!x.photo && MAPS.has(x.visual), photoOnly = !!x.photo && !inset;
  const visual = photoOnly ? photoFigure(x.photo) : `<div class="incident__mini"></div>${inset ? photoFigure(x.photo, 'inset') : ''}`;
  const el = stepEl('step--incident' + partClass(step), `
    <article class="incident inc-one">
      <div class="incident__text">
        <p class="eyebrow">${t.no} / 10 · Gerçekte ne oldu?</p>
        <div class="inc__head"><h1 class="title inc__title">${esc(x.title)}</h1>
          ${x.stat ? `<p class="incident__stat mono">${esc(statText(x.stat))}</p>` : ''}</div>
        <p class="incident__story"><b class="incident__k">Ne oldu?</b> ${esc(x.story)}</p>
        <p class="isrc"><span class="incident__k">Kaynaklar</span>${x.sources.map(link).join('<span aria-hidden="true"> · </span>')}</p>
      </div>
      <div class="inc__side">
        <div class="incident__visual${photoOnly ? ' is-photo' : ''}${MAPS.has(x.visual) ? ' is-map' : ''}">${visual}</div>
        <div class="ilink">
          <div class="ibox ibox--atk"><span class="incident__k">Kullanılan zayıflık</span><p>${esc(x.weak)}</p></div>
          <div class="ibox ibox--def"><span class="incident__k">İşe yarayacak önlem</span><p>${esc(x.fix)}</p></div>
          <div class="ibox ibox--con"><span class="incident__k">Bu konuyla bağı</span><p>${esc(x.link)}</p></div>
        </div>
      </div>
    </article>`);
  const unbind = bindPhotos(el);
  const box = el.querySelector('.incident__mini'), num = el.querySelector('.incident__stat');
  const mini = box && x.visual ? miniSvg(x.visual, x.labels) : null;
  if (mini) box.append(mini.svg);
  let played = false;
  const final = () => { mini?.tl.progress(1).pause(); if (num) num.textContent = statText(x.stat); };

  return {
    el, mode: 'text',
    // Tek sayfa, beat yok. Deste adıma girerken show()'u anında çağırır: animasyon enter()'da oynadıysa dokunulmaz,
    // oynamadıysa (hareketi azalt, duraklatma, doğrudan açılış) son hâl çizilir.
    show() { if (!played) final(); return null; },
    // Sayfa açılınca sayı yükselir ve görselin kendi kısa animasyonu bir kez oynar.
    enter(delay = 0) {
      const gsap = window.gsap;
      if (!gsap || RM.on) return;
      played = true;
      if (mini) mini.tl.delay(delay + 0.3).restart(true);
      if (num && x.stat && x.stat.to != null && !x.stat.shown) {
        const o = { v: x.stat.from ?? 0 };
        num.textContent = statText(x.stat, o.v);
        gsap.to(o, { v: x.stat.to, duration: 1.2, delay: delay + 0.3, ease: 'power2.out', onUpdate: () => { num.textContent = statText(x.stat, o.v); }, onComplete: () => { num.textContent = statText(x.stat); } });
      }
    },
    destroy() { mini?.tl.kill(); unbind(); },
  };
}
