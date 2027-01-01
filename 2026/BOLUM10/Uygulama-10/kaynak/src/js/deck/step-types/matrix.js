// Kapanış tablosu: 10 satır iki beat'te (5 + 5), son beat'te ana fikir.
import { esc } from '../../core/util.js';
import { MATRIX } from '../../content/closing.js';
import { stepEl, reveal } from './common.js';

export default function matrix() {
  const el = stepEl('step--matrix', `
    <h1 class="title">${esc(MATRIX.title)}</h1>
    <div class="matrix__wrap"><table class="matrix">
      <thead><tr>${MATRIX.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${MATRIX.rows.map((r, i) => `<tr data-b="${Math.floor(i / 5) + 1}"><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="matrix__foot" data-b="${Math.ceil(MATRIX.rows.length / 5) + 1}">${esc(MATRIX.footer)}</p>`);
  return { el, mode: 'text', show: (b, instant) => reveal(el, b, instant) };
}
