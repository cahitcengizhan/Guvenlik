// Açılış (V3_SPEC.md § 6.1). Beat 1: küre döner, Botnet noktalarından tek hedefe yaylar. Beat 2: sayaç 0'dan yükselir.
// Beat 3: küre küçülüp sola kayar, üç alt bölümün başlıkları sağdan gelir. WebGL yoksa aynı sahne 2D haritada oynar.
// Küre yalnızca açılışta yüklenir; açılıştan çıkınca temizlenir.
import { RM } from '../../core/motion.js';
import { INTRO } from '../../content/intro.js';
import { nameBox } from '../../ui/namebox.js';
import { createGlobe } from '../../stage/globe.js';
import { stepEl, reveal } from './common.js';
import { introMarkup } from './intro-markup.js';

export default function intro() {
  const el = stepEl('step--intro', introMarkup());
  const box = nameBox({ hint: INTRO.nameHint, compact: true });
  el.querySelector('.intro__name').append(box.el);
  const num = el.querySelector('.intro__num'), host = el.querySelector('.globe-host');
  let globe = null, beat = 0, dead = false, ro = null, loading = null;

  // Küre ilk gösterimde (kap sayfadayken) kurulur.
  function ensure() {
    if (globe || loading) return;
    // İlk kare çizilince data-globe yazılır ve yer tutucu 300 ms'de solar (V3_4 § 2.5).
    const ph = el.querySelector('.globe-ph');
    const onFrame = () => { if (dead || !globe) return; el.dataset.globe = globe.mode; el.dataset.points = globe.count; ph?.classList.add('is-gone'); setTimeout(() => ph?.remove(), 350); };
    loading = createGlobe(host, { onFrame }).then(g => {
      if (dead) { g.destroy(); return; }
      globe = g;
      g.setBeat(beat);
      ro = new ResizeObserver(() => g.resize());
      ro.observe(host);
    }).catch(e => console.error(e));
  }

  return {
    el, mode: 'text',
    show(b, instant) {
      ensure();
      beat = b;
      globe?.setBeat(b);
      el.classList.toggle('is-parts', b >= 3);
      const tl = reveal(el, b, instant);
      // Sayaç 0'dan sayarak yükselir.
      if (b === 2 && tl && !RM.on) {
        const o = { v: 0 };
        tl.to(o, { v: INTRO.counter.value, duration: 1.2, ease: 'power2.out',
          onUpdate: () => { num.textContent = o.v.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' milyon'; },
          onComplete: () => { num.textContent = INTRO.counter.shown; } }, 0);
      } else num.textContent = INTRO.counter.shown;
      return tl;
    },
    destroy() {
      dead = true;
      ro?.disconnect();
      globe?.destroy();
      host.remove();
      box.destroy();
    },
  };
}
