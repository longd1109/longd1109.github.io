/* Đan Đó · Chương 1 – tương tác */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Flashcard ngư cụ ---------- */
  const TOOLS = [
    ['Cái đó', 'card-do', 'Dáng thon dài như chiếc thoi, hơi phình ở giữa và thu nhỏ về hai đầu, nan đan đều và chắc. Thường đặt ở nơi nước chảy, bờ ruộng hoặc miệng mương để dẫn thủy sản chui qua hom vào bên trong và khó thoát ra.'],
    ['Cái nơm', 'card-nom', 'Dáng chóp cụt hoặc hình chuông úp với phần đáy mở rộng và đầu thu nhỏ. Thường dùng ở vùng nước nông để úp bắt cá tôm khi lội đồng, ao cạn.'],
    ['CÁI LỜ 2 HOM', 'card-no', 'Dáng trụ dài hoặc hơi phình nhẹ, thiết kế hai cửa hom dẫn vào khoang chứa nhằm tăng khả năng giữ thủy sản bên trong và hạn chế chui ngược ra ngoài.'],
    ['Cái chúm', 'card-chum', 'Dáng trụ thuôn hoặc hơi phình thân nhẹ, miệng thu gọn, thường được bó gọn theo từng cụm. Dùng để chứa, giữ hoặc dẫn dụ các loại thủy sản nhỏ vào thân trong quá trình đánh bắt.'],
    ['Rọ tôm', 'card-ro-tom', 'Dáng thon dài, kết cấu nan dọc và khe hở vừa phải để thoát nước, dẫn tôm chui qua hom vào khoang chứa. Phù hợp đặt ở vùng nước lặng, bờ cỏ hay ao đầm.'],
    ['Rọ rô', 'card-ro-ro', 'Dáng thuôn dài, phần nan đan dọc rõ nét và miệng hom to ra phù hợp với dáng bơi lội của cá rô. Thường dùng để bẫy/giữ cá khi mực nước thay đổi hoặc dòng nước di chuyển.'],
    ['Cái giỏ', 'card-gio', 'Vật dụng đan nan dùng để đựng, chứa cá tôm sau khi bắt được hoặc mang theo khi ra đồng, ra sông. Giỏ thường có quai xách hoặc dây đeo, dáng gọn gàng để tiện di chuyển và giữ thủy sản tươi sống.'],
    ['Rọ cua', 'card-ro-cua', 'Dáng trụ tròn, hơi bầu gọn, nan đan dày và chắc để chịu lực và chống va đập tốt. Cửa hom dẫn vào khoang giúp giữ cua bên trong hiệu quả.']
  ];
  const cards = $('#cards');
  const hov = { x: -1, y: -1, lock: 0 };
  TOOLS.forEach(([name, img, desc], i) => {
    const c = document.createElement('div');
    c.className = 'card' + (i === 0 ? ' on' : '');
    c.tabIndex = 0;
    c.setAttribute('role', 'listitem');
    c.setAttribute('aria-label', name);
    c.innerHTML = `<img src="assets/img/${img}.jpg" alt="${name}" loading="lazy">
      <div class="tab"><b>${name}</b></div>
      <div class="face"><h4>${name}</h4><p>${desc}</p></div>`;
    const open = () => { if (!c.classList.contains('on') && window.__clickFor) window.__clickFor(i); cards.querySelectorAll('.card').forEach(x => x.classList.toggle('on', x === c)); };
    c.addEventListener('mousemove', ev => {
      if (!matchMedia('(hover:hover)').matches || c.classList.contains('on')) return;
      // chỉ đổi thẻ khi chuột thật sự di chuyển, và không đổi trong lúc thẻ đang co giãn
      const moved = Math.abs(ev.clientX - hov.x) + Math.abs(ev.clientY - hov.y) > 2;
      hov.x = ev.clientX; hov.y = ev.clientY;
      if (!moved || performance.now() < hov.lock) return;
      hov.lock = performance.now() + 600;
      open();
    });
    c.addEventListener('click', open);
    c.addEventListener('focus', open);
    cards.appendChild(c);
  });
  // dải vàng chỉ phủ vừa phần chữ tên thẻ: đo độ dài chữ theo hướng viết
  const fitTabs = () => cards.querySelectorAll('.card .tab').forEach(t => {
    const r = t.firstElementChild.getBoundingClientRect();
    const vert = getComputedStyle(t.firstElementChild).writingMode.startsWith('vertical');
    t.style.setProperty('--tl', Math.round(vert ? r.height : r.width) + 'px');
  });
  fitTabs();
  if (document.fonts) document.fonts.ready.then(fitTabs);
  addEventListener('resize', fitTabs);

  /* ---------- 2. Dòng thời gian ---------- */
  const TL = [
    { era: 'Thế kỷ XVIII – XIX', small: '(Hơn 200 năm trước)', short: 'Khởi nguồn từ vùng đồng chiêm trũng', img: 'tl-1',
      title: 'Nghề đan đó ra đời từ nhịp sống lúa nước',
      text: 'Cách đây hơn hai thế kỷ, trên vùng đất chiêm trũng ven sông thuộc Hưng Yên, người dân Thủ Sỹ tận dụng tre, nứa sẵn có quanh làng để đan đó, nơm, rọ phục vụ việc đánh bắt tôm cá theo mùa nước nổi. Nghề bén rễ sâu đậm tại hai thôn Tất Viên và Nội Lăng, trở thành một phần tất yếu của đời sống nông nghiệp.' },
    { era: 'Thập niên 1950 – 1980', short: 'Nếp nghề trong từng mái nhà thời bao cấp', img: 'tl-2',
      title: 'Nghề thủ công nuôi sống cả gia đình qua nhiều thế hệ',
      text: 'Trong giai đoạn kinh tế nông nghiệp truyền thống và thời bao cấp, đan đó là nghề phụ nhưng mang lại nguồn thu nhập thiết yếu lúc nông nhàn. Kỹ thuật chọn tre, chẻ nan, vót lạt, đan hom và hun rơm cho đó lên màu vàng nâu bền chắc được truyền tay từ ông bà sang con cháu ngay trên hiên nhà, sân gạch.' },
    { era: 'Thập niên 1990 – đầu 2000', short: 'Thời kỳ hưng thịnh của ngư cụ truyền thống', img: 'tl-3',
      title: 'Hàng trăm nghìn chiếc đó tỏa đi khắp các vùng sông nước',
      text: 'Khi hoạt động khai thác thủy sản tự nhiên còn phổ biến ở đồng bằng Bắc Bộ, sản phẩm của Thủ Sỹ được thương lái thu mua với số lượng lớn, xuất đi nhiều tỉnh thành lân cận. Cảnh sân gạch phơi kín những chùm đó vàng óng và xe chở hàng ra vào tấp nập trở thành diện mạo quen thuộc của làng nghề.' },
    { era: 'Giai đoạn 2010 – 2019', short: 'Biến chuyển đồng bãi & bước ngoặt hành chính', img: 'tl-4',
      title: 'Công năng đánh bắt thu hẹp, nghề đứng trước bài toán giữ lửa',
      text: 'Quá trình đô thị hóa và thay đổi phương thức canh tác khiến diện tích ao hồ, tôm cá tự nhiên thu hẹp, kéo theo nhu cầu dùng đó bắt cá giảm mạnh. Năm 2019, xã Thủ Sỹ sáp nhập vào xã Tân Hưng (TP. Hưng Yên); giữa nhịp sống mới, những nghệ nhân cao tuổi như cụ Lương Sơn Bạc vẫn bền bỉ giữ từng công đoạn thủ công để nghề không mai một.' },
    { era: 'Từ năm 2020 đến nay', short: 'Tái sinh thành sản phẩm trang trí và du lịch trải nghiệm', img: 'tl-5',
      title: 'Chiếc đó bước vào kiến trúc đương đại và du lịch làng nghề',
      text: 'Từ một ngư cụ đồng ruộng, chiếc đó Thủ Sỹ được sáng tạo thành đèn trang trí, đồ decor nội thất cho nhà hàng, homestay, không gian triển lãm và xuất khẩu sang nhiều thị trường nước ngoài. Làng nghề cũng trở thành điểm đến nhiếp ảnh và trải nghiệm văn hóa, mở ra sức sống mới cho di sản hơn 200 năm tuổi.' }
  ];
  const thumbs = $('#tlThumbs'), line = $('.tl-line'), fill = $('#tlFill'), detail = $('#tlDetail');
  let cur = 0;
  TL.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tl-item'; b.setAttribute('role', 'tab');
    b.innerHTML = `<figure class="notch"><img src="assets/img/${t.img}.jpg?v=2" alt="" loading="lazy"></figure>
      <b>${t.era}</b>${t.small ? `<small>${t.small}</small>` : ''}<span>${t.short}</span>`;
    b.onclick = () => show(i);
    thumbs.appendChild(b);
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'tl-dot'; d.setAttribute('aria-label', t.era);
    d.onclick = () => show(i);
    line.appendChild(d);
  });
  function placeDots() {
    const items = thumbs.children, lr = line.getBoundingClientRect();
    [...line.querySelectorAll('.tl-dot')].forEach((d, i) => {
      const r = items[i].getBoundingClientRect();
      d.style.left = (r.left - lr.left + 8) + 'px';
    });
    const r = items[cur].getBoundingClientRect();
    fill.style.width = (r.left - lr.left + 18) + 'px';
  }
  function show(i, instant) {
    cur = (i + TL.length) % TL.length;
    if (!instant && window.__toneFor) window.__toneFor(cur);
    const t = TL[cur];
    [...thumbs.children].forEach((b, k) => { b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur); });
    [...line.querySelectorAll('.tl-dot')].forEach((d, k) => d.classList.toggle('on', k === cur));
    placeDots();
    const apply = () => {
      $('#tlImg').src = `assets/img/${t.img}.jpg?v=2`; $('#tlImg').alt = t.title;
      $('#tlEra').textContent = t.era; $('#tlTitle').textContent = t.title; $('#tlText').textContent = t.text;
      $('#tlCount').textContent = `0${cur + 1}/0${TL.length}`;
      $('#tlPrev').disabled = cur === 0; $('#tlNext').disabled = cur === TL.length - 1;
      detail.classList.remove('swap');
    };
    if (instant || reduce) return apply();
    detail.classList.add('swap');
    setTimeout(apply, 380);
  }
  $('#tlPrev').onclick = () => show(cur - 1);
  $('#tlNext').onclick = () => show(cur + 1);
  show(0, true);
  addEventListener('resize', placeDots);
  addEventListener('load', placeDots);

  /* ---------- 3. Video phóng sự ---------- */
  const video = $('#video');
  const playVideo = () => {
    const url = video.dataset.video;
    if (video.classList.contains('playing')) return;
    if (/\.mp4(\?|$)/.test(url)) {
      video.classList.add('playing'); video.removeAttribute('role'); video.removeAttribute('tabindex');
      const v = document.createElement('video');
      Object.assign(v, { src: url, controls: true, playsInline: true, preload: 'auto', poster: 'assets/img/c1-thumb.jpg' });
      v.setAttribute('playsinline', ''); v.title = 'Phóng sự Vẻ đẹp nghề thủ công đan đó làng Thủ Sỹ';
      video.innerHTML = ''; video.appendChild(v); v.play().catch(() => {});
      new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }).observe(video);
    } else if (url) {
      video.innerHTML = `<iframe src="${url}${url.includes('?') ? '&' : '?'}autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Phóng sự Vẻ đẹp làng nghề thủ công"></iframe>`;
    } else {
      const s = $('.soon', video);
      if (s) s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500 });
    }
  };
  video.addEventListener('click', playVideo);
  video.addEventListener('keydown', e => { if (e.target === video && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playVideo(); } });

  /* ---------- 4. Hiện dần khi cuộn ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .05, rootMargin: '0px 0px -2% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- 5. Bản đồ cuộn – zoom (tối dần rồi sáng lại) ---------- */
  const sec = $('#ban-do'), sticky = $('.map-sticky'), box = $('#mapBox'), stage = $('#mapStage'), card = $('#mapCard'),
        markers = [...document.querySelectorAll('.mk')];
  const FOCUS = { x: 269, y: 198 }, FULLC = { x: 440, y: 500 }, FULLW = 860, FULLH = 990;
  const RED = [126, 29, 30], DARK = [20, 5, 6];
  let svgEl = null;
  fetch('assets/vn-map.svg').then(r => r.text()).then(s => { stage.innerHTML = s; svgEl = stage.querySelector('svg'); svgEl.removeAttribute('width'); svgEl.removeAttribute('height'); frame(); });

  function mapState(p) {
    const vw = innerWidth, vh = innerHeight, mobile = vw <= 860;
    const t1 = ease(clamp((p - .06) / .4));           // zoom vào
    const tOut = ease(clamp((p - .8) / .2));          // zoom ra + mờ + sáng lại
    // khung bo góc: giữa màn hình (cả nước, như trang 3 Figma) -> ô bên trái (cận cảnh)
    const w0 = mobile ? vw * .72 : Math.min(430, vw * .3), h0 = Math.min(w0 * 1.12, vh * .8);
    const start = { x: (vw - w0) / 2, y: (vh - h0) / 2, w: w0, h: h0 };
    const bw = mobile ? vw * .88 : Math.min(560, vw * .42);
    const bh = mobile ? Math.min(vh * .42, bw * 1.05) : Math.min(bw * 1.05, vh * .82);
    // desktop: bản đồ + đoạn chữ thành một cụm căn giữa, khoảng cách vừa phải
    const gap = Math.max(48, vw * .045), cw = Math.min(560, vw * .4), left = Math.max(vw * .05, (vw - bw - gap - cw) / 2);
    const fin = mobile ? { x: vw * .06, y: vh * .06, w: bw, h: bh } : { x: left, y: (vh - bh) / 2, w: bw, h: bh };
    const cardX = mobile ? null : left + bw + gap;
    const b = { x: lerp(start.x, fin.x, t1), y: lerp(start.y, fin.y, t1), w: lerp(start.w, fin.w, t1), h: lerp(start.h, fin.h, t1) };
    const s0 = Math.min(w0 * .94 / FULLW, h0 * .96 / FULLH);
    const s1 = fin.w / 100;
    let S = Math.exp(lerp(Math.log(s0), Math.log(s1), t1));
    S *= lerp(1, .35, tOut);
    const c = { x: lerp(FULLC.x, FOCUS.x, t1), y: lerp(FULLC.y, FOCUS.y, t1) };
    const dim = clamp(t1 * 1.4) * (1 - tOut);
    return { b, S, c, t1, tOut, dim, cardX, cw };
  }
  function frame() {
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const m = mapState(p);
    sticky.style.background = `rgb(${RED.map((v, i) => Math.round(lerp(v, DARK[i], m.dim))).join(',')})`;
    Object.assign(box.style, { left: m.b.x + 'px', top: m.b.y + 'px', width: m.b.w + 'px', height: m.b.h + 'px',
      borderRadius: '22px', borderColor: 'rgba(255,255,255,.85)', opacity: 1 - m.tOut,
      boxShadow: `0 0 ${60 * m.dim}px rgba(255,242,143,${.18 * m.dim})` });
    const tx = m.b.w / 2 - m.c.x * m.S, ty = m.b.h / 2 - m.c.y * m.S;
    if (svgEl) svgEl.style.setProperty('--sw', (1.1 + 2.4 * m.t1).toFixed(2));
    if (svgEl) svgEl.setAttribute('viewBox', `${(-tx / m.S).toFixed(2)} ${(-ty / m.S).toFixed(2)} ${(m.b.w / m.S).toFixed(2)} ${(m.b.h / m.S).toFixed(2)}`);
    markers.forEach(mk => {
      const x = tx + (+mk.dataset.x) * m.S, y = ty + (+mk.dataset.y) * m.S;
      mk.style.left = x + 'px'; mk.style.top = y + 'px';
      const sea = mk.classList.contains('mk-sea');
      mk.style.opacity = sea ? clamp(1 - m.t1 * 3) : clamp((m.t1 - .55) / .3) * (1 - m.tOut);
    });
    const cIn = clamp((p - .46) / .08), cOut = clamp((p - .72) / .07);
    const co = cIn * (1 - cOut);
    if (m.cardX != null) { card.style.left = m.cardX + 'px'; card.style.right = 'auto'; card.style.width = m.cw + 'px'; }
    else { card.style.left = card.style.right = card.style.width = ''; }
    card.style.opacity = co;
    card.style.pointerEvents = co > .5 ? 'auto' : 'none';
    card.style.translate = `${(1 - cIn) * 40}px ${cOut * -30}px`;
  }

  /* ---------- 6. Hiệu ứng theo cuộn cho từng phần ---------- */
  const scrubs = [...document.querySelectorAll('[data-scrub]')];
  function scrub() {
    const vh = innerHeight;
    scrubs.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const t = reduce ? 1 : clamp((vh * .98 - r.top) / (vh * .5));
      const e = ease(t), k = el.dataset.scrub, pr = el.hasAttribute('data-parallax');
      let tf = '', op = e, fl = 'none';
      if (k === 'left') tf = `translate3d(${-(1 - e) * 180}px,0,0)`;
      else if (k === 'right') tf = `translate3d(${(1 - e) * 180}px,0,0)`;
      else if (k === 'up') tf = `translate3d(0,${(1 - e) * 70}px,0)`;
      else if (k === 'fade') { if (!pr) tf = `scale(${1.06 - .06 * e})`; }
      else if (k === 'blur') { fl = `blur(${((1 - e) * 16).toFixed(1)}px)`; op = .15 + .85 * e; tf = `scale(${1.04 - .04 * e})`; }
      el.style.opacity = op;
      el.style.filter = fl === 'none' ? '' : (el.classList.contains('glow') && !el.classList.contains('timg') ? fl + ' url(#dd-rough)' : fl);
      if (!pr) el.style.transform = tf;
    });
  }
  document.documentElement.classList.add('js');

  /* ---------- 7. Âm thanh (WebAudio, không cần file) ---------- */
  let actx = null, soundOn = true;
  const soundBtn = $('#soundBtn');
  soundBtn.onclick = () => { soundOn = !soundOn; soundBtn.setAttribute('aria-pressed', soundOn); if (soundOn) tone(660, .06, 'triangle', .12); };
  const unlock = () => { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  function tone(freq, dur, type = 'sine', vol = .15, when = 0) {
    if (!soundOn || !actx || actx.state !== 'running') return;
    const t0 = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  // tiếng "tách" như gõ vào nan tre, mỗi thẻ một cao độ hơi khác
  window.__clickFor = i => { tone(1800 + i * 90, .035, 'square', .05); tone(900 + i * 45, .08, 'triangle', .09); };
  // mốc thời gian: trầm -> cao dần (thang ngũ cung)
  const PENTA = [196, 233.1, 261.6, 311.1, 349.2];
  window.__toneFor = i => { tone(PENTA[i], .9, 'sine', .16); tone(PENTA[i] * 2, .5, 'triangle', .05, .02); };

  /* ---------- 8. Parallax + thanh tiến độ ---------- */
  const para = [...document.querySelectorAll('[data-parallax]')];
  const bar = $('#progress');
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
      if (!reduce) para.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.transform = `translate3d(0,${(r.top) * -(+el.dataset.parallax)}px,0)`;
      });
      frame();
      scrub();
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();

/* viền chữ tiêu đề hơi sần như thiết kế Figma */
(() => {
  if (document.getElementById('dd-rough')) return;
  const d = document.createElement('div');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="dd-rough" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
  document.body.prepend(d.firstChild);
})();
