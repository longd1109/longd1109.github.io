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
    ['Cái nờ 2 hom', 'card-no', 'Dáng trụ dài hoặc hơi phình nhẹ, thiết kế hai cửa hom dẫn vào khoang chứa nhằm tăng khả năng giữ thủy sản bên trong và hạn chế chui ngược ra ngoài.'],
    ['Cái chúm', 'card-chum', 'Dáng trụ thuôn hoặc hơi phình thân nhẹ, miệng thu gọn, thường được bó gọn theo từng cụm. Dùng để chứa, giữ hoặc dẫn dụ các loại thủy sản nhỏ vào thân trong quá trình đánh bắt.'],
    ['Rọ tôm', 'card-ro-tom', 'Dáng thon dài, kết cấu nan dọc và khe hở vừa phải để thoát nước, dẫn tôm chui qua hom vào khoang chứa. Phù hợp đặt ở vùng nước lặng, bờ cỏ hay ao đầm.'],
    ['Rọ rô', 'card-ro-ro', 'Dáng thuôn dài, phần nan đan dọc rõ nét và miệng hom to ra phù hợp với dáng bơi lội của cá rô. Thường dùng để bẫy/giữ cá khi mực nước thay đổi hoặc dòng nước di chuyển.'],
    ['Cái giỏ', 'card-gio', 'Vật dụng đan nan dùng để đựng, chứa cá tôm sau khi bắt được hoặc mang theo khi ra đồng, ra sông. Giỏ thường có quai xách hoặc dây đeo, dáng gọn gàng để tiện di chuyển và giữ thủy sản tươi sống.'],
    ['Rọ cua', 'card-ro-cua', 'Dáng trụ tròn, hơi bầu gọn, nan đan dày và chắc để chịu lực và chống va đập tốt. Cửa hom dẫn vào khoang giúp giữ cua bên trong hiệu quả.']
  ];
  const cards = $('#cards');
  TOOLS.forEach(([name, img, desc], i) => {
    const c = document.createElement('div');
    c.className = 'card' + (i === 0 ? ' on' : '');
    c.tabIndex = 0;
    c.setAttribute('role', 'listitem');
    c.setAttribute('aria-label', name);
    c.innerHTML = `<img src="assets/img/${img}.jpg" alt="${name}" loading="lazy">
      <div class="tab"><b>${name}</b></div>
      <div class="face"><h4>${name}</h4><p>${desc}</p></div>`;
    const open = () => { cards.querySelectorAll('.card').forEach(x => x.classList.toggle('on', x === c)); };
    c.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) open(); });
    c.addEventListener('click', open);
    c.addEventListener('focus', open);
    cards.appendChild(c);
  });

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
    b.innerHTML = `<figure class="notch"><img src="assets/img/${t.img}.jpg" alt="" loading="lazy"></figure>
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
    const t = TL[cur];
    [...thumbs.children].forEach((b, k) => { b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur); });
    [...line.querySelectorAll('.tl-dot')].forEach((d, k) => d.classList.toggle('on', k === cur));
    placeDots();
    const apply = () => {
      $('#tlImg').src = `assets/img/${t.img}.jpg`; $('#tlImg').alt = t.title;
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
  video.addEventListener('click', () => {
    const url = video.dataset.video;
    if (url) {
      video.innerHTML = `<iframe src="${url}${url.includes('?') ? '&' : '?'}autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Phóng sự Vẻ đẹp làng nghề thủ công"></iframe>`;
    } else {
      const s = $('.soon', video);
      s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500 });
    }
  });

  /* ---------- 4. Hiện dần khi cuộn ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- 5. Bản đồ cuộn – zoom ---------- */
  const sec = $('#ban-do'), box = $('#mapBox'), stage = $('#mapStage'), card = $('#mapCard'),
        intro = $('#mapIntro'), markers = [...document.querySelectorAll('.mk')];
  const MW = 923, MH = 990, FOCUS = { x: 262, y: 194 }, FULLC = { x: 470, y: 500 };
  let svgEl = null;
  fetch('assets/vn-map.svg').then(r => r.text()).then(s => { stage.innerHTML = s; svgEl = stage.querySelector('svg'); svgEl.removeAttribute('width'); svgEl.removeAttribute('height'); frame(); });

  function mapState(p) {
    const vw = innerWidth, vh = innerHeight, mobile = vw <= 860;
    const t1 = ease(clamp((p - .1) / .38));          // zoom vào
    const tOut = ease(clamp((p - .8) / .2));          // zoom ra + mờ
    // khung bản đồ: toàn màn hình -> ô bên trái (như thiết kế)
    const full = { x: 0, y: 0, w: vw, h: vh };
    const bw = mobile ? vw * .88 : Math.min(560, vw * .42);
    const bh = mobile ? vh * .36 : bw * .9;
    const fin = mobile ? { x: vw * .06, y: vh * .06, w: bw, h: bh } : { x: vw * .07, y: (vh - bh) / 2, w: bw, h: bh };
    const b = { x: lerp(full.x, fin.x, t1), y: lerp(full.y, fin.y, t1), w: lerp(full.w, fin.w, t1), h: lerp(full.h, fin.h, t1) };
    // tỉ lệ: cả nước -> cận cảnh Hưng Yên (nhân theo log để mượt)
    const s0 = Math.min(vw * (mobile ? .95 : .62) / MW, vh * .92 / MH);
    const s1 = fin.w / 150;
    let S = Math.exp(lerp(Math.log(s0), Math.log(s1), t1));
    S *= lerp(1, .35, tOut);
    const c = { x: lerp(FULLC.x, FOCUS.x, t1), y: lerp(FULLC.y, FOCUS.y, t1) };
    // ở toàn cảnh, đặt bản đồ lệch phải để chừa chỗ cho tiêu đề
    const offX = mobile ? 0 : lerp(vw * .14, 0, t1);
    return { b, S, c, offX, t1, tOut, p };
  }
  function frame() {
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const m = mapState(p);
    Object.assign(box.style, { left: m.b.x + 'px', top: m.b.y + 'px', width: m.b.w + 'px', height: m.b.h + 'px',
      borderRadius: (22 * m.t1) + 'px', borderColor: `rgba(255,255,255,${.85 * m.t1})`,
      background: `rgba(126,29,30,${m.t1})`, opacity: 1 - m.tOut });
    const tx = m.b.w / 2 + m.offX - m.c.x * m.S, ty = m.b.h / 2 - m.c.y * m.S;
    if (svgEl) svgEl.setAttribute('viewBox', `${(-tx / m.S).toFixed(2)} ${(-ty / m.S).toFixed(2)} ${(m.b.w / m.S).toFixed(2)} ${(m.b.h / m.S).toFixed(2)}`);
    markers.forEach(mk => {
      const x = tx + (+mk.dataset.x) * m.S, y = ty + (+mk.dataset.y) * m.S;
      mk.style.left = x + 'px'; mk.style.top = y + 'px';
      const sea = mk.classList.contains('mk-sea');
      mk.style.opacity = sea ? clamp(1 - m.t1 * 3) : clamp((m.t1 - .55) / .3) * (1 - m.tOut);
    });
    intro.style.opacity = clamp(1 - m.t1 * 3);
    const cIn = clamp((p - .46) / .08), cOut = clamp((p - .72) / .07);
    const co = cIn * (1 - cOut);
    card.style.opacity = co;
    card.style.pointerEvents = co > .5 ? 'auto' : 'none';
    card.style.translate = `${(1 - cIn) * 40 - cOut * 0}px ${cOut * -30}px`;
  }

  /* ---------- 6. Parallax + thanh tiến độ ---------- */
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
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
