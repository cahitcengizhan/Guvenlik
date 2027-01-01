// Yeniden kurgulanan laboratuvarların kabul ölçütleri (lab-test.mjs çağırır): V3_6 Zero-Day (§ 8) ve V3_7 Password (§ 8).
// Sonuç satırları, durum etiketi, görevler, 1 sn / 3 sn süreleri, gösterge ve bayrak, geri sarma ve sahne metni çakışması.
const textOverlap = (sel = '#stage .scene-host svg') => {
  const host = document.querySelector(sel);
  if (!host) return ['sahne yok'];
  const vis = e => { for (let n = e; n && n !== host; n = n.parentNode) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  const T = [...host.querySelectorAll('text')].filter(t => t.textContent.trim() && vis(t)).map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
  const out = [], hr = host.getBoundingClientRect();
  for (let i = 0; i < T.length; i++) {
    const a = T[i].r;
    if (a.left < hr.left - 1 || a.right > hr.right + 1 || a.top < hr.top - 1 || a.bottom > hr.bottom + 1) out.push(`taşıyor “${T[i].t}”`);
    for (let j = i + 1; j < T.length; j++) {
      const b = T[j].r, ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 2 && iy > 3) out.push(`“${T[i].t}” × “${T[j].t}”`);
    }
  }
  return out;
};
export { textOverlap };

export async function acceptChecks({ browser, base, report, sleep, ids }) {
  const open = async (id, [w, h] = [1280, 720]) => {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    page.errs = [];
    page.on('pageerror', e => page.errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') page.errs.push(m.text()); });
    await page.setViewport({ width: w, height: h, isMobile: w < 760, hasTouch: w < 760 });
    await page.goto(base + `#${id}-dene`, { waitUntil: 'networkidle0' });
    await sleep(900);
    return { ctx, page };
  };
  const click = (page, c) => page.click(`[data-ctl="${c}"]`);
  const seg = (page, c, v) => page.click(`[data-ctl="${c}"] [data-v="${v}"]`);
  const range = (page, c, v) => page.evaluate((c, v) => { const i = document.querySelector(`[data-ctl="${c}"] input`); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, c, v);
  const tasksDone = page => page.evaluate(() => [...document.querySelectorAll('.tasks__list .task')].map(li => li.classList.contains('is-done')));

  if (ids.includes('zeroday')) {
    const rd = page => page.evaluate(() => ({ x: document.querySelector('#zr0b').textContent, y: document.querySelector('#zr1b').textContent, st: document.querySelector('.labstatus')?.dataset.state, today: document.querySelector('#ztoday-t').textContent, tt: document.querySelector('#ztoday').getAttribute('transform'), ft: document.querySelector('#zflag').getAttribute('transform'), late: document.querySelector('#zflag').classList.contains('is-late') }));
    const num = s => +(s.match(/^(\d+) \//) || [0, -1])[1];
    const xOf = t => +t.match(/translate\(([\d.]+)/)[1], dayOf = x => ((x - 90) / 1060) * 200;
    const { ctx, page } = await open('zeroday');
    await click(page, 'play');
    let maxDay = 0;
    for (let k = 0; k < 60; k++) { await sleep(200); const r = await rd(page); maxDay = Math.max(maxDay, dayOf(xOf(r.tt))); if (/Senaryo sonu/.test(r.today)) break; }
    let r = await rd(page);
    report(num(r.x) === 40 && num(r.y) === 40 && r.st === 'ok' && (await tasksDone(page))[0] && maxDay <= 170.5, `zeroday · varsayılanla Oynat: ${num(r.x)} / ${num(r.y)}, ${r.st}, t1 ${(await tasksDone(page))[0] ? 'tamam' : 'YOK'}; Bugün en çok gün ${Math.round(maxDay)}`);
    report(Math.abs(dayOf(xOf(r.ft)) - 190) < 0.6 && r.late, `zeroday · “Yaman” bayrağı gün ${Math.round(dayOf(xOf(r.ft)))}'da${r.late ? ', kesik (solucan geldiğinde yoktu)' : ''}`);
    // Oynatma sonrası her değişim: sonuç satırları ≤ 1 sn, yeniden oynatma ≤ 3 sn.
    const step = async (name, act, X, Y, st) => {
      const t0 = Date.now(); await act();
      let tRows = null, tEnd = null;
      for (let k = 0; k < 40; k++) {
        await sleep(100); const q = await rd(page);
        if (tRows == null && num(q.x) === X && num(q.y) === Y) tRows = Date.now() - t0;
        if (tRows != null && /Senaryo sonu/.test(q.today) && Date.now() - t0 > 300) { tEnd = Date.now() - t0; break; }
      }
      r = await rd(page);
      report(num(r.x) === X && num(r.y) === Y && tRows != null && tRows <= 1000 && tEnd != null && tEnd <= 3600 && (!st || r.st === st), `zeroday · ${name}: ${num(r.x)} / ${num(r.y)}${st ? ', ' + r.st : ''} · satırlar ${tRows} ms, yeniden oynatma ${tEnd} ms`);
    };
    await step('Hemen', () => seg(page, 'policy', '100'), 40, 0);
    await step('14 gün test', () => seg(page, 'policy', '114'), 40, 0);
    await step('kaydırıcı 58', () => range(page, 'delay', 58), 40, 0);
    await step('kaydırıcı 59', () => range(page, 'delay', 59), 40, 40);
    await step('90 gün ertele + yalnız ağ bölümleme', async () => { await seg(page, 'policy', '190'); await sleep(200); await click(page, 'seg'); }, 10, 10);
    await step('yalnız EDR', async () => { await click(page, 'seg'); await sleep(150); await click(page, 'edr'); }, 4, 4);
    await step('ikisi', () => click(page, 'seg'), 1, 1);
    await step('ikisi + Hemen', () => seg(page, 'policy', '100'), 1, 0, 'blocked');
    const td = await tasksDone(page);
    report(td[1] && td[2], `zeroday · t2 ${td[1] ? 'tamam' : 'YOK'}, t3 ${td[2] ? 'tamam' : 'YOK'}`);
    // Geri sarma: gün 0, 60, 100, 159, 170'e atlayıp geri gelince aynı çizim.
    const snaps = await page.evaluate(() => {
      const svg = document.querySelector('#stage .scene-host svg'), grab = () => svg.querySelector('.scene__base').innerHTML;
      const a = {}, b = {};
      for (const d of [0, 60, 100, 159, 170]) { svg.zdSeek(d); a[d] = grab(); }
      for (const d of [170, 159, 100, 60, 0]) { svg.zdSeek(d); b[d] = grab(); }
      return Object.keys(a).map(d => [d, a[d] === b[d]]);
    });
    report(snaps.every(([, same]) => same), `zeroday · geri sarma: gün ${snaps.map(([d, s]) => `${d}${s ? '✓' : '✗'}`).join(' ')} aynı çizim`);
    report(!page.errs.length, `zeroday · kabul · konsol ${page.errs.length ? page.errs[0] : 'temiz'}`);
    await ctx.close();
    // Çakışma ve taşma: 1024–1920 ve 390 px, oynatma sonrası.
    for (const size of [[1024, 768], [1280, 720], [1920, 1080], [390, 844]]) {
      const { ctx: c2, page: p2 } = await open('zeroday', size);
      await click(p2, 'play'); await sleep(10500);
      const o = await p2.evaluate(textOverlap);
      report(!o.length, `zeroday · ${size.join('×')} · sahne metni çakışması/taşması yok${o.length ? ': ' + o.slice(0, 3).join(' | ') : ''}`);
      await c2.close();
    }
  }

  if (ids.includes('parola')) {
    const rd = page => page.evaluate(() => ({ sum: document.querySelector('#pwsum').textContent, st: document.querySelector('.labstatus')?.dataset.state, a0: document.querySelector('#pwc0a').textContent, a1: document.querySelector('#pwc1a').textContent, same: +getComputedStyle(document.querySelector('#pwsame')).opacity, speed: document.querySelector('#pwspeed').textContent }));
    const kg = s => (s.match(/(\d+) \/ 7 parola kırıldı · (\d+) \/ 7 hesaba/) || [0, -1, -1]).slice(1).map(Number);
    const { ctx, page } = await open('parola');
    await click(page, 'run'); await sleep(7500);
    let r = await rd(page), [k, g] = kg(r.sum);
    report(k === 5 && g === 5 && r.st === 'ok' && (await tasksDone(page))[0], `parola · varsayılanla Saldırıyı başlat: ${k} kırık, ${g} giriş, ${r.st}, t1 ${(await tasksDone(page))[0] ? 'tamam' : 'YOK'}`);
    report(r.a0 === r.a1 && r.same === 1, `parola · MD5'te ayse.k ve emre.s aynı değer (${r.a0}) ve parantezle bağlı`);
    // Bölüm 4'teki 12 hücre; durum etiketi tabloyla çelişmez (ENGELLENDİ yalnızca hiçbir hesaba girilmediğinde).
    const want = { plain: [7, 7, 7, 7], md5: [4, 5, 5, 6], bcrypt: [3, 3, 4, 4] }, B = ['3600', '86400', '2592000', '315360000'];
    const bad = [];
    let firstSpeed = null;
    for (const [store, row] of Object.entries(want)) {
      const t0 = Date.now(), before = await rd(page);
      await seg(page, 'store', store);
      for (let q = 0; q < 10; q++) { await sleep(100); const x = await rd(page); if (x.a0 !== before.a0 || store === 'md5') { if (firstSpeed == null && store !== 'md5') firstSpeed = { ms: Date.now() - t0, sp: x.speed !== before.speed || store === 'plain' }; break; } }
      for (let i = 0; i < 4; i++) {
        await seg(page, 'budget', B[i]); await sleep(500);
        const x = await rd(page), [kk, gg] = kg(x.sum), contra = (x.st === 'blocked') !== (gg === 0);
        if (kk !== row[i] || contra) bad.push(`${store}/${B[i]}: ${kk} (beklenen ${row[i]})${contra ? ' DURUM ÇELİŞKİ' : ''}`);
      }
      if (store === 'bcrypt') { const x = await rd(page); report(x.a0 !== x.a1 && x.same === 0, `parola · Salt + bcrypt'te ayse.k ve emre.s farklı (${x.a0} · ${x.a1}), parantez yok`); }
    }
    report(!bad.length, `parola · Bölüm 4 tablosunun 12 hücresi${bad.length ? ': ' + bad.join(' | ') : ' doğru; durum etiketi hiçbirinde tabloyla çelişmiyor'}`);
    report(firstSpeed && firstSpeed.ms <= 1000 && firstSpeed.sp, `parola · saklama yöntemi değişince sütun 1 ve hız ${firstSpeed?.ms} ms'de değişiyor`);
    await seg(page, 'budget', '86400'); await sleep(5500);
    r = await rd(page); [k] = kg(r.sum);
    const td2 = (await tasksDone(page))[1];
    report(k === 3 && td2 && r.st === 'partial', `parola · Salt + bcrypt + 1 gün: ${k} kırık, ${r.st}, t2 ${td2 ? 'tamam' : 'YOK'}`);
    await click(page, 'ikinci'); await sleep(2500);
    r = await rd(page); [k, g] = kg(r.sum);
    const td3 = (await tasksDone(page))[2];
    report(g === 0 && r.st === 'blocked' && td3, `parola · Multi-Factor Authentication açık: ${g} giriş, ${r.st}, t3 ${td3 ? 'tamam' : 'YOK'}`);
    report(!page.errs.length, `parola · kabul · konsol ${page.errs.length ? page.errs[0] : 'temiz'}`);
    await ctx.close();
    for (const size of [[1024, 768], [1280, 720], [1920, 1080], [390, 844]]) {
      const { ctx: c2, page: p2 } = await open('parola', size);
      await click(p2, 'run'); await sleep(7500);
      const o = await p2.evaluate(textOverlap);
      report(!o.length, `parola · ${size.join('×')} · sahne metni çakışması/taşması yok${o.length ? ': ' + o.slice(0, 3).join(' | ') : ''}`);
      await c2.close();
    }
  }
}
