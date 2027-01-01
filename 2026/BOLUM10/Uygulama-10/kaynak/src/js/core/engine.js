// Tek animasyon döngüsü (v2'deki Eng). Sahneler, paket katmanı, flood ve laboratuvarlar buraya abone olur.
// Gizli sekmede döngü durur. Laboratuvar saati (sdt) duraklat, yavaş ve adım düğmeleriyle yönetilir.
const E = { tickers: new Set(), raf: 0, last: 0, speed: 1, paused: false, step: 0 };
export const Eng = E;

function frame(now) {
  E.raf = 0;
  if (document.hidden || !E.tickers.size) { E.last = 0; return; }
  const dt = E.last ? Math.min(64, now - E.last) : 16;
  E.last = now;
  let sdt = E.paused ? 0 : dt * E.speed;
  if (E.step) { sdt += E.step; E.step = 0; }
  for (const f of [...E.tickers]) {
    try { f(sdt, dt); } catch (e) { console.error(e); }
  }
  E.raf = requestAnimationFrame(frame);
}

export function kick() {
  if (!E.raf && E.tickers.size && !document.hidden) { E.last = 0; E.raf = requestAnimationFrame(frame); }
}

// fn(sdt, dt): sdt laboratuvar saati (duraklatılınca 0), dt gerçek kare süresi (ms).
export function addTicker(fn) {
  E.tickers.add(fn);
  kick();
  return () => E.tickers.delete(fn);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.last = 0; }
  else kick();
});
