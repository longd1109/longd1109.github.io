/* Chương 3 – Tinh hoa */
(() => {
  const { $, $$, clamp, reduce } = DD;

  /* ---------- 1. Cuộn phim (cinema reel) 9 ảnh ---------- */
  const REEL = [
    ['c3-r1.jpg', 'Những bông hoa nan', 'Nhìn thẳng từ trên cao, những chiếc đó được xếp chụm đầu thành từng cụm tròn như những bông hoa nan nở kín mặt sân.'],
    ['do-courtyard2.jpg', 'Mái ngói, sân nghề', 'Khoảng sân nhỏ trở thành nơi nhiều thế hệ cùng quây quần bên những nan tre và sản phẩm đan đó. Mỗi người một công việc, một nhịp tay, nhưng tất cả cùng góp phần duy trì nhịp lao động đã gắn bó với ngôi nhà qua năm tháng.'],
    ['c3-r3.jpg', 'Một góc sân', 'Từ khoảng sân cũ đến những chiếc đó treo kín mái hiên, không gian sinh hoạt của gia đình dường như đã hòa làm một với không gian sản xuất.'],
    ['c3-r4.jpg', 'Nhịp nghề nơi hiên nhà', 'Giữa sân nhà nghệ nhân Lương Sơn Bạc, hàng trăm chiếc đó treo thành chùm trên dây và xếp kín mặt sân. Bên dưới, người thợ cao tuổi vót nan, những người phụ nữ ngồi đan thân đó, mỗi người một việc.'],
    ['c3-r5.jpg', 'Dưới mái ngói', 'Những chiếc đó với đủ hình dáng, kích thước được treo thành từng cụm dưới mái hiên, tạo nên diện mạo đặc trưng của một ngôi nhà làm nghề. Những đường đan đan xen, đều đặn cũng chính là dấu vết của sự tỉ mỉ và kinh nghiệm được tích lũy qua đôi bàn tay người thợ.'],
    ['c3-r6.jpg', 'Bền bỉ qua từng mối đan', 'Ngồi giữa những chiếc đó đã hoàn thiện và phần khung đang đan dở, người phụ nữ vẫn kiên nhẫn với từng nan tre trên tay.'],
    ['c3-r7.jpg', 'Nghề nối nghề', 'Bên cạnh nhau, người phụ nữ lớn tuổi và người phụ nữ trẻ hơn cùng tỉ mẩn hoàn thiện những chiếc đó. Khoảng cách tuổi tác dường như được thu hẹp trong những thao tác lao động quen thuộc, nơi kinh nghiệm và sự tiếp nối cùng hiện diện.'],
    ['c3-r8.jpg', 'Dáng hình của người giữ nghề', 'Đôi bàn tay vẫn thoăn thoắt với những thao tác quen thuộc, còn dáng ngồi tập trung như lưu giữ cả một quãng đời gắn bó với nghề.'],
    ['c3-r9.jpg', 'Gian nhà giữ lửa', 'Trong gian nhà tối, vệt nắng xuyên qua khung cửa rọi lên người thợ già đang ôm bó nan bên đống rơm. Sau lưng ông, những chiếc đó chất cao đã ngả màu nâu sẫm. Khói và ánh sáng biến góc nhà quen thuộc thành nơi nghề được giữ lại qua nhiều thế hệ.']
  ];
  const reel = $('#reel'), rtrack = $('#reelTrack'), rail = $('#reelRail'), pin = $('.reel-pin', reel);
  REEL.forEach(([src, h, p], i) => {
    const c = document.createElement('article'); c.className = 'card';
    c.innerHTML = `<img src="assets/img/${src}" alt="${h}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" draggable="false"><div class="cc"><h3>${h}</h3><p>${p}</p></div>`;
    rtrack.appendChild(c);
    const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', h);
    d.onclick = () => toCard(i); rail.appendChild(d);
  });
  const cards = $$('.card', rtrack), rdots = $$('button', rail), N = cards.length;
  const imgs = cards.map(c => $('img', c)), ccs = cards.map(c => $('.cc', c));
  // kích thước khung đo từ CSS (desktop giữ tỉ lệ ~3:2 như design)
  let CH = innerHeight * .8, GAP = innerHeight * .05;
  function measure() {
    CH = cards[0].offsetHeight || CH; GAP = parseFloat(getComputedStyle(cards[0]).marginBottom) || 0;
    rtrack.style.top = Math.max(0, (innerHeight - CH) / 2).toFixed(1) + 'px';
    reel.style.height = ((N - 1) * (CH + GAP) + innerHeight).toFixed(0) + 'px';
  }
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  const RH = () => CH + GAP;
  const reelTop = () => reel.getBoundingClientRect().top + scrollY;
  const idxFromScroll = () => Math.round(clamp((scrollY - reelTop()) / RH(), 0, N - 1));
  // khung đang "ghim" kín màn hình → cuộn/vuốt/phím sẽ lật từng khung một (như mẫu cinema reel)
  const engaged = () => { const r = reel.getBoundingClientRect(); return r.top <= 2 && r.bottom >= innerHeight - 2; };
  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  let index = 0, offset = 0, drag = null, lastGo = 0, lastWheel = 0, prevAbs = 0, wasEngaged = false;
  // chuyển khung: vị trí trang nhảy tức thì (khung đang ghim nên mắt không thấy), còn hình trượt mượt bằng lerp
  function go(i) {
    index = clamp(i, 0, N - 1); lastGo = performance.now();
    jump(reelTop() + index * RH()); kick();
  }
  function toCard(i) {
    if (engaged()) go(i);
    else { index = clamp(i, 0, N - 1); scrollTo({ top: reelTop() + index * RH(), behavior: 'smooth' }); }
  }
  // con lăn chuột / trackpad: mỗi cử chỉ = một khung
  reel.addEventListener('wheel', e => {
    const now = performance.now(), dir = Math.sign(e.deltaY), gap = now - lastWheel, ad = Math.abs(e.deltaY);
    // cử chỉ mới = có khoảng nghỉ, hoặc lực cuộn tăng vọt (quán tính trackpad thì chỉ giảm dần)
    const fresh = gap > 180 || ad > prevAbs * 1.6 + 3;
    lastWheel = now; prevAbs = ad;
    const on = engaged();
    if (!on || !dir || Math.abs(e.deltaY) < 2) { wasEngaged = on; return; }
    if (!wasEngaged) { wasEngaged = true; index = idxFromScroll(); if (!fresh) lastGo = now; }   // vừa cuộn vào: nuốt quán tính còn lại
    if ((dir < 0 && index === 0) || (dir > 0 && index === N - 1)) {             // khung đầu/cuối: cho cuộn ra ngoài
      if (now - lastGo > 380 && fresh) return;
      e.preventDefault(); return;
    }
    e.preventDefault();
    if (now - lastGo > 380 && fresh) go(index + dir);
  }, { passive: false });
  addEventListener('keydown', e => {
    const d = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!d || !engaged() || e.target.closest('input,textarea,select') || (e.key === ' ' && e.target.closest('button'))) return;
    if ((d < 0 && index === 0) || (d > 0 && index === N - 1)) return;
    e.preventDefault(); go(index + d);
  });
  // con trỏ tròn "Kéo / Thả" giống mẫu cinema reel
  const cur = document.createElement('div'); cur.className = 'reel-cursor';
  cur.innerHTML = '<i class="up">↑</i><span>Kéo</span><i class="dn">↓</i>'; pin.appendChild(cur);
  const curTxt = $('span', cur), curUp = $('.up', cur), curDn = $('.dn', cur);
  let cx = 0, cy = 0, sx = 0, sy = 0, ca = 0, inside = false, scl = 1;
  pin.addEventListener('pointerenter', e => { inside = e.pointerType === 'mouse'; });
  pin.addEventListener('pointerleave', () => { inside = false; endDrag(); });
  pin.addEventListener('pointermove', e => {
    const r = pin.getBoundingClientRect(); cx = e.clientX - r.left; cy = e.clientY - r.top;
    if (e.pointerType === 'mouse') inside = true;
    if (drag && drag.mouse) drag.moved = e.clientY - drag.y;
  });
  pin.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    index = idxFromScroll();
    drag = { y: e.clientY, moved: 0, start: offset, mouse: true }; scl = 1.18; e.preventDefault(); kick();
  });
  addEventListener('pointerup', endDrag);
  function endDrag() {
    if (!drag) return;
    const m = drag.moved; drag = null; scl = 1;
    const th = Math.max(40, RH() * .18);
    if (Math.abs(m) > th) go(index + (m < 0 ? 1 : -1)); else go(index);
  }
  // vuốt trên điện thoại: khung bám theo ngón tay, thả ra thì lật sang khung kế
  let tY = 0, tLock = null;
  pin.addEventListener('touchstart', e => {
    tLock = null; tY = e.touches[0].clientY;
    if (engaged()) { index = idxFromScroll(); tLock = 'wait'; }
  }, { passive: true });
  pin.addEventListener('touchmove', e => {
    if (!tLock) return;
    const dy = e.touches[0].clientY - tY;
    if (tLock === 'wait') {
      if (Math.abs(dy) < 6) { if (e.cancelable) e.preventDefault(); return; }
      // khung đầu kéo xuống / khung cuối kéo lên → trả lại cho trang cuộn bình thường
      if ((dy > 0 && index === 0) || (dy < 0 && index === N - 1) || !e.cancelable) { tLock = null; return; }
      tLock = 'reel'; drag = { y: tY, moved: 0, start: -index * RH() }; kick();
    }
    e.preventDefault(); drag.moved = dy * .9;
  }, { passive: false });
  const tEnd = () => {
    if (tLock !== 'reel' || !drag) { tLock = null; return; }
    tLock = null; const m = drag.moved; drag = null;
    go(Math.abs(m) > Math.max(46, RH() * .1) ? index + (m < 0 ? 1 : -1) : index);
  };
  pin.addEventListener('touchend', tEnd); pin.addEventListener('touchcancel', tEnd);
  let onScreen = false, reelRun = false, rLast = 0;
  function kick() { if (onScreen && !reelRun) { reelRun = true; rLast = performance.now(); requestAnimationFrame(loop); } }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); }).observe(reel);
  const setS = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style[k] = v; } };
  function loop(now) {
    if (!onScreen) { reelRun = false; return; }
    const dt = Math.min(64, now - rLast || 16.7); rLast = now;
    // cuộn bằng thanh cuộn / quán tính (không qua go) vẫn đồng bộ được
    if (!drag && now - lastGo > 120) index = idxFromScroll();
    const h = RH();
    const target = drag ? drag.start + drag.moved : -index * h;
    const diff = target - offset;
    const k = 1 - Math.pow(1 - .11, dt / 16.67);                 // lerp .11/khung ở 60fps, đều trên màn 120Hz
    offset = drag || reduce || Math.abs(diff) < .5 ? target : offset + diff * k;
    setS(rtrack, 'transform', `translate3d(0,${offset.toFixed(2)}px,0)`);
    cards.forEach((c, i) => {
      const rel = i * h + offset, away = Math.abs(rel) / h, cc = ccs[i];
      if (away > 2) { setS(cc, 'opacity', '0'); return; }
      // ảnh trượt ngược chiều khung → cảm giác cuộn phim bị kéo qua
      setS(imgs[i], 'transform', `translate3d(0,${(-rel / 1.2).toFixed(1)}px,0)`);
      let op, bl, sh;
      if (i === index) { const t = clamp(1 - away / .55); op = t * t * (3 - 2 * t); bl = (1 - op) * 14; sh = (1 - op) * 64 * (Math.sign(rel) || 1); }
      else { const t = Math.max(0, 1 - Math.max(0, away - .6) / .6); op = .35 * t; bl = (1 - t) * 10 + 4; sh = -.42 * rel; }
      setS(cc, 'opacity', op.toFixed(3));
      setS(cc, 'filter', op < .004 || bl < .15 ? 'none' : `blur(${bl.toFixed(1)}px)`);
      setS(cc, 'transform', `translate3d(0,${sh.toFixed(1)}px,0)`);
    });
    rdots.forEach((d, j) => d.classList.toggle('on', j === index));
    // con trỏ
    sx += (cx - sx) * .22; sy += (cy - sy) * .22; ca += ((inside ? 1 : 0) - ca) * .18;
    setS(cur, 'opacity', ca.toFixed(3));
    setS(cur, 'transform', `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%) scale(${scl})`);
    const m = drag ? drag.moved : 0;
    curTxt.textContent = drag && Math.abs(m) > RH() * .18 ? 'Thả' : 'Kéo';
    curUp.style.opacity = m > 4 ? .8 : .25; curDn.style.opacity = m < -4 ? .8 : .25;
    requestAnimationFrame(loop);
  }
  // dừng cuộn (thanh cuộn / quán tính) giữa hai khung → khớp tức thì về khung gần nhất, hình vẫn trượt mượt
  let snapT = 0;
  addEventListener('scroll', () => {
    clearTimeout(snapT);
    snapT = setTimeout(() => {
      if (drag || !engaged()) return;
      const raw = (scrollY - reelTop()) / RH();
      if (raw > -.3 && raw < N - .7) { const i = Math.round(clamp(raw, 0, N - 1)); if (Math.abs(raw - i) > .01) { index = i; jump(reelTop() + i * RH()); } }
    }, 140);
  }, { passive: true });

  /* ---------- 2. Video shorts: dừng 3 giây rồi tự phát ---------- */
  $$('.short').forEach(box => {
    box.innerHTML = `<div class="wait"><div><div class="ring"></div><span class="cnt">3</span>Video sẽ tự phát</div></div>`;
    let t = 0, n = 3, vid = null;
    const hideWait = () => { const w = $('.wait', box); if (w) w.style.display = 'none'; };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (vid) { vid.play().catch(() => { vid.controls = true; }); return; }
        n = 3; $('.cnt', box).textContent = n;
        clearInterval(t);
        t = setInterval(() => {
          n--; if (n > 0) { $('.cnt', box).textContent = n; return; }
          clearInterval(t);
          vid = document.createElement('video');
          vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
          vid.setAttribute('playsinline', ''); vid.setAttribute('muted', '');
          vid.src = box.dataset.src;
          box.appendChild(vid);
          const m = document.createElement('button');
          m.type = 'button'; m.className = 'mute'; m.textContent = '🔇'; m.setAttribute('aria-label', 'Bật tiếng');
          m.addEventListener('click', () => { vid.muted = !vid.muted; m.textContent = vid.muted ? '🔇' : '🔊'; m.setAttribute('aria-label', vid.muted ? 'Bật tiếng' : 'Tắt tiếng'); });
          box.appendChild(m);
          vid.addEventListener('playing', hideWait, { once: true });
          vid.addEventListener('loadeddata', hideWait, { once: true });
          vid.play().catch(() => { vid.controls = true; hideWait(); });
        }, 1000);
      } else { clearInterval(t); if (vid) vid.pause(); }
    }, { threshold: .4 });
    io.observe(box);
  });

  /* ---------- 3. Chạm vào từng mắt đan: phóng to + xoay ---------- */
  const modal = $('#objModal'), img = $('#objImg'), frame = $('#obj3dFrame'), viewer = $('#viewer');
  let lastFocus = null;
  addEventListener('message', e => {
    if (e.origin === location.origin && e.source === frame.contentWindow && e.data && e.data.dd3dReady && modal.classList.contains('open')) viewer.classList.add('ready');
  });
  // tải trước thư viện 3D khi người xem cuộn gần tới 3 vật, để bấm mở là hiện nhanh
  let warmed = false;
  const warm = () => {
    if (warmed) return; warmed = true;
    const T = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
    [T + 'build/three.module.js', T + 'examples/jsm/controls/OrbitControls.js', T + 'examples/jsm/environments/RoomEnvironment.js',
     'assets/3d/view.html', 'assets/3d/core.js?v=3', 'assets/3d/do.js?v=3', 'assets/3d/nom.js?v=3', 'assets/3d/lo.js?v=3']
      .forEach(u => fetch(u, { mode: 'cors', credentials: 'omit' }).catch(() => {}));
  };
  const objsWrap = $('.obj') && $('.obj').parentElement;
  if (objsWrap) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); (window.requestIdleCallback || setTimeout)(warm); } }, { rootMargin: '600px 0px' }).observe(objsWrap);
  $$('.obj').forEach(b => { b.addEventListener('pointerenter', warm, { once: true }); b.addEventListener('focus', warm, { once: true }); });
  function openObj(b) {
    lastFocus = b;
    const url = 'assets/3d/view.html?m=' + b.dataset.model;
    const tn = { lo: 'c3-lo', nom: 'c3-nom', do: 'c3-do' }[b.dataset.model];
    $('#objName').setAttribute('aria-label', b.dataset.name);
    $('#objName').innerHTML = tn ? `<img src="assets/img/t/${tn}.webp" alt="${b.dataset.name}">` : b.dataset.name;
    img.src = b.dataset.img; img.alt = b.dataset.name;
    viewer.classList.remove('ready');
    frame.src = url + '&embed';
    $('#autoRot').checked = true;
    modal.classList.add('open'); document.body.classList.add('locked');
    Snd.whoosh();
    $('#objClose').focus();
  }
  function closeObj() {
    modal.classList.remove('open'); document.body.classList.remove('locked');
    setTimeout(() => { if (!modal.classList.contains('open')) { frame.src = 'about:blank'; viewer.classList.remove('ready'); } }, 450);   // giải phóng card đồ hoạ
    lastFocus && lastFocus.focus();
  }
  $('#autoRot').addEventListener('change', e => frame.contentWindow && frame.contentWindow.postMessage({ autoRotate: e.target.checked }, location.origin));
  $$('.obj').forEach(b => b.addEventListener('click', () => openObj(b)));
  $('#objClose').addEventListener('click', closeObj);
  modal.addEventListener('click', e => { if (e.target === modal) closeObj(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeObj(); });

  /* ---------- 4. Trò chơi Thả đó bắt cá (2 bảng: dòng mương + bảng thông tin) ---------- */
  const game = $('#game'), cv = $('#gc'), ctx = cv.getContext('2d');
  const doImg = new Image(); doImg.src = 'assets/img/obj-do.webp';
  const GOAL = 200, TIME = 60;
  // loài trong giỏ
  const FISH = {
    tep: { name: 'Tép đồng', pts: 5, len: 26, sp: 1.15, body: '#d9cfb8', fin: '#b9a98a', kind: 'shrimp' },
    diec: { name: 'Cá diếc', pts: 10, len: 46, sp: 1, body: '#b8c2a0', fin: '#8f9c7a' },
    ro: { name: 'Cá rô đồng', pts: 15, len: 44, sp: 1.1, body: '#8d9a5e', fin: '#5f6b3c', stripes: 1 },
    tre: { name: 'Cá trê', pts: 20, len: 60, sp: .95, body: '#4d4a44', fin: '#33302b', barbel: 1 },
    tom: { name: 'Tôm càng', pts: 12, len: 40, sp: 1.2, body: '#c8643a', fin: '#9b4226', kind: 'prawn' }
  };
  const BAD = {
    tram: { name: 'Cá trắm lớn', pts: -20, len: 120, sp: .85, body: '#5b6a5f', fin: '#3e4a42' },
    nilon: { name: 'Túi nilon', pts: -10, len: 56, sp: .7 }
  };
  const ORDER = ['tep', 'diec', 'ro', 'tre', 'tom'];
  let W = 0, H = 0, dpr = 1, st = null, running = false, paused = false, last = 0;
  const best = () => +(localStorage.getItem('dd-best') || 0);
  function size() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', () => { size(); if (!running && st) draw(performance.now()); });

  /* vẽ cá nhìn từ trên xuống, đầu hướng xuống dưới */
  function drawFish(c, k, x, y, s, t) {
    const f = FISH[k] || BAD[k], L = f.len * s, wig = Math.sin(t / 140 + x) * .18;
    c.save(); c.translate(x, y); c.rotate(wig * .4);
    if (k === 'nilon') {
      c.rotate(Math.sin(t / 380) * .4); c.fillStyle = 'rgba(245,250,252,.78)'; c.strokeStyle = 'rgba(190,215,225,.95)'; c.lineWidth = 1.5 * s;
      c.beginPath(); c.moveTo(-L / 2, -L / 3); c.lineTo(L / 2, -L / 3); c.lineTo(L / 2.4, L / 2); c.lineTo(-L / 2.4, L / 2); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(-L / 4, -L / 3, L / 7, Math.PI, 0); c.arc(L / 4, -L / 3, L / 7, Math.PI, 0); c.stroke(); c.restore(); return;
    }
    if (f.kind === 'shrimp' || f.kind === 'prawn') {
      c.fillStyle = f.body; c.strokeStyle = f.fin; c.lineWidth = 1.2 * s;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, -L / 2 + i * L / 6, L / 7 - i * .6 * s, L / 9, 0, 0, 7); c.fill(); }
      c.beginPath(); c.moveTo(-L / 9, -L / 2 - L / 12); c.lineTo(0, -L / 2 - L / 4); c.lineTo(L / 9, -L / 2 - L / 12); c.fill();
      c.beginPath(); c.moveTo(-L / 12, L / 3); c.quadraticCurveTo(-L / 3, L * .7, -L / 2.6, L * .95); c.moveTo(L / 12, L / 3); c.quadraticCurveTo(L / 3, L * .7, L / 2.6, L * .95); c.stroke();
      if (f.kind === 'prawn') { c.lineWidth = 2.6 * s; c.beginPath(); c.moveTo(-L / 10, L / 4); c.lineTo(-L / 3.2, L * .62); c.moveTo(L / 10, L / 4); c.lineTo(L / 3.2, L * .62); c.stroke(); }
      c.restore(); return;
    }
    // đuôi
    c.fillStyle = f.fin; c.beginPath(); c.moveTo(0, -L * .38); c.lineTo(-L * .2 + wig * 10, -L * .62); c.lineTo(L * .2 + wig * 10, -L * .62); c.closePath(); c.fill();
    // vây ngực
    c.beginPath(); c.ellipse(-L * .17, L * .12, L * .12, L * .05, .6, 0, 7); c.ellipse(L * .17, L * .12, L * .12, L * .05, -.6, 0, 7); c.fill();
    // thân
    c.fillStyle = f.body; c.beginPath(); c.ellipse(0, 0, L * (f.barbel ? .14 : .18), L * .45, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, -L * .05, L * .05, L * .36, 0, 0, 7); c.fill();
    if (f.stripes) { c.strokeStyle = 'rgba(40,45,20,.45)'; c.lineWidth = 1.4 * s; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-L * .15, i * L * .12); c.lineTo(L * .15, i * L * .12 + 3 * s); c.stroke(); } }
    if (f.barbel) { c.strokeStyle = f.fin; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(-L * .06, L * .42); c.quadraticCurveTo(-L * .2, L * .55, -L * .24, L * .6); c.moveTo(L * .06, L * .42); c.quadraticCurveTo(L * .2, L * .55, L * .24, L * .6); c.stroke(); }
    // mắt
    c.fillStyle = '#111'; c.beginPath(); c.arc(-L * .08, L * .33, 1.8 * s, 0, 7); c.arc(L * .08, L * .33, 1.8 * s, 0, 7); c.fill();
    c.restore();
  }
  // Kết cấu bờ cỏ + lau sậy, vẽ sẵn một lần rồi cuộn dọc (giống thiết kế: bờ cỏ dày, có lá và lau)
  const bankTex = {};
  function makeBank(w, right) {
    const key = w + (right ? 'r' : 'l'); if (bankTex[key]) return bankTex[key];
    const TH = 600, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = Math.ceil(w + 18); c.height = TH;
    let seed = right ? 7 : 3; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (right) { x.translate(c.width, 0); x.scale(-1, 1); }
    // mép bờ lượn sóng về phía nước
    const edge = y => w - 4 + Math.sin(y / 38) * 5 + Math.sin(y / 13) * 2.5;
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2c5a26'); g.addColorStop(.7, '#3d7533'); g.addColorStop(1, '#4f8a3e');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0);
    for (let y = 0; y <= TH; y += 6) x.lineTo(edge(y), y);
    x.lineTo(0, TH); x.closePath(); x.fill();
    // bóng đổ xuống nước
    x.strokeStyle = 'rgba(10,40,35,.35)'; x.lineWidth = 6; x.beginPath();
    for (let y = 0; y <= TH; y += 6) x[y ? 'lineTo' : 'moveTo'](edge(y) + 4, y); x.stroke();
    // cỏ: nhiều cụm lá ngắn nhiều sắc xanh
    const greens = ['#5f9e48', '#76b257', '#3f7d36', '#8cc063', '#2f6a2c', '#a3cf72'];
    for (let i = 0; i < w * 9; i++) {
      const yy = R() * TH, xx = R() * edge(yy), len = 5 + R() * 11, ang = -1.9 + R() * .9 + (right ? 0 : 0);
      x.strokeStyle = greens[(R() * greens.length) | 0]; x.globalAlpha = .55 + R() * .45; x.lineWidth = 1 + R() * 1.6;
      x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx + Math.cos(ang) * len * .5 + 2, yy + Math.sin(ang) * len * .5, xx + Math.cos(ang) * len, yy + Math.sin(ang) * len); x.stroke();
    }
    x.globalAlpha = 1;
    // lá rơi / lá sen nhỏ sát mép nước
    for (let i = 0; i < 9; i++) {
      const yy = R() * TH, xx = edge(yy) - 2 - R() * 8, r = 5 + R() * 6;
      x.fillStyle = R() < .5 ? '#6aa84f' : '#4c8f3f'; x.beginPath(); x.ellipse(xx, yy, r, r * .7, R() * 3, 0, 7); x.fill();
      x.strokeStyle = 'rgba(20,60,25,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + r * .9, yy - r * .2); x.stroke();
    }
    // lau sậy: thân mảnh + bông
    for (let i = 0; i < 7; i++) {
      const yy = 30 + R() * (TH - 60), bx = w * (.25 + R() * .55), hgt = 26 + R() * 26;
      x.strokeStyle = '#7a9a4a'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(bx, yy); x.quadraticCurveTo(bx + 4, yy - hgt * .5, bx + 7, yy - hgt); x.stroke();
      x.fillStyle = '#b79a62'; x.beginPath(); x.ellipse(bx + 7, yy - hgt - 4, 2.2, 6, .3, 0, 7); x.fill();
    }
    return (bankTex[key] = c);
  }
  function drawBank(x0, w, t, right) {
    const c = makeBank(Math.round(w), right), off = (t / 30) % c.height;
    const dx = right ? x0 - 18 : x0;
    for (let y = -c.height + off; y < H; y += c.height) ctx.drawImage(c, dx, y);
  }
  // kết cấu mặt nước: gợn sóng nhỏ + vệt sáng, vẽ sẵn rồi cuộn
  let waterTex = null;
  function makeWater() {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 420; c.height = 420;
    let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {
      const xx = R() * 420, yy = R() * 420, r = 6 + R() * 18;
      x.strokeStyle = `rgba(255,255,255,${.04 + R() * .07})`; x.lineWidth = 1 + R();
      x.beginPath(); x.arc(xx, yy, r, Math.PI * (1.1 + R() * .2), Math.PI * (1.7 + R() * .2)); x.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const xx = R() * 420, yy = R() * 420;
      x.fillStyle = `rgba(10,45,55,${.08 + R() * .1})`; x.beginPath(); x.ellipse(xx, yy, 10 + R() * 26, 3 + R() * 6, 0, 0, 7); x.fill();
    }
    return c;
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const bank = Math.max(30, W * .115);
    // nước
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f7f82'); g.addColorStop(1, '#215f66');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    waterTex = waterTex || makeWater();
    { const off = (now / 18) % 420; for (let y = -420 + off; y < H; y += 420) for (let xw = 0; xw < W; xw += 420) ctx.drawImage(waterTex, xw, y); }
    { const sg = ctx.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(8,40,40,.35)'); sg.addColorStop(.2, 'rgba(8,40,40,0)'); sg.addColorStop(.8, 'rgba(8,40,40,0)'); sg.addColorStop(1, 'rgba(8,40,40,.35)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); }
    // bóng cây rong dọc bờ
    ctx.strokeStyle = 'rgba(25,70,45,.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const yy = ((i * 113 + now / 30) % (H + 80)) - 40; [bank + 6, W - bank - 6].forEach((bx, s) => { ctx.beginPath(); ctx.moveTo(bx, yy); ctx.quadraticCurveTo(bx + (s ? -1 : 1) * 22, yy + 18 + Math.sin(now / 600 + i) * 6, bx + (s ? -1 : 1) * 10, yy + 44); ctx.stroke(); }); }
    drawBank(0, bank, now, false); drawBank(W - bank, bank, now, true);
    if (!st) return;
    const s = Math.max(.95, Math.min(1.7, W / 460));
    st.items.forEach(it => drawFish(ctx, it.k, it.x, it.y, s, now));
    // chiếc đó: miệng hướng lên
    const dh = Math.min(H * .42, 230), dw = dh * (doImg.naturalWidth / doImg.naturalHeight || .36);
    if (doImg.complete && doImg.naturalWidth) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.drawImage(doImg, st.x - dw / 2, H - dh - 4, dw, dh); ctx.restore(); }
    st.mouth = { x: st.x, y: H - dh + 6, w: dw * .62 };
    st.fx = st.fx.filter(f => (f.a -= .02) > 0);
    st.fx.forEach(f => { f.y -= .8; ctx.globalAlpha = f.a; ctx.font = '700 20px "Bricolage Grotesque", sans-serif'; ctx.fillStyle = f.c; ctx.textAlign = 'center'; ctx.fillText(f.t, f.x, f.y); ctx.globalAlpha = 1; });
  }
  /* bảng thông tin */
  const sideIcons = {};
  $$('#gBasket li').forEach(li => {
    const k = li.dataset.k, c = $('canvas', li), x = c.getContext('2d'), r = 2;
    c.width = 44 * r; c.height = 26 * r; x.scale(r, r); x.translate(22, 13); x.rotate(-Math.PI / 2); drawFish(x, k, 0, 0, .5, 0); sideIcons[k] = $('b', li);
  });
  function hud() {
    $('#gTime').textContent = Math.ceil(st.t) + 's';
    $('#gTimeBar').style.width = (st.t / TIME * 100) + '%';
    $('#gScore').textContent = st.score;
    $('#gScoreBar').style.width = Math.min(100, st.score / GOAL * 100) + '%';
    $$('#gLife i').forEach((el, i) => el.classList.toggle('off', i >= st.life));
    ORDER.forEach(k => { sideIcons[k].textContent = '×' + st.catch[k]; });
  }
  function reset() { st = { x: W / 2, tx: W / 2, t: TIME, score: 0, life: 3, items: [], spawn: 0, fx: [], catch: Object.fromEntries(ORDER.map(k => [k, 0])) }; hud(); }
  function pick() {
    const r = Math.random();
    return r < .22 ? 'tep' : r < .42 ? 'diec' : r < .58 ? 'ro' : r < .68 ? 'tre' : r < .8 ? 'tom' : r < .9 ? 'tram' : 'nilon';
  }
  function step(now) {
    if (!running) return;
    const dt = Math.min(50, now - last) / 16.67; last = now;
    if (paused) { requestAnimationFrame(step); return; }
    st.t = Math.max(0, st.t - dt / 60);
    st.x += (st.tx - st.x) * .25;
    st.spawn -= dt;
    const lvl = 1 + (TIME - st.t) / 40, bank = Math.max(30, W * .115);
    if (st.spawn <= 0) { st.items.push({ k: pick(), x: bank + 24 + Math.random() * (W - 2 * bank - 48), y: -50 }); st.spawn = (34 + Math.random() * 28) / lvl; }
    const m = st.mouth;
    st.items = st.items.filter(it => {
      const f = FISH[it.k] || BAD[it.k];
      it.y += 2.3 * f.sp * lvl * dt * (H / 520);
      if (m && it.y > m.y - 12 && it.y < m.y + 30 && Math.abs(it.x - m.x) < m.w / 2 + 8) {
        st.score = Math.max(0, st.score + f.pts);
        if (BAD[it.k]) { st.life--; Snd.tone(140, .35, 'sawtooth', .12); cv.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }
        else { st.catch[it.k]++; Snd.tone(880 + f.pts * 20, .12, 'triangle', .12); }
        st.fx.push({ x: it.x, y: m.y, t: (f.pts > 0 ? '+' : '') + f.pts, c: BAD[it.k] ? '#ff8a7a' : '#fff28f', a: 1 });
        return false;
      }
      return it.y < H + 70;
    });
    hud(); draw(now);
    if (st.life <= 0 || st.t <= 0) return end();
    requestAnimationFrame(step);
  }
  function start() {
    size(); reset(); $('#bStart').classList.add('hide'); $('#bEnd').classList.add('hide');
    paused = false; $('#gPause').textContent = 'Tạm dừng'; $('#gPause').disabled = false;
    running = true; last = performance.now(); requestAnimationFrame(step); Snd.whoosh();
  }
  function end() {
    running = false; $('#gPause').disabled = true;
    const win = st.life > 0 && st.score >= GOAL;
    const rec = Math.max(best(), st.score); localStorage.setItem('dd-best', rec);
    $('#endTitle').textContent = win ? 'Đầy giỏ!' : st.life <= 0 ? 'Bung nan!' : 'Hết giờ!';
    $('#endText').textContent = win ? `${st.score} điểm — đó còn nguyên, giỏ cá đầy.`
      : st.life <= 0 ? `${st.score} điểm — chiếc đó đã bung nan.` : `${st.score} điểm — cần từ ${GOAL} điểm để đầy giỏ.`;
    $('#endBest').textContent = `Kỷ lục của bạn: ${rec} điểm`;
    $('#endChips').innerHTML = ORDER.map(k => `<span>${FISH[k].name} ×${st.catch[k]}</span>`).join('');
    $('#bEnd').classList.remove('hide');
    if (win) [0, .12, .24, .36].forEach((d, i) => Snd.tone([523, 659, 784, 1046][i], .4, 'triangle', .12, d)); else Snd.tone(196, .6, 'sine', .14);
  }
  $('#goBtn').addEventListener('click', start);
  $('#againBtn').addEventListener('click', start);
  $('#gRestart').addEventListener('click', start);
  $('#gPause').addEventListener('click', () => { if (!running) return; paused = !paused; $('#gPause').textContent = paused ? 'Tiếp tục' : 'Tạm dừng'; });
  const setX = cx => { const r = cv.getBoundingClientRect(), b = Math.max(26, W * .115); if (st) st.tx = clamp(cx - r.left, b + 20, r.width - b - 20); };
  game.addEventListener('pointermove', e => setX(e.clientX));
  game.addEventListener('pointerdown', e => setX(e.clientX));
  addEventListener('keydown', e => {
    if (!running || paused) return;
    const b = Math.max(26, W * .115);
    if (e.key === 'ArrowLeft') { st.tx = clamp(st.tx - 60, b + 20, W - b - 20); e.preventDefault(); }
    if (e.key === 'ArrowRight') { st.tx = clamp(st.tx + 60, b + 20, W - b - 20); e.preventDefault(); }
  });
  size(); reset(); draw(performance.now()); doImg.onload = () => draw(performance.now());
})();
