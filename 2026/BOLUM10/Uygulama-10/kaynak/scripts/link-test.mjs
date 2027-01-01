// Kaynak bağlantı testi (V3_3 § 5): gerçek olay sayfalarındaki her kaynak bağlantısı çalışıyor mu? HTTP 200 ya da
// yönlendirme (3xx → sonunda 200) geçer. Önce sıradan bir istek (GET, yönlendirmeleri izler); bot engeline (403/429/
// zaman aşımı) takılanlar gerçek bir tarayıcıyla bir kez daha denenir. İsteklerde kullanıcıya ait bilgi gönderilmez.
// Sonuç dist/shots/links.json. Kullanım: node scripts/link-test.mjs
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const { TOPICS } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
// Fotoğrafların künyesindeki lisans ve Wikimedia Commons sayfası bağlantıları da denenir (V3_3 § 3.2).
const photoLinks = x => (x.photo ? [[`Fotoğraf lisansı (${x.photo.license})`, x.photo.licenseUrl], ['Fotoğrafın Commons sayfası', x.photo.page]] : []);
const links = TOPICS.flatMap(t => [].concat(t.incident).flatMap(x => [...(x.sources || []), ...photoLinks(x)].map(([name, url]) => ({ topic: t.id, name, url }))));

async function plain(url) {
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ac.signal, headers: { 'user-agent': UA, accept: 'text/html,application/pdf,*/*', 'accept-language': 'en' } });
    return { status: r.status, final: r.url, redirected: r.redirected };
  } catch (e) { return { status: 0, err: e.name === 'AbortError' ? 'zaman aşımı' : e.message }; } finally { clearTimeout(timer); }
}

let browser = null;
async function real(url) {
  browser ||= await puppeteer.launch({ executablePath: CHROME, headless: true });
  const p = await browser.newPage();
  await p.setUserAgent(UA);
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    return { status: r?.status() || 0, final: p.url(), via: 'tarayıcı' };
  } catch (e) {
    // PDF gibi indirilen dosyalarda gezinme "abort" ile biter; yanıt başlığı yine alınmıştır.
    return { status: /ERR_ABORTED/.test(e.message) ? -1 : 0, err: e.message.split('\n')[0], via: 'tarayıcı' };
  } finally { await p.close(); }
}

const out = [];
let fail = 0, soft = 0;
for (const l of links) {
  let r = await plain(l.url);
  if (!(r.status >= 200 && r.status < 400)) {
    const b = await real(l.url);
    if (b.status >= 200 && b.status < 400) r = { ...b, first: r.status || r.err };
    else if (b.status === -1 && /\.pdf$/i.test(l.url)) r = { status: 200, via: 'tarayıcı (PDF indirildi)', first: r.status || r.err };
    else r = { ...r, browser: b.status || b.err };
  }
  const ok = r.status >= 200 && r.status < 400;
  if (!ok) fail++;
  // Genel sayfaya yönlenme: 200 döner ama asıl yazının adresteki kimliği (son yol parçası) kaybolmuştur → uyarı.
  const slug = decodeURIComponent(new URL(l.url).pathname).split('/').filter(Boolean).pop() || '';
  const depth = r.final ? new URL(r.final).pathname.split('/').filter(Boolean).length : 9;
  r.soft = ok && !!r.final && r.final !== l.url && slug.length > 3 && depth <= 2 && !decodeURIComponent(r.final).toLowerCase().includes(slug.toLowerCase().replace(/\.html?$/, ''));
  if (r.soft) soft++;
  out.push({ ...l, ...r, ok });
  console.log(`${ok ? (r.soft ? 'UYARI genel sayfaya yönleniyor ·' : 'GEÇTİ') : 'KALDI'} ${l.topic} · ${l.name} · ${r.status || r.err}${r.redirected || (r.final && r.final !== l.url) ? ' → ' + r.final : ''}${r.via ? ' · ' + r.via : ''}${r.first ? ' (ilk deneme ' + r.first + ')' : ''}${r.browser ? ' · tarayıcı: ' + r.browser : ''}`);
}
await browser?.close();
fs.mkdirSync(path.join(ROOT, 'dist/shots'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dist/shots/links.json'), JSON.stringify(out, null, 1));
console.log(`\n${links.length} bağlantı · ${links.length - fail} çalışıyor (${soft} tanesi genel sayfaya yönleniyor) · ${fail} çalışmıyor`);
process.exit(fail ? 1 : 0);
