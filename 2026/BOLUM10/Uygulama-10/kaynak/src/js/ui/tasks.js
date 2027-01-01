// Görev paneli (V3_SPEC.md § 5, V3_3 § 1.5–1.7). Görevler sırayla açılır. İlk görevler yönlendiricidir: hedef kontrol
// nabız atar, "Nerede?" onu gösterir. Son görev hedef görevidir (goal): kontrol söylenmez; "Nerede?" önce ipucunu
// (hint), ikinci basışta kabul edilen bütün kontrolleri gösterir. Görevin altında duruma bağlı ipucu satırı olabilir
// (ör. "DAI açıkken sahte cevap düşer; önce DAI'yi kapat"). Görevler bitince liste tek satıra katlanır, kontroller
// açık kalır; kontrol sorusu, "Kartını göster →" ve isteğe bağlı "Serbest deney" (2 meydan okuma) çıkar.
import { esc } from '../core/util.js';
import { S, save } from '../core/state.js';
import { emit } from '../core/bus.js';
import { play } from '../core/sound.js';
import { quizBox } from './quiz.js';

export const md = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

export function record(id) {
  if (!S.done[id]) S.done[id] = { tasks: [], quiz: 0, at: 0 };
  if (!S.done[id].ch) S.done[id].ch = [];
  return S.done[id];
}

const CK = '<svg class="ck" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.5"/><path d="M7.5 13.5l3.6 3.6 7.4-8"/></svg>';

export class TaskPanel {
  constructor(topic, hooks = {}) {
    this.t = topic; this.lab = topic.lab; this.hooks = hooks; this.rec = record(topic.id); this.step = {};
    const ch = this.lab.challenges || [];
    const el = this.el = document.createElement('div');
    el.className = 'tasks';
    el.innerHTML = `
      <p class="eyebrow tasks__eye">${topic.no === 11 ? 'Final' : topic.no + ' / 10'} · Sen dene</p>
      <h2 class="tasks__title">${esc(topic.title)} · Görevler</h2>
      <ol class="tasks__list">${this.lab.tasks.map((x, i) => `
        <li class="task${x.goal ? ' task--goal' : ''}" data-t="${x.id}">
          <span class="task__no">${CK}<span class="mono">${i + 1}</span></span>
          <span class="task__text">${x.lead ? `<span class="task__lead">${md(x.lead)}</span>` : ''}${x.goal ? '<span class="task__tag">Hedef</span> ' : ''}${md(x.text)}<span class="task__state"></span></span>
          <button type="button" class="where" data-where="${x.id}">Nerede?</button>
          <p class="task__where" hidden></p>
          <p class="task__note" hidden></p>
        </li>`).join('')}</ol>
      <button type="button" class="linkbtn tasks__fold" hidden aria-expanded="false"></button>
      <div class="tasks__quiz" hidden></div>
      <button class="btn btn--primary btn--big tasks__card" type="button" hidden>Kartını göster →</button>
      ${ch.length ? `<section class="tasks__free" hidden aria-label="Serbest deney">
        <h3 class="tasks__freeh">Serbest deney <span class="tasks__opt">isteğe bağlı</span></h3>
        <ul class="chal">${ch.map(c => `<li class="chal__i" data-c="${c.id}"><span class="chal__ck" aria-hidden="true">${CK}</span>
          <span class="chal__t">${md(c.text)}</span><button type="button" class="linkbtn chal__show" data-show="${c.id}" aria-expanded="false">Cevabı gör</button>
          <p class="chal__a" hidden>${md(c.answer)}</p></li>`).join('')}</ul></section>` : ''}
      <div class="tasks__tools"><span class="tasks__toolsh">Kontroller</span><button type="button" class="linkbtn tasks__reset">Sahneyi sıfırla</button></div>
      <div class="tasks__ctl"></div>`;
    this.ctlRoot = el.querySelector('.tasks__ctl');
    el.addEventListener('click', e => {
      const w = e.target.closest('[data-where]');
      if (w) this.where(w.dataset.where);
      if (e.target.closest('.tasks__card')) hooks.next?.();
      if (e.target.closest('.tasks__fold')) { this.open = !this.open; this.paint(); }
      if (e.target.closest('.tasks__reset')) this.hooks.reset?.();
      const s = e.target.closest('[data-show]');
      if (s) this.reveal(s.dataset.show, s);
    });
    this.quiz = el.querySelector('.tasks__quiz');
    this.quiz.append(quizBox(this.lab.quiz, this.rec, () => { this.persist(); this.paint(); }));
    this.target = null;
  }

  task(id) { return this.lab.tasks.find(x => x.id === id); }
  get activeId() { const x = this.lab.tasks.find(t => !this.rec.tasks.includes(t.id)); return x ? x.id : null; }
  get complete() { return !this.activeId; }
  isDone(id) { return this.rec.tasks.includes(id); }
  persist() { this.rec.at = Date.now(); save(); emit('progress', this.t.id); }

  // Laboratuvar başlayınca çağrılır: sıradaki görevin hedefi vurgulanır.
  start() { this.paint(); this.activate(); }

  // via: hedef görevi tamamlayan kontrol (balon metni ona göre seçilir).
  done(id, via) {
    if (this.isDone(id) || id !== this.activeId) return false;
    this.rec.tasks.push(id);
    this.persist();
    play('done');
    this.note(id, '');
    this.hooks.onDone?.(id, via);
    this.paint();
    this.activate();
    return true;
  }

  activate() {
    const id = this.activeId;
    this.target?.classList.remove('is-target');
    this.target = null;
    if (!id) return;
    this.hooks.prep?.(id);
    // Hedef görevde kontrol kendiliğinden vurgulanmaz (öğrenci yolu kendisi bulur).
    const el = this.task(id).goal ? null : this.hooks.target?.(id);
    if (el) { el.classList.add('is-target'); this.target = el; }
  }

  // Görev metninin altındaki duruma bağlı ipucu (boş metin kaldırır).
  note(id, text) {
    const p = this.el.querySelector(`[data-t="${id}"] .task__note`);
    if (!p || p.textContent === (text || '')) return;
    p.textContent = text || ''; p.hidden = !text;
  }

  where(id) {
    const x = this.task(id), li = this.el.querySelector(`[data-t="${id}"]`), p = li.querySelector('.task__where');
    const n = (this.step[id] || 0) + 1;
    this.step[id] = n;
    // Hedef görev: 1. basış ipucu, 2. basıştan sonra kabul edilen kontrollerin hepsi parlar.
    if (x.goal && n === 1) { p.textContent = 'İpucu: ' + (x.hint || ''); p.hidden = !x.hint; return; }
    if (!x.goal) { p.textContent = x.where || ''; p.hidden = !x.where; }
    else { p.textContent = 'İpucu: ' + (x.hint || '') + ' · İşe yarayan kontroller parlıyor.'; p.hidden = false; }
    const els = (x.goal ? this.hooks.targets?.(id) : [this.hooks.target?.(id)]) || [];
    const list = els.filter(Boolean);
    if (!list.length) return;
    list[0].scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    for (const el of list) { el.classList.remove('is-where'); void el.offsetWidth; el.classList.add('is-where'); }
    clearTimeout(this.wt); this.wt = setTimeout(() => list.forEach(el => el.classList.remove('is-where')), 1600);
  }

  // Meydan okuma: laboratuvar koşulu görünce (ya da soru türünde cevap açılınca) ✓ olur. Görevler bitmeden sayılmaz.
  challenge(id) {
    if (!this.complete || this.rec.ch.includes(id) || !(this.lab.challenges || []).some(c => c.id === id)) return false;
    this.rec.ch.push(id); this.persist(); play('good'); this.paint();
    return true;
  }
  reveal(id, btn) {
    const li = btn.closest('.chal__i'), a = li.querySelector('.chal__a');
    a.hidden = !a.hidden; btn.setAttribute('aria-expanded', String(!a.hidden));
    btn.textContent = a.hidden ? 'Cevabı gör' : 'Cevabı gizle';
    if (!a.hidden && this.lab.challenges.find(c => c.id === id)?.ask) this.challenge(id);
  }

  paint() {
    const act = this.activeId, all = !act, n = this.lab.tasks.length;
    for (const li of this.el.querySelectorAll('.task')) {
      const id = li.dataset.t, d = this.isDone(id);
      li.className = 'task' + (this.task(id).goal ? ' task--goal' : '') + (d ? ' is-done' : id === act ? ' is-active' : ' is-later');
      li.querySelector('.task__state').textContent = d ? ' · tamamlandı' : '';
      li.querySelector('.where').hidden = d;
      if (d) li.querySelector('.task__where').hidden = true;
    }
    // Görevler bitince liste tek satıra katlanır; kontroller her zaman açık kalır.
    const fold = this.el.querySelector('.tasks__fold');
    fold.hidden = !all;
    fold.textContent = `${n} / ${n} görev ✓ · ${this.open ? 'gizle' : 'göster'}`;
    fold.setAttribute('aria-expanded', String(!!this.open));
    this.el.querySelector('.tasks__list').hidden = all && !this.open;
    this.quiz.hidden = !all;
    this.el.querySelector('.tasks__card').hidden = !(all && this.rec.quiz);
    const free = this.el.querySelector('.tasks__free');
    if (free) {
      free.hidden = !all;
      free.querySelectorAll('.chal__i').forEach(li => li.classList.toggle('is-done', this.rec.ch.includes(li.dataset.c)));
    }
  }

  destroy() { this.target?.classList.remove('is-target'); clearTimeout(this.wt); }
}
