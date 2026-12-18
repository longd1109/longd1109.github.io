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
  let index = 0, offset = 0, drag = null, lastGo = 0, wasEngaged = false;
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
  const gate = DD.wheelGate();
  reel.addEventListener('wheel', e => {
    const now = performance.now(), dir = Math.sign(e.deltaY), fresh = gate(e);
    const on = engaged();
    if (!on || !dir) { wasEngaged = on; return; }
    if (!wasEngaged) { wasEngaged = true; index = idxFromScroll(); if (!fresh) lastGo = now; }   // vừa cuộn vào: nuốt quán tính còn lại
    if ((dir < 0 && index === 0) || (dir > 0 && index === N - 1)) {             // khung đầu/cuối: cú vuốt mới thì cho cuộn ra ngoài
      if (fresh && now - lastGo > 500) return;
      e.preventDefault(); return;
    }
    e.preventDefault();
    if (fresh && now - lastGo > 500) go(index + dir);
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

  /* ---------- 2. Video shorts: dừng 3 giây rồi tự phát, có tiếng ---------- */
  // Trình duyệt chỉ cho phát có tiếng sau khi người xem đã chạm/bấm vào trang.
  // Nếu chưa được phép: phát không tiếng trước, lần chạm đầu tiên sẽ bật tiếng.
  let userMuted = false;            // người xem tự tắt tiếng video
  const vids = [];                  // { vid, btn }
  const wantSound = () => (!window.Snd || Snd.on) && !userMuted;
  const setBtn = o => {
    o.btn.textContent = o.vid.muted ? '🔇' : '🔊';
    o.btn.setAttribute('aria-label', o.vid.muted ? 'Bật tiếng' : 'Tắt tiếng');
    o.btn.classList.toggle('hint', o.vid.muted && wantSound());
  };
  const startWithSound = o => {
    const v = o.vid;
    v.muted = !wantSound();
    const pr = v.play();
    setBtn(o);
    if (pr && pr.catch) pr.catch(() => { v.muted = true; setBtn(o); v.play().catch(() => { v.controls = true; }); });
  };
  // Lần chạm/bấm đầu tiên vào trang: bật tiếng cho video đang phát
  const onGesture = e => {
    if (e.target.closest && e.target.closest('.short .mute, #soundBtn')) return;
    vids.forEach(o => { if (!o.vid.paused && o.vid.muted && wantSound()) { o.vid.muted = false; o.vid.play().catch(() => {}); setBtn(o); } });
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, onGesture, { passive: true }));
  // Nút loa chung của web: tắt/bật tiếng mọi video
  const sb = $('#soundBtn');
  if (sb) sb.addEventListener('click', () => vids.forEach(o => { if (!o.vid.paused) { o.vid.muted = !wantSound(); o.vid.play().catch(() => {}); } setBtn(o); }));

  $$('.short').forEach(box => {
    box.innerHTML = `<div class="wait"><div><div class="ring"></div><span class="cnt">3</span>Video sẽ tự phát</div></div>`;
    let t = 0, n = 3, vid = null, o = null;
    const hideWait = () => { const w = $('.wait', box); if (w) w.style.display = 'none'; };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (vid) { startWithSound(o); return; }
        n = 3; $('.cnt', box).textContent = n;
        clearInterval(t);
        t = setInterval(() => {
          n--; if (n > 0) { $('.cnt', box).textContent = n; return; }
          clearInterval(t);
          vid = document.createElement('video');
          vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
          vid.setAttribute('playsinline', '');
          vid.src = box.dataset.src;
          box.appendChild(vid);
          const m = document.createElement('button');
          m.type = 'button'; m.className = 'mute';
          box.appendChild(m);
          o = { vid, btn: m }; vids.push(o);
          m.addEventListener('click', () => {
            vid.muted = !vid.muted;
            userMuted = vid.muted;
            if (!vid.muted) vid.play().catch(() => {});
            vids.forEach(setBtn);
          });
          vid.addEventListener('playing', hideWait, { once: true });
          vid.addEventListener('loadeddata', hideWait, { once: true });
          startWithSound(o);
        }, 1000);
      } else { clearInterval(t); if (vid) vid.pause(); }
    }, { threshold: .4 });
    io.observe(box);
  });

  /* Desktop: video cao đúng từ dòng chữ đầu tiên tới đáy ảnh bên cạnh (theo Figma) */
  const steps = $$('.step');
  const offIn = (el, anc) => { let y = 0; while (el && el !== anc) { y += el.offsetTop; el = el.offsetParent; } return y; };
  function alignShorts() {
    const desk = innerWidth > 860;
    for (let k = 0; k < 3; k++) steps.forEach(st => {
      const sh = $('.short', st), p0 = $('.s-text > p', st), imgs = $$('.s-text figure img', st);
      if (!sh) return;
      if (!desk || !p0 || !imgs.length) { sh.style.marginTop = sh.style.height = sh.style.width = ''; st.style.removeProperty('--vw'); return; }
      const top = offIn(p0, st), bot = Math.max(...imgs.map(i => offIn(i, st) + i.offsetHeight)), h = Math.max(200, bot - top), w = h * 9 / 16;
      sh.style.marginTop = top + 'px'; sh.style.height = h + 'px'; sh.style.width = w + 'px';
      st.style.setProperty('--vw', w + 'px');
    });
  }
  alignShorts();
  addEventListener('load', alignShorts);
  addEventListener('resize', alignShorts);
  if (document.fonts) document.fonts.ready.then(alignShorts);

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

  /* ---------- 4. Trò chơi Thả đó bắt cá (trang con nhúng) ---------- */
  const gf = $('#gameFrame');
  if (gf) {
    const fit = () => {
      try {
        const d = gf.contentDocument; if (!d || !d.documentElement) return;
        d.documentElement.style.setProperty('--pvh', (innerHeight / 100) + 'px');
        gf.style.height = Math.ceil(d.documentElement.getBoundingClientRect().height) + 'px';
      } catch (e) {}
    };
    gf.addEventListener('load', () => {
      fit();
      try { new ResizeObserver(fit).observe(gf.contentDocument.body); } catch (e) {}
    });
    addEventListener('resize', fit);
  }
})();
