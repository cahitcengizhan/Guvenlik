// Açılış küresi (V3_SPEC.md § 7.5): three.js nokta bulutu küre, ~40 Botnet noktasından Avrupa'daki tek bir hedefe
// kavisli yaylar ve yaylar boyunca akan parçacıklar; hedefte büyüyen halka. Küre 0,05 rad/sn döner.
// three yalnızca burada, dinamik import() ile yüklenir; açılıştan çıkınca bellekten temizlenir (dispose).
// Yedek: WebGL yoksa, kalite "Düşük"se ya da hareketi azalt açıksa aynı sahne SVG eşdörtgen haritada oynar.
import { RM } from '../core/motion.js';
import { addTicker } from '../core/engine.js';
import { lowQuality, sample } from '../core/perf.js';
import { mulberry32 } from '../core/util.js';
import { landPoints, isLand } from './globe-land.js';
import { webglOk } from './flood-render.js';

const TARGET = [50.1, 8.7]; // Avrupa'da bir nokta (Frankfurt civarı)
const css = (el, v) => getComputedStyle(el).getPropertyValue(v).trim();

function bots(rnd, n = 40) {
  const zones = [[40, -100, 15, 25], [-15, -55, 15, 15], [35, 105, 15, 25], [20, 78, 8, 8], [5, 20, 15, 15], [55, 40, 8, 25], [-25, 135, 10, 15], [10, 110, 10, 10]];
  const out = [];
  while (out.length < n) {
    const [la, lo, dla, dlo] = zones[out.length % zones.length], p = [la + (rnd() - 0.5) * 2 * dla, lo + (rnd() - 0.5) * 2 * dlo];
    if (isLand(p[0], p[1])) out.push(p);
  }
  return out;
}

// V3_4 § 2.8: düşük görsel kalitede ya da en çok 4 çekirdekli cihazda nokta ve yay sayısı yarıya iner.
const lite = () => lowQuality() || (navigator.hardwareConcurrency || 8) <= 4;

// onFrame: küre (ya da 2D harita) ilk karesini çizince bir kez çağrılır; açılıştaki yer tutucu o an solar.
export async function createGlobe(host, { seed = 2026, onFrame = () => {} } = {}) {
  const rnd = mulberry32(seed);
  // Kurulum ilk çizimden sonra başlar (çift requestAnimationFrame); başlık ve ad kutusu önce çizilir.
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  // Tek dosya yedeğinde vendor/ klasörü yok: küre doğrudan 2D haritayla oynar (404 isteği olmasın).
  const single = !!document.querySelector('meta[name="v3-build"][content="single"]');
  const want3d = !single && !RM.on && !lowQuality() && webglOk();
  if (want3d) {
    try {
      // Dosya adı hash'lidir; build.mjs yazar ve index.html'de modulepreload ile app.js'le aynı anda indirilir.
      const THREE = await import(__THREE_URL__);
      return globe3d(THREE, host, rnd, onFrame);
    } catch (e) { /* three yüklenemedi: 2D harita */ }
  }
  const g = map2d(host, rnd);
  requestAnimationFrame(onFrame);
  return g;
}

function globe3d(THREE, host, rnd, onFrame) {
  const R = 1, w = host.clientWidth || 600, h = host.clientHeight || 600;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setSize(w, h);
  host.append(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
  cam.position.set(0, 0.35, 4.2); cam.lookAt(0, 0, 0);
  const earth = new THREE.Group();
  scene.add(earth);
  // Hedef (Avrupa) önden biraz solda başlar; dönüşle ekranın ortasından geçer.
  earth.rotation.y = -0.55; earth.rotation.x = 0.3;
  const v3 = ([lat, lon], r = R) => { const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180; return new THREE.Vector3(r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l)); };
  const ink = new THREE.Color(css(host, '--s-ink') || '#13203A'), bg = new THREE.Color(css(host, '--surface') || '#FFFFFF'), atk = new THREE.Color(css(host, '--atk') || '#C2412D');
  // Arka yüzü örten küre ve kara noktaları (~10.000).
  const core = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), new THREE.MeshBasicMaterial({ color: bg }));
  earth.add(core);
  const half = lite(), pts = landPoints(half ? 1.77 : 1.25, rnd), pos = new Float32Array(pts.length * 3);
  pts.forEach((p, i) => v3(p).toArray(pos, i * 3));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const land = new THREE.Points(lg, new THREE.PointsMaterial({ color: ink, size: 0.014, sizeAttenuation: true, transparent: true, opacity: 0.85 }));
  earth.add(land);
  // Botnet noktaları, yaylar ve yaylar boyunca parçacıklar.
  const B = bots(rnd, half ? 20 : 40), T = v3(TARGET), curves = B.map(b => { const a = v3(b), mid = a.clone().add(T).multiplyScalar(0.5); mid.setLength(R + 0.25 + a.distanceTo(T) * 0.35); return new THREE.QuadraticBezierCurve3(a, mid, T); });
  const bp = new Float32Array(B.length * 3); B.forEach((b, i) => v3(b, R * 1.005).toArray(bp, i * 3));
  const bg2 = new THREE.BufferGeometry(); bg2.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const botPts = new THREE.Points(bg2, new THREE.PointsMaterial({ color: atk, size: 0.05 }));
  earth.add(botPts);
  const arcs = new THREE.Group(), arcMat = new THREE.LineBasicMaterial({ color: atk, transparent: true, opacity: 0.45 });
  curves.forEach(c => arcs.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(40)), arcMat)));
  earth.add(arcs);
  const PER = 6, fp = new Float32Array(curves.length * PER * 3), off = Array.from({ length: curves.length * PER }, () => rnd());
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const flow = new THREE.Points(fg, new THREE.PointsMaterial({ color: atk, size: 0.03 }));
  earth.add(flow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.045, 32), new THREE.MeshBasicMaterial({ color: atk, transparent: true, side: THREE.DoubleSide }));
  ring.position.copy(v3(TARGET, R * 1.01)); ring.lookAt(v3(TARGET, 3));
  earth.add(ring);
  let on = 0, t = 0;
  const setVis = v => { [arcs, flow, botPts, ring].forEach(o => { o.visible = v; }); };
  setVis(false);
  const tmp = new THREE.Vector3();
  const off2 = addTicker((sdt, dt) => {
    if (!host.isConnected) return;
    sample(dt);
    t += dt / 1000;
    earth.rotation.y += 0.05 * (dt / 1000);
    if (on) {
      curves.forEach((c, i) => { for (let k = 0; k < PER; k++) { const j = i * PER + k; c.getPoint((off[j] + t * 0.35) % 1, tmp); tmp.toArray(fp, j * 3); } });
      fg.attributes.position.needsUpdate = true;
      const s = 1 + ((t * 0.8) % 1) * 2.5; ring.scale.set(s, s, s); ring.material.opacity = 1 - ((t * 0.8) % 1);
    }
    renderer.render(scene, cam);
    if (onFrame) { const f = onFrame; onFrame = null; f(); }
  });
  return {
    mode: '3d', count: pts.length,
    setBeat(b) { on = b >= 1 ? 1 : 0; setVis(!!on); },
    resize() { const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    destroy() {
      off2();
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
      renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove();
    },
  };
}

// 2D yedek: eşdörtgen izdüşüm, aynı nokta maskesi; yaylar ve hedef halkası SVG.
function map2d(host, rnd) {
  const W = 720, H = 360, X = lon => ((lon + 180) / 360) * W, Y = lat => ((90 - lat) / 180) * H;
  const half = lite(), pts = landPoints(half ? 4.25 : 3, rnd), B = bots(rnd, half ? 20 : 40), [tl, to] = TARGET;
  const arc = ([la, lo]) => { const x0 = X(lo), y0 = Y(la), x1 = X(to), y1 = Y(tl), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.25 - 20; return `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  host.insertAdjacentHTML('beforeend', `<svg class="map2d" viewBox="0 0 ${W} ${H}" aria-hidden="true">` +
    pts.map(([la, lo]) => `<circle cx="${X(lo).toFixed(1)}" cy="${Y(la).toFixed(1)}" r="1.5" class="map2d__d"/>`).join('') +
    `<g class="map2d__atk">${B.map(b => `<path class="map2d__arc" d="${arc(b)}"/><circle cx="${X(b[1]).toFixed(1)}" cy="${Y(b[0]).toFixed(1)}" r="3.2" class="map2d__bot"/>`).join('')}` +
    `<circle class="map2d__ring" cx="${X(to)}" cy="${Y(tl)}" r="6"/><circle cx="${X(to)}" cy="${Y(tl)}" r="4" class="map2d__bot"/></g></svg>`);
  const svg = host.lastElementChild;
  return {
    mode: '2d', count: pts.length,
    setBeat(b) { svg.classList.toggle('is-on', b >= 1); },
    resize() {},
    destroy() { svg.remove(); },
  };
}
