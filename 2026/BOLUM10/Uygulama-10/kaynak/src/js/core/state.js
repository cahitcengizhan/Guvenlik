// Durum yalnızca bu tarayıcıda, localStorage'da (bt3051sim3). Erişim yoksa site yine çalışır.
const KEY = 'bt3051sim3';

const blank = () => ({
  v: 3,
  name: '', no: '',
  done: {},
  last: '',
  prefs: { theme: 'light', rm: false, sound: true, quality: 'auto' },
});

const read = key => {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
};

export const S = blank();
export let storageOk = true;

export function load() {
  try { localStorage.getItem(KEY); } catch (e) { storageOk = false; return S; }
  const s = read(KEY);
  if (s && s.v === 3) {
    Object.assign(S, s, { prefs: Object.assign(blank().prefs, s.prefs || {}) });
  } else {
    // Önceki sürümlerden yalnızca ad ve numara alınır (§ 8.2).
    for (const old of ['bt3051sim2', 'bt3051sim']) {
      const o = read(old);
      if (o && o.name) { S.name = String(o.name); S.no = String(o.no || ''); break; }
    }
  }
  return S;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}

let saveT = 0;
export const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 400); };

export function reset() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  Object.assign(S, blank());
}
