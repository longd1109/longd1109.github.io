/* Khung xem mô hình 3D dùng chung cho Đó, Nơm, Lờ 2 hom (dựng bằng three.js) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const TAU = Math.PI * 2;
export const V3 = THREE.Vector3;
export const lerp = (a, b, t) => a + (b - a) * t;
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* bộ sinh số ngẫu nhiên có thể gieo lại (mỗi mô hình gieo theo cách riêng) */
export const R = { rand: mulberry32(99) };
export const rand = () => R.rand();
export const rr = (a, b) => a + (b - a) * R.rand();

/* ---------- geometry builder ---------- */
export class GB {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  v(px, py, pz, nx, ny, nz, u, w, c) { this.p.push(px, py, pz); this.n.push(nx, ny, nz); this.uv.push(u, w); this.c.push(c[0], c[1], c[2]); }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}

/* ống tiết diện elip chạy theo một đường (nan, dây, lạt) */
export function addTube(gb, pts, { aR = 0.1, aY = 0.2, segs = 5, closed = false, uOff = 0, vScale = 12 } = {}) {
  if (closed) pts = pts.concat([pts[0]]);
  const M = pts.length, base = gb.count;
  let s = 0;
  const T = new V3(), Rr = new V3(), U = new V3(), P = new V3(), Nn = new V3();
  for (let k = 0; k < M; k++) {
    let a, b;
    if (closed) { a = pts[k === 0 ? M - 2 : k - 1].p; b = pts[k === M - 1 ? 1 : k + 1].p; }
    else { a = pts[Math.max(0, k - 1)].p; b = pts[Math.min(M - 1, k + 1)].p; }
    T.subVectors(b, a).normalize();
    if (k > 0) s += pts[k].p.distanceTo(pts[k - 1].p);
    Rr.copy(pts[k].n).addScaledVector(T, -pts[k].n.dot(T)).normalize();
    U.crossVectors(T, Rr).normalize();
    for (let j = 0; j <= segs; j++) {
      const ang = j / segs * TAU, cs = Math.cos(ang), sn = Math.sin(ang);
      P.copy(pts[k].p).addScaledVector(Rr, aR * cs).addScaledVector(U, aY * sn);
      Nn.copy(Rr).multiplyScalar(cs / aR).addScaledVector(U, sn / aY).normalize();
      gb.v(P.x, P.y, P.z, Nn.x, Nn.y, Nn.z, uOff + j / segs * 0.12, s / vScale, pts[k].c);
    }
  }
  const S1 = segs + 1;
  for (let k = 0; k < M - 1; k++) for (let j = 0; j < segs; j++) {
    const a = base + k * S1 + j, b = a + 1, c = a + S1, d = c + 1;
    gb.i.push(a, b, c, b, d, c);
  }
}

/* ---------- vân sợi tre sinh bằng code ---------- */
export function makeFiberTextures(renderer, { neutral = false, strands = 1100, S = 2.6 } = {}) {
  const W = 256, H = 1024;
  const cc = document.createElement('canvas'); cc.width = W; cc.height = H; const g = cc.getContext('2d');
  const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const gh = hc.getContext('2d');
  g.fillStyle = neutral ? '#cdcdcd' : '#c98c50'; g.fillRect(0, 0, W, H);
  gh.fillStyle = '#808080'; gh.fillRect(0, 0, W, H);
  const wrapRect = (ctx, x, y, w, h) => { ctx.fillRect(x, y, w, h); ctx.fillRect(x - W, y, w, h); ctx.fillRect(x, y - H, w, h); ctx.fillRect(x - W, y - H, w, h); };
  for (let i = 0; i < 16; i++) {
    const x = rr(0, W), w = rr(8, 46), light = rand() < 0.5;
    g.fillStyle = neutral ? (light ? `rgba(255,255,255,${rr(.07, .17)})` : `rgba(90,90,90,${rr(.06, .15)})`)
      : (light ? `rgba(236,192,132,${rr(.07, .17)})` : `rgba(150,94,48,${rr(.06, .15)})`);
    wrapRect(g, x, 0, w, H);
  }
  for (let i = 0; i < strands; i++) {
    const x = rr(0, W), w = rr(.6, 2.4), y = rr(0, H), len = rr(140, H), a = rr(.07, neutral ? .32 : .3), light = rand() < 0.5;
    g.fillStyle = neutral ? (light ? `rgba(255,255,255,${a})` : `rgba(70,70,70,${a})`) : (light ? `rgba(242,204,146,${a})` : `rgba(112,66,32,${a})`);
    gh.fillStyle = light ? `rgba(255,255,255,${a * 1.4})` : `rgba(0,0,0,${a * 1.4})`;
    wrapRect(g, x, y, w, len); wrapRect(gh, x, y, w, len);
  }
  for (let i = 0; i < 70; i++) {
    const x = rr(0, W), y = rr(0, H);
    g.fillStyle = neutral ? `rgba(40,40,40,${rr(.15, .4)})` : `rgba(84,46,20,${rr(.18, .45)})`;
    g.beginPath(); g.ellipse(x, y, rr(.6, 1.5), rr(1.5, 4.5), 0, 0, TAU); g.fill();
  }
  const hd = gh.getImageData(0, 0, W, H).data;
  const nc = document.createElement('canvas'); nc.width = W; nc.height = H; const ng = nc.getContext('2d'); const nd = ng.createImageData(W, H);
  const rc = document.createElement('canvas'); rc.width = W; rc.height = H; const rg = rc.getContext('2d'); const rd = rg.createImageData(W, H);
  const hAt = (x, y) => hd[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (hAt(x - 1, y) - hAt(x + 1, y)) * S, dy = (hAt(x, y + 1) - hAt(x, y - 1)) * S;
    const l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
    nd.data[i] = (dx / l * 0.5 + 0.5) * 255; nd.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; nd.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[i + 3] = 255;
    const h = hAt(x, y), r = 125 + (1 - h) * 85;
    rd.data[i] = r; rd.data[i + 1] = r; rd.data[i + 2] = r; rd.data[i + 3] = 255;
  }
  ng.putImageData(nd, 0, 0); rg.putImageData(rd, 0, 0);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: mk(cc, true), normalMap: mk(nc, false), roughnessMap: mk(rc, false) };
}

/* ---------- sân khấu: renderer, đèn 3 điểm, sàn đổ bóng, camera, điều khiển ---------- */
export function run(M) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embed = new URLSearchParams(location.search).has('embed');
  const $ = s => document.querySelector(s);
  document.title = M.title + ' – mô hình 3D';
  $('#title').textContent = M.title;
  $('#specs').innerHTML = M.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#note').textContent = M.note;
  $('#loading p').textContent = M.loading;
  $('#views').innerHTML = Object.keys(M.views).map((k, i) => `<button class="btn" type="button" data-view="${k}" aria-pressed="${i === 0}">${M.views[k].label}</button>`).join('');
  if (embed || innerWidth <= 700) $('#panel').open = false;
  if (embed) $('.hint').style.display = 'none';

  const stage = $('#stage');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: embed, powerPreference: 'high-performance' }); }
  catch (e) { $('#loading p').textContent = 'Trình duyệt này không bật được WebGL nên không hiển thị được mô hình 3D.'; throw e; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);

  const BG = '#efe6d2';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  if (embed) { scene.background = null; renderer.setClearColor(0x000000, 0); document.documentElement.classList.add('embed'); }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, stage.clientWidth / stage.clientHeight, 0.01, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.8; controls.zoomSpeed = 0.9;
  controls.minDistance = M.minDistance; controls.maxDistance = M.maxDistance;

  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x7d6f60, 0.45));
  const lightTarget = new THREE.Object3D(); lightTarget.position.set(0, M.lightY, 0); scene.add(lightTarget);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.8);
  key.position.set(1.25, 1.9, 1.05).add(lightTarget.position);
  key.target = lightTarget; key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sb = M.shadowBox;
  Object.assign(key.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 0.2, far: 6 });
  key.shadow.radius = 5; key.shadow.bias = -0.0002; key.shadow.normalBias = M.normalBias || 0.0012;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdbe6ff, 0.75);
  fill.position.set(-1.6, 0.7, 0.7).add(lightTarget.position); fill.target = lightTarget; scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe0bb, 2.4);
  rim.position.set(-0.45, 1.25, -1.7).add(lightTarget.position); rim.target = lightTarget; scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ color: 0x2b1c10, opacity: 0.34 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  if (embed) ground.visible = false;   // trong trang: bỏ lớp bóng mờ phía sau mô hình

  const model = new THREE.Group();
  model.scale.setScalar(0.01);          // dựng theo cm, hiển thị theo mét
  scene.add(model);

  /* góc nhìn */
  const sph = new THREE.Spherical();
  const views = M.views, first = Object.keys(views)[0];
  /* màn hình dọc (điện thoại) thì lùi camera ra để mô hình không bị cắt hai bên */
  const fit = r => { const a = stage.clientWidth / stage.clientHeight; return a < 1 ? r * Math.min(1.9, 0.9 / a) : r; };
  function applyView(v) {
    controls.target.set(...v.target); sph.set(fit(v.r), v.phi, v.theta);
    camera.position.setFromSpherical(sph).add(controls.target); controls.update();
  }
  let tween = null;
  const press = name => document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
  function flyTo(name) {
    const v = views[name]; press(name);
    if (reduceMotion) { applyView(v); return; }
    const s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    let dTheta = v.theta - s0.theta; dTheta = ((dTheta + Math.PI) % TAU + TAU) % TAU - Math.PI;
    tween = { t: 0, dur: 1.0, s0, r1: fit(v.r), phi1: v.phi, th1: s0.theta + dTheta, t0: controls.target.clone(), t1: new V3(...v.target) };
  }
  controls.addEventListener('start', () => { tween = null; press(''); });
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* bảng điều khiển */
  const state = { auto: !reduceMotion, rpm: 6 };
  const autoEl = $('#autoRotate'), speedEl = $('#speed'), speedOut = $('#speedOut');
  autoEl.checked = state.auto;
  autoEl.addEventListener('change', () => { state.auto = autoEl.checked; });
  addEventListener('message', e => { if (e.origin === location.origin && e.data && typeof e.data.autoRotate === 'boolean') { state.auto = autoEl.checked = e.data.autoRotate; } });
  speedEl.addEventListener('input', () => { state.rpm = +speedEl.value; speedOut.textContent = `${state.rpm} vòng/phút`; });
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => flyTo(b.dataset.view)));
  function setBg(hex) {
    if (scene.background) scene.background.set(hex); if (!embed) document.body.style.background = hex;
    document.querySelectorAll('.sw').forEach(s => s.setAttribute('aria-pressed', String(s.dataset.color === hex)));
    const c = new THREE.Color(hex), lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    ground.material.opacity = lum < 0.05 ? 0.55 : 0.34;
  }
  document.querySelectorAll('.sw').forEach(s => s.addEventListener('click', () => setBg(s.dataset.color)));

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize);

  /* chỉ vẽ khi trang đang hiện (tiết kiệm pin khi cửa sổ bị đóng) */
  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); requestAnimationFrame(frame); } });

  const clock = new THREE.Clock();
  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (state.auto) model.rotation.y += dt * state.rpm * TAU / 60;
    if (tween) {
      tween.t += dt / tween.dur; const k = ease(Math.min(1, tween.t));
      controls.target.lerpVectors(tween.t0, tween.t1, k);
      sph.set(lerp(tween.s0.radius, tween.r1, k), lerp(tween.s0.phi, tween.phi1, k), lerp(tween.s0.theta, tween.th1, k));
      camera.position.setFromSpherical(sph).add(controls.target);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  applyView(views[first]);
  setTimeout(() => {
    const tris = M.build({ renderer, model });
    const box = new THREE.Box3().setFromObject(model);
    model.position.y = -box.min.y;       // đặt mô hình đứng trên sàn
    renderer.render(scene, camera);
    $('#tri').textContent = ` Lưới khoảng ${(tris / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu tam giác.`;
    $('#loading').classList.add('done');
    window.__ready = true;
    requestAnimationFrame(frame);
    if (embed && parent !== window) requestAnimationFrame(() => parent.postMessage({ dd3dReady: true }, location.origin));
  }, 40);
}
