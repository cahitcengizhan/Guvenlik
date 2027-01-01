// Kübik Bézier yardımcıları (v2'den). Paketler ve flood kablo eğrisini izler.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function bez(c, t) {
  const u = 1 - t;
  return [
    u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6],
    u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7],
  ];
}

export function curve(a, b, bend = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], nx = -dy, ny = dx;
  return [a[0], a[1], a[0] + dx * 0.3 + nx * bend, a[1] + dy * 0.3 + ny * bend, a[0] + dx * 0.7 + nx * bend, a[1] + dy * 0.7 + ny * bend, b[0], b[1]];
}

export const curvePath = c => `M${c[0]},${c[1]} C${c[2]},${c[3]} ${c[4]},${c[5]} ${c[6]},${c[7]}`;

// Eğri üzerindeki noktanın normali (flood'da yanal sapma için).
export function normalAt(c, t) {
  const [x0, y0] = bez(c, Math.max(0, t - 0.01)), [x1, y1] = bez(c, Math.min(1, t + 0.01));
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  return [-dy / l, dx / l];
}
