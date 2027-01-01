// Terim denetimi (V3_8_OLAYLAR_TERIMLER.md B.2 madde 7, B.5). Kullanım: npm run check:glossary [-- --tam]
// 1) Bütün içerik metinlerinde büyük harfli kısaltmaları (2+ büyük harf) ve İngilizce teknik kelime adaylarını bulur;
//    sözlükte eşleşmeyen ve izin listesinde olmayan varsa hata verir.
// 2) Her konu için Nedir? kutusundaki terimleri (B.4) ve her terimin ilk geçtiği adımı listeler.
// 3) Kavram ve saldırı anlatımında İngilizce terim ya da kısaltmanın ilk geçişinde sözlükteki kısa açıklama parantez içinde
//    var mı (B.2 madde 5)? Eksikleri listeler (uyarı; içerik elle düzeltilir).
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = p => import(pathToFileURL(path.join(ROOT, 'src/js', p)).href);
const { GLOSSARY, TOPIC_TERMS } = await imp('content/glossary.js');
const { termMatcher } = await imp('content/termmatch.js');
const { TOPICS, FINAL } = await imp('content/flow.js');
const { PARTS } = await imp('content/parts.js');
const { INTRO, AGENDA } = await imp('content/intro.js');
const CLOSING = await imp('content/closing.js');
const M = termMatcher(GLOSSARY);
const FULL = process.argv.includes('--tam');

// İzin listesi (B.2 madde 7): özel adlar ve kurumlar, birimler, URL ve dosya adları, ders kodu; ayrıca sözlük terimi
// olmayan gündelik kısaltmalar (PDF, USB …) ve kod içi adlar (Sen dene'deki C kodu, Hash dizileri).
const ALLOW = new Set(`GitHub Panix Quanta RockYou WannaCry NHS NAO NSA ABD Akamai Microsoft Google Facebook YouTube Linus Tech Tips Black Hat
Kanada Gelir İdaresi Cloudflare Radar ISC Cisco OpenAI MySpace Moxie Marlinspike Kaminsky Rimasauskas Evaldas Letonya Litvanya Tayvan EternalBlue
MS17-010 Windows XP NT Bitcoin Heartbleed sslstrip rockyou.txt heartbeat Credential Guard AMS-IX RIPE SANS Sophos OWASP NVD CERT VU Symantec ESET
Kerberos Rust Go Java C++ BT3051 KB MB GB TB Mbps sn dk ms Q3 Hz px PDF USB CPU URL HTTP ID TR PIN QR UTC IETF RFC CVE-2014-0160 Wi-Fi Wi Fi
LTT GTIG NTLMv2 SMBv1 Mirai Kerberoasting TCP/IP IPv4 IPv6 OS IBAN AAAA BGP pharming hacker spoofed
SYN Flood flood ARP Poisoning Password Memory Buffer quiz Quiz Word Network Application Security layer
none quarantine reject KAYIT TEKRAR SIZINTI KIRMA GİRİŞ AUTH CHALLENGE NEGOTIATE Segmentation fault smashing detected`.split(/\s+/));
// Konu adları (SYN Flood, ARP Poisoning, Password, Memory / Buffer) dersin bölüm başlıklarıdır; DMARC değerleri (none,
// quarantine, reject), NTLM mesaj adları (NEGOTIATE, CHALLENGE, AUTH), program çıktıları (Segmentation fault, stack
// smashing detected), sahne etiketleri (KAYIT, TEKRAR, Password laboratuvarının ① SIZINTI ② KIRMA ③ GİRİŞ aşamaları) ve Radar menü adları (Network, Application, Security) kod ya da
// ekrandaki adlardır. BGP ve pharming sözlük tablosunda yok (B.3 aynen kuruldu); konu metninde ad olarak geçiyorlar.
const isAbbr = w => (w.match(/[A-ZÇĞİÖŞÜ]/g) || []).length >= 2 && w.length <= 14 && /[A-Z]/.test(w);
// İngilizce adayı: yalnız ASCII harfli, Türkçede olmayan harf ya da İngilizce harf öbekleri taşıyan kelime.
const isEng = w => /^[A-Za-z][A-Za-z-]{3,}$/.test(w) && /[wxq]|th|sh|ck|ph|oo|ee|ea|ou|ing$|tion$/.test(w.toLowerCase());
const TR_OK = new Set('Dosya Kurum Okuma Hepsi hesaplanır'.split(' '));

// Konunun metinleri adım sırasıyla: [adım soneki, alan, metin].
const strip = s => String(s).replace(/<[^>]+>/g, '');
const HIDE = new Set(['notes', 'id', 'scene', 'lab', 'visual', 'photo', 'src', 'page', 'licenseUrl', 'cam', 'pin', 'target', 'accept', 'cards', 'sources', 'bch', 'md5h', 'bare']);
// bch / md5h: Password laboratuvarının ekranda mono gösterilen Hash değerleri; bare: kontrolün ayar değeri (ekranda yazmaz).
const walk = (v, where, out) => {
  if (typeof v === 'string') { if (!/^https?:/.test(v)) out.push([where, strip(v)]); }
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!HIDE.has(k)) walk(x, where ? `${where}.${k}` : k, out);
  return out;
};
const ORDER = [['tanim', 'define'], ['kavram', 'concept'], ['saldiri', 'attack'], ['onlem', 'defense'], ['olay', 'incident'], ['dene', 'lab'], ['anlatim', 'story']];
const topicTexts = t => ORDER.flatMap(([suf, k]) => (t[k] ? walk(t[k], k, []).map(([w, s]) => [suf, w, s]) : []));

let errors = 0;
const unknown = new Map();
function scan(where, s) {
  s = s.replace(/\*\*/g, '');
  // Kelime, metindeki bir sözlük eşleşmesinin içinde kalıyorsa (SYN cookies, kill switch, Dictionary attack) bilinir.
  const hits = M.find(s), covered = i => hits.some(h => i >= h.i && i < h.i + h.len);
  for (const m of s.matchAll(/[^\s,;:()“”"!?…]+/g)) {
    const raw = m[0], w = raw.replace(/[’'].*$/, '').replace(/[.]+$/, '');
    if (!w || ALLOW.has(w) || ALLOW.has(raw) || TR_OK.has(w) || /^\d/.test(w) || /[./@#!$=+]/.test(w)) continue;
    if (!(isAbbr(w) || isEng(w)) || covered(m.index)) continue;
    if (!unknown.has(w)) unknown.set(w, where);
  }
}
const units = [...TOPICS, FINAL];
for (const t of units) for (const [suf, w, s] of topicTexts(t)) scan(`${t.id}-${suf} › ${w}`, s);
for (const [name, obj] of Object.entries({ PARTS: PARTS.map(({ topics, ...p }) => p), INTRO, AGENDA, ...Object.fromEntries(Object.entries(CLOSING).filter(([k]) => k !== 'QUIZ_URL')) })) for (const [w, s] of walk(obj, name, [])) scan(w, s);
for (const [id, g] of Object.entries(GLOSSARY)) for (const [w, s] of walk({ short: g.short, def: g.def }, `sözlük.${id}`, [])) scan(w, s);
for (const [w, where] of unknown) { errors++; console.log(`HATA sözlükte yok: “${w}” (${where})`); }

// Anlatım: kavram girişi, kavram maddeleri ve saldırı anlatım satırları (başlıklar ve sahne etiketleri değil). Türkçe adlı
// terimler (paket, protokol, oturum, yama …) parantez istemez.
const NARR = /^(concept\.lead|concept\.bullets\[\d+\]|attack\.beats\[\d+\]\.say)$/;
const TURKISH = new Set('reflection amplification scrubbing packet protocol domain cache poisoning cert privkey plaintext gpu timestamp session bearer script malware patch worm ransomware segmentation layered overread retaddr memsafe'.split(' '));

// Konu raporu: Nedir? kutusu ve ilk geçişler.
const missingParen = [];
for (const t of units) {
  const first = new Map();
  for (const [suf, , s] of topicTexts(t)) for (const h of M.find(s)) if (!first.has(h.id)) first.set(h.id, suf);
  const box = TOPIC_TERMS[t.id] || [];
  const notIn = box.filter(id => !first.has(id));
  console.log(`\n${t.id} · Nedir? kutusu (${box.length}): ${box.map(id => GLOSSARY[id].name).join(' · ') || '—'}${notIn.length ? ` · konuda geçmeyen: ${notIn.map(id => GLOSSARY[id].name).join(', ')}` : ''}`);
  const others = [...first].filter(([id]) => !box.includes(id));
  console.log(`  kutuda olmayan terimler: ${others.map(([id, suf]) => `${GLOSSARY[id].name} (${suf})`).join(', ') || '—'}`);
  if (FULL) console.log(`  ilk geçişler: ${[...first].map(([id, suf]) => `${GLOSSARY[id].name} → ${suf}`).join(', ')}`);
  // Anlatımda (kavram + saldırı) İngilizce terim ya da kısaltmanın ilk geçişinde parantez içi kısa açıklama.
  const seen = new Set();
  // Parantezli açıklamaların kendi içi sayılmaz; konu adındaki geçiş (SYN Flood, ARP Poisoning) ilk geçiş değildir.
  const SHORTS = Object.values(GLOSSARY).map(g => g.short);
  const hide = s => SHORTS.reduce((x, sh) => x.split(`(${sh})`).join(' '.repeat(sh.length + 2)).split(`: ${sh})`).join(' '.repeat(sh.length + 3)), s);
  for (const [suf, w, s] of topicTexts(t).filter(([suf, w]) => (suf === 'kavram' || suf === 'saldiri') && NARR.test(w))) for (const h of M.find(hide(s))) {
    if (seen.has(h.id) || /^ (Flood|Poisoning)/.test(s.slice(h.i + h.len))) continue;
    seen.add(h.id);
    const g = GLOSSARY[h.id], eng = !TURKISH.has(h.id) && (/[A-Z]{2}/.test(h.text) || /^[A-Za-z][a-z]+$/.test(h.text.replace(/[’'].*$/, '')));
    const next = s.slice(h.i + h.len, h.i + h.len + g.short.length + 4);
    if (eng && !next.startsWith(` (${g.short})`) && !next.startsWith(`: ${g.short})`)) missingParen.push(`${t.id}-${suf} › ${w}: ${h.text} (${g.short})`);
  }
}
console.log(`\nAnlatımda ilk geçişte parantez açıklaması olmayan İngilizce terim ve kısaltmalar: ${missingParen.length}`);
for (const m of missingParen) console.log('  ' + m);
console.log(`\n${Object.keys(GLOSSARY).length} terim · ${errors} hata · ${missingParen.length} parantez eksiği`);
process.exit(errors ? 1 : 0);
