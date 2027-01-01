// Ortak dünya haritası (DUZELTME_LISTESI “Ortak” maddesi, madde 3). Kıta çizgileri projedeki 5° × 5° kara maskesinden
// (stage/globe-land.js) çıkarılır: kara hücrelerinin kıyı kenarları halkalara bağlanır, düz çizgiler tek noktaya indirilir
// ve iki tur Chaikin yumuşatmasıyla birkaç yüz noktalı yumuşak kıta path'ine dönüşür (Antarktika hariç). project(lat, lon)
// eşdörtgen izdüşümle kutu içine çevirir; onLand(lat, lon) noktanın çizilen kıta path'i içinde olup olmadığını söyler
// (WannaCry noktaları yalnızca karaya düşer). DOM'a dokunmaz; Node'da da çalışır.
import { LAND } from './globe-land.js';

const ROWS = 30; // 90° K – 60° G (Antarktika çizilmez)
const land = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < 72 && LAND[r].some(([a, b]) => c >= a && c <= b);

// Kıyı kenarları (kara solda kalacak yönde) → kapalı halkalar; ızgara köşeleri (sütun, satır) biriminde.
function rings() {
  const next = new Map(), key = (x, y) => x + ',' + y;
  const add = (x1, y1, x2, y2) => { const k = key(x1, y1); if (!next.has(k)) next.set(k, []); next.get(k).push([x2, y2]); };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < 72; c++) {
    if (!land(r, c)) continue;
    if (!land(r - 1, c)) add(c, r, c + 1, r);
    if (!land(r, c + 1)) add(c + 1, r, c + 1, r + 1);
    if (!land(r + 1, c)) add(c + 1, r + 1, c, r + 1);
    if (!land(r, c - 1)) add(c, r + 1, c, r);
  }
  const out = [];
  for (const start of [...next.keys()]) {
    while (next.get(start)?.length) {
      const ring = [];
      let [x, y] = start.split(',').map(Number);
      for (let guard = 0; guard < 5000; guard++) {
        ring.push([x, y]);
        const list = next.get(key(x, y));
        if (!list?.length) break;
        [x, y] = list.shift();
        if (key(x, y) === start) break;
      }
      if (ring.length >= 4) out.push(ring);
    }
  }
  return out;
}
// Aynı doğru üzerindeki ara noktalar atılır, sonra Chaikin (köşeler yuvarlanır).
const simplify = r => r.filter((p, i) => { const a = r[(i - 1 + r.length) % r.length], b = r[(i + 1) % r.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); });
const chaikin = r => r.flatMap((p, i) => { const q = r[(i + 1) % r.length]; return [[0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]]; });
// Halkalar (boylam, enlem) derece cinsinden.
export const COAST = rings().map(r => chaikin(chaikin(simplify(r)))).map(r => r.map(([c, rr]) => [c * 5 - 180, 90 - rr * 5]));
export const POINTS = COAST.reduce((n, r) => n + r.length, 0);

// Nokta-çokgen (ışın atma): noktanın çizilen kıta path'lerinden birinin içinde olup olmadığı.
export function onLand(lat, lon) {
  let inside = false;
  for (const r of COAST) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

// box: { x, y, w, h, lat0 = 84, lat1 = -60 } → { project(lat, lon) → [x, y], path (SVG d) }.
export function worldMap(box) {
  const { x, y, w, h, lat0 = 84, lat1 = -60 } = box;
  const project = (lat, lon) => [x + ((lon + 180) / 360) * w, y + ((lat0 - lat) / (lat0 - lat1)) * h];
  const path = COAST.map(r => r.map(([lon, lat], i) => { const [px, py] = project(lat, lon); return `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; }).join('') + 'Z').join('');
  return { project, path };
}
