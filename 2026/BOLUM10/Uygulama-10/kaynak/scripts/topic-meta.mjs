// Konu özetleri (V3_4_HIZ.md § 2.7, kod bölme). build.mjs bu betiği ayrı süreçte çalıştırır (içerik her derlemede taze
// okunur) ve tarayıcı derlemesinde flow.js'e tam konu yerine bu özetleri verir: düz alanlar (kimlik, numara, bölüm,
// başlık, konuşmacı, süre), adım beat sayıları (__beats) ve görev kimlikleri (konu haritasındaki "tamamlandı" için).
// Tam içerik bölüm parçasıyla gelir (src/js/parts/*.js). Ayrıca __terms: terim → geçtiği konular (Terimler sözlüğü).
// Çıktı: { "dosya.js": özet, __terms: {…} } JSON'u stdout'a.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'src/js/content/topics');
const { TOPIC_STEPS, FINAL_STEPS, topicBeats } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
const { GLOSSARY } = await import(pathToFileURL(path.join(ROOT, 'src/js/content/glossary.js')).href);
const { termMatcher } = await import(pathToFileURL(path.join(ROOT, 'src/js/content/termmatch.js')).href);
const M = termMatcher(GLOSSARY);
// Ekranda görünen metinler (notlar, kimlikler, adresler ve görsel künyeleri hariç): Terimler sözlüğündeki konu etiketleri için.
const HIDE = new Set(['notes', 'id', 'scene', 'lab', 'visual', 'photo', 'src', 'page', 'licenseUrl', 'cam', 'pin', 'target', 'accept', 'cards']);
const texts = (v, out = []) => { if (typeof v === 'string') { if (!/^https?:/.test(v)) out.push(v.replace(/<[^>]+>/g, ' ')); } else if (Array.isArray(v)) v.forEach(x => texts(x, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!HIDE.has(k)) texts(x, out); return out; };
const terms = {};
const out = {};
for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.js'))) {
  const t = (await import(pathToFileURL(path.join(DIR, f)).href)).default;
  const meta = {};
  for (const [k, v] of Object.entries(t)) if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) meta[k] = v;
  meta.__beats = Object.fromEntries((t.id === 'final' ? FINAL_STEPS : TOPIC_STEPS).map(([suf]) => [suf, topicBeats(t, suf)]));
  meta.lab = { tasks: (t.lab?.tasks || []).map(x => ({ id: x.id })) };
  // Ayarlar → Görsel kaynakları parça yüklenmeden de listelenir (DUZELTME madde 4).
  const p = t.incident?.photo;
  if (p) meta.photoCredit = { title: t.incident.title, author: p.author, license: p.license, licenseUrl: p.licenseUrl, page: p.page };
  out[f] = meta;
  for (const id of new Set(texts(t).flatMap(x => M.find(x).map(h => h.id)))) (terms[id] ||= []).push(t.id);
}
// Konular ders sırasıyla (dosya adı sırası).
out.__terms = terms;
process.stdout.write(JSON.stringify(out));
