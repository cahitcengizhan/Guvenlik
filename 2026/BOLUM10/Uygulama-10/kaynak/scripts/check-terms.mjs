// Yasak terimleri ekranda görünen metinlerde arar (§ 11). "anahtar" yalnızca uyarıdır.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const BANNED = [/\bMFA\b/i, /ağ geçid/i, /çözümleyici/i, /\bİSS\b/, /çerez/i, /oltalama/i, /(^|[^\p{L}])tuz/iu, /yığın/i, /olta/i];
const WARN = /anahtar/i;

const files = [];
const walk = d => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== 'vendor') walk(p); } else if (/\.(js|html)$/.test(e.name)) files.push(p);
  }
};
walk(SRC);

// Ekrana yalnızca metin dizgeleri çıkar: JS'te tırnak içleri, HTML'de etiket dışı metin.
// Böylece `mfa` gibi kod içi anahtar adları yasak terim sayılmaz.
const STR = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
const visible = (line, isHtml) => isHtml
  ? line.replace(/<[^>]*>/g, ' ')
  : [...line.matchAll(STR)].map(m => m[2].replace(/\$\{[^}]*\}/g, ' ')).join(' ');

let errors = 0, warns = 0;
for (const f of files) {
  const isHtml = f.endsWith('.html');
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    // Yalnızca yorum olan satırlar ekrana çıkmaz.
    if (/^\s*(\/\/|\/?\*)/.test(line)) return;
    // Sözlük (V3_8 B.3): terim kartındaki “Türkçesi” (tr) alanı terimin Türkçe karşılığını bilerek gösterir (Çerez, Tuz,
    // Yığın …); konu kutusu listeleri (TOPIC_TERMS) yalnızca kimliktir. İkisi de yasak terim sayılmaz.
    if (f.endsWith(path.join('content', 'glossary.js'))) {
      if (/^\s+\w+: \[('[a-z0-9]+'(, )?)+\],$/.test(line)) return;
      line = line.replace(/tr: '(?:\\.|[^'\\])*', /g, '');
    }
    const text = visible(line, isHtml);
    if (!text.trim()) return;
    const where = `${path.relative(SRC, f)}:${i + 1}`;
    for (const re of BANNED) if (re.test(text)) { errors++; console.log(`HATA  ${where}  ${re}  ${line.trim().slice(0, 120)}`); }
    if (WARN.test(text)) { warns++; console.log(`UYARI ${where}  anahtar  ${line.trim().slice(0, 120)}`); }
  });
}
console.log(`\n${files.length} dosya tarandı · ${errors} hata · ${warns} uyarı`);
process.exit(errors ? 1 : 0);
