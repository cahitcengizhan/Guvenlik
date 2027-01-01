// Açılış adımının HTML'i. Hem açılış adımı (intro.js) hem de derlemede index.html'e yazılan statik açılış iskeleti
// (V3_4_HIZ.md § 2.4) bunu kullanır; iskelet ile gerçek adım aynı yerleşimde olur, geçişte zıplama olmaz.
// Kürenin yerinde CSS yer tutucu (.globe-ph) durur; küre ilk karesini çizince solar.
import { esc } from '../../core/util.js';
import { INTRO } from '../../content/intro.js';

export const introMarkup = (name = '') => `
    <div class="intro__world" aria-hidden="true"><div class="globe-ph"></div><div class="globe-host"></div></div>
    <div class="intro__text">
      <p class="eyebrow">${esc(INTRO.eyebrow)}</p>
      <h1 class="display">${esc(INTRO.title)}</h1>
      <div class="intro__counter is-hidden" data-b="2">
        <span class="intro__num mono">${esc(INTRO.counter.shown)}</span>
        <span class="intro__sub">${esc(INTRO.counter.sub)}</span>
      </div>
      <ul class="intro__parts">${INTRO.parts.map(p => `<li class="is-hidden" data-b="3">${esc(p)}</li>`).join('')}</ul>
      <div class="intro__name">${name}</div>
    </div>
    <p class="source is-hidden" data-b="2">${esc(INTRO.source)}</p>`;

// İskelette ad kutusunun yeri görünmez bir kopyayla ayrılır (uygulama gelince gerçek kutu aynı yere oturur).
const nameShape = () => `<div class="namebox namebox--compact is-hidden"><p class="namebox__hint">${esc(INTRO.nameHint)}</p>
      <div class="namebox__row"><input disabled tabindex="-1"><input disabled tabindex="-1"><button class="btn btn--primary" type="button" disabled tabindex="-1">Kaydet</button></div>
      <p class="namebox__err"></p></div>`;

export const skeletonMarkup = () => `<div class="step step--intro" data-skeleton aria-hidden="true">${introMarkup(nameShape())}</div>`;
