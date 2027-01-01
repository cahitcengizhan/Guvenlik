// V3_1_ANLATIM.md § 2'deki yeni metinleri konu dosyalarına işler (tanım, kavram girişi ve maddeleri, saldırı başlığı ve
// amacı, panel adımları, önlem amacı, "Neden işe yarar?", tanım notu). Metinler dosyadan aynen alınır; beat sayısı tutmazsa durur.
// Kullanım: node scripts/apply-anlatim.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOC = fs.readFileSync(path.join(ROOT, '..', 'V3_1_ANLATIM.md'), 'utf8');
const DIR = path.join(ROOT, 'src/js/content/topics');
const FILES = ['01-dos-ddos', '02-syn-flood', '03-spoofing', '04-dns', '05-arp', '06-password', '07-replay', '08-hijacking', '09-zero-day', '10-memory'];
const NOTE = 'Tanımı yüksek sesle okuyun ve dört kartı tek tek gösterin. Öğrencilere sorun: Bu saldırı neyi hedefliyor, sonucunda ne oluyor?';
// Maddelerde tıklanabilir terimler (ilk geçiş).
const TERMS = [['botnet', 'Botnet'], ['backlog', 'Backlog'], ['resolver', 'DNS Resolver'], ['txid', 'TXID'], ['arp', 'ARP'], ['hash', 'Hash'], ['salt', 'Salt'],
  ['stack', 'Stack'], ['cookie', 'Cookie'], ['nonce', 'Nonce'], ['nday', 'n-day'], ['exploit', 'Exploit'], ['canary', 'Stack canary'], ['mitm', 'Man-in-the-Middle'], ['pth', 'Pass-the-hash'], ['isp', 'ISP'], ['dnssec', 'DNSSEC'], ['bcp38', 'BCP38']];
const dry = process.argv.includes('--dry');

const q = s => (s.includes('${') ? '`' + s.replace(/`/g, '\\`') + '`' : "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'");
const withTerms = s => {
  const used = [];
  let out = s.replace(/`/g, '\\`');
  for (const [id, name] of TERMS) {
    if (used.some(u => name.includes(u) || u.includes(name))) continue;
    const re = new RegExp(`(^|[^\\p{L}])(${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|’|$)`, 'u');
    if (re.test(out)) { out = out.replace(re, (m, a, b) => `${a}\${term('${id}', '${b}')}`); used.push(name); }
  }
  return used.length ? '`' + out + '`' : q(s);
};
const field = (blk, key) => (blk.match(new RegExp(`\\*\\*${key}\\*\\*\\s*(.+)`)) || [])[1]?.trim();
const list = blk => [...blk.matchAll(/^\s+\d+\.\s+(.+)$/gm)].map(m => m[1].trim());

const sec = DOC.slice(DOC.indexOf('## 2. Yeni metinler'), DOC.indexOf('## 3. Süre'));
const topics = sec.split(/^### K\d+ · /m).slice(1);
if (topics.length !== 10) throw new Error('10 konu bekleniyordu, ' + topics.length);

topics.forEach((t, i) => {
  const [, tan, kav, sal, onl] = t.split(/^\*\*(?:Tanım|Kavram|Saldırı|Önlem)\*\*\s*$/m);
  const facts = [...tan.matchAll(/^\s+\| (?!Etiket|---)(.+?) \| (.+?) \|/gm)].map(m => ({ k: m[1].trim(), v: m[2].trim() }));
  const D = {
    q: field(tan, 'Soru:'), def: field(tan, 'Tanım:'), facts,
    lead: field(kav, 'Giriş:'), bullets: list(kav),
    title: field(sal, 'Başlık:'), agoal: field(sal, 'Amaç:'), asay: list(sal),
    dgoal: field(onl, 'Amaç:'), dsay: list(onl), why: field(onl, 'Neden işe yarar\\?'),
  };
  const f = path.join(DIR, FILES[i] + '.js');
  let s = fs.readFileSync(f, 'utf8');
  const a0 = s.indexOf('  attack: {'), d0 = s.indexOf('  defense: {'), i0 = s.indexOf('  incident:');
  const says = (from, to) => [...s.slice(from, to).matchAll(/say: (['`])((?:\\.|(?!\1).)*)\1/g)];
  const na = says(a0, d0).length, nd = says(d0, i0).length;
  const ok = facts.length === 4 && D.q && D.def && D.lead && D.bullets.length && D.agoal && D.dgoal && D.why && na === D.asay.length && nd === D.dsay.length;
  console.log(`${FILES[i]}: kart ${facts.length}, madde ${D.bullets.length}, saldırı ${D.asay.length}/${na}, önlem ${D.dsay.length}/${nd}${ok ? '' : '  ← SORUN'}`);
  if (!ok) { process.exitCode = 1; return; }
  if (dry || s.includes('define: {')) return;
  // Önce sondan başa (indeksler bozulmasın): önlem ve saldırı say metinleri.
  const rep = (from, to, arr) => { let k = 0; const part = s.slice(from, to).replace(/say: (['`])((?:\\.|(?!\1).)*)\1/g, () => 'say: ' + q(arr[k++])); s = s.slice(0, from) + part + s.slice(to); };
  rep(d0, i0, D.dsay);
  rep(a0, d0, D.asay);
  s = s.replace('  defense: {\n', `  defense: {\n    goal: ${q(D.dgoal)},\n    why: ${q(D.why)},\n`);
  s = s.replace('  attack: {\n', `  attack: {\n    title: ${q(D.title || '')},\n    goal: ${q(D.agoal)},\n`);
  s = s.replace(/    bullets: \[\n[\s\S]*?\n    \],\n/, `    bullets: [\n${D.bullets.map(b => '      ' + withTerms(b) + ',').join('\n')}\n    ],\n`);
  s = s.replace('  concept: {\n', `  define: {\n    q: ${q(D.q)},\n    def: ${q(D.def)},\n    facts: [\n${facts.map(x => `      { k: ${q(x.k)}, v: ${q(x.v)} },`).join('\n')}\n    ],\n  },\n  concept: {\n    lead: ${q(D.lead)},\n`);
  s = s.replace('  notes: {\n', `  notes: {\n    define: ${q(NOTE)},\n`);
  fs.writeFileSync(f, s);
});
