// Otomatik terim bağlama (V3_8_OLAYLAR_TERIMLER.md B.2). Adım çizilirken ve sonradan içerik eklendikçe (görev listesi,
// anlatım satırı, ⓘ kartı) metindeki sözlük terimlerinin her adımda ilk geçtiği yer tıklanabilir olur (button.term);
// aynı adımdaki sonraki geçişler düz yazıdır. Uygulanmayan yerler: başlıklar (h1/h2), düğmeler ve kontrol etiketleri,
// bağlantılar, mono değerler (Hash dizileri, adresler, kod), “Ne oldu?” günlüğü, kartlar ve SVG sahne yazıları.
import { GLOSSARY } from '../content/glossary.js';
import { termMatcher } from '../content/termmatch.js';

const M = termMatcher(GLOSSARY);
const SKIP = 'h1, h2, button, a, input, textarea, select, label, summary, code, kbd, svg, .mono, .term, .lablog, .card, .segctl, .eyebrow, .iphoto, .tasks__title, .notes, .tbox, [data-noterms]';

// Düğme satır içi blok olduğundan önündeki “(” ya da arkasındaki “),.” satır sonunda tek başına kalabilir; bu işaretler
// terimle birlikte kırılmaz bir kapsayıcıya (span.term-nb) alınır.
const OPEN = /[(“‘«]$/, CLOSE = /^[)”’»,.;:!?…]+/;
function wrap(node, hits, seen) {
  let cur = node, base = 0;
  for (const h of hits) {
    if (seen.has(h.id)) continue;
    seen.add(h.id);
    const mid = cur.splitText(h.i - base), rest = mid.splitText(h.len);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'term'; b.dataset.term = h.id; b.textContent = mid.nodeValue;
    mid.replaceWith(b);
    cur = rest; base = h.i + h.len;
    const o = OPEN.test(b.previousSibling?.nodeValue || ''), c = CLOSE.exec(rest.nodeValue);
    if (!o && !c) continue;
    const nb = document.createElement('span');
    nb.className = 'term-nb';
    const pre = b.previousSibling;
    b.replaceWith(nb);
    if (o) nb.append(pre.splitText(pre.nodeValue.length - 1));
    nb.append(b);
    if (c) { cur = rest.splitText(c[0].length); nb.append(rest); base += c[0].length; }
  }
}

// roots: aynı adımın kökleri (sahne ve panel). Her terim bu köklerin hepsinde bir kez bağlanır.
export function linkTerms(roots) {
  roots = roots.filter(Boolean);
  const seen = new Set();
  for (const r of roots) for (const b of r.querySelectorAll('.term')) seen.add(b.dataset.term);
  for (const r of roots) {
    const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.nodeValue.trim() && !n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (tw.nextNode()) nodes.push(tw.currentNode);
    for (const n of nodes) { const hits = M.find(n.nodeValue).filter(h => !seen.has(h.id)); if (hits.length) wrap(n, hits, seen); }
  }
}

// Adım açıkken içerik değiştikçe (sahne SVG'si ve günlük hariç) bir sonraki karede yeniden bağlar. Dönen işlev durdurur.
export function watchTerms(roots) {
  roots = roots.filter(Boolean);
  let raf = 0;
  const run = () => { raf = 0; linkTerms(roots); };
  const relevant = recs => recs.some(r => { const el = r.target.nodeType === 1 ? r.target : r.target.parentElement; return el && !el.closest('svg, .lablog, .term'); });
  const mo = new MutationObserver(recs => { if (!raf && relevant(recs)) raf = requestAnimationFrame(run); });
  for (const r of roots) mo.observe(r, { childList: true, subtree: true, characterData: true });
  linkTerms(roots);
  return () => { mo.disconnect(); cancelAnimationFrame(raf); };
}
