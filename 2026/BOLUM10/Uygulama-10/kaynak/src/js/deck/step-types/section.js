// Bölüm başlığı (10.1 / 10.2 / 10.3) ve gündem. Giriş: numara ölçekle gelir, konular soldan kayar (≤ 1,2 sn).
import { esc } from '../../core/util.js';
import { PARTS, TOPICS } from '../steps.js';
import { AGENDA } from '../../content/intro.js';
import { stepEl, reveal, partClass } from './common.js';

function agenda() {
  const [pre, word, post] = AGENDA.footer;
  const el = stepEl('step--agenda', `
    <h1 class="title">${esc(AGENDA.title)}</h1>
    <ol class="agenda__boxes">${AGENDA.boxes.map((t, i) => `<li data-b="1"><span class="agenda__no mono">${i + 1}</span>${esc(t)}</li>`).join('')}</ol>
    <p class="agenda__foot" data-b="2">${esc(pre)}<span class="underline">${esc(word)}</span>${esc(post)}</p>`);
  return { el, mode: 'text', show: (b, instant) => reveal(el, b, instant) };
}

export default function section(step) {
  if (step.kind === 'agenda') return agenda();
  const p = PARTS[step.part];
  const topics = p.topics.map(id => TOPICS.find(t => t.id === id));
  const el = stepEl('step--section' + partClass(step), `
    <span class="section__no mono">${esc(p.no)}</span>
    <h1 class="display">${esc(p.title)}</h1>
    <ol class="section__topics">${topics.map(t => `<li><span class="topic-no mono">${t.no}</span>${esc(t.title)}</li>`).join('')}</ol>`);
  return {
    el, mode: 'text',
    show: (b, instant) => reveal(el, b, instant),
    enter() {
      const gsap = window.gsap;
      gsap.timeline()
        .from(el.querySelector('.section__no'), { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'all' })
        .from(el.querySelectorAll('.section__topics li'), { x: -40, autoAlpha: 0, duration: 0.35, stagger: 0.1, ease: 'power2.out', clearProps: 'all' }, 0.3);
    },
  };
}
