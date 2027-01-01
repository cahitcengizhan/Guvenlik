// Terim eşleştirici (V3_8_OLAYLAR_TERIMLER.md B.2). Sözlükteki match listelerinden tek bir düzenli ifade kurar; DOM'a
// dokunmaz. Tarayıcıda otomatik bağlayıcı (ui/autoterms.js), Node'da check:glossary ve derlemedeki terim → konu dizini
// kullanır. Kurallar: uzun yazılış önce denenir (SYN cookies, SYN'den önce); '*' ile biten kökten sonra harf gelebilir
// (yama → yamayı); diğerlerinde kesmeden sonra ek gelebilir (Hash’i, NTLM’de). Adres, dosya adı ya da kelime içinde eşleşmez.
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function termMatcher(G) {
  const exact = new Map(), stems = [], alts = [];
  for (const [id, g] of Object.entries(G)) for (const m of g.match || []) {
    if (m.endsWith('*')) stems.push([m.slice(0, -1), id]); else exact.set(m, id);
    alts.push(m);
  }
  alts.sort((a, b) => b.length - a.length);
  stems.sort((a, b) => b[0].length - a[0].length);
  const pat = alts.map(m => (m.endsWith('*') ? esc(m.slice(0, -1)) + '\\p{L}*' : esc(m) + "(?:[’']\\p{L}+)?"));
  const re = new RegExp(`(?<![\\p{L}\\p{N}_\\-/.@#])(?:${pat.join('|')})(?![\\p{L}\\p{N}_])`, 'gu');
  const idOf = s => exact.get(s) ?? exact.get(s.split(/[’']/)[0]) ?? stems.find(([p]) => s.startsWith(p))?.[1] ?? null;
  return {
    // Metindeki bütün eşleşmeler, soldan sağa: [{ i, len, id, text }].
    find(text) {
      const out = [];
      re.lastIndex = 0;
      for (let m; (m = re.exec(text));) { const id = idOf(m[0]); if (id) out.push({ i: m.index, len: m[0].length, id, text: m[0] }); }
      return out;
    },
  };
}
