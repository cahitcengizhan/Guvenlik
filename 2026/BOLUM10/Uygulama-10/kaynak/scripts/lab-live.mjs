// Sen dene canlılık denetimi (V3_3 § 5), lab-test.mjs çağırır:
// - Bir saniye kuralı: her laboratuvarda her kontrol değiştirilince en geç 1 sn içinde sahnede görünür değişiklik
//   (SVG/DOM farkı, canvas'taki paket/hap sayısı ya da durum etiketi) ve günlüğe yeni bir satır düşer.
// - Secure: kapalıyken http:// tıklamasında Cookie Wi-Fi dinleyicisine gider, açıkken gönderilmez.
// - "Sahneyi sıfırla" kontrolleri başlangıca döndürür, görevleri korur. ⓘ kartı açılır; Gelişmiş bölümü açık.
// - Kod incelemesi: hiçbir kontrol işleyicisi yalnızca paint() çağırmıyor; laboratuvarlarda prep() yok.
import fs from 'node:fs';
import path from 'node:path';

const snap = () => {
  const host = document.querySelector('#stage .scene-host'), log = document.querySelector('.lablog');
  const top = log?.querySelector('.lablog__row');
  return { scene: host ? host.innerHTML + '|' + (host.dataset.pk || '') : '', status: document.querySelector('.labstatus')?.innerHTML || '', log: top ? top.textContent : '', rows: log?.children.length || 0 };
};

export async function liveChecks({ browser, base, report, ids, topics, root, sleep }) {
  const open = async (id, size = [1280, 720]) => {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    page.errs = [];
    page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) page.errs.push(m.text()); });
    page.on('pageerror', e => page.errs.push(e.message));
    await page.setViewport({ width: size[0], height: size[1] });
    await page.goto(base + `#${id}-dene`, { waitUntil: 'networkidle0' });
    await sleep(900);
    return { ctx, page };
  };

  // 1) Bir saniye kuralı.
  for (const id of ids) {
    const t = topics.find(x => x.id === id), { ctx, page } = await open(id);
    const bad = [];
    for (const c of t.lab.controls || []) {
      const before = await page.evaluate(snap);
      const done = await page.evaluate(c => {
        const el = document.querySelector(`[data-ctl="${c.id}"]`);
        if (!el) return 'yok';
        if (c.kind === 'seg') { const b = [...el.querySelectorAll('[data-v]')].find(x => x.getAttribute('aria-pressed') !== 'true'); b?.click(); return b ? 'ok' : 'seçenek yok'; }
        if (c.kind === 'range') { const i = el.querySelector('input'); i.value = String(Math.round((+i.min + +i.max) / 2) + 1); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; }
        el.click(); return 'ok';
      }, c);
      if (done !== 'ok') { bad.push(`${c.id} (${done})`); continue; }
      // 1 sn boyunca sahne değişikliği ve günlük satırı ayrı ayrı izlenir; biri görülünce hatırlanır.
      const res = await page.evaluate(b => new Promise(done => {
        let seen = false, logged = false;
        const t0 = performance.now();
        const look = () => {
          const host = document.querySelector('#stage .scene-host'), log = document.querySelector('.lablog'), top = log?.querySelector('.lablog__row');
          const scene = host ? host.innerHTML + '|' + (host.dataset.pk || '') : '';
          seen = seen || scene !== b.scene || (document.querySelector('.labstatus')?.innerHTML || '') !== b.status;
          logged = logged || (top ? top.textContent : '') !== b.log || (log?.children.length || 0) !== b.rows;
          if (seen && logged) return done('ok');
          if (performance.now() - t0 > 1000) return done(`${seen ? '' : 'sahne değişmedi'}${logged ? '' : ' günlük satırı yok'}`.trim());
          setTimeout(look, 30);
        };
        look();
      }), before);
      if (res !== 'ok') bad.push(`${c.id}: ${res}`);
      await sleep(350);
    }
    report(!bad.length && !page.errs.length, `${id} · bir saniye kuralı: ${(t.lab.controls || []).length} kontrolün her biri 1 sn içinde sahnede görünür değişiklik ve günlük satırı üretti${bad.length ? ' · ' + bad.join(' | ') : ''}${page.errs.length ? ' · konsol ' + page.errs[0] : ''}`);
    await ctx.close();
  }

  // 2) Secure senaryosu (Hijacking).
  if (ids.includes('hijack')) {
    const { ctx, page } = await open('hijack');
    const lastLog = () => page.evaluate(() => [...document.querySelectorAll('.lablog__row')].map(r => r.textContent).join(' || '));
    await page.click('[data-ctl="live"]'); // kurban siteden çıkar: günlük yalnızca Wi-Fi olaylarını gösterir
    await page.click('[data-ctl="http"]');
    const off = await page.waitForFunction(() => /Wi-Fi dinleyicisi okudu/.test(document.querySelector('.lablog')?.textContent || ''), { timeout: 5000 }).then(() => true).catch(() => false);
    const offLog = await lastLog();
    await page.click('[data-ctl="secure"]');
    await sleep(300);
    await page.click('[data-ctl="http"]');
    const on = await page.waitForFunction(() => /Cookie gönderilmedi/.test(document.querySelector('.lablog__row')?.textContent || ''), { timeout: 5000 }).then(() => true).catch(() => false);
    report(off && on, `hijack · Secure: kapalıyken http:// tıklamasında Cookie dinleyiciye gitti${off ? '' : ' (YOK: ' + offLog + ')'}; açıkken gönderilmedi${on ? '' : ' (YOK: ' + await lastLog() + ')'}`);
    // SameSite (Öncelik 2): kapalıyken kötü site kurbanın adına e-posta adresini değiştirir, açıkken forum reddeder.
    if (await page.$('[data-ctl="csrf"]')) {
      await page.click('[data-ctl="csrf"]');
      const changed = await page.waitForFunction(() => /saldirgan@kotu\.example/.test(document.querySelector('#acct-mail')?.textContent || ''), { timeout: 5000 }).then(() => true).catch(() => false);
      await page.click('[data-ctl="samesite"]');
      await sleep(300);
      await page.click('[data-ctl="csrf"]');
      const refused = await page.waitForFunction(() => /forum reddetti/.test(document.querySelector('.lablog__row')?.textContent || ''), { timeout: 5000 }).then(() => true).catch(() => false);
      const mail = await page.evaluate(() => document.querySelector('#acct-mail')?.textContent);
      report(changed && refused && mail === 'kurban_01@ornek.com', `hijack · SameSite: kapalıyken kötü site e-posta adresini değiştirdi${changed ? '' : ' (DEĞİŞMEDİ)'}; açıkken istek Cookie’siz gitti ve reddedildi${refused ? '' : ' (REDDEDİLMEDİ)'} · adres “${mail}”`);
    }
    report(!page.errs.length, `hijack · Secure ve SameSite denetiminde konsol ${page.errs.length ? page.errs[0] : 'temiz'}`);
    await ctx.close();
  }

  // 3) Sıfırlama, ⓘ kartı, Gelişmiş bölümü (DoS).
  if (ids.includes('dos')) {
    const { ctx, page } = await open('dos');
    await page.click('[data-ctl="req"]');
    await page.waitForFunction(() => document.querySelector('.task[data-t="t1"]')?.classList.contains('is-done'), { timeout: 8000 }).catch(() => {});
    await page.click('[data-ctl="bcp"]');
    await page.click('.tasks__reset');
    await sleep(900);
    const r = await page.evaluate(() => ({
      bcp: document.querySelector('[data-ctl="bcp"]')?.getAttribute('aria-checked'), t1: document.querySelector('.task[data-t="t1"]')?.classList.contains('is-done'),
      log: document.querySelector('.lablog__row')?.textContent || '', adv: !!document.querySelector('.ctls__adv[open]'),
    }));
    report(r.bcp === 'false' && r.t1 && /sıfırlandı/.test(r.log), `dos · “Sahneyi sıfırla”: BCP38 ${r.bcp === 'false' ? 'kapalıya döndü' : 'DÖNMEDİ'}, 1. görev ${r.t1 ? 'korundu' : 'KAYBOLDU'}, günlük “${r.log.slice(0, 60)}”`);
    report(r.adv, 'dos · Gelişmiş bölümü varsayılan olarak açık; Ayarlar açılır kutusu yok');
    await page.click('[data-info="bcp"]');
    await sleep(200);
    const card = await page.evaluate(() => { const p = document.querySelector('#termpop'); return { vis: !!p && !p.hidden, rows: p?.querySelectorAll('dt').length || 0, text: p?.textContent || '' }; });
    report(card.vis && card.rows === 3 && /Ne\?/.test(card.text) && /Neye karşı\?/.test(card.text), `dos · ⓘ kartı açılıyor: ${card.rows} satır (Ne? · Neye karşı? · Açınca ne değişir?)`);
    report(!page.errs.length, `dos · sıfırlama ve ⓘ kartında konsol ${page.errs.length ? page.errs[0] : 'temiz'}`);
    await ctx.close();
  }

  // 4) Her laboratuvarda her kontrolün altında açıklama ve ⓘ düğmesi.
  {
    const { ctx, page } = await open(ids[0]);
    const miss = [];
    for (const id of ids) {
      await page.evaluate(x => { location.hash = x; }, `#${id}-dene`);
      await sleep(700);
      const t = topics.find(x => x.id === id);
      const r = await page.evaluate(list => list.filter(c => { const b = document.querySelector(`[data-box="${c}"]`); return !b?.querySelector('.ctl__info')?.textContent || !b.querySelector('[data-info]'); }), (t.lab.controls || []).filter(c => !c.bare).map(c => c.id));
      if (r.length) miss.push(`${id}: ${r.join(', ')}`);
    }
    report(!miss.length, `bütün laboratuvarlarda her kontrolün altında görünür açıklama ve ⓘ düğmesi var${miss.length ? ' · eksik ' + miss.join(' | ') : ''}`);
    await ctx.close();
  }

  // 5) Kod incelemesi.
  const dir = path.join(root, 'src/js/labs');
  const onlyPaint = [], prep = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of s.matchAll(/ui\.on\('([^']+)',\s*(?:\([^)]*\)|\w+)\s*=>\s*(?:\{\s*)?paint\(\)\s*;?\s*\}?\s*\)/g)) onlyPaint.push(`${f}: ${m[1]}`);
    if (/\bprep\s*\(/.test(s)) prep.push(f);
  }
  report(!onlyPaint.length, `kod incelemesi: yalnızca paint() çağıran kontrol işleyicisi yok${onlyPaint.length ? ' · ' + onlyPaint.join(', ') : ''}`);
  report(!prep.length, `kod incelemesi: laboratuvarlarda prep() yok; görev şartı görev altında ipucuyla yazılıyor${prep.length ? ' · ' + prep.join(', ') : ''}`);
}
