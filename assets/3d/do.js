/* Đó tre đan tay – dựng theo ảnh chụp mặt bên (đơn vị cm, y = 0 ở núm đáy) */
import { THREE, TAU, V3, lerp, mulberry32, R, rand, rr, GB, addTube, makeFiberTextures } from './core.js?v=3';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

function monotone(xs, ys) {
  const n = xs.length, h = [], d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return x => {
    if (x <= xs[0]) return ys[0] + m[0] * (x - xs[0]);
    if (x >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (x - xs[n - 1]);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
    const hh = h[lo], t = (x - xs[lo]) / hh, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[lo] + (t3 - 2 * t2 + t) * hh * m[lo] + (-2 * t3 + 3 * t2) * ys[lo + 1] + (t3 - t2) * hh * m[lo + 1];
  };
}

const PROFILE = [
  [0, 0.45], [1, 1.0], [2, 1.8], [3.6, 3.1], [5, 4.1], [7.2, 5.4], [9.5, 6.6], [12.6, 7.9], [16, 9.2],
  [19.9, 10.2], [23, 10.8], [27, 11.3], [32, 11.65], [35.7, 11.7], [38, 11.62], [41.5, 11.3], [45, 10.7],
  [48.7, 9.8], [52, 8.8], [56, 7.5], [59, 6.1], [62, 4.6], [64.5, 3.6], [67, 3.1], [69.5, 3.05], [70.9, 3.2]
];
const Rf = monotone(PROFILE.map(p => p[0]), PROFILE.map(p => p[1]));
const dR = y => (Rf(y + 0.05) - Rf(y - 0.05)) / 0.1;
const R_MAX = 11.7, N_SPLINTS = 128, TS = 0.12;
const STR = { aR: 0.045, aY: 0.085 };

function surf(phi, y, off) {
  const r = Rf(y), d = dR(y), a = 1 / Math.sqrt(1 + d * d), c = Math.cos(phi), s = Math.sin(phi);
  const nx = c * a, ny = -d * a, nz = s * a;
  return { p: new V3(r * c + nx * off, y + ny * off, r * s + nz * off), n: new V3(nx, ny, nz) };
}

function buildSplints() {
  const gb = new GB(), SEG = 170, Y0 = 0, Y1 = 70.65;
  const O = new V3(), I = new V3(), n = new V3(), b = new V3(), tmp = new V3();
  for (let i = 0; i < N_SPLINTS; i++) {
    const th0 = i / N_SPLINTS * TAU + rr(-0.08, 0.08) * TAU / N_SPLINTS;
    const ph = rr(0, TAU), u0 = rr(0, 0.75), v0 = rr(0, 1);
    const dark = rand() < 0.12 ? rr(0.72, 0.82) : 1;
    const br = rr(0.86, 1.1) * dark, tint = [br, br * rr(0.96, 1.02), br * rr(0.9, 1.0)];
    const base = gb.count;
    for (let j = 0; j <= SEG; j++) {
      const y = Y0 + (Y1 - Y0) * j / SEG, rB = Rf(y);
      const r = rB + 0.025 * Math.sin(y * 0.9 + ph);
      const d = dR(y), a = 1 / Math.sqrt(1 + d * d);
      const th = th0 + 0.006 * Math.sin(y * 0.12 + ph), c = Math.cos(th), s = Math.sin(th);
      n.set(c * a, -d * a, s * a); b.set(-s, 0, c);
      const hw = 0.5 * (TAU * rB / N_SPLINTS) * (0.98 - 0.27 * clamp01(rB / R_MAX));
      O.set(r * c, y, r * s); I.copy(O).addScaledVector(n, -TS);
      const k = smooth(15, 0, y) * 0.32;
      const col = [lerp(tint[0], tint[0] * 0.74, k), lerp(tint[1], tint[1] * 0.6, k), lerp(tint[2], tint[2] * 0.48, k)];
      const v = y / 28 + v0, u1 = u0 + 0.2;
      tmp.copy(n).addScaledVector(b, -0.35).normalize(); gb.v(O.x - b.x * hw, O.y, O.z - b.z * hw, tmp.x, tmp.y, tmp.z, u0, v, col);
      tmp.copy(n).addScaledVector(b, 0.35).normalize(); gb.v(O.x + b.x * hw, O.y, O.z + b.z * hw, tmp.x, tmp.y, tmp.z, u1, v, col);
      gb.v(I.x + b.x * hw, I.y, I.z + b.z * hw, -n.x, -n.y, -n.z, u1, v, col);
      gb.v(I.x - b.x * hw, I.y, I.z - b.z * hw, -n.x, -n.y, -n.z, u0, v, col);
      gb.v(O.x + b.x * hw, O.y, O.z + b.z * hw, b.x, 0, b.z, u1, v, col);
      gb.v(I.x + b.x * hw, I.y, I.z + b.z * hw, b.x, 0, b.z, u1, v, col);
      gb.v(I.x - b.x * hw, I.y, I.z - b.z * hw, -b.x, 0, -b.z, u0, v, col);
      gb.v(O.x - b.x * hw, O.y, O.z - b.z * hw, -b.x, 0, -b.z, u0, v, col);
    }
    for (let j = 0; j < SEG; j++) for (let f = 0; f < 4; f++) {
      const k = base + j * 8 + f * 2;
      gb.i.push(k + 1, k, k + 8, k + 1, k + 8, k + 9);
    }
  }
  return gb.build();
}

function buildStrands() {
  const gb = new GB();
  const tube = (pts, o = {}) => addTube(gb, pts, { aR: STR.aR, aY: STR.aY, vScale: 25, ...o });
  const lightTint = () => { const b = rr(1.0, 1.14); return rand() < 0.15 ? [0.84, 0.71, 0.58] : [b * 1.04, b * 1.0, b * 0.88]; };

  let y = 11.2, row = 0;
  const ys = [];
  while (y < 57.2) {
    if (y < 34.3 || y > 36.5) { ys.push(y); if (rand() < 0.22) ys.push(y + 0.24); }
    y += rr(0.85, 1.35);
  }
  for (const y0 of ys) {
    const woven = rand() < 0.7, phase = (row++ % 2) * Math.PI;
    const tiltA = rr(0.04, 0.18), tiltP = rr(0, TAU), col = lightTint();
    const pts = [], M = 768;
    for (let k = 0; k < M; k++) {
      const phi = k / M * TAU, yy = y0 + tiltA * Math.sin(phi + tiltP);
      let off = STR.aR * 1.05;
      if (woven) {
        const w = 0.5 + 0.5 * Math.max(-1, Math.min(1, 2.2 * Math.cos(N_SPLINTS * phi / 2 + phase)));
        off = -(TS + STR.aR) + w * (TS + 2 * STR.aR);
      }
      const q = surf(phi, yy, off); pts.push({ p: q.p, n: q.n, c: col });
    }
    tube(pts, { closed: true, uOff: rand() });
  }

  const helix = (yStart, yEnd, pitchFn, tintFn) => {
    const pts = []; let phi = rr(0, TAU), yy = yStart;
    const dir = Math.sign(yEnd - yStart);
    while (dir > 0 ? yy < yEnd : yy > yEnd) {
      const ppt = Math.max(24, Math.min(200, Math.round(TAU * Rf(yy) / 0.22)));
      const q = surf(phi, yy, STR.aR * 1.05); pts.push({ p: q.p, n: q.n, c: tintFn(yy) });
      phi += TAU / ppt; yy += dir * pitchFn(yy) / ppt;
    }
    tube(pts);
  };
  helix(70.35, 57.4, yy => lerp(0.75, 0.19, smooth(57.5, 63.2, yy)), () => [1.08, 1.02, 0.9]);
  helix(0.65, 10.8, yy => 0.19 + 0.42 * smooth(3, 11, yy), yy => { const k = smooth(11, 0, yy); return [lerp(1.0, 0.78, k), lerp(0.92, 0.6, k), lerp(0.82, 0.48, k)]; });

  const ring = (y0, off, col, opt = {}) => {
    const pts = [], M = 640;
    for (let k = 0; k < M; k++) { const phi = k / M * TAU; const q = surf(phi, y0 + 0.03 * Math.sin(phi * 3), off); pts.push({ p: q.p, n: q.n, c: col }); }
    tube(pts, { closed: true, ...opt });
  };
  const bandCol = [1.05, 0.98, 0.86];
  [35.0, 35.26, 35.52].forEach(yb => ring(yb, 0.065, bandCol, { aR: 0.06, aY: 0.11 }));
  ring(34.45, STR.aR * 1.05, [1.02, 0.96, 0.84]); ring(36.15, STR.aR * 1.05, [1.02, 0.96, 0.84]);
  {
    const pts = [], Z = 72, M = Z * 16;
    for (let k = 0; k < M; k++) {
      const phi = k / M * TAU, t = (k % 16) / 16, tri = t < 0.5 ? t * 2 : 2 - t * 2;
      const q = surf(phi, 34.55 + tri * 1.45, 0.19); pts.push({ p: q.p, n: q.n, c: [0.98, 0.9, 0.76] });
    }
    tube(pts, { closed: true, aR: 0.035, aY: 0.07 });
  }
  const seam = (phi0, dPhi, y0, dY, col) => {
    const pts = [], M = 60;
    for (let k = 0; k <= M; k++) { const t = k / M; const q = surf(phi0 + t * dPhi, y0 + t * dY, 0.27); pts.push({ p: q.p, n: q.n, c: col }); }
    tube(pts, { aR: 0.04, aY: 0.13, segs: 6 });
  };
  seam(0.92, 0.42, 33.9, 2.5, [1.1, 1.04, 0.9]);
  seam(1.18, -0.36, 36.6, -1.9, [1.0, 0.93, 0.8]);
  seam(1.0, 0.5, 35.9, -0.7, [1.06, 0.98, 0.84]);
  seam(4.1, 0.3, 34.0, 2.2, [1.04, 0.97, 0.84]);

  const tipR = yy => 0.26 + (yy + 2) / 2.6 * 0.16;
  [-0.2, -0.45, -0.7].forEach(yy => {
    const pts = [], M = 48;
    for (let k = 0; k < M; k++) { const phi = k / M * TAU, r = tipR(yy) + STR.aR; pts.push({ p: new V3(r * Math.cos(phi), yy, r * Math.sin(phi)), n: new V3(Math.cos(phi), 0, Math.sin(phi)), c: [0.86, 0.7, 0.56] }); }
    tube(pts, { closed: true });
  });
  return gb.build();
}

function buildRim(group, mat) {
  const RC = 3.18, YC = 70.95;
  const gb = new GB(), pts = [];
  for (let k = 0; k < 96; k++) { const a = k / 96 * TAU; pts.push({ p: new V3(RC * Math.cos(a), YC, RC * Math.sin(a)), n: new V3(Math.cos(a), 0, Math.sin(a)), c: [1.0, 0.92, 0.8] }); }
  addTube(gb, pts, { closed: true, aR: 0.3, aY: 0.3, segs: 12, vScale: 8 });
  const core = new THREE.Mesh(gb.build(), mat.woven); core.castShadow = core.receiveShadow = true; group.add(core);

  const K = 30, chips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 1.12, 0.1), mat.plain, K * 2);
  const m4 = new THREE.Matrix4(), x = new V3(), yv = new V3(), z = new V3(), radial = new V3(), up = new V3(0, 1, 0), q = new THREE.Quaternion(), col = new THREE.Color();
  let idx = 0;
  for (let layer = 0; layer < 2; layer++) for (let k = 0; k < K; k++) {
    const a = (k + layer * 0.5) / K * TAU;
    radial.set(Math.cos(a), 0, Math.sin(a));
    const outer = layer === 0;
    z.copy(radial).multiplyScalar(outer ? 0.72 : -0.45).addScaledVector(up, outer ? 0.7 : 0.89).normalize();
    yv.set(-Math.sin(a), 0, Math.cos(a));
    q.setFromAxisAngle(z, (k % 2 ? 1 : -1) * 0.42 + rr(-0.06, 0.06)); yv.applyQuaternion(q);
    yv.addScaledVector(z, -yv.dot(z)).normalize();
    x.crossVectors(yv, z).normalize();
    m4.makeBasis(x, yv, z);
    const rad = outer ? RC + 0.24 : RC - 0.17, hy = outer ? YC + 0.1 : YC + 0.2;
    m4.setPosition(radial.x * rad, hy, radial.z * rad);
    chips.setMatrixAt(idx, m4);
    const b = rr(0.95, 1.12); col.setRGB(b * 1.04, b, b * 0.9); chips.setColorAt(idx, col);
    idx++;
  }
  chips.castShadow = chips.receiveShadow = true;
  group.add(chips);
}

function buildTip(group, mat) {
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 2.6, 16, 1, false), mat.tip);
  stub.position.y = -0.7; stub.castShadow = stub.receiveShadow = true; group.add(stub);
  const tieGb = new GB(), pts = [];
  for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, r = 0.31 + 0.06; pts.push({ p: new V3(r * Math.cos(a), -1.05, r * Math.sin(a)), n: new V3(Math.cos(a), 0, Math.sin(a)), c: [1, 1, 1] }); }
  addTube(tieGb, pts, { closed: true, aR: 0.06, aY: 0.12, segs: 8 });
  const tie = new THREE.Mesh(tieGb.build(), mat.tie); tie.castShadow = true; group.add(tie);
  const fray = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const len = rr(0.45, 0.95), f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.008, len, 5), mat.tip);
    const a = rr(0, TAU), tilt = rr(0.05, 0.5), r0 = rr(0, 0.2);
    f.position.set(r0 * Math.cos(a), -2.0 - len / 2 * Math.cos(tilt), r0 * Math.sin(a));
    f.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    f.position.x += Math.cos(a) * Math.sin(tilt) * len / 2; f.position.z += Math.sin(a) * Math.sin(tilt) * len / 2;
    f.castShadow = true; fray.add(f);
  }
  group.add(fray);
}

export default {
  title: 'Đó tre đan tay',
  loading: 'Đang đan 128 nan tre…',
  specs: [['Chiều cao', '≈ 71 cm'], ['Bụng Ø', '≈ 23 cm'], ['Miệng Ø', '≈ 6,5 cm'], ['Nan dọc', '128']],
  note: 'Kích thước ước lượng từ ảnh, lấy ngón tay người cầm làm thước đo.',
  lightY: 0.37, shadowBox: 0.55, normalBias: 0.0015, minDistance: 0.2, maxDistance: 4,
  views: {
    tq: { label: '3/4', target: [0, 0.37, 0], r: 1.7, phi: 1.24, theta: 0.5 },
    side: { label: 'Mặt bên', target: [0, 0.37, 0], r: 1.62, phi: 1.52, theta: 0.0 },
    mouth: { label: 'Miệng', target: [0, 0.70, 0], r: 0.56, phi: 0.12, theta: 0.0 },
    bottom: { label: 'Đáy', target: [0, 0.05, 0], r: 0.6, phi: Math.PI - 0.12, theta: 0.0 }
  },
  build({ renderer, model }) {
    R.rand = mulberry32(20261121);
    const tex = makeFiberTextures(renderer, { strands: 1000, S: 2.4 });
    const base = {
      map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: tex.roughnessMap,
      roughness: 1.0, metalness: 0.0, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffd7a3'),
      clearcoat: 0.06, clearcoatRoughness: 0.6, envMapIntensity: 0.45
    };
    const mat = {
      woven: new THREE.MeshPhysicalMaterial({ ...base, vertexColors: true }),
      plain: new THREE.MeshPhysicalMaterial({ ...base, color: new THREE.Color(1.06, 1.0, 0.92) }),
      tip: new THREE.MeshPhysicalMaterial({ ...base, color: new THREE.Color(0.78, 0.62, 0.5) }),
      tie: new THREE.MeshPhysicalMaterial({ color: 0xf1efe9, roughness: 0.42, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.35 })
    };
    const splints = new THREE.Mesh(buildSplints(), mat.woven);
    splints.castShadow = splints.receiveShadow = true; model.add(splints);
    const strands = new THREE.Mesh(buildStrands(), mat.woven);
    strands.castShadow = strands.receiveShadow = true; model.add(strands);
    buildRim(model, mat);
    buildTip(model, mat);
    let tris = 0;
    model.traverse(o => { if (o.isMesh) { const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count; tris += n / 3 * (o.isInstancedMesh ? o.count : 1); } });
    return tris;
  }
};
