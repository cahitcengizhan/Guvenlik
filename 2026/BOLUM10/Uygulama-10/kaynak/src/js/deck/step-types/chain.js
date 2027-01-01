// Final anlatımı (V3_SPEC.md § 6.8): beş halkalı saldırı zinciri; 4 hazır senaryo beat olarak oynar ve geri sarılır.
import { esc } from '../../core/util.js';
import { SCENES } from '../../scenes/index.js';
import { Scene } from '../../stage/scene.js';
import { buildStory } from '../../stage/timeline.js';
import { stepEl } from './common.js';

export default function chain(step) {
  const t = step.topic, def = SCENES[t.story.scene];
  const el = stepEl('step--chain step--stage part-3', `<div class="scene__bg" aria-hidden="true"></div><div class="scene-host"></div>
    <div class="scene__head"><span class="pill pill--con">Final</span><span class="scene__title">${esc(t.title)}</span></div>`);
  let sc = null, story = null;
  const ensure = () => {
    if (story) return story;
    sc = new Scene(el.querySelector('.scene-host'), def, { mode: 'story', seed: 'final', topic: t, words: t.lab.words });
    const runs = Object.fromEntries(t.story.beats.map(b => [b.id, (s, tl, at) => def.play(s, tl, at, b.set, t)]));
    story = buildStory(sc, t.story.beats.map(b => ({ ...b, cam: 'all' })), runs, 'story');
    return story;
  };
  return {
    el, mode: 'scene',
    show: (b, instant) => ensure().show(b, instant),
    scrub: f => ensure().scrub(f),
    destroy() { story?.kill(); sc?.destroy(); },
  };
}
