// dist/multi (çok dosyalı) ve dist/single (her şey gömülü tek dosya) üretir.
// --dev: küçültmeden dist/dev'e derler (dist/multi ve dist/single'a dokunmaz), değişiklikleri izler ve http://localhost:5173 adresinde sunar.
// Açılış hızı (V3_4_HIZ.md): yazı tipleri sitenin kendi dosyası (Google Fonts yok), vendor dosya adları hash'li, app ve
// three <head>'de modulepreload ile aynı anda iner, #stage'de statik açılış iskeleti, bölümler ayrı parçalar (kod bölme).
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const NM = path.join(ROOT, 'node_modules');
const DEV = process.argv.includes('--dev');

const read = p => fs.readFileSync(p, 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
// fs.cpSync Windows'ta Türkçe karakterli yolda (Masaüstü) sessizce çöküyor; elle kopyalanır.
const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
};
const sizeOf = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? sizeOf(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
const hash8 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

// Kütüphaneler src/vendor'a kopyalanır; three tek bir ESM dosyasına paketlenir.
async function vendor() {
  const V = path.join(SRC, 'vendor');
  fs.mkdirSync(V, { recursive: true });
  fs.copyFileSync(path.join(NM, 'gsap/dist/gsap.min.js'), path.join(V, 'gsap.min.js'));
  fs.copyFileSync(path.join(NM, 'pixi.js/dist/pixi.min.js'), path.join(V, 'pixi.min.js'));
  // CSP'de unsafe-eval yok: Pixi'nin eval kullanmayan eklentisi (pixi.js/unsafe-eval'in tarayıcı paketi).
  fs.copyFileSync(path.join(NM, 'pixi.js/dist/packages/unsafe-eval.min.js'), path.join(V, 'pixi-unsafe-eval.min.js'));
  const threeOut = path.join(V, 'three.module.min.js');
  if (!fs.existsSync(threeOut)) {
    await esbuild.build({
      stdin: { contents: "export * from 'three';", resolveDir: ROOT },
      bundle: true, minify: true, format: 'esm', outfile: threeOut, legalComments: 'none',
    });
  }
  const gsapHead = read(path.join(V, 'gsap.min.js')).match(/^\/\*![\s\S]*?\*\//)[0];
  write(path.join(V, 'LICENSE-gsap.txt'), `${gsapHead}\n\nGSAP Standard "no charge" license: https://gsap.com/standard-license\n`);
  fs.copyFileSync(path.join(NM, 'pixi.js/LICENSE'), path.join(V, 'LICENSE-pixi.txt'));
  fs.copyFileSync(path.join(NM, 'three/LICENSE'), path.join(V, 'LICENSE-three.txt'));
  // Yazı tipleri SIL Open Font License 1.1 (V3_4 § 2.2).
  write(path.join(V, 'LICENSE-fonts.txt'), FONTS.map(([family, pkg]) => `${family} (@fontsource/${pkg})\n\n${read(path.join(NM, '@fontsource', pkg, 'LICENSE'))}`).join('\n\n' + '-'.repeat(72) + '\n\n'));
}

// Vendor dosyaları hash'li adla yayımlanır (V3_4 § 2.6): _headers'taki bir yıllık immutable önbellek böylece güvenli.
const VENDOR = { gsap: ['gsap.min.js', 'gsap.[h].min.js'], pixi: ['pixi.min.js', 'pixi.[h].min.js'], pixiEval: ['pixi-unsafe-eval.min.js', 'pixi-unsafe-eval.[h].min.js'], three: ['three.module.min.js', 'three.[h].js'] };
const vendorNames = () => Object.fromEntries(Object.entries(VENDOR).map(([k, [src, out]]) => [k, 'vendor/' + out.replace('[h]', hash8(path.join(SRC, 'vendor', src)))]));

// Yazı tipleri (V3_4 § 2.2): kullanılan ağırlıkların latin ve latin-ext woff2 dosyaları dist/multi/fonts'a.
// İlk ekranda kullanılan iki yazı tipi (Inter 400, Space Grotesk 700) preload edilir ve tek dosya yedeğine gömülür;
// Türkçedeki ı, ş, ğ, İ latin-ext'te olduğu için ikisinin de iki alt kümesi alınır.
const FONTS = [['Inter', 'inter', [400, 500, 600, 700]], ['Space Grotesk', 'space-grotesk', [500, 600, 700]], ['JetBrains Mono', 'jetbrains-mono', [400, 600]]];
const FIRST = ['inter-latin-400-normal', 'inter-latin-ext-400-normal', 'space-grotesk-latin-700-normal', 'space-grotesk-latin-ext-700-normal'];
function fontList() {
  const out = [];
  for (const [family, pkg, weights] of FONTS) for (const w of weights) {
    const css = read(path.join(NM, '@fontsource', pkg, `${w}.css`));
    for (const sub of ['latin-ext', 'latin']) {
      const id = `${pkg}-${sub}-${w}-normal`, m = css.match(new RegExp(`/\\* ${id} \\*/[\\s\\S]*?unicode-range:\\s*([^;]+);`));
      out.push({ family, w, id, file: path.join(NM, '@fontsource', pkg, 'files', id + '.woff2'), range: m ? m[1].trim() : '' });
    }
  }
  return out;
}
const face = (f, src) => `@font-face{font-family:'${f.family}';font-style:normal;font-display:swap;font-weight:${f.w};src:url(${src}) format('woff2');${f.range ? `unicode-range:${f.range};` : ''}}`;

// Ders sonu quiz'inin QR kodu (V3_5_QUIZ_SON.md § 2): content/closing.js'teki QUIZ_URL doluysa derleme sırasında SVG
// üretilir ve __QUIZ_QR__ sabitiyle uygulamaya gömülür (multi ve single'da aynı satır içi SVG). Çalışma anında QR
// kütüphanesi ya da dış servis yok; CSP değişmez. QUIZ_URL boşsa QR üretilmez. Her derlemede yeniden okunur (--dev dahil).
async function quizQr() {
  const { QUIZ_URL } = await import(`${pathToFileURL(path.join(SRC, 'js/content/closing.js')).href}?t=${Date.now()}`);
  if (!QUIZ_URL) return '';
  let QRCode;
  try { QRCode = (await import('qrcode')).default; } catch {
    throw new Error('QUIZ_URL dolu ama qrcode paketi kurulu değil. v3 klasöründe: npm install --save-dev --save-exact qrcode@1.5.4');
  }
  return QRCode.toString(QUIZ_URL, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } });
}

// Kod bölme (V3_4 § 2.7): tarayıcı derlemesinde flow.js'in içe aktardığı konu dosyaları yerine küçük özetler
// (scripts/topic-meta.mjs); tam içerik bölüm parçalarıyla (src/js/parts/*.js) gelir.
const topicMeta = () => JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'scripts/topic-meta.mjs')], { encoding: 'utf8' }));
const topicStubs = meta => {
  return {
    name: 'topic-stubs',
    setup(b) {
      b.onResolve({ filter: /\/topics\/[\w-]+\.js$/ }, a => (a.importer.replace(/\\/g, '/').endsWith('content/flow.js') ? { path: path.basename(a.path), namespace: 'topic-stub' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'topic-stub' }, a => ({ contents: `export default ${JSON.stringify(meta[a.path])};`, loader: 'js' }));
    },
  };
};

async function bundle(V) {
  const common = { bundle: true, minify: !DEV, write: false, logLevel: 'warning', target: ['es2020', 'chrome100', 'firefox100', 'safari15'] };
  const qr = JSON.stringify(await quizQr()), meta = topicMeta();
  // __TERM_TOPICS__: Terimler sözlüğündeki konu etiketleri (V3_8 B.2), derlemede hesaplanır.
  const define = split => ({ __QUIZ_QR__: qr, __TERM_TOPICS__: JSON.stringify(meta.__terms), __SPLIT__: String(split), __THREE_URL__: JSON.stringify('./' + V.three), __PIXI_URL__: JSON.stringify(V.pixi), __PIXI_EVAL_URL__: JSON.stringify(V.pixiEval) });
  const entry = path.join(SRC, 'js/main.js'), OUT = path.join(DIST, '_out');
  // Bütün parçalar kök klasörde: './vendor/…' adresleri her parçadan aynı yere çıkar.
  const multi = await esbuild.build({ ...common, define: define(true), entryPoints: [entry], format: 'esm', splitting: true, metafile: true, outdir: OUT, entryNames: 'app.[hash]', chunkNames: 'part.[hash]', external: ['./vendor/*'], plugins: [topicStubs(meta)] });
  const single = DEV ? null : await esbuild.build({ ...common, define: define(false), entryPoints: [entry], format: 'esm', outdir: OUT, entryNames: 'app', external: ['./vendor/*'] });
  const css = await esbuild.build({ ...common, entryPoints: [path.join(SRC, 'css/app.css')], outdir: OUT, entryNames: 'app.[hash]', external: ['https:*'] });
  const [entryKey, entryOut] = Object.entries(multi.metafile.outputs).find(([, o]) => o.entryPoint);
  const deps = entryOut.imports.filter(i => i.kind === 'import-statement' && !i.external).map(i => path.basename(i.path));
  return { files: multi.outputFiles.filter(f => f.path.endsWith('.js')), app: path.basename(entryKey), deps, single: single?.outputFiles[0], css: css.outputFiles[0] };
}

// CSP: dış betik, dış yazı tipi ve dış veri yok. style-src'deki 'unsafe-inline' bilinçli (şablonlar style="…" kullanıyor);
// script-src'de unsafe-eval yok (Pixi eval kullanmayan eklentiyle çalışır).
export const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'";
const HEADERS = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${CSP}
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/index.html
  Cache-Control: no-cache
`;

// Satır içine gömülen betikte </script dizisi sayfayı kırmasın.
const inlineSafe = s => s.replace(/<\/script/gi, '<\\/script');

async function build() {
  await vendor();
  const V = vendorNames(), fonts = fontList();
  const { files, app, deps, single, css } = await bundle(V);
  const cssName = path.basename(css.path);
  const { skeletonMarkup } = await import(`${pathToFileURL(path.join(SRC, 'js/deck/step-types/intro-markup.js')).href}?t=${Date.now()}`);
  const tpl = read(path.join(SRC, 'index.html')).replace('<!--SKELETON-->', () => skeletonMarkup());

  // --dev çıktısı dist/dev'e gider; yayımlanan dist/multi ve dist/single'ın üzerine küçültülmemiş derleme yazılmaz.
  const M = path.join(DIST, DEV ? 'dev' : 'multi');
  fs.rmSync(M, { recursive: true, force: true });
  for (const f of files) write(path.join(M, path.basename(f.path)), f.text);
  write(path.join(M, cssName), fonts.map(f => face(f, `fonts/${f.id}.woff2`)).join('\n') + '\n' + css.text);
  fs.mkdirSync(path.join(M, 'fonts'), { recursive: true });
  for (const f of fonts) fs.copyFileSync(f.file, path.join(M, 'fonts', f.id + '.woff2'));
  fs.mkdirSync(path.join(M, 'vendor'), { recursive: true });
  const hashed = Object.fromEntries(Object.entries(VENDOR).map(([k, [src]]) => [src, V[k]]));
  for (const f of fs.readdirSync(path.join(SRC, 'vendor'))) fs.copyFileSync(path.join(SRC, 'vendor', f), path.join(M, hashed[f] || 'vendor/' + f));
  // <head>: ilk ekranın iki yazı tipi, CSS, app ve statik parçaları ile three aynı anda iner; gsap defer.
  const head = [
    ...FIRST.map(id => `<link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/${id}.woff2">`),
    `<link rel="stylesheet" href="${cssName}">`,
    ...[app, ...deps].map(f => `<link rel="modulepreload" href="${f}">`),
    `<link rel="modulepreload" href="${V.three}" fetchpriority="low">`,
    `<script src="${V.gsap}" defer></script>`,
  ].join('\n');
  write(path.join(M, 'index.html'), tpl.replace('<!--CSS-->', () => head).replace('<!--VENDOR-->', '').replace('<!--APP-->', `<script type="module" src="${app}"></script>`));
  // Cloudflare Pages başlıkları (V3_SPEC.md § 12.4). _redirects gerekmiyor (tek sayfa, adres ekleri sunucuya gitmez).
  write(path.join(M, '_headers'), HEADERS);
  // Görseller (gerçek olay fotoğrafları, Wikimedia Commons; lisanslar ILERLEME.md'de): src/assets → dist/multi/assets.
  if (fs.existsSync(path.join(SRC, 'assets'))) copyDir(path.join(SRC, 'assets'), path.join(M, 'assets'));
  const kb = n => (n / 1024).toFixed(1) + ' KB';
  const appKb = kb(files.find(f => path.basename(f.path) === app).contents.length + deps.reduce((n, d) => n + files.find(f => path.basename(f.path) === d).contents.length, 0));
  if (DEV) return console.log(`dist/dev: ${app} + ${deps.length} parça ilk yükte ${appKb} · küçültüldü: hayır`);

  // Tek dosya (yedek): GSAP ve Pixi gömülü; küre bu çıktıda 2D haritayla oynar; kod bölme yok. Görseller ve ilk ekranın
  // iki yazı tipi data: adresi olarak gömülür (CSP img-src 'self' data:); diğer ağırlıklar sistem yazı tipine düşer.
  const vend = ['gsap.min.js', 'pixi.min.js', 'pixi-unsafe-eval.min.js'].map(f => `<script>${inlineSafe(read(path.join(SRC, 'vendor', f)))}</script>`).join('\n');
  const inlineAssets = s => s.replace(/assets\/[\w/-]+\.(jpe?g|png)/g, m => {
    const f = path.join(SRC, m);
    return fs.existsSync(f) ? `data:image/${/png$/.test(m) ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}` : m;
  });
  const firstFaces = fonts.filter(f => FIRST.includes(f.id)).map(f => face(f, `data:font/woff2;base64,${fs.readFileSync(f.file).toString('base64')}`)).join('\n');
  write(path.join(DIST, 'single/index.html'), tpl
    .replace('<!--CSS-->', () => `<meta name="v3-build" content="single">\n<style>\n${firstFaces}\n${css.text}</style>`)
    .replace('<!--VENDOR-->', () => vend)
    .replace('<!--APP-->', () => `<script type="module">${inlineSafe(inlineAssets(single.text))}</script>`));

  console.log(`dist/multi: ${app} + ${deps.length} parça (ilk yük ${appKb}) · ${files.length} JS dosyası · ${cssName} ${kb(css.contents.length)}`);
  console.log(`dist/multi toplam: ${kb(sizeOf(M))} · küçültüldü: evet`);
  console.log(`dist/single/index.html: ${kb(fs.statSync(path.join(DIST, 'single/index.html')).size)}`);
}

await build();

if (DEV) {
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
  const base = path.join(DIST, 'dev');
  http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    const f = path.join(base, u === '/' ? 'index.html' : u);
    if (!f.startsWith(base) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(5173, () => console.log('http://localhost:5173'));
  let t = 0;
  fs.watch(SRC, { recursive: true }, (ev, f) => {
    if (f && f.startsWith('vendor')) return;
    clearTimeout(t); t = setTimeout(() => build().catch(e => console.error(e.message)), 150);
  });
}
