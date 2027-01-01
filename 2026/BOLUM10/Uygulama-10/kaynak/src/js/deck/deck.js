// Deste: hangi adımdayız, kaç beat oynadı, ileri/geri, adres eki ve kaldığı yer.
// Her adım türü bir görünüm döndürür: { el, panel?, mode, show(b, instant) → timeline|null, enter?(), destroy?(), onKey?(e) }.
import { $ } from '../core/util.js';
import { S, saveSoon } from '../core/state.js';
import { RM } from '../core/motion.js';
import { emit } from '../core/bus.js';
import { Eng } from '../core/engine.js';
import { STEPS, indexOf } from './steps.js';
import { TYPES } from './step-types/index.js';
import { partReady, loadFor, prefetchNext } from './parts.js';
import { watchTerms } from '../ui/autoterms.js';

const D = { i: -1, b: 0, view: null, tl: null, paused: false, slow: false };
export const deck = D;

const stage = () => $('#stage');
const panel = () => $('#panel');
export const current = () => STEPS[D.i];

// Geçiş türü (V3_SPEC.md § 7.3): konudan konuya kayma, bölüm başlığına perde, konu içinde yumuşak geçiş.
// Saldırı ↔ önlem arasında sahne korunduğu için geçiş yoktur.
function transition(from, to) {
  if (!from) return 'none';
  if (from.type === 'scene' && to.type === 'scene' && from.topic === to.topic) return 'none';
  if (to.type === 'section' && to.part >= 0) return 'curtain';
  if (from.topic && from.topic === to.topic) return 'fade';
  return 'slide';
}

function unmount(kind, dir) {
  if (D.tl) { D.tl.kill(); D.tl = null; }
  D.unterms?.(); D.unterms = null;
  if (!D.view) return;
  try { D.view.destroy?.(); } catch (e) { console.error(e); }
  const el = D.view.el, gsap = window.gsap;
  panel().replaceChildren();
  D.view = null;
  // Eski adım kısa süre kalıp solar; etkileşimi kapalıdır.
  if (gsap && !RM.on && (kind === 'slide' || kind === 'curtain')) {
    el.classList.add('is-leaving');
    el.setAttribute('aria-hidden', 'true');
    const done = () => el.remove();
    if (kind === 'slide') gsap.to(el, { x: -dir * 48, autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete: done });
    else gsap.delayedCall(0.3, done);
  } else el.remove();
}

function curtain() {
  let c = $('#curtain');
  if (!c) { c = document.createElement('div'); c.id = 'curtain'; c.className = 'curtain'; c.setAttribute('aria-hidden', 'true'); }
  stage().append(c);
  window.gsap.timeline()
    .fromTo(c, { scaleX: 0, transformOrigin: '0% 50%', autoAlpha: 1 }, { scaleX: 1, duration: 0.28, ease: 'power2.in' })
    .to(c, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.34, ease: 'power2.out' })
    .set(c, { autoAlpha: 0 });
}

// Bölüm parçası henüz gelmediyse kısa bir “Yükleniyor…” satırı; parça gelince aynı adım ve beat yeniden kurulur.
function loadingView(step) {
  const el = document.createElement('div');
  el.className = 'step step--loading';
  el.innerHTML = '<p class="loading" role="status">Yükleniyor…</p>';
  loadFor(step).then(() => {
    if (STEPS[D.i] !== step || D.view?.el !== el) return;
    unmount('none', 1);
    mount(D.i, 'none', 1);
    setBeat(D.b, true);
    emit('step', { step, index: D.i });
  }).catch(e => { console.error(e); el.firstChild.textContent = 'Yüklenemedi. Sayfayı yenile.'; });
  return { el, mode: 'text', show: () => null };
}

function mount(i, kind, dir) {
  const step = STEPS[i];
  // Açılış iskeleti (index.html) ilk gerçek adımla değişir.
  stage().querySelector('[data-skeleton]')?.remove();
  D.view = partReady(step) ? TYPES[step.type](step) : loadingView(step);
  prefetchNext(step);
  const wrap = $('#stagewrap');
  wrap.dataset.mode = D.view.mode || 'text';
  wrap.dataset.type = step.type;
  wrap.dataset.layout = D.view.layout || '';
  stage().append(D.view.el);
  panel().hidden = !D.view.panel;
  if (D.view.panel) panel().append(D.view.panel);
  // Sözlük terimlerinin her adımdaki ilk geçişi tıklanabilir (V3_8 B.2).
  D.unterms = watchTerms([D.view.el, D.view.panel]);
  const gsap = window.gsap;
  if (!gsap || RM.on || D.paused || kind === 'none') return;
  const el = D.view.el;
  if (kind === 'slide') gsap.fromTo(el, { x: dir * 48, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, delay: 0.12, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
  else if (kind === 'fade') gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power1.out', clearProps: 'opacity,visibility' });
  else if (kind === 'curtain') { gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, delay: 0.28, clearProps: 'opacity,visibility' }); curtain(); }
  D.view.enter?.(kind === 'curtain' ? 0.3 : 0);
}

function setHash(id) {
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
  S.last = '#' + id;
  saveSoon();
}

// i: adım sırası, b: oynamış sayılacak beat sayısı (bu beat'lerin sonundaki duruma anında gidilir).
export function goTo(i, b = 0, opts = {}) {
  i = Math.max(0, Math.min(STEPS.length - 1, i));
  if (i !== D.i) {
    const dir = D.i < 0 || i > D.i ? 1 : -1;
    const kind = opts.instant ? 'none' : transition(STEPS[D.i], STEPS[i]);
    unmount(kind, dir);
    D.i = i;
    mount(i, kind, dir);
    setHash(STEPS[i].id);
  }
  setBeat(b === 'last' ? STEPS[i].beats : b, true);
  emit('step', { step: STEPS[i], index: i });
}

function setBeat(b, instant) {
  // Yarım kalan beat önce sonuna getirilir; duraklatılmışken bile öğeler görünmez kalmaz.
  if (D.tl) { D.tl.progress(1).kill(); D.tl = null; }
  D.b = Math.max(0, Math.min(STEPS[D.i].beats, b));
  const tl = D.view.show?.(D.b, instant || RM.on) || null;
  const wrap = $('#stagewrap');
  delete wrap.dataset.playing;
  if (tl && !instant) {
    D.tl = tl;
    if (D.paused) tl.pause();
    // Beat oynarken işaret (testler ve stil için).
    wrap.dataset.playing = '1';
    tl.eventCallback('onComplete', () => { if (D.tl === tl) delete wrap.dataset.playing; });
  }
  emit('beat', { b: D.b, beats: STEPS[D.i].beats });
}

const busy = () => !!(D.tl && D.tl.progress() < 1);

// → : sürmekte olan beat'i bitirir; yoksa sonraki beat'i; o da yoksa sonraki adıma geçer.
export function next() {
  if (busy()) { D.tl.progress(1); return; }
  emit('advance', { step: current(), b: D.b });
  if (D.b < STEPS[D.i].beats) setBeat(D.b + 1, false);
  else if (D.i < STEPS.length - 1) goTo(D.i + 1, 0);
}

// ← : bir önceki beat'in başına; adımın başındaysa önceki adımın son beat'ine.
export function prev() {
  if (D.b > 0) setBeat(D.b - 1, true);
  else if (D.i > 0) goTo(D.i - 1, 'last');
}

export const seekBeat = b => setBeat(b, true);
export const replay = () => setBeat(0, true);

// Duraklat ve yavaş: anlatımda GSAP'in genel zaman çizgisi, Sen dene'de simülasyon saati (Eng) de durur.
// Sen dene'de yavaş 0,25× (v2'deki ağır çekim), anlatımda 0,5×.
export function togglePause() {
  D.paused = !D.paused;
  Eng.paused = D.paused;
  const g = window.gsap?.globalTimeline;
  if (g) D.paused ? g.pause() : g.resume();
  emit('transport', D);
}

export function toggleSlow() {
  D.slow = !D.slow;
  Eng.speed = D.slow ? 0.25 : 1;
  window.gsap?.globalTimeline.timeScale(D.slow ? 0.5 : 1);
  emit('transport', D);
}

export function setSlow(on) { if (D.slow !== !!on) toggleSlow(); }

// Beat çizgisi: sürüklerken sahne ileri geri oynar; bırakınca en yakın beat'e yaslanır.
export function scrub(frac) {
  if (!D.view?.scrub) return false;
  if (D.tl) { D.tl.kill(); D.tl = null; }
  D.view.scrub(frac);
  return true;
}
export function endScrub(frac) {
  const n = STEPS[D.i].beats;
  setBeat(Math.round(Math.max(0, Math.min(1, frac)) * n), true);
}

// Alt bardaki "🔍 Son paket".
export const inspect = () => !!D.view?.inspect?.();
export const canInspect = () => !!D.view?.inspect;

// Görünüm kendi tuşunu işlerse (ör. Radar'da Boşluk) true döndürür.
export const viewKey = e => !!D.view?.onKey?.(e);

function fromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  return id ? indexOf(id) : -1;
}

// Açılışta gidilecek adım: adres eki, yoksa kaldığı yer, yoksa açılış.
export function firstIndex() {
  let i = fromHash();
  if (i < 0 && S.last) i = indexOf(S.last.slice(1));
  return i < 0 ? 0 : i;
}

export function start() {
  goTo(firstIndex(), 0, { instant: true });
  window.addEventListener('hashchange', () => {
    const j = fromHash();
    if (j >= 0 && j !== D.i) goTo(j, 0);
  });
}
