// Spoofing · Sen dene (V3_3 § 2 K3). Sahne bir gelen kutusudur (HTML). Kontroller alıcı posta sunucusunun ayarlarıdır:
// SPF ve DKIM kontrolü, DMARC politikası (none / quarantine / reject). Her ayar değişiminde gelen kutusu anında yeniden
// değerlendirilir: her e-postada SPF, DKIM, DMARC etiketleri ve teslim durumu (Gelen kutusu / Spam / Teslim edilmedi).
// DMARC, açık kontrollerden en az biri geçerse geçer; ikisi de kapalıysa karar verilmez (politika soluk).
// t1 bir bağlantının gerçek adresi açıldı · t2 dört e-posta doğru işaretlendi · t3 (hedef) sahte Bilgi İşlem e-postası
// Spam'e ya da Teslim edilmedi'ye düştü.
import { esc } from '../core/util.js';
import { play } from '../core/sound.js';

const domainOf = a => a.split('@').pop();
// Alan adı sağdan sola: en sağda uzantı, hemen solunda sahibi (.edu.tr ve .com.tr iki parçalı uzantıdır).
export function owner(d) {
  const p = d.split('.');
  const two = /\.(edu|com|gov|org)\.tr$/.test(d);
  return p.slice(two ? -3 : -2).join('.');
}
const FOLDER = { inbox: 0, spam: 1, bounced: 2 };

export default {
  scene: null,
  layout: 'html',
  init({ host, ui, spec, done, active, log, state, challenge, words: W }) {
    const mails = spec.mails, marks = {}, rtl = new Set(), seen = new Set();
    let open = mails[1].id, revealed = false, toastT = 0, said = false;
    const cfg = { spf: !!ui.get('spf'), dkim: !!ui.get('dkim'), policy: ui.get('policy') || 'none' };
    host.classList.add('mailapp');

    // Alıcı sunucunun kararı: açık kontrollerin sonucu, DMARC ve teslim klasörü.
    function verdict(m) {
      const spf = cfg.spf ? m.auth[0] : null, dkim = cfg.dkim ? m.auth[1] : null;
      const any = cfg.spf || cfg.dkim;
      const pass = (spf === 'pass') || (dkim === 'pass');
      const dmarc = !any ? null : pass ? 'pass' : 'fail';
      const folder = dmarc === 'fail' ? (cfg.policy === 'reject' ? 'bounced' : cfg.policy === 'quarantine' ? 'spam' : 'inbox') : 'inbox';
      return { spf, dkim, dmarc, folder };
    }
    const authTag = (k, v) => `<span class="auth auth--${v || 'off'}">${k}: ${v ? esc(v) : esc(W.nocheck)}</span>`;
    const authTags = v => authTag('SPF', v.spf) + authTag('DKIM', v.dkim) + authTag('DMARC', v.dmarc);

    function render() {
      const cur = mails.find(m => m.id === open), V = Object.fromEntries(mails.map(m => [m.id, verdict(m)]));
      const order = [...mails].sort((a, b) => FOLDER[V[a.id].folder] - FOLDER[V[b.id].folder]);
      const count = f => mails.filter(m => V[m.id].folder === f).length;
      const mark = m => {
        if (!marks[m.id]) return '';
        const ok = (marks[m.id] === 'phish') === m.phish;
        return `<span class="mail__verdict ${ok ? 'is-ok' : 'is-bad'}">${ok ? '✓ ' + esc(W.right) : '✕ ' + esc(W.again)}</span>`;
      };
      const keep = host.querySelector('.mail__toast');
      host.innerHTML = `<div class="mail">
        <div class="mail__list" aria-label="${esc(W.inbox)}">
          <p class="mail__folders"><b>${esc(W.inbox)} ${count('inbox')}</b> · ${esc(W.spam)} ${count('spam')} · ${esc(W.bounced)} ${count('bounced')}</p>
          ${order.map(m => { const v = V[m.id]; return `
          <div class="mail__row${m.id === open ? ' is-open' : ''} is-${v.folder}" data-m="${m.id}">
            <button type="button" class="mail__open" data-open="${m.id}"><b>${esc(m.name)}</b><span class="mail__subj">${esc(m.subject)}</span></button>
            <div class="mail__marks">
              <button type="button" data-mark="phish" data-m="${m.id}" aria-pressed="${marks[m.id] === 'phish'}">${esc(W.phish)}</button>
              <button type="button" data-mark="real" data-m="${m.id}" aria-pressed="${marks[m.id] === 'real'}">${esc(W.real)}</button>${mark(m)}</div>
            <div class="mail__from"><span class="mono">${esc(m.addr)}</span><button type="button" class="mail__rtl" data-rtl="${m.id}">${esc(W.rtl)}</button>
              <span class="mail__folder is-${v.folder}">${esc(W[v.folder])}</span></div>
            <p class="mail__auths">${authTags(v)}</p>
            ${rtl.has(m.id) ? `<p class="mail__rtlout">${rtlText(domainOf(m.addr))}</p>` : ''}
          </div>`; }).join('')}</div>
        <article class="mail__read" aria-live="polite">
          <p class="mail__h"><b>${esc(cur.name)}</b> · <span class="mono">${esc(cur.addr)}</span></p>
          ${cur.reply ? `<p class="mail__meta">${esc(W.reply)}: <span class="mono">${esc(cur.reply)}</span></p>` : ''}
          <p class="mail__meta">${esc(W.checks)}: ${authTags(V[cur.id])}</p>
          <p class="mail__subjb">${esc(cur.subject)}</p>
          <button type="button" class="mail__link" data-link="${cur.id}">${esc(cur.link[0])}</button>
          ${revealed === cur.id ? `<p class="mail__real">${esc(W.actual)}: <span class="mono">${esc(cur.link[1])}</span><br>${esc(W.owner)}: <b class="mono">${esc(owner(cur.link[1].split('/')[0]))}</b></p>` : ''}
        </article></div>
        <p class="mail__toast" role="status" hidden></p>`;
      if (keep) host.querySelector('.mail__toast').replaceWith(keep);
      ui.disable('policy', !(cfg.spf || cfg.dkim), W.condPolicy);
      status(V);
      goal(V);
    }

    const rtlText = d => {
      const p = d.split('.').reverse();
      return `${p.map(x => `<span class="mono">${esc(x)}</span>`).join(' ← ')} · ${esc(W.owner)}: <b class="mono">${esc(owner(d))}</b>`;
    };

    // Durum: sahte Bilgi İşlem e-postasının (DMARC'tan kalan) klasörüne göre.
    const fake = () => mails.find(m => m.phish && m.auth[2] === 'fail');
    function status(V) {
      const f = V[fake().id].folder;
      if (f === 'bounced') state('blocked', 'reject');
      else if (f === 'spam') state('partial');
      else state('ok');
    }
    function goal(V) {
      const f = V[fake().id].folder;
      if (f !== 'inbox' && active() === 't3') done('t3', cfg.policy);
      if ((cfg.policy === 'quarantine' || cfg.policy === 'reject') && f !== 'inbox' && !said) { said = true; log('lookalike'); }
    }

    function toast(text) {
      const t = host.querySelector('.mail__toast');
      if (!t) return;
      t.textContent = text; t.hidden = false;
      clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 4000);
    }

    host.addEventListener('click', e => {
      if (e.target.closest('.mail__toast')) { clearTimeout(toastT); e.target.closest('.mail__toast').hidden = true; return; }
      const o = e.target.closest('[data-open]'), r = e.target.closest('[data-rtl]'), mk = e.target.closest('[data-mark]'), ln = e.target.closest('[data-link]');
      if (o) {
        open = o.dataset.open; render();
        // Meydan okuma 1: bütün kontroller açıkken gelen kutusundaki benzer alan adlı e-postaları açmak.
        const m = mails.find(x => x.id === open);
        if (cfg.spf && cfg.dkim && cfg.policy !== 'none' && m.phish && m.auth[2] === 'pass') { seen.add(m.id); if (mails.filter(x => x.phish && x.auth[2] === 'pass').every(x => seen.has(x.id))) challenge('c1'); }
        return;
      }
      if (r) { rtl.has(r.dataset.rtl) ? rtl.delete(r.dataset.rtl) : rtl.add(r.dataset.rtl); render(); return; }
      if (ln) {
        revealed = ln.dataset.link; play('tick'); render();
        const m = mails.find(x => x.id === revealed);
        log('link', { owner: owner(m.link[1].split('/')[0]) });
        done('t1'); return;
      }
      if (mk) {
        const m = mails.find(x => x.id === mk.dataset.m);
        marks[m.id] = mk.dataset.mark;
        const ok = (marks[m.id] === 'phish') === m.phish;
        play(ok ? 'good' : 'bad');
        log(ok ? 'mark:ok' : 'mark:bad', { neden: m.why });
        // Yanlışta site yeniden bakmayı önerir: "Sağdan sola oku" açılır.
        if (!ok) rtl.add(m.id);
        render();
        if (mails.every(x => marks[x.id] && (marks[x.id] === 'phish') === x.phish)) done('t2');
      }
    });
    ui.on('spf', v => { cfg.spf = v; log(v ? 'spf:on' : 'spf:off'); render(); });
    ui.on('dkim', v => { cfg.dkim = v; log(v ? 'dkim:on' : 'dkim:off'); render(); });
    ui.on('policy', v => { cfg.policy = v; log('policy:' + v); render(); });
    render();

    return {
      say: toast,
      target(id) {
        if (id === 't1') return host.querySelector('.mail__link');
        if (id === 't2') return host.querySelector('.mail__list');
        return null;
      },
      // Öğrenci sırayı atladıysa, sıradaki görevin şartı zaten sağlanmış olabilir.
      onDone() {
        if (mails.every(x => marks[x.id] && (marks[x.id] === 'phish') === x.phish)) done('t2');
        render();
      },
      destroy() { clearTimeout(toastT); },
    };
  },
};
