// Saldırı ve önlem sahnesi (anlatım modu). Saldırı ve önlem aynı sahne nesnesini kullanır: önlem adımına
// geçince sahne yeniden kurulmaz, saldırının son hâlinin üstüne önlem zaman çizgisi oynar (V3_SPEC.md § 6.4).
import { esc } from '../../core/util.js';
import { SCENES } from '../../scenes/index.js';
import { Scene } from '../../stage/scene.js';
import { buildStory } from '../../stage/timeline.js';
import { stepEl, reveal, todo, beatChips, partClass } from './common.js';

// Aynı konunun saldırı ↔ önlem geçişinde sahne korunur. Başka bir adıma geçilince temizlenir.
let keep = null;

function drop() {
  if (!keep) return;
  clearTimeout(keep.timer);
  for (const s of Object.values(keep.stories)) s.kill();
  keep.sc?.destroy();
  keep = null;
}

function acquire(t, def) {
  if (keep && keep.id === t.id) { clearTimeout(keep.timer); return keep; }
  drop();
  const host = document.createElement('div');
  host.className = 'scene-host';
  keep = { id: t.id, def, host, sc: null, stories: {}, timer: 0 };
  return keep;
}

const head = (step, t) => {
  const atk = step.phase === 'attack';
  return `<div class="scene__head"><span class="pill pill--${atk ? 'atk' : 'def'}">${atk ? 'Saldırı' : 'Önlem'}</span><span class="scene__title">${esc(t.title)}</span></div>`;
};

export default function sceneStep(step) {
  const t = step.topic, phase = step.phase;
  const part = phase === 'attack' ? t.attack : t.defense;
  const def = SCENES[part.scene];
  if (!def || !Array.isArray(part.beats)) {
    const el = stepEl(`step--scene is-${phase}` + partClass(step), `<div class="scene__bg" aria-hidden="true"></div>${head(step, t)}${todo('Sahne: ' + part.scene, 'sonraki aşama')}${beatChips(step.beats)}`);
    return { el, mode: 'scene', show: (b, instant) => reveal(el, b, instant) };
  }

  const el = stepEl(`step--scene step--stage is-${phase}` + partClass(step), `<div class="scene__bg" aria-hidden="true"></div>`);
  const k = acquire(t, def);
  el.append(k.host);
  el.insertAdjacentHTML('beforeend', head(step, t));

  // Kalıcı "Ne oluyor?" paneli (V3_1_ANLATIM.md § 1.3): amaç satırı, beat'lerle biriken numaralı adımlar ve önlemin son
  // beat'inde "Neden işe yarar?". Liste sahne durumundan (st.beat) çizilir; ← ile geri sarınca liste de geri döner.
  const atk = phase === 'attack';
  const panel = document.createElement('section');
  panel.className = `narr is-${phase}`;
  panel.setAttribute('aria-label', 'Ne oluyor?');
  panel.innerHTML = `<p class="eyebrow">${t.no} / 10 · ${atk ? 'Saldırı nasıl işler?' : 'Nasıl önlenir?'}</p>
    <h2 class="narr__title">${esc(part.title || t.title)}</h2>
    ${part.goal ? `<p class="narr__goal">${esc(part.goal)}</p>` : ''}
    <ol class="narr__list">${part.beats.map((b, i) => `<li data-i="${i}"><span class="narr__no mono">${i + 1}</span><span>${esc(b.say || '')}</span></li>`).join('')}</ol>
    ${!atk && part.why ? `<div class="narr__why"><b>Neden işe yarar?</b> ${esc(part.why)}</div>` : ''}`;
  const items = [...panel.querySelectorAll('.narr__list li')], why = panel.querySelector('.narr__why');
  const paintPanel = () => {
    const st = k.sc?.st;
    if (!st) return;
    const n = Math.max(0, Math.min(items.length, st.beat || 0));
    items.forEach((li, i) => { li.className = i >= n ? 'is-later' : i === n - 1 ? 'is-now' : 'is-past'; });
    if (why) why.classList.toggle('is-on', n === items.length && st.say === items.length - 1);
  };
  // Panel kaydırılmaz: sığmazsa önce satır aralığı, sonra yazı küçülür.
  const fitPanel = () => {
    panel.style.removeProperty('--nf'); panel.classList.remove('is-tight');
    if (!panel.isConnected || matchMedia('(max-width: 759px)').matches) return;
    const box = panel.parentElement;
    if (box.scrollHeight > box.clientHeight + 1) panel.classList.add('is-tight');
    for (let f = 0.97; f >= 0.8 && box.scrollHeight > box.clientHeight + 1; f -= 0.03) panel.style.setProperty('--nf', f.toFixed(2));
  };
  addEventListener('resize', fitPanel);

  // Sahne, kabı sayfadayken (boyutu belliyken) kurulur.
  function story() {
    if (!k.sc) {
      k.sc = new Scene(k.host, def, { mode: 'story', seed: t.id, panel: true, labels: { ...t.attack.labels, ...t.defense.labels } });
      k.sc.bind(() => k.paintPanel?.());
    }
    k.paintPanel = paintPanel;
    const S = k.stories;
    if (!S.attack) S.attack = buildStory(k.sc, t.attack.beats, def.attack, 'attack');
    if (phase === 'defense') {
      S.attack.end();
      if (!S.defense) S.defense = buildStory(k.sc, t.defense.beats, def.defense, 'defense');
      return S.defense;
    }
    S.defense?.seek(0);
    return S.attack;
  }

  let fitted = false;
  return {
    el, panel, mode: 'narr', keepsScene: true,
    show(b, instant) {
      const s = story().show(b, instant);
      paintPanel();
      if (!fitted) { fitted = true; requestAnimationFrame(fitPanel); }
      return s;
    },
    scrub: f => { story().scrub(f); paintPanel(); },
    inspect: () => !!k.sc?.mag.inspectLast(),
    destroy() { removeEventListener('resize', fitPanel); k.paintPanel = null; k.timer = setTimeout(drop, 0); },
  };
}
