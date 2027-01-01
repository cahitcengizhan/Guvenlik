// Küçük olay yolu: modüller birbirini doğrudan çağırmadan haberleşir.
const map = new Map();

export const on = (ev, fn) => {
  if (!map.has(ev)) map.set(ev, new Set());
  map.get(ev).add(fn);
  return () => off(ev, fn);
};

export const off = (ev, fn) => { map.get(ev)?.delete(fn); };

export const emit = (ev, data) => {
  for (const fn of map.get(ev) || []) {
    try { fn(data); } catch (e) { console.error(e); }
  }
};
