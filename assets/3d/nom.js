/* Nơm tre – dựng theo ảnh chụp mặt bên (đơn vị cm) */
import { THREE, TAU, V3, lerp, mulberry32, R, rand, rr, GB, addTube, makeFiberTextures } from './core.js?v=3';

/* màu tuyến tính từ mã hex, chia cho độ sáng trung bình của vân để ra đúng màu nhìn thấy */
const TEX_MEAN = 0.6;
const col = (hex, b = 1) => { const c = new THREE.Color(hex); return [c.r / TEX_MEAN * b, c.g / TEX_MEAN * b, c.b / TEX_MEAN * b]; };

/* dáng chuông (r, y) theo độ dài cung s tính từ chân nan */
function makeProfile(pts) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)), false, 'centripetal');
  const P = curve.getPoints(1200), L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const total = L[L.length - 1], n = P.length;
  function idx(s) { if (s <= 0) return 0; if (s >= total) return n - 2; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return lo; }
  function at(s) {
    const i = idx(s), a = P[i], b = P[i + 1], seg = L[i + 1] - L[i], t = (s - L[i]) / seg;
    const mr = (b.x - a.x) / seg, my = (b.y - a.y) / seg;
    return { r: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nr: my, ny: -mr, mr, my };
  }
  function search(val, get, inc) {
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; const v = get(P[m]); if (inc ? v <= val : v >= val) lo = m; else hi = m; }
    const va = get(P[lo]), vb = get(P[lo + 1]), f = Math.max(0, Math.min(1, (val - va) / (vb - va || 1)));
    return L[lo] + f * (L[lo + 1] - L[lo]);
  }
  return { at, total, sAtY: y => search(y, p => p.y, true), sAtR: r => search(r, p => p.x, false) };
}

/* nan dẹt tiết diện chữ nhật chạy theo các mẫu {x(=θ), s, h, w?, t?} trên mặt chuông */
function addStrip(gb, F, samples, { w, t, col: c, closed, uOff = 0, cap = null }) {
  if (closed) samples = samples.concat([samples[0]]);
  const M = samples.length; if (M < 2) return;
  const P = [], N = [];
  for (const q of samples) { const r = F(q.x, q.s, q.h); P.push(r.p); N.push(r.n); }
  const base = gb.count, T = new V3(), W = new V3(), O = new V3(), I = new V3(), tmp = new V3();
  let len = 0, cap0 = null;
  for (let k = 0; k < M; k++) {
    let a, b;
    if (closed) { a = P[k === 0 ? M - 2 : k - 1]; b = P[k === M - 1 ? 1 : k + 1]; }
    else { a = P[Math.max(0, k - 1)]; b = P[Math.min(M - 1, k + 1)]; }
    T.subVectors(b, a).normalize();
    const n = N[k];
    W.crossVectors(n, T).normalize();
    if (k > 0) len += P[k].distanceTo(P[k - 1]);
    const hw = (samples[k].w ?? w) / 2, tt = samples[k].t ?? t, v = len / 18, u0 = uOff, u1 = uOff + 0.18;
    O.copy(P[k]).addScaledVector(n, tt / 2); I.copy(P[k]).addScaledVector(n, -tt / 2);
    if (k === 0) cap0 = { O: O.clone(), I: I.clone(), W: W.clone(), hw, T: T.clone() };
    tmp.copy(n).addScaledVector(W, -0.35).normalize(); gb.v(O.x - W.x * hw, O.y - W.y * hw, O.z - W.z * hw, tmp.x, tmp.y, tmp.z, u0, v, c.out);
    tmp.copy(n).addScaledVector(W, 0.35).normalize(); gb.v(O.x + W.x * hw, O.y + W.y * hw, O.z + W.z * hw, tmp.x, tmp.y, tmp.z, u1, v, c.out);
    gb.v(I.x + W.x * hw, I.y + W.y * hw, I.z + W.z * hw, -n.x, -n.y, -n.z, u1, v, c.in);
    gb.v(I.x - W.x * hw, I.y - W.y * hw, I.z - W.z * hw, -n.x, -n.y, -n.z, u0, v, c.in);
    gb.v(O.x + W.x * hw, O.y + W.y * hw, O.z + W.z * hw, W.x, W.y, W.z, u1, v, c.side);
    gb.v(I.x + W.x * hw, I.y + W.y * hw, I.z + W.z * hw, W.x, W.y, W.z, u1, v, c.side);
    gb.v(I.x - W.x * hw, I.y - W.y * hw, I.z - W.z * hw, -W.x, -W.y, -W.z, u0, v, c.side);
    gb.v(O.x - W.x * hw, O.y - W.y * hw, O.z - W.z * hw, -W.x, -W.y, -W.z, u0, v, c.side);
  }
  for (let j = 0; j < M - 1; j++) for (let f = 0; f < 4; f++) {
    const k = base + j * 8 + f * 2;
    gb.i.push(k + 1, k, k + 8, k + 1, k + 8, k + 9);
  }
  if (cap && cap0) {   // mặt cắt đầu nan
    const { O, I, W, hw, T } = cap0, nb = gb.count, nn = T.clone().negate();
    const q = [O.clone().addScaledVector(W, -hw), O.clone().addScaledVector(W, hw), I.clone().addScaledVector(W, hw), I.clone().addScaledVector(W, -hw)];
    q.forEach((p, i) => gb.v(p.x, p.y, p.z, nn.x, nn.y, nn.z, i < 2 ? 0 : 0.05, i % 3 ? 0.05 : 0, cap));
    const e1 = q[1].clone().sub(q[0]), e2 = q[2].clone().sub(q[0]);
    if (e1.cross(e2).dot(nn) > 0) gb.i.push(nb, nb + 1, nb + 2, nb, nb + 2, nb + 3); else gb.i.push(nb, nb + 2, nb + 1, nb, nb + 3, nb + 2);
  }
}

const PROFILE = [[45, 0], [42.2, 5], [39.6, 10], [36.9, 15], [34.2, 20], [31.6, 25], [28.9, 30], [26.0, 35], [22.6, 40],
  [18.6, 44.5], [15.2, 48], [12.8, 50.8], [11.4, 52.8], [10.9, 53.8]];
const prof = makeProfile(PROFILE);
const F = (x, s, off) => {
  const q = prof.at(s), c = Math.cos(x), sn = Math.sin(x);
  const n = new V3(q.nr * c, q.ny, q.nr * sn);
  return { p: new V3(q.r * c + n.x * off, q.y + n.y * off, q.r * sn + n.z * off), n };
};
const frame3 = (th, s) => {
  const q = prof.at(s), c = Math.cos(th), sn = Math.sin(th);
  return { q, p: new V3(q.r * c, q.y, q.r * sn), n: new V3(q.nr * c, q.ny, q.nr * sn), m: new V3(q.mr * c, q.my, q.mr * sn), c: new V3(-sn, 0, c) };
};
const N_RODS = 108;
const rodT = r => lerp(0.52, 0.8, Math.max(0, Math.min(1, (r - 11) / 34)));
const rodW = r => Math.min(1.15, 0.88 * TAU * r / N_RODS);
const C = { rod: '#3a2518', rodIn: '#4a3020', rodEdge: '#6b462c', rodCut: '#9a7550', rattan: '#e4cfa2', rattanDark: '#c9ad7c', rope: '#b48c58', hoop: '#aea89a' };

function buildRods(gb) {
  R.rand = mulberry32(108);
  const sEnd = prof.total - 0.25, step = 0.35;
  for (let i = 0; i < N_RODS; i++) {
    const th0 = i / N_RODS * TAU + rr(-0.12, 0.12) * TAU / N_RODS, ph = rr(0, TAU), lift = rr(-0.15, 0.15);
    const b = rr(0.75, 1.2) * (rand() < 0.12 ? rr(1.2, 1.45) : 1);
    const samples = [];
    for (let s = rr(0, 0.4); s <= sEnd; s += step) {
      const q = prof.at(s), t = rodT(q.r);
      samples.push({ x: th0 + 0.004 * Math.sin(s * 0.21 + ph), s, h: t / 2 + lift * Math.min(1, q.r / 30), w: rodW(q.r), t });
    }
    addStrip(gb, F, samples, { col: { out: col(C.rod, b), in: col(C.rodIn, b), side: col(C.rodEdge, b) }, uOff: rand(), cap: col(C.rodCut, rr(0.85, 1.1)) });
  }
}

/* dây xoắn quấn quanh nơm ở độ cao y, nằm ngoài nan */
function rope(gb, y, { rho, strands, aR, aY, pitch, hex, M }) {
  const s = prof.sAtY(y);
  for (let k = 0; k < strands; k++) {
    const pts = [], tint = rr(0.85, 1.08), q0 = prof.at(s), tw = Math.round(TAU * q0.r / pitch);
    for (let i = 0; i < M; i++) {
      const th = i / M * TAU, f = frame3(th, s), psi = tw * th + k * TAU / strands;
      const center = f.p.clone().addScaledVector(f.n, rodT(f.q.r) + rho * 0.95);
      const off = f.n.clone().multiplyScalar(rho * Math.cos(psi)).addScaledVector(f.m, rho * 1.1 * Math.sin(psi));
      pts.push({ p: center.add(off), n: off.normalize(), c: col(hex, tint * (0.92 + 0.08 * Math.sin(th * 7 + k))) });
    }
    addTube(gb, pts, { aR, aY, segs: 5, closed: true });
  }
  return s;
}

function buildBands(gb) {
  R.rand = mulberry32(2024);
  rope(gb, 6.0, { rho: 0.42, strands: 3, aR: 0.2, aY: 0.3, pitch: 2.3, hex: C.rope, M: 1500 });
  rope(gb, 8.6, { rho: 0.4, strands: 3, aR: 0.19, aY: 0.29, pitch: 2.2, hex: C.rope, M: 1500 });
  const sB = rope(gb, 30.2, { rho: 0.28, strands: 2, aR: 0.13, aY: 0.22, pitch: 1.6, hex: C.rattanDark, M: 1300 });
  const hoop = [];
  for (let i = 0; i <= 420; i++) hoop.push({ x: i / 420 * TAU, s: sB, h: -0.32 });
  addStrip(gb, F, hoop.slice(0, 420), { w: 1.8, t: 0.45, col: { out: col(C.hoop), in: col(C.hoop, 0.9), side: col(C.hoop, 0.8) }, closed: true });
  for (let k = 0; k < 14; k++) {
    const th0 = k / 14 * TAU + rr(-0.05, 0.05), pts = [];
    for (let j = 0; j <= 40; j++) {
      const a = j / 40 * TAU * 1.5, th = th0 + j / 40 * 0.012, f = frame3(th, sB), t = rodT(f.q.r);
      const ca = (t + 0.9) / 2, cb = 0.75, center = f.p.clone().addScaledVector(f.n, (t - 0.6) / 2);
      const off = f.n.clone().multiplyScalar(ca * Math.cos(a)).addScaledVector(f.m, cb * Math.sin(a));
      pts.push({ p: center.add(off), n: off.normalize(), c: col(C.rattanDark, rr(0.9, 1.05)) });
    }
    addTube(gb, pts, { aR: 0.05, aY: 0.2, segs: 4 });
  }
  return sB;
}

/* lưới sao bằng mây trên vai nơm: 16 dây, mỗi dây bỏ qua 5 điểm */
function buildStar(gb) {
  R.rand = mulberry32(16);
  const rS = prof.at(prof.sAtY(31)).r, K = 16, skip = 5;
  for (let i = 0; i < K; i++) {
    const a0 = i / K * TAU + rr(-0.02, 0.02), a1 = a0 + skip / K * TAU + rr(-0.02, 0.02);
    const A = new THREE.Vector2(rS * Math.cos(a0), rS * Math.sin(a0)), B = new THREE.Vector2(rS * Math.cos(a1), rS * Math.sin(a1));
    const layer = (i % 2) * 0.13, tint = rr(0.92, 1.06), pts = [];
    for (let j = 0; j <= 140; j++) {
      const P = A.clone().lerp(B, j / 140), r = P.length(), th = Math.atan2(P.y, P.x), s = prof.sAtR(r);
      const f = frame3(th, s);
      pts.push({ p: f.p.addScaledVector(f.n, rodT(f.q.r) + 0.12 + layer), n: f.n, c: col(C.rattan, tint) });
    }
    addTube(gb, pts, { aR: 0.07, aY: 0.28, segs: 5 });
  }
}

/* vành đỉnh quấn mây */
function buildTopRing(gb) {
  R.rand = mulberry32(54);
  const RC = 10.0, YC = 54.6, a = 2.05, b = 1.55;
  const core = [];
  for (let i = 0; i < 120; i++) { const th = i / 120 * TAU; core.push({ p: new V3(RC * Math.cos(th), YC, RC * Math.sin(th)), n: new V3(Math.cos(th), 0, Math.sin(th)), c: col(C.rattanDark, 0.85) }); }
  addTube(gb, core, { aR: a - 0.08, aY: b - 0.08, segs: 16, closed: true, vScale: 6 });
  const wraps = 96, pts = [], M = wraps * 26;
  for (let i = 0; i < M; i++) {
    const th = i / M * TAU, psi = wraps * th, rad = new V3(Math.cos(th), 0, Math.sin(th)), up = new V3(0, 1, 0);
    const off = rad.clone().multiplyScalar(a * Math.cos(psi)).addScaledVector(up, b * Math.sin(psi));
    const blot = 0.86 + 0.14 * Math.sin(th * 5.3) + 0.06 * Math.sin(th * 23 + 1.7);
    pts.push({ p: new V3(RC * Math.cos(th), YC, RC * Math.sin(th)).add(off), n: off.normalize(), c: col(C.rattan, blot) });
  }
  addTube(gb, pts, { aR: 0.05, aY: 0.5, segs: 4, vScale: 6 });
}

/* cổ nơm đan lóng mốt giữa lưới sao và vành đỉnh, cả mặt ngoài và mặt trong */
function buildCollar(base) {
  R.rand = mulberry32(77);
  const sc = prof.sAtY(48), rows = [-1.0, 0, 1.0], chips = [];
  const m4 = new THREE.Matrix4(), xv = new V3(), yv = new V3();
  for (const side of [1, -1]) rows.forEach((ds, ri) => {
    const s = sc + ds, q = prof.at(s), K = Math.round(TAU * q.r / 0.8);
    for (let i = 0; i < K; i++) {
      const th = (i + ri * 0.5) / K * TAU, f = frame3(th, s), t = rodT(f.q.r);
      const ang = ((ri % 2) ? 1 : -1) * 0.7;
      yv.copy(f.c).multiplyScalar(Math.cos(ang)).addScaledVector(f.m, Math.sin(ang)).normalize();
      const z = f.n.clone().multiplyScalar(side);
      xv.crossVectors(yv, z).normalize();
      m4.makeBasis(xv, yv, z);
      const pos = f.p.clone().addScaledVector(f.n, side > 0 ? t + 0.06 : -0.06);
      m4.setPosition(pos);
      chips.push({ m: m4.clone(), b: rr(0.88, 1.08) });
    }
  });
  const mat = new THREE.MeshPhysicalMaterial({ ...base });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 1.25, 0.09), mat, chips.length);
  const cc = new THREE.Color();
  chips.forEach((c, i) => { mesh.setMatrixAt(i, c.m); const v = col(C.rattan, c.b); cc.setRGB(v[0], v[1], v[2]); mesh.setColorAt(i, cc); });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export default {
  title: 'Nơm tre',
  loading: 'Đang dựng 108 nan nơm…',
  specs: [['Miệng nơm Ø', '≈ 90 cm'], ['Chiều cao', '≈ 56 cm'], ['Lỗ đỉnh Ø', '≈ 16 cm'], ['Nan dọc', '108']],
  note: 'Nan tre hun khói xếp toả quanh vành đỉnh quấn mây, giữ bằng hai vòng dây xoắn ở chân, một đai giữa và lưới sao trên vai. Kích thước ước lượng từ ảnh.',
  lightY: 0.25, shadowBox: 0.7, minDistance: 0.15, maxDistance: 6,
  views: {
    tq: { label: '3/4', target: [0, 0.25, 0], r: 2.45, phi: 1.2, theta: 0.5 },
    side: { label: 'Mặt bên', target: [0, 0.26, 0], r: 2.35, phi: 1.47, theta: 0.0 },
    top: { label: 'Từ trên', target: [0, 0.3, 0], r: 2.0, phi: 0.02, theta: 0.0 },
    below: { label: 'Lòng nơm', target: [0, 0.28, 0], r: 1.75, phi: Math.PI - 0.02, theta: 0.0 }
  },
  build({ renderer, model }) {
    R.rand = mulberry32(99);
    const tex = makeFiberTextures(renderer, { neutral: true, strands: 1100, S: 2.6 });
    // tre hun khói giữ độ bóng nhẹ: lớp phủ mỏng trên nền sợi khá nhám
    const base = {
      map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughnessMap: tex.roughnessMap,
      roughness: 0.95, metalness: 0.0, sheen: 0.3, sheenRoughness: 0.55, sheenColor: new THREE.Color('#f3dcb6'),
      clearcoat: 0.18, clearcoatRoughness: 0.5, envMapIntensity: 0.5
    };
    const matStrip = new THREE.MeshPhysicalMaterial({ ...base, vertexColors: true });
    const gb = new GB();
    buildRods(gb);
    buildBands(gb);
    buildStar(gb);
    buildTopRing(gb);
    const mesh = new THREE.Mesh(gb.build(), matStrip);
    mesh.castShadow = mesh.receiveShadow = true;
    model.add(mesh);
    const collar = buildCollar(base); model.add(collar);
    return mesh.geometry.index.count / 3 + collar.count * 12;
  }
};
