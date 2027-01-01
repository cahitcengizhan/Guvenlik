// Kesik ve taşan metin taraması (V3_2_DUZELTME.md § 5). Sayfanın içinde çalışır (page.evaluate(scanText)) ve
// görünür metinlerde şunları arar:
//   ellipsis     text-overflow: ellipsis ya da metnin "…" / "..." ile kesilmiş görünmesi
//   line-clamp   -webkit-line-clamp
//   taşma        metin öğesinin scrollHeight/scrollWidth değeri görünür kutusunu aşıyor
//   kırpılma     metin satırı, overflow: hidden/clip olan bir atanın (ya da pencerenin) dışında kalıyor (yarım satır dahil)
//   çakışma      bir metin satırı başka bir metnin (HTML ya da sahnedeki SVG metni) üstüne biniyor
//   balon        Sen dene balonu sahnedeki bir metnin, düğümün, tablo satırının ya da sayacın üstünde
// Sonuç: [{ k: tür, el: öğe, t: metin }]. Kaydırılabilir kaplar (overflow: auto/scroll) kesme sayılmaz.
export function scanText(opts = {}) {
  const out = [], seen = new Set(), LAYER = '[role="dialog"], [aria-modal="true"], #overview, #settings, .notes, .topbar, .bottombar';
  const vis = el => !el.closest('[hidden], .sr-only') && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  const desc = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
  const snip = el => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70);
  const add = (k, el, extra = '') => { const key = k + '|' + desc(el) + '|' + snip(el); if (seen.has(key)) return; seen.add(key); out.push({ k, el: desc(el) + extra, t: snip(el) }); };
  const W = innerWidth, H = innerHeight, T = 1.5;
  const inside = (b, c) => b.left >= c.left - T && b.right <= c.right + T && b.top >= c.top - T && b.bottom <= c.bottom + T;
  // Çakışma için yazının mürekkep alanı: satır kutusu yazı tipinin üst/alt boşluğunu da içerir; ortadaki ~0,9 em alınır.
  const ink = (b, fs) => { const c = (b.top + b.bottom) / 2, hh = Math.min(b.height / 2, fs * 0.45); return { left: b.left, right: b.right, top: c - hh, bottom: c + hh }; };
  const meet = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;

  // Görünür HTML metin satırları (metin düğümü başına satır kutuları).
  const lines = [], els = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    const el = n.parentElement;
    if (!n.data.trim() || !el || el.closest('svg, script, style, noscript') || !vis(el)) continue;
    els.add(el);
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) lines.push({ el, b, i: ink(b, fs) });
  }

  // Kırpan atalar: overflow hidden/clip. auto/scroll kapları kaydırılabilir: içlerinde dışarıda kalan satır kesik sayılmaz. Kökte pencere.
  const clipCache = new Map();
  const clips = el => {
    if (clipCache.has(el)) return clipCache.get(el);
    const p = el.parentElement;
    const res = p ? clips(p).slice() : [{ left: 0, top: 0, right: W, bottom: H, el: null }];
    if (p && p !== document.documentElement && p !== document.body) {
      const cs = getComputedStyle(p);
      const ov = cs.overflowX + cs.overflowY;
      if (/hidden|clip|auto|scroll/.test(ov)) {
        const r = p.getBoundingClientRect(), bl = parseFloat(cs.borderLeftWidth), bt = parseFloat(cs.borderTopWidth);
        res.push({ left: r.left + bl, top: r.top + bt, right: r.left + bl + p.clientWidth, bottom: r.top + bt + p.clientHeight, el: p, scroll: /auto|scroll/.test(ov) });
      }
    }
    clipCache.set(el, res);
    return res;
  };

  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.textOverflow === 'ellipsis') add('ellipsis', el);
    if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') add('line-clamp', el);
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
    if (/(…|\.\.\.)$/.test(own) || /\S(…|\.\.\.)\s/.test(own)) add('ellipsis', el, ' (üç nokta)');
    const scroller = /auto|scroll/.test(cs.overflowX + cs.overflowY);
    if (!scroller && !/^inline/.test(cs.display) && el.clientHeight > 0 && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) && /hidden|clip/.test(cs.overflowX + cs.overflowY)) add('taşma', el, ` (${el.scrollWidth}×${el.scrollHeight} > ${el.clientWidth}×${el.clientHeight})`);
  }
  // Kesilen satırlar: bir kırpan atanın (ya da pencerenin) dışına taşan satır. Telefonda sayfa dikey kayar.
  const docScroll = document.scrollingElement.scrollHeight > H + 1;
  for (const { el, b } of lines) {
    for (const c of clips(el).slice().reverse()) {
      const box = !c.el && docScroll ? { ...c, top: -1e9, bottom: 1e9 } : c;
      if (inside(b, box)) continue;
      if (!c.scroll) add('kırpılma', el, c.el ? ' ⊂ ' + desc(c.el) : ' ⊂ pencere');
      break;
    }
  }

  // Sahnedeki SVG metinleri (görünür, sahnenin içinde).
  const svgText = [];
  for (const st of document.querySelectorAll('.scene')) {
    if (!vis(st)) continue;
    const sr = st.getBoundingClientRect();
    for (const t of st.querySelectorAll('svg text')) {
      if (!t.textContent.trim() || !vis(t)) continue;
      const b = t.getBoundingClientRect();
      if (b.width < 1 || b.right < sr.left || b.left > sr.right || b.bottom < sr.top || b.top > sr.bottom) continue;
      svgText.push({ el: t, b, i: ink(b, b.height * 0.8), scene: st });
    }
  }
  // Çakışma: farklı öğelerin metin satırları (biri diğerinin içinde değilse) ve HTML metninin SVG metniyle örtüşmesi.
  const all = lines.concat(svgText);
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], c = all[j];
    // Aynı sahnenin iki SVG metni: yalnızca svg seçeneğiyle (sahne metinleri birbirinin üstüne binmesin).
    if (a.scene && c.scene && (!opts.svg || a.scene !== c.scene)) continue;
    if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el) || !meet(a.i, c.i)) continue;
    // Konu haritası, ayarlar ve konuşmacı notları üst katmandır; altta kalan metni örtmeleri çakışma değildir.
    if (!a.el.closest(LAYER) !== !c.el.closest(LAYER)) continue;
    add('çakışma', a.el, ' × ' + desc(c.el) + ' “' + snip(c.el) + '”');
  }
  // Balon: sahnedeki metin, düğüm, haplar ve tablo satırlarıyla örtüşmemeli.
  for (const bl of document.querySelectorAll('.scene .balloon:not(.balloon--num)')) {
    if (!vis(bl)) continue;
    const b = bl.getBoundingClientRect(), sc = bl.closest('.scene');
    for (const o of sc.querySelectorAll('svg text, svg .nd, svg .pill-svg, svg .crow, svg .frow, svg .hdr-row, svg .mrow, svg .urow, svg .cell')) {
      if (!vis(o)) continue;
      const r = o.getBoundingClientRect();
      if (r.width > 1 && meet(b, r)) { add('balon', bl, ' × ' + desc(o) + (o.textContent.trim() ? ' “' + o.textContent.trim().slice(0, 30) + '”' : '')); break; }
    }
  }
  return out;
}
