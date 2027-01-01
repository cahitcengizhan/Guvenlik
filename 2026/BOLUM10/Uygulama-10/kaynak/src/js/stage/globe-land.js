// Düşük çözünürlüklü kara maskesi (V3_SPEC.md § 7.5): 72 × 36 hücre (5° × 5°), satır 0 = 85–90° K.
// Her satır kara hücresi aralıklarıdır ("a-b,c-d", sütun 0 = 180–175° B). Kıtaların yaklaşık biçimi; resim dokusu,
// uzak dosya ya da harita servisi kullanılmaz. Nokta bulutu bu maskeden üretilir.
const ROWS = [
  '', '16-22,26-33,56-58', '12-23,25-33,39-40,47-48,55-60', '3-8,9-24,24-32,40-42,46-68',
  '2-9,9-23,25-31,31-33,38-42,42-71', '4-16,21-24,26-28,37-42,42-71', '6-16,21-25,35-35,37-41,42-68',
  '9-25,34-35,36-44,44-63,64-68', '11-24,35-45,45-63,64-64', '11-22,34-36,37-39,40-44,45-61,63-64',
  '11-21,34-38,41-44,45-60,61-61,62-64', '12-20,34-42,42-47,46-50,50-60,62-63', '13-17,20-20,33-42,43-47,48-53,54-60',
  '14-18,20-21,33-43,43-47,50-53,54-59', '16-19,21-22,33-44,44-46,50-52,55-58,60-61', '17-20,33-44,44-46,51-52,56-57,60-61',
  '20-24,34-45,52-52,56-57,61-61', '21-26,38-44,55-57,58-59,60-62', '20-27,38-43,56-57,58-59,60-60,63-66',
  '21-28,38-43,57-58,64-66', '21-28,38-44,45-45,62-65', '22-28,38-43,45-46,59-66', '22-27,39-42,45-45,58-66',
  '22-26,39-42,58-66', '22-25,39-42,59-66', '22-24,64-65,70-70', '22-23,65-65,69-70', '22-23,69-69', '22-23',
  '', '23-24', '7-19,22-25,35-71', '6-26,34-71', '2-29,34-71', '0-71', '0-71',
];

export const LAND = ROWS.map(r => r ? r.split(',').map(p => p.split('-').map(Number)) : []);

export function isLand(lat, lon) {
  const row = Math.min(35, Math.max(0, Math.floor((90 - lat) / 5)));
  const col = Math.min(71, Math.max(0, Math.floor((lon + 180) / 5)));
  return LAND[row].some(([a, b]) => col >= a && col <= b);
}

// Kara noktaları: step derecelik ızgara, enleme göre seyreltilir (kutuplarda yığılmasın). [enlem, boylam] listesi.
export function landPoints(step = 1.6, rnd = Math.random) {
  const out = [];
  for (let lat = -88; lat <= 88; lat += step) {
    const keep = Math.cos((lat * Math.PI) / 180);
    for (let lon = -180; lon < 180; lon += step) {
      if (rnd() > keep) continue;
      const jl = lat + (rnd() - 0.5) * step * 0.6, jo = lon + (rnd() - 0.5) * step * 0.6;
      if (isLand(jl, jo)) out.push([jl, jo]);
    }
  }
  return out;
}
