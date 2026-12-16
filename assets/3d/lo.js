/* Lờ 2 hom – giỏ tre đan mắt cáo, hai đầu gập vào trong thành hom (đơn vị cm, y = 0 ở sàn) */
import { THREE, TAU, V3, mulberry32, R, rand, rr, GB, addTube, makeFiberTextures } from './core.js?v=3';

const SQ3 = Math.sqrt(3), SQ3_2 = Math.sqrt(3) / 2;
const par = k => (((k % 2) + 2) % 2) ? -1 : 1;          // (-1)^k
const sharp = v => Math.max(-1, Math.min(1, 1.6 * v));

/* mặt tròn xoay từ dáng (r, y), theo độ dài cung s */
function makeProfile(pts) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)), false, 'centripetal');
  const P = curve.getPoints(900), L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const total = L[L.length - 1], n = P.length;
  function at(s) {
    let i;
    if (s <= 0) i = 0; else if (s >= total) i = n - 2;
    else { let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } i = lo; }
    const a = P[i], b = P[i + 1], seg = L[i + 1] - L[i], t = (s - L[i]) / seg;
    const dr = (b.x - a.x) / seg, dy = (b.y - a.y) / seg;
    return { r: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nr: dy, ny: -dr };
  }
  return { at, total };
}
function surfF(prof, Rref) {
  return (x, s, off) => {
    const q = prof.at(s), th = x / Rref, c = Math.cos(th), sn = Math.sin(th);
    const n = new V3(q.nr * c, q.ny, q.nr * sn);
    return { p: new V3(q.r * c + n.x * off, q.y + n.y * off, q.r * sn + n.z * off), n };
  };
}

function addStrip(gb, F, samples, { w, t, col, closed, uOff = 0 }) {
  if (closed) samples = samples.concat([samples[0]]);
  const M = samples.length; if (M < 2) return;
  const P = [], N = [];
  for (const q of samples) { const r = F(q.x, q.s, q.h); P.push(r.p); N.push(r.n); }
  const base = gb.count, T = new V3(), W = new V3(), O = new V3(), I = new V3(), tmp = new V3();
  const cOut = col.out, cIn = col.in, cSide = col.side;
  let len = 0;
  for (let k = 0; k < M; k++) {
    let a, b;
    if (closed) { a = P[k === 0 ? M - 2 : k - 1]; b = P[k === M - 1 ? 1 : k + 1]; }
    else { a = P[Math.max(0, k - 1)]; b = P[Math.min(M - 1, k + 1)]; }
    T.subVectors(b, a).normalize();
    const n = N[k];
    W.crossVectors(n, T).normalize();
    if (k > 0) len += P[k].distanceTo(P[k - 1]);
    const hw = w / 2, v = len / 18, u0 = uOff, u1 = uOff + 0.18;
    O.copy(P[k]).addScaledVector(n, t / 2); I.copy(P[k]).addScaledVector(n, -t / 2);
    tmp.copy(n).addScaledVector(W, -0.35).normalize(); gb.v(O.x - W.x * hw, O.y - W.y * hw, O.z - W.z * hw, tmp.x, tmp.y, tmp.z, u0, v, cOut);
    tmp.copy(n).addScaledVector(W, 0.35).normalize(); gb.v(O.x + W.x * hw, O.y + W.y * hw, O.z + W.z * hw, tmp.x, tmp.y, tmp.z, u1, v, cOut);
    gb.v(I.x + W.x * hw, I.y + W.y * hw, I.z + W.z * hw, -n.x, -n.y, -n.z, u1, v, cIn);
    gb.v(I.x - W.x * hw, I.y - W.y * hw, I.z - W.z * hw, -n.x, -n.y, -n.z, u0, v, cIn);
    gb.v(O.x + W.x * hw, O.y + W.y * hw, O.z + W.z * hw, W.x, W.y, W.z, u1, v, cSide);
    gb.v(I.x + W.x * hw, I.y + W.y * hw, I.z + W.z * hw, W.x, W.y, W.z, u1, v, cSide);
    gb.v(I.x - W.x * hw, I.y - W.y * hw, I.z - W.z * hw, -W.x, -W.y, -W.z, u0, v, cSide);
    gb.v(O.x - W.x * hw, O.y - W.y * hw, O.z - W.z * hw, -W.x, -W.y, -W.z, u0, v, cSide);
  }
  for (let j = 0; j < M - 1; j++) for (let f = 0; f < 4; f++) {
    const k = base + j * 8 + f * 2;
    gb.i.push(k + 1, k, k + 8, k + 1, k + 8, k + 9);
  }
}

/* đan mắt cáo (ba hướng nan) trên mặt tròn xoay:
   A nằm ngang, B nghiêng +60°, C nghiêng −60°; lệch nhau để thành lục giác xen tam giác nhỏ.
   Lên/xuống theo vòng: A đè C, C đè B, B đè A – nên mỗi nan luôn đan xen kẽ. */
function weave(gb, o) {
  const F = surfF(o.prof, o.Rref), d = SQ3 * Math.PI * o.Rref / o.N, circ = TAU * o.Rref;
  const c0 = o.c0 || 0, cB = c0, cC = d / 2;
  const LA = (x, s) => (s - c0) / d, LB = (x, s) => (-SQ3_2 * x + s / 2 - cB) / d, LC = (x, s) => (SQ3_2 * x + s / 2 - cC) / d;
  const amp = o.amp;
  const colFor = (base) => {
    const b = rr(0.9, 1.1) * (rand() < 0.1 ? rr(0.8, 0.88) : 1); return {
      out: [base[0] * b, base[1] * b, base[2] * b],
      in: [base[0] * b * 0.62, base[1] * b * 0.46, base[2] * b * 0.36],
      side: [base[0] * b * 0.82, base[1] * b * 0.7, base[2] * b * 0.58]
    };
  };
  const kMin = Math.ceil((o.ringFrom - c0) / d), kMax = Math.floor((o.ringTo - c0) / d);
  const MR = Math.round(circ / o.stepR);
  for (let k = kMin; k <= kMax; k++) {
    const s = c0 + k * d, sg = par(k), pts = [];
    for (let i = 0; i < MR; i++) { const x = i / MR * circ; pts.push({ x, s, h: amp * sg * sharp(Math.sin(Math.PI * (LC(x, s) - LB(x, s)))) }); }
    addStrip(gb, F, pts, { w: o.wH, t: o.tH, col: colFor(o.colH), closed: true, uOff: rand() });
  }
  for (const fam of ['B', 'C']) for (let j = 0; j < o.N; j++) {
    const [sa, sb] = o.ends();
    const sg = fam === 'B' ? -par(j) : par(j), pts = [];
    const steps = Math.max(2, Math.ceil((sb - sa) / o.stepD));
    for (let i = 0; i <= steps; i++) {
      const s = sa + (sb - sa) * i / steps;
      const x = fam === 'B' ? (s - 2 * cB - 2 * j * d) / SQ3 : (2 * (j * d + cC) - s) / SQ3;
      const h = fam === 'B' ? amp * sg * sharp(Math.sin(Math.PI * (LA(x, s) + LC(x, s))))
        : amp * sg * sharp(Math.sin(Math.PI * (LA(x, s) + LB(x, s))));
      pts.push({ x, s, h });
    }
    addStrip(gb, F, pts, { w: o.wD, t: o.tD, col: colFor(o.colD), closed: false, uOff: rand() });
  }
}

const LOWER = [[5.25, 1.9], [5.6, 0.95], [6.4, 0.35], [8.5, 0.12], [11, 0.08], [13.4, 0.18], [15.0, 0.45], [16.0, 0.95], [16.6, 2.2], [16.95, 6], [17.0, 10], [16.9, 16], [16.6, 23], [16.35, 27.5], [16.25, 30.0]];
const UPPER = [[15.0, 26.5], [15.3, 29], [15.75, 31.5], [16.4, 35.5], [17.0, 40.5], [17.25, 46.5], [17.2, 51.5], [16.8, 55.3],
  [15.9, 57.9], [14.3, 59.5], [12.4, 60.2], [10.4, 60.45], [8.6, 60.3], [7.4, 59.95], [6.75, 59.2], [6.35, 58.0]];

function buildRope(gb) {
  const RC = 16.62, YC = 30.35, rho = 0.58;
  const Cp = phi => new V3(RC * Math.cos(phi), YC, RC * Math.sin(phi));
  const radial = phi => new V3(Math.cos(phi), 0, Math.sin(phi));
  const up = new V3(0, 1, 0);
  // các sợi tre chẻ xoắn lại thành dây
  const strands = [[0, 1, 0.3, 0.5], [TAU / 3, 1, 0.3, 0.48], [2 * TAU / 3, 1, 0.28, 0.5], [0.6, 0.7, 0.14, 0.32], [2.7, 0.78, 0.15, 0.3], [4.6, 0.62, 0.12, 0.28]];
  for (const [ph, k, aR, aY] of strands) {
    const pts = [], M = 1100, tw = 30 + (k < 1 ? 2 : 0);
    const tint = rr(0.78, 0.95);
    for (let i = 0; i < M; i++) {
      const phi = i / M * TAU, psi = tw * phi + ph;
      const off = radial(phi).multiplyScalar(rho * k * Math.cos(psi)).addScaledVector(up, rho * k * 1.1 * Math.sin(psi));
      pts.push({ p: Cp(phi).add(off), n: off.clone().normalize(), c: [0.9 * tint, 0.72 * tint, 0.55 * tint] });
    }
    addTube(gb, pts, { aR, aY, segs: 6, closed: true });
  }
  // đầu sợi tua ra khỏi dây xoắn
  for (let i = 0; i < 34; i++) {
    const phi0 = rr(0, TAU), len = rr(1.5, 5.5), dir = rand() < 0.5 ? 1 : -1, psi = rr(0, TAU), lift = rr(0.15, 1.1), pts = [];
    const tint = rr(0.78, 1.0);
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, phi = phi0 + dir * t * len / RC;
      const rad = rho * 0.95 + t * lift;
      const off = radial(phi).multiplyScalar(rad * Math.cos(psi)).addScaledVector(up, rad * 1.05 * Math.sin(psi));
      pts.push({ p: Cp(phi).add(off), n: off.clone().normalize(), c: [0.95 * tint, 0.78 * tint, 0.6 * tint] });
    }
    addTube(gb, pts, { aR: 0.035, aY: rr(0.1, 0.24), segs: 4 });
  }
  // hai chỗ buộc lạt quanh dây (một chỗ có nút)
  for (const phi0 of [rr(0, TAU), rr(0, TAU)]) {
    const pts = [], turns = 1.75;
    for (let k = 0; k <= 70; k++) {
      const t = k / 70, a = TAU * turns * t, phi = phi0 + t * 0.9 / RC;
      const rad = rho + 0.32;
      const off = radial(phi).multiplyScalar(rad * Math.cos(a)).addScaledVector(up, rad * 1.15 * Math.sin(a));
      pts.push({ p: Cp(phi).add(off), n: off.clone().normalize(), c: [0.92, 0.76, 0.58] });
    }
    const last = pts[pts.length - 1].p;
    for (let k = 1; k <= 6; k++) { const p = last.clone().addScaledVector(radial(phi0), 0.25 * k).addScaledVector(up, -0.45 * k); pts.push({ p, n: radial(phi0), c: [0.92, 0.76, 0.58] }); }
    addTube(gb, pts, { aR: 0.05, aY: 0.24, segs: 5 });
  }
}

export default {
  title: 'Lờ 2 hom',
  loading: 'Đang đan mắt cáo…',
  specs: [['Chiều cao', '≈ 60 cm'], ['Thân Ø', '≈ 34 cm'], ['Hom trên Ø', '≈ 13 cm'], ['Hom dưới Ø', '≈ 10 cm']],
  note: 'Đan mắt cáo, hai phần lồng vào nhau ở vành dây xoắn. Hai đầu đều đan gập vào trong thành hom nông, giữa hở một lỗ. Mắt đan thân ≈ 2,6 cm. Kích thước ước lượng từ ảnh.',
  lightY: 0.3, shadowBox: 0.45, minDistance: 0.15, maxDistance: 4,
  views: {
    tq: { label: '3/4', target: [0, 0.29, 0], r: 1.45, phi: 1.18, theta: 0.5 },
    side: { label: 'Mặt bên', target: [0, 0.3, 0], r: 1.4, phi: 1.5, theta: 0.0 },
    top: { label: 'Từ trên', target: [0, 0.55, 0], r: 1.05, phi: 0.03, theta: 0.0 },
    band: { label: 'Cận dây', target: [0, 0.3, 0], r: 0.5, phi: 1.45, theta: 0.35 }
  },
  build({ renderer, model }) {
    R.rand = mulberry32(99);
    const tex = makeFiberTextures(renderer, { strands: 1100, S: 2.6 });
    const matStrip = new THREE.MeshPhysicalMaterial({
      map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughnessMap: tex.roughnessMap,
      roughness: 1.0, metalness: 0.0, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffd7a3'),
      clearcoat: 0.05, clearcoatRoughness: 0.6, envMapIntensity: 0.45, vertexColors: true
    });
    const gb = new GB();
    // phần dưới: hở đáy, miệng trên được dây xoắn quấn quanh
    const lower = makeProfile(LOWER);
    R.rand = mulberry32(4242);
    weave(gb, {
      prof: lower, Rref: 16.7, N: 36, c0: 0.45, amp: 0.1, wH: 0.95, tH: 0.11, wD: 0.55, tD: 0.09,
      ringFrom: 0.9, ringTo: lower.total - 0.5, stepR: 0.25, stepD: 0.2,
      ends: () => [rr(-0.25, 1.0), lower.total - rr(0, 0.3)],
      colH: [1.1, 1.04, 0.95], colD: [1.05, 0.98, 0.9]
    });
    // phần trên: lồng vào trong vành, uốn tròn thành mặt phẳng có lỗ hom
    const upper = makeProfile(UPPER);
    weave(gb, {
      prof: upper, Rref: 17, N: 36, c0: 0.9, amp: 0.1, wH: 0.95, tH: 0.11, wD: 0.55, tD: 0.09,
      ringFrom: 0.5, ringTo: upper.total - 0.9, stepR: 0.25, stepD: 0.2,
      ends: () => [rr(0, 0.6), upper.total + rr(-1.1, 0.25)],
      colH: [1.12, 1.06, 0.97], colD: [1.08, 1.0, 0.92]
    });
    buildRope(gb);
    const mesh = new THREE.Mesh(gb.build(), matStrip);
    mesh.castShadow = mesh.receiveShadow = true;
    model.add(mesh);
    return mesh.geometry.index.count / 3;
  }
};
