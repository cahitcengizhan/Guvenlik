// Bölüm sonu: "saldırı → önlem" satırları beat beat belirir.
import { esc } from '../../core/util.js';
import { PARTS } from '../steps.js';
import { stepEl, reveal, partClass } from './common.js';

export default function recap(step) {
  const r = PARTS[step.part].recap;
  const row = s => { const [a, b] = s.split(' → '); return `<span class="recap__atk">${esc(a)}</span><span class="recap__arrow" aria-hidden="true">→</span><span class="recap__def">${esc(b)}</span>`; };
  const el = stepEl('step--recap' + partClass(step), `
    <h1 class="title">${esc(r.title)}</h1>
    <ol class="recap__rows">${r.rows.map((s, i) => `<li data-b="${i + 1}">${row(s)}</li>`).join('')}</ol>`);
  return { el, mode: 'text', show: (b, instant) => reveal(el, b, instant) };
}
