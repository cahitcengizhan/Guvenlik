// Sen dene (V3_SPEC.md § 6.5, V3_3 § 1): sahne solda (etkileşim modu), görev paneli sağda. Sahne kutusu üç katlıdır:
// üstte rozet ve durum etiketi, ortada 16:9 sahne, altta "Ne oldu?" günlüğü (sahneyi örtmez). Sahne beat'le değil
// kullanıcının kontrolleriyle ve canlı döngüyle ilerler; geri sarma yoktur. "Sahneyi sıfırla" sahneyi ve kontrolleri
// baştan kurar, görevler korunur.
import { esc, mulberry32, seedOf } from '../../core/util.js';
import { Eng } from '../../core/engine.js';
import { on } from '../../core/bus.js';
import { next, deck } from '../deck.js';
import { SCENES } from '../../scenes/index.js';
import { LABS } from '../../labs/index.js';
import { Scene } from '../../stage/scene.js';
import { makeLab } from '../../labs/runtime.js';
import { Controls } from '../../ui/controls.js';
import { TaskPanel, md } from '../../ui/tasks.js';
import { LabLog, LabStatus } from '../../ui/labhud.js';
import { stepEl, todo, partClass } from './common.js';

const BADGE = 'Sen dene · kendi cihazında da yapabilirsin';

// Görev tamamlanınca balonda görünen metin: hedef görevde kullanılan kontrole göre (task.done[via] ya da kontrolün
// done'u), değilse görevin done metni.
export function doneText(spec, task, via) {
  if (task.done && typeof task.done === 'object') return task.done[via] || task.done.default || '';
  const c = via && (spec.controls || []).find(k => k.id === via);
  return (task.goal && c?.done) || task.done || '';
}

export default function lab(step) {
  const t = step.topic, spec = t.lab, mod = LABS[spec.lab];
  if (!mod) {
    const el = stepEl('step--lab' + partClass(step), `<div class="scene__bg" aria-hidden="true"></div><span class="lab__badge">${BADGE}</span>${todo('Etkileşimli sahne: ' + spec.lab, 'sonraki aşama')}`);
    const panel = document.createElement('div');
    panel.className = 'tasks';
    panel.innerHTML = `<h2 class="tasks__title">${esc(t.title)} · Görevler</h2><ol class="tasks__list">${spec.tasks.map((x, i) => `<li class="task ${i ? 'is-later' : 'is-active'}"><span class="task__text">${x.text ? md(x.text) : `Görev ${i + 1}`}</span></li>`).join('')}</ol>`;
    return { el, panel, mode: 'lab', show: () => null };
  }

  const el = stepEl('step--lab step--stage' + partClass(step), `<div class="lab__head"><span class="lab__badge">${BADGE}</span>
      <button class="btn lab__step" type="button" hidden>Adım ▸</button><p class="lab__toast" role="status" hidden></p><div class="labstatus" aria-live="off"></div></div>
    <div class="scene-host"></div><ol class="lablog"></ol>`);
  const host = el.querySelector('.scene-host'), stepBtn = el.querySelector('.lab__step'), toastEl = el.querySelector('.lab__toast');
  const tasks = new TaskPanel(t, { next, reset: () => restart() });
  const task = id => spec.tasks.find(k => k.id === id);
  const log = new LabLog(el.querySelector('.lablog'), spec.log || {});
  const status = new LabStatus(el.querySelector('.labstatus'), spec.status || {});
  let sc = null, L = null, api = {}, ui = null, toastT = 0;

  const toast = text => { toastEl.textContent = text; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2000); };
  const targetOf = id => {
    const x = task(id);
    if (!x?.target) return null;
    if (x.target === 'stage') return host;
    return ui.el(x.target) || el.querySelector(x.target) || tasks.el.querySelector(x.target);
  };
  // Duruma bağlı görev ipucu: laboratuvar söyler (ör. "DAI açıkken sahte cevap düşer; önce DAI'yi kapat").
  const cond = () => { const id = tasks.activeId; if (id) tasks.note(id, api.cond?.(id) || ''); };

  function start() {
    const def = mod.scene ? SCENES[mod.scene] : null;
    const box = document.createElement('div');
    tasks.ctlRoot.replaceChildren(box);
    ui = new Controls(box, spec.controls || []);
    if (def) sc = new Scene(host, def, { mode: 'lab', seed: t.id + ':lab', labels: { ...t.attack?.labels, ...t.defense?.labels, ...spec.words } });
    L = makeLab(sc);
    status.set('idle');
    const rnd = mulberry32(seedOf(t.id + ':lab'));
    api = mod.init({
      L, sc, ui, host, spec, rnd, words: spec.words || {}, topic: t,
      done: (id, via) => tasks.done(id, via),
      active: () => tasks.activeId,
      complete: () => tasks.complete,
      say: (text, pin) => sc?.balloon.flash(text, pin || null),
      log: (k, v) => log.key(k, v),
      note: text => log.add(text),
      state: (kind, key, vars) => status.set(kind, key, vars),
      challenge: id => tasks.challenge(id),
      toast,
    }) || {};
    if (sc && !sc.onTick) sc.onTick = sdt => L.advance(sdt);
    ui.onAny = () => cond();
    tasks.hooks.prep = id => { api.prep?.(id); cond(); };
    tasks.hooks.target = id => api.target?.(id) || targetOf(id);
    tasks.hooks.targets = id => (task(id).accept || []).map(c => ui.el(c)).filter(Boolean);
    tasks.hooks.onDone = (id, via) => {
      const text = doneText(spec, task(id), via);
      if (text) (api.say || ((s, p) => sc?.balloon.flash(s, p)))(text, task(id).pin || null);
      api.onDone?.(id, via);
    };
  }

  function stop() {
    try { api.destroy?.(); } catch (e) { console.error(e); }
    L?.destroy(); sc?.destroy();
    sc = null; L = null; api = {};
  }

  // Sahneyi sıfırla: bütün kontroller başlangıca döner, görevler korunur.
  function restart() {
    stop();
    host.replaceChildren();
    host.className = 'scene-host';
    log.clear();
    start();
    tasks.start();
    log.add('ℹ Sahne sıfırlandı; kontroller başlangıç hâlinde, görevlerin korunuyor.');
  }

  const offT = on('transport', D => { stepBtn.hidden = !D.paused; });
  stepBtn.hidden = !deck.paused;
  stepBtn.addEventListener('click', () => { Eng.step += 120; });
  let started = false;

  return {
    el, panel: tasks.el, mode: 'lab', layout: mod.layout || '',
    show() { if (!started) { started = true; start(); tasks.start(); } return null; },
    inspect: () => !!sc?.mag.inspectLast(),
    destroy() {
      offT(); clearTimeout(toastT);
      stop();
      tasks.destroy();
      Eng.speed = deck.slow ? 0.25 : 1;
    },
  };
}
