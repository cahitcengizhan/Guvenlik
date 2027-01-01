// Ayarlar: tema, hareketi azalt, ses, görsel kalite, ilerlemeyi sıfırla (onay penceresi yok, iki basış). En altta
// “Görsel kaynakları” (DUZELTME_LISTESI madde 4): beş fotoğrafın künyesi, kütüphane ve yazı tipi lisansları.
import { $, esc } from '../core/util.js';
import { S, save, reset } from '../core/state.js';
import { emit } from '../core/bus.js';
import { play } from '../core/sound.js';
import { TOPICS } from '../content/flow.js';
import { LIBS, FONTS } from '../content/credits.js';
import { credit } from './photo.js';

const QUALITY = [['auto', 'Otomatik'], ['high', 'Yüksek'], ['low', 'Düşük']];
let srcOpen = false;
// Bölünmüş derlemede parça yüklenmeden önce konu özetindeki photoCredit kullanılır (scripts/topic-meta.mjs).
const photos = () => TOPICS.map(t => (t.incident?.photo ? { title: t.incident.title, ...t.incident.photo } : t.photoCredit)).filter(Boolean);
const line = ([name, lic, url]) => `<li><b>${esc(name)}</b> · <a href="${esc(url)}" target="_blank" rel="noopener">${esc(lic)}</a></li>`;
const sources = () => `<div class="settings__src" id="settings-src">
    <h3>Fotoğraflar</h3><ul>${photos().map(f => `<li data-photo><b>${esc(f.title)}</b><br>${credit(f)}</li>`).join('')}</ul>
    <h3>Kütüphaneler</h3><ul>${LIBS.map(line).join('')}</ul>
    <h3>Yazı tipleri</h3><ul>${FONTS.map(line).join('')}</ul></div>`;

export function applyPrefs() {
  const de = document.documentElement;
  de.dataset.theme = S.prefs.theme === 'dark' ? 'dark' : 'light';
  de.classList.toggle('rm', !!S.prefs.rm);
}

export function toggleTheme() {
  S.prefs.theme = S.prefs.theme === 'dark' ? 'light' : 'dark';
  save(); applyPrefs(); paint(); emit('prefs');
}

const onOff = v => (v ? 'Açık' : 'Kapalı');

function paint() {
  const box = $('#settings');
  if (box.hidden) return;
  box.innerHTML = `
    <h2 class="settings__title">Ayarlar</h2>
    <div class="settings__row"><span>Tema</span><div class="seg" role="group" aria-label="Tema">
      <button type="button" data-theme="light" aria-pressed="${S.prefs.theme !== 'dark'}">Açık</button>
      <button type="button" data-theme="dark" aria-pressed="${S.prefs.theme === 'dark'}">Koyu</button></div></div>
    <div class="settings__row"><span>Hareketi azalt</span><button type="button" class="toggle" data-pref="rm" aria-pressed="${!!S.prefs.rm}">${onOff(S.prefs.rm)}</button></div>
    <div class="settings__row"><span>Ses</span><button type="button" class="toggle" data-pref="sound" aria-pressed="${!!S.prefs.sound}">${onOff(S.prefs.sound)}</button></div>
    <div class="settings__row"><span>Görsel kalite</span><div class="seg" role="group" aria-label="Görsel kalite">
      ${QUALITY.map(([v, t]) => `<button type="button" data-quality="${v}" aria-pressed="${S.prefs.quality === v}">${t}</button>`).join('')}</div></div>
    <div class="settings__row settings__row--reset"><button type="button" class="btn btn--danger" data-reset>İlerlemeyi sıfırla</button>
      <span class="settings__note">Ad, numara ve bütün kartlar bu tarayıcıdan silinir.</span></div>
    <div class="settings__row settings__row--src"><button type="button" class="settings__link" data-sources aria-expanded="${srcOpen}" aria-controls="settings-src">Görsel kaynakları</button></div>
    ${srcOpen ? sources() : ''}`;
}

let armT = 0;
function onClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-sources')) { srcOpen = !srcOpen; paint(); $('#settings [data-sources]').focus(); $('#settings-src')?.scrollIntoView({ block: 'nearest' }); return; }
  if (b.dataset.theme) { S.prefs.theme = b.dataset.theme; }
  else if (b.dataset.pref) { S.prefs[b.dataset.pref] = !S.prefs[b.dataset.pref]; if (b.dataset.pref === 'sound') play('tick'); }
  else if (b.dataset.quality) { S.prefs.quality = b.dataset.quality; }
  else if (b.hasAttribute('data-reset')) {
    if (!b.classList.contains('is-armed')) {
      b.classList.add('is-armed');
      b.textContent = 'Emin misin? Tekrar bas';
      clearTimeout(armT);
      armT = setTimeout(paint, 5000);
      return;
    }
    clearTimeout(armT);
    const prefs = { ...S.prefs };
    reset();
    S.prefs = prefs;
    save();
    emit('name'); emit('progress');
    paint();
    $('#settings [data-reset]').insertAdjacentHTML('afterend', '<span class="settings__note" role="status">İlerleme silindi.</span>');
    return;
  }
  save(); applyPrefs(); paint(); emit('prefs');
}

export function toggleSettings(force) {
  const box = $('#settings'), btn = $('#btn-settings');
  const open = force === undefined ? box.hidden : force;
  if (open === !box.hidden) return false;
  box.hidden = !open;
  btn.setAttribute('aria-expanded', open);
  if (open) { srcOpen = false; paint(); box.querySelector('button')?.focus(); } else btn.focus();
  return true;
}

export function initSettings() {
  $('#settings').addEventListener('click', onClick);
  $('#btn-settings').addEventListener('click', () => toggleSettings());
  document.addEventListener('pointerdown', e => {
    if (!$('#settings').hidden && !e.target.closest('#settings, #btn-settings')) toggleSettings(false);
  });
  applyPrefs();
}
