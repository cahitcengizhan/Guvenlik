// Kod bölme (V3_4_HIZ.md § 2.7): her bölümün (10.1, 10.2, 10.3, final) konu içeriği, sahneleri, laboratuvarları ve konu
// adım türleri ayrı bir parçadır; bölüme girilince dinamik import() ile yüklenir. Açılışta flow.js'teki konular
// derlemenin ürettiği küçük özetlerdir (kimlik, başlık, beat sayıları, görevler); parça gelince tam içerik bu nesnelerin
// üstüne yazılır, böylece adımların tuttuğu konu nesnesi aynı kalır. Bölüm açıldıktan sonra boşta sonraki bölüm indirilir.
import { TOPICS, FINAL } from './steps.js';
import { TYPES } from './step-types/index.js';
import { SCENES, CONCEPTS } from '../scenes/index.js';
import { LABS } from '../labs/index.js';

const ORDER = ['p101', 'p102', 'p103', 'final'];
const LOAD = {
  p101: () => import('../parts/p101.js'),
  p102: () => import('../parts/p102.js'),
  p103: () => import('../parts/p103.js'),
  final: () => import('../parts/final.js'),
};
const done = new Set(), wait = new Map();
const UNITS = [...TOPICS, FINAL];

export const partKey = step => (!step?.topic ? null : step.topic.id === 'final' ? 'final' : 'p10' + step.topic.part);
export const partReady = step => { const k = partKey(step); return !k || done.has(k); };

export function loadPart(k) {
  if (!k || done.has(k)) return Promise.resolve();
  if (!wait.has(k)) {
    wait.set(k, Promise.all([import('../parts/types.js'), LOAD[k]()]).then(([types, { default: m }]) => {
      Object.assign(TYPES, types.default);
      Object.assign(SCENES, m.scenes); Object.assign(CONCEPTS, m.concepts); Object.assign(LABS, m.labs);
      for (const full of m.topics) {
        const stub = UNITS.find(t => t.id === full.id);
        if (stub && stub !== full) Object.assign(stub, full);
      }
      done.add(k);
    }).catch(e => { wait.delete(k); throw e; }));
  }
  return wait.get(k);
}

export const loadFor = step => loadPart(partKey(step));
export const loadAll = () => Promise.all(ORDER.map(loadPart));

// Boşta: bulunulan bölümün bir sonrakini önceden indir. Konu dışı adımda (açılış, bölüm başlığı, özet) önce kendi
// bölümü, o hazırsa sonraki.
export function prefetchNext(step) {
  const k = partKey(step), p = Math.max(0, step?.part ?? 0);
  const next = k ? ORDER[ORDER.indexOf(k) + 1] : [ORDER[p], ORDER[p + 1]].find(x => x && !done.has(x));
  if (!next || done.has(next) || wait.has(next)) return;
  const idle = window.requestIdleCallback || (f => setTimeout(f, 400));
  idle(() => loadPart(next).catch(() => {}), { timeout: 4000 });
}
