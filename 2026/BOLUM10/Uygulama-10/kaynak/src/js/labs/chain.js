// Final · Sen dene (V3_3 § 2 Final): en fazla 3 savunma kartı seçilir, "Zinciri oynat" ile senaryo oynar. Oynatma
// bitince günlüğe her halka için bir satır düşer (kesen savunma, geçilen halka, etkisiz savunma) ve durum etiketi
// güncellenir. t1 üç savunmayla oynatıldı ve zincir kırıldı · t2 zincir 1. halkada kırıldı. Kartlar ve kurallar
// içerik dosyasından (defenses).
import { esc } from '../core/util.js';
import { breakAt } from '../scenes/chain.js';

export default {
  scene: 'chain',
  init({ L, sc, ui, done, log, state, challenge, topic: t, words: W }) {
    const chosen = new Set();
    sc.opts.topic = t; sc.opts.words = W;
    sc.rebuild();
    const box = document.createElement('div');
    box.className = 'chain__cards'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', W.pick);
    const render = () => {
      box.innerHTML = `<p class="chain__hint">${esc(W.pick)}</p>` + t.defenses.map(d => `<button type="button" class="dcard" data-d="${d.id}" aria-pressed="${chosen.has(d.id)}"><b>${esc(d.name)}</b><span>${esc(d.desc)}</span></button>`).join('') + `<p class="chain__msg" role="status"></p>`;
    };
    render();
    ui.root.prepend(box);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-d]');
      if (!b) return;
      const id = b.dataset.d;
      if (chosen.has(id)) chosen.delete(id);
      else if (chosen.size >= 3) { render(); box.querySelector('.chain__msg').textContent = W.max; return; }
      else chosen.add(id);
      render();
    });

    // Halka halka sonuç: kesen savunma, kesip de aşılan halka (ör. Multi-Factor Authentication varken Cookie çalınır),
    // geçilen halka; sonunda etkisiz savunmalar ve zincirin sonucu.
    function report(set, br) {
      const by = i => t.defenses.find(d => set.includes(d.id) && d.cuts === i);
      const last = br >= 0 ? br : t.links.length - 1;
      for (let i = 0; i <= last; i++) {
        const d = by(i), v = { i: i + 1, name: t.links[i][0], def: d?.name || '' };
        log(i === br ? 'link:cut' : d ? 'link:bypass' : 'link:pass', v);
      }
      for (const d of t.defenses) if (set.includes(d.id) && d.cuts < 0) log('dai', { def: d.name });
      log(br >= 0 ? 'end:broken' : 'end:open', { n: br + 1 });
      if (br >= 0) state('blocked', 'broken', { n: br + 1 }); else state('ok');
    }

    let playing = null;
    ui.on('play', () => {
      playing?.kill();
      const set = [...chosen];
      log('play', { n: set.length });
      playing = sc.def.play(sc, null, 0, set, t);
      const cut = new Set(t.defenses.filter(d => set.includes(d.id)).map(d => d.cuts).filter(c => c >= 0));
      const br = breakAt(cut);
      playing.eventCallback('onComplete', () => {
        sc.paint();
        if (L.dead) return;
        report(set, br);
        if (br >= 0 && set.length === 3) done('t1');
        if (br === 0) done('t2');
        if (br === 0 && set.length <= 2) challenge('c1');
        if (t.defenses.some(d => set.includes(d.id) && d.cuts < 0)) challenge('c2');
      });
    });
    return { destroy() { playing?.kill(); } };
  },
};
