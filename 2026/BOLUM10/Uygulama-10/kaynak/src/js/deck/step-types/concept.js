// Kavram (V3_SPEC.md § 6.3): solda başlık ve en fazla 3 madde, sağda "normal hâli" gösteren kavram animasyonu.
// Maddeler ve animasyon → ile beat beat gelir; animasyon geri sarılabilir zaman çizgisidir.
import { esc } from '../../core/util.js';
import { CONCEPTS } from '../../scenes/index.js';
import { Scene } from '../../stage/scene.js';
import { buildStory } from '../../stage/timeline.js';
import { stepEl, reveal, todo, partClass } from './common.js';

export default function concept(step) {
  const t = step.topic, c = t.concept, def = CONCEPTS[c.visual];
  const n = c.bullets.length || step.beats;
  const bullets = Array.from({ length: n }, (_, i) => c.bullets[i]
    ? `<li data-b="${i + 1}">${c.bullets[i]}</li>`
    : `<li data-b="${i + 1}" class="todo">Madde ${i + 1}</li>`).join('');
  const el = stepEl('step--concept' + partClass(step), `
    <div class="concept__text">
      <p class="eyebrow">${t.no} / 10 · Normalde nasıl çalışır?</p>
      <h1 class="title">${esc(c.title)}</h1>
      ${c.lead ? `<p class="concept__lead">${esc(c.lead)}</p>` : ''}
      <ul class="bullets">${bullets}</ul>
    </div>
    <div class="concept__visual" aria-hidden="true">${def ? '<div class="scene-host"></div>' : todo('Kavram animasyonu: ' + c.visual, 'sonraki aşama')}</div>`);
  let sc = null, story = null;
  const ensure = () => {
    if (!def || story) return;
    sc = new Scene(el.querySelector('.scene-host'), def, { mode: 'story', seed: t.id + ':kavram', labels: c.labels });
    story = buildStory(sc, Array.from({ length: n }, (_, i) => ({ id: 'c' + (i + 1) })), def.beats, 'concept');
  };
  return {
    el, mode: 'text',
    show(b, instant) {
      ensure();
      const a = reveal(el, b, instant), s = story ? story.show(b, instant) : null;
      if (!a || !s) return a || s;
      const tl = window.gsap.timeline();
      tl.add(a, 0).add(s, 0);
      return tl;
    },
    scrub: f => story?.scrub(f),
    destroy() { story?.kill(); sc?.destroy(); },
  };
}
