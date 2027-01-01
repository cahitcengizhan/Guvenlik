// Ad soyad ve numara mini formu. Bilgiler yalnızca bu tarayıcıda kalır; bir kez girilir, bütün kartlarda görünür.
import { esc } from '../core/util.js';
import { S, save } from '../core/state.js';
import { emit, on } from '../core/bus.js';

export const validName = s => s.trim().split(/\s+/).filter(w => w.length > 1).length >= 2;
export const validNo = s => /^\d{6,12}$/.test(s.trim());

export function nameBox({ hint, compact = false }) {
  const el = document.createElement('form');
  el.className = 'namebox' + (compact ? ' namebox--compact' : '');
  el.noValidate = true;
  let editing = false;

  function paint() {
    if (S.name && !editing) {
      el.innerHTML = `<p class="namebox__saved"><span class="mark" aria-hidden="true">✓</span><span><b>${esc(S.name)}</b> · <span class="mono">${esc(S.no)}</span></span><button type="button" class="linkbtn" data-edit>Değiştir</button></p>`;
      return;
    }
    el.innerHTML = `
      <p class="namebox__hint">${esc(hint)}</p>
      <div class="namebox__row">
        <label class="sr-only" for="nb-name">Ad soyad</label>
        <input id="nb-name" name="name" autocomplete="name" placeholder="Ad soyad" value="${esc(S.name)}">
        <label class="sr-only" for="nb-no">Öğrenci numarası</label>
        <input id="nb-no" name="no" inputmode="numeric" autocomplete="off" placeholder="Numara" value="${esc(S.no)}">
        <button class="btn btn--primary" type="submit">Kaydet</button>
      </div>
      <p class="namebox__err" role="alert"></p>`;
  }

  el.addEventListener('submit', e => {
    e.preventDefault();
    const n = el.querySelector('#nb-name').value, no = el.querySelector('#nb-no').value;
    const err = el.querySelector('.namebox__err');
    if (!validName(n)) { err.textContent = 'Adını ve soyadını yaz.'; el.querySelector('#nb-name').focus(); return; }
    if (!validNo(no)) { err.textContent = 'Numara 6–12 rakamdan oluşmalı.'; el.querySelector('#nb-no').focus(); return; }
    S.name = n.trim().replace(/\s+/g, ' ');
    S.no = no.trim();
    editing = false;
    save();
    emit('name');
  });
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-edit]')) return;
    editing = true;
    paint();
    el.querySelector('#nb-name').focus();
  });

  paint();
  const off = on('name', paint);
  return { el, destroy: off };
}
