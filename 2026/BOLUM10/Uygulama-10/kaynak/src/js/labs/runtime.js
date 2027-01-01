// Laboratuvar çalışma zamanı (v2'deki seviye çatısı L): simülasyon saati, zamanlayıcılar ve olaylar.
// Saat Eng'in sdt'siyle ilerler: duraklatınca durur, yavaşta yavaşlar, "Adım ▸" ile tek adım ilerler.
export function makeLab(sc) {
  const L = {
    sc, clock: 0, timers: [], ev: {}, dead: false,
    after(ms, fn) { const t = { at: L.clock + ms, fn }; L.timers.push(t); return t; },
    every(ms, fn) { const t = { at: L.clock + ms, fn, iv: ms }; L.timers.push(t); return t; },
    cancel(t) { const i = L.timers.indexOf(t); if (i >= 0) L.timers.splice(i, 1); },
    wait(ms) { return new Promise(r => L.after(ms, r)); },
    on(ev, fn) { (L.ev[ev] = L.ev[ev] || []).push(fn); },
    emit(ev, x) { (L.ev[ev] || []).forEach(f => { try { f(x); } catch (e) { console.error(e); } }); },
    advance(sdt) {
      if (L.dead || sdt <= 0) return;
      L.clock += sdt;
      const due = L.timers.filter(t => t.at <= L.clock);
      for (const t of due) {
        if (t.iv) { t.at += t.iv; if (t.at < L.clock) t.at = L.clock + t.iv; } else L.cancel(t);
        try { t.fn(); } catch (e) { console.error(e); }
      }
    },
    destroy() { L.dead = true; L.timers = []; L.ev = {}; },
  };
  return L;
}

// Son N denemenin başarı oranı (gerçek kullanıcıların durumu).
export function window10() {
  const r = [];
  return {
    push(ok) { r.push(!!ok); if (r.length > 10) r.shift(); },
    get rate() { return r.length ? r.filter(Boolean).length / r.length : 1; },
    get n() { return r.length; },
    clear() { r.length = 0; },
  };
}
