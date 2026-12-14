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
    c.innerHTML = `<img src="assets/img/${src}" alt="${h}" loading="lazy" draggable="false"><div class="cc"><span class="eb">Nếp nhà, nếp nghề · ${String(i + 1).padStart(2, '0')} / ${String(REEL.length).padStart(2, '0')}</span><h3>${h}</h3><p>${p}</p></div>`;
    rtrack.appendChild(c);
    const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', h);
    d.onclick = () => toCard(i); rail.appendChild(d);
  });
  // con trỏ tròn "Kéo / Thả" giống mẫu cinema reel
  const cur = document.createElement('div'); cur.className = 'reel-cursor';
  cur.innerHTML = '<i class="up">↑</i><span>Kéo</span><i class="dn">↓</i>'; pin.appendChild(cur);
  const curTxt = $('span', cur), curUp = $('.up', cur), curDn = $('.dn', cur);
  const cards = $$('.card', rtrack), rdots = $$('button', rail), N = cards.length;
  const imgs = cards.map(c => $('img', c)), ccs = cards.map(c => $('.cc', c));
  const RH = () => innerHeight * .85;
  const reelTop = () => reel.getBoundingClientRect().top + scrollY;
  let index = 0, offset = 0, drag = null;
  function toCard(i) { scrollTo({ top: reelTop() + clamp(i, 0, N - 1) * RH() + 2, behavior: 'smooth' }); }
  const idxFromScroll = () => Math.round(clamp((scrollY - reelTop()) / RH(), 0, N - 1));
  // trạng thái con trỏ
  let cx = 0, cy = 0, sx = 0, sy = 0, ca = 0, inside = false, scl = 1;
  pin.addEventListener('pointerenter', e => { inside = e.pointerType === 'mouse'; });
  pin.addEventListener('pointerleave', () => { inside = false; endDrag(); });
  pin.addEventListener('pointermove', e => {
    const r = pin.getBoundingClientRect(); cx = e.clientX - r.left; cy = e.clientY - r.top;
    if (e.pointerType === 'mouse') inside = true;
    if (drag) { drag.moved = e.clientY - drag.y; }
  });
  pin.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    drag = { y: e.clientY, moved: 0, start: offset }; scl = 1.18; e.preventDefault();
  });
  addEventListener('pointerup', endDrag);
  function endDrag() {
    if (!drag) return;
    const m = drag.moved; drag = null; scl = 1;
    if (Math.abs(m) > RH() * .18) toCard(index + (m < 0 ? 1 : -1));
  }
  function loop() {
    if (!drag) index = idxFromScroll();
    const h = RH();
    const target = drag ? drag.start + drag.moved : -index * h;
    const diff = target - offset;
    offset = drag || reduce || Math.abs(diff) < .5 ? target : offset + diff * .11;
    rtrack.style.transform = `translate3d(0,${offset.toFixed(2)}px,0)`;
    cards.forEach((c, i) => {
      const rel = i * h + offset, away = Math.abs(rel) / h, cc = ccs[i];
      if (away > 2) { cc.style.opacity = 0; return; }
      imgs[i].style.transform = `translate3d(0,${(-rel * .16).toFixed(2)}px,0)`;
      let op, bl, sh;
      if (i === index) { const t = clamp(1 - away / .55); op = t * t * (3 - 2 * t); bl = (1 - op) * 14; sh = (1 - op) * 64 * (Math.sign(rel) || 1); }
      else { const t = Math.max(0, 1 - Math.max(0, away - .6) / .6); op = .35 * t; bl = (1 - t) * 10 + 4; sh = -.42 * rel; }
      cc.style.opacity = op.toFixed(3); cc.style.filter = `blur(${bl.toFixed(2)}px)`; cc.style.transform = `translate3d(0,${sh.toFixed(2)}px,0)`;
    });
    rdots.forEach((d, k) => d.classList.toggle('on', k === index));
    // con trỏ
    sx += (cx - sx) * .22; sy += (cy - sy) * .22; ca += ((inside ? 1 : 0) - ca) * .18;
    cur.style.opacity = ca.toFixed(3);
    cur.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%) scale(${scl})`;
    const m = drag ? drag.moved : 0;
    curTxt.textContent = drag && Math.abs(m) > RH() * .18 ? 'Thả' : 'Kéo';
    curUp.style.opacity = m > 4 ? .8 : .25; curDn.style.opacity = m < -4 ? .8 : .25;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // dừng cuộn giữa hai khung thì hít vào khung gần nhất
  let snapT = 0;
  addEventListener('scroll', () => {
    clearTimeout(snapT);
    snapT = setTimeout(() => {
      const raw = (scrollY - reelTop()) / RH();
      if (raw > -.3 && raw < N - .7) { const i = Math.round(clamp(raw, 0, N - 1)); if (Math.abs(raw - i) > .03) toCard(i); }
    }, 180);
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
  frame.addEventListener('load', () => { if (frame.src && frame.src !== 'about:blank') viewer.classList.add('ready'); });
  function openObj(b) {
    lastFocus = b;
    const url = 'assets/3d/view.html?m=' + b.dataset.model;
    $('#objName').textContent = b.dataset.name;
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

  /* ---------- 4. Trò chơi Thả đó bắt cá ---------- */
  const game = $('#game'), cv = $('#gc'), ctx = cv.getContext('2d');
  const doImg = new Image(); doImg.src = 'assets/img/obj-do.webp';
  const KINDS = {
    fish: { pts: 10, w: 46, sp: 1, emoji: '🐟' },
    shrimp: { pts: 15, w: 40, sp: 1.1, emoji: '🦐' },
    gold: { pts: 25, w: 42, sp: 1.35, emoji: '🐠' },
    carp: { pts: -20, w: 110, sp: .85, bad: 1 },
    bag: { pts: -10, w: 60, sp: .7, bad: 1 },
    baby: { pts: 0, w: 20, sp: 1.2, emoji: '🐟', pass: 1 }
  };
  let W = 0, H = 0, dpr = 1, st = null, running = false, last = 0;
  function size() { const r = game.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  function reset() { st = { x: W / 2, tx: W / 2, t: 60, score: 0, life: 3, items: [], spawn: 0, fx: [], bubbles: Array.from({ length: 24 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, s: .3 + Math.random() * .6 })) }; hud(); }
  function hud() { $('#hTime').textContent = '⏱ ' + Math.ceil(st.t); $('#hScore').textContent = '⭐ ' + st.score; $('#hLife').textContent = '❤'.repeat(st.life) + '♡'.repeat(3 - st.life); }
  function pick() {
    const r = Math.random();
    return r < .3 ? 'fish' : r < .5 ? 'shrimp' : r < .6 ? 'gold' : r < .76 ? 'carp' : r < .88 ? 'bag' : 'baby';
  }
  function drawCarp(x, y, w) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#4b5a52'; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, w / 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w / 2 - 6, 0); ctx.lineTo(w / 2 + 18, -w / 6); ctx.lineTo(w / 2 + 18, w / 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d8c82'; ctx.beginPath(); ctx.ellipse(-4, 4, w / 2.6, w / 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w / 2 + 12, -4, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-w / 2 + 12, -4, 2, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawBag(x, y, w, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t / 300) * .3);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.strokeStyle = 'rgba(200,220,230,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w / 2, -w / 3); ctx.lineTo(w / 2, -w / 3); ctx.lineTo(w / 2.4, w / 2); ctx.lineTo(-w / 2.4, w / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 4, -w / 3, w / 7, Math.PI, 0); ctx.arc(w / 4, -w / 3, w / 7, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    // gợn nước + bọt
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse((now / 40 + i * 180) % (W + 200) - 100, 40 + i * 30, 80, 6, 0, 0, 7); ctx.fill(); }
    st.bubbles.forEach(b => { b.y -= b.s; if (b.y < -5) { b.y = H + 5; b.x = Math.random() * W; } ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); });
    // rong
    ctx.strokeStyle = 'rgba(30,90,60,.55)'; ctx.lineWidth = 5;
    for (let i = 0; i < 9; i++) { const bx = i * W / 8; ctx.beginPath(); ctx.moveTo(bx, H); ctx.quadraticCurveTo(bx + Math.sin(now / 700 + i) * 18, H - 60, bx + Math.sin(now / 500 + i) * 10, H - 110 - (i % 3) * 20); ctx.stroke(); }
    // vật rơi
    st.items.forEach(it => {
      const k = KINDS[it.k];
      if (it.k === 'carp') drawCarp(it.x, it.y, k.w);
      else if (it.k === 'bag') drawBag(it.x, it.y, k.w, now);
      else { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(Math.PI / 2 + Math.sin(now / 200 + it.x) * .2); ctx.font = `${k.w}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = it.k === 'baby' ? .7 : 1; ctx.fillText(k.emoji, 0, 0); ctx.restore(); }
    });
    // chiếc đó: miệng hướng lên
    const dh = Math.min(H * .5, 260), dw = dh * (doImg.naturalWidth / doImg.naturalHeight || .36);
    if (doImg.complete) { ctx.drawImage(doImg, st.x - dw / 2, H - dh - 6, dw, dh); }
    st.mouth = { x: st.x, y: H - dh + 4, w: dw * .55 };
    // hiệu ứng điểm
    st.fx = st.fx.filter(f => (f.a -= .02) > 0);
    st.fx.forEach(f => { f.y -= .8; ctx.globalAlpha = f.a; ctx.font = 'bold 20px Bricolage Grotesque, sans-serif'; ctx.fillStyle = f.c; ctx.textAlign = 'center'; ctx.fillText(f.t, f.x, f.y); ctx.globalAlpha = 1; });
  }
  function step(now) {
    if (!running) return;
    const dt = Math.min(50, now - last) / 16.67; last = now;
    st.t -= dt / 60;
    st.x += (st.tx - st.x) * .25;
    st.spawn -= dt;
    const lvl = 1 + (60 - st.t) / 40;
    if (st.spawn <= 0) { st.items.push({ k: pick(), x: 30 + Math.random() * (W - 60), y: -40 }); st.spawn = (38 + Math.random() * 30) / lvl; }
    const m = st.mouth;
    st.items = st.items.filter(it => {
      const k = KINDS[it.k];
      it.y += 2.4 * k.sp * lvl * dt * (H / 520);
      if (m && !k.pass && it.y > m.y - 10 && it.y < m.y + 30 && Math.abs(it.x - m.x) < m.w / 2 + k.w * .3) {
        st.score = Math.max(0, st.score + k.pts);
        if (k.bad) { st.life--; Snd.tone(140, .35, 'sawtooth', .12); game.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }
        else { Snd.tone(880 + k.pts * 20, .12, 'triangle', .12); }
        st.fx.push({ x: it.x, y: m.y, t: (k.pts > 0 ? '+' : '') + k.pts, c: k.bad ? '#ff6b6b' : '#fff28f', a: 1 });
        hud(); return false;
      }
      return it.y < H + 60;
    });
    hud();
    draw(now);
    if (st.life <= 0 || st.t <= 0) return end();
    requestAnimationFrame(step);
  }
  function start() {
    size(); reset(); $('#bStart').classList.add('hide'); $('#bEnd').classList.add('hide');
    running = true; last = performance.now(); requestAnimationFrame(step); Snd.whoosh();
  }
  function end() {
    running = false;
    const win = st.life > 0 && st.score >= 200;
    $('#endTitle').textContent = win ? 'Chiến thắng!' : 'Thua cuộc';
    $('#endText').innerHTML = win ? `Bạn đạt <b>${st.score}</b> điểm và chiếc đó vẫn nguyên vẹn. Đúng là tay đặt đó lành nghề!`
      : st.life <= 0 ? `Chiếc đó đã hỏng hết 3 nấc độ bền. Bạn đạt <b>${st.score}</b> điểm.` : `Hết giờ! Bạn đạt <b>${st.score}</b> điểm, cần từ 200 điểm để chiến thắng.`;
    $('#bEnd').classList.remove('hide');
    if (win) [0, .12, .24, .36].forEach((d, i) => Snd.tone([523, 659, 784, 1046][i], .4, 'triangle', .12, d)); else Snd.tone(196, .6, 'sine', .14);
  }
  $('#goBtn').addEventListener('click', start);
  $('#againBtn').addEventListener('click', start);
  const setX = cx => { const r = cv.getBoundingClientRect(); if (st) st.tx = clamp(cx - r.left, 30, r.width - 30); };
  game.addEventListener('pointermove', e => setX(e.clientX));
  game.addEventListener('pointerdown', e => setX(e.clientX));
  addEventListener('keydown', e => {
    if (!running) return;
    if (e.key === 'ArrowLeft') { st.tx = clamp(st.tx - 60, 30, W - 30); e.preventDefault(); }
    if (e.key === 'ArrowRight') { st.tx = clamp(st.tx + 60, 30, W - 30); e.preventDefault(); }
  });
  reset(); doImg.onload = () => draw(performance.now());
})();
