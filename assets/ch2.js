/* Chương 2 – Nghệ nhân Lương Sơn Bạc */
(() => {
  const { $, $$, clamp } = DD;

  /* ---------- 1. Video phóng sự + các mốc nội dung sáng theo thời gian ---------- */
  const vbox = $('#vbox'), segs = $$('.seg'), player = $('#vMain');
  function markSeg(t) {
    segs.forEach((s, i) => {
      const a = +s.dataset.a, b = +s.dataset.b, on = t >= a && t < b;
      // (bỏ âm thanh khi cuộn)
      s.classList.toggle('on', on);
      s.querySelector('.bar').style.width = (clamp((t - a) / (b - a)) * 100) + '%';
    });
  }
  player.addEventListener('timeupdate', () => markSeg(player.currentTime));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !player.paused) player.pause(); }).observe(vbox);
  player.addEventListener('seeked', () => markSeg(player.currentTime));
  function startVideo(at) {
    vbox.classList.add('playing'); vbox.removeAttribute('role'); vbox.removeAttribute('tabindex');
    if (player.preload === 'none') player.preload = 'auto';
    const go = () => { if (at != null) player.currentTime = at; player.play().catch(() => {}); };
    if (player.readyState >= 1) go(); else { player.addEventListener('loadedmetadata', go, { once: true }); player.load(); }
  }
  vbox.querySelector('.cover').addEventListener('click', () => startVideo(0));
  vbox.addEventListener('keydown', e => { if (e.target !== vbox) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startVideo(0); } });
  segs.forEach(s => s.addEventListener('click', () => { markSeg(+s.dataset.a); startVideo(+s.dataset.a); }));

  /* ---------- 2. Sợi chỉ nối các mốc, dài dần khi cuộn ---------- */
  const life = $('#lifeline'), path = $('#threadPath'), svg = $('#thread');
  let len = 0;
  function buildThread() {
    const R = life.getBoundingClientRect(), W = R.width, H = R.height;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rel = r => ({ l: r.left - R.left, r: r.right - R.left, t: r.top - R.top, b: r.bottom - R.top, w: r.width, h: r.height });
    // Mốc lẻ (1,3) ở bên trái: chỉ chạy ngang xuyên qua mốc. Mốc chẵn (2,4) ở giữa: chỉ rơi xuống từ trên thẻ chữ, thoát ra bên trái ảnh.
    const ms = $$('.mile', life).map((m, i) => {
      const pic = rel(m.querySelector('.pic').getBoundingClientRect()), card = rel(m.querySelector('.card').getBoundingClientRect());
      if (i % 2 === 0) { const y = card.t + card.h * .5; return { E: [pic.l, y], X: [card.r, y], left: true }; }
      return { E: [card.l + card.w * .86, card.t - 8], X: [pic.l, pic.t + pic.h * .72], left: false };
    });
    const f = n => Math.round(n);
    const P = a => f(a[0]) + ' ' + f(a[1]);
    let [E0x, E0y] = ms[0].E;
    let d = `M ${f(-W * .04)} ${f(E0y + 30)} C ${f(W * .02)} ${f(E0y)}, ${f(E0x - 60)} ${f(E0y)}, ${P(ms[0].E)}`;
    ms.forEach((m, i) => {
      d += m.left ? ` L ${P(m.X)}` : ` C ${f(m.E[0])} ${f(m.E[1] + 80)}, ${f(m.X[0] + 80)} ${f(m.X[1])}, ${P(m.X)}`;
      const n = ms[i + 1], [x, y] = m.X;
      if (!n) { d += ` C ${f(x - W * .2)} ${f(y + 40)}, ${f(W * .06)} ${f(H - 40)}, ${f(-W * .05)} ${f(H)}`; return; }
      const [ex, ey] = n.E;
      if (m.left) d += ` C ${f(x + (ex - x) * 1.15)} ${f(y)}, ${f(ex + 20)} ${f(ey - (ey - y) * .55)}, ${f(ex)} ${f(ey)}`;
      else d += ` C ${f(x * .35)} ${f(y + (ey - y) * .35)}, ${f(-W * .09)} ${f(ey)}, ${f(ex)} ${f(ey)}`;
    });
    path.setAttribute('d', d);
    len = path.getTotalLength();
    path.style.strokeDasharray = len;
    drawThread();
  }
  function drawThread() {
    if (!len) return;
    const r = life.getBoundingClientRect();
    const p = clamp((innerHeight * .75 - r.top) / r.height);
    path.style.strokeDashoffset = len * (1 - p);
  }
  addEventListener('load', buildThread);
  addEventListener('resize', () => { clearTimeout(buildThread.t); buildThread.t = setTimeout(buildThread, 200); });
  setTimeout(buildThread, 300);
  __scrollHooks.push(drawThread);

  /* ---------- 3. Bộ ảnh: trình chiếu + truyện ảnh bên dưới ---------- */
  const STORY = [
    ['c2-s1.jpg', 'Cụ Lương Sơn Bạc (88 tuổi) vẫn đang miệt mài với nghề đan đó thủ công truyền thống tại thôn Tất Viên, xã Thủ Sỹ, tỉnh Hưng Yên. Công việc gắn bó với cụ suốt hơn 80 năm qua.'],
    ['c2-s2.jpg', 'Tre, nan và đồ nghề nằm đúng chỗ quen của cụ Bạc bên hiên nhà, nơi mỗi chiếc đó được cụ tỉ mẩn hoàn thành từ nan tre đầu tiên đến phần hom cuối cùng.'],
    ['c2-s3.jpg', 'Đôi tay nhăn nheo, chai sần của cụ Bạc vẫn thoăn thoắt chẻ tre, vót nan và cài từng mối đan, những thao tác ấy thành kỹ năng thuần thục của cụ.'],
    ['c2-s4.jpg', 'Muốn thành chiếc đó hoàn chỉnh, từng bó nan tre phải trải qua bước hun khói đầy vất vả. Dù nhọc công, cụ vẫn giữ nguyên mọi công đoạn để sản phẩm luôn bền và đẹp nhất.'],
    ['c2-s5.jpg', 'Mỗi chiếc đó xong là một ngày công của cụ.', 'tall'],
    ['c2-s6.jpg', 'Giữa những chiếc đó chất đầy sân, cụ dành chút thời gian cuối ngày cho chú gà của mình. Một thú vui rất đỗi giản dị của cụ.'],
    ['c2-s7.jpg', 'Chiếc xe đạp bên hiên như một mốc thời gian sống động về những buổi chợ sớm của một thời đã qua.', 'tall'],
    ['c2-s8.jpg', 'Vài năm trở lại đây, nhà cụ đón thêm khách ghé thăm để trải nghiệm nghề thủ công và mua đó về trang trí.'],
    ['c2-s9.jpg', 'Ở thôn Tất Viên, những người bám trụ với nghề đan đó chủ yếu là các ông, các bà lớn tuổi. Cụ Bạc và các ông bà trong thôn cùng nhau giữ nếp đan đó, giữ nghề nối dài ngày này qua ngày khác.'],
    ['c2-s10b.jpg', 'Cụ vẫn đan đó mỗi ngày, lặng lẽ và bền bỉ. Nhưng mai này, khi đôi tay cụ không còn làm nổi nữa, ai sẽ là người tiếp tục giữ lửa cho những chiếc đó của làng Thủ Sỹ ấy vẫn là câu hỏi đang bỏ ngỏ…', 'last']
  ];
  const story = $('#story'), track = $('#sTrack'), slider = $('#slider'), dots = $('#dots');
  STORY.forEach(([src, txt, cls], i) => {
    const st = document.createElement('div');
    st.className = 'st' + (cls ? ' ' + cls : ''); st.id = 'anh-' + (i + 1);
    st.innerHTML = `<img src="assets/img/${src}" alt="" loading="lazy"><p>${txt}</p>`;
    story.appendChild(st);
    const s = document.createElement('div');
    s.className = 's'; s.innerHTML = `<img src="assets/img/${src}" alt="Ảnh ${i + 1}" loading="lazy">`;
    s.addEventListener('click', () => { if (s.classList.contains('cur')) go(i); else { setCur(i); restart(); } });
    track.appendChild(s);
    const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Ảnh ' + (i + 1));
    d.addEventListener('click', () => go(i)); dots.appendChild(d);
  });
  const sts = $$('.st', story), ss = $$('.s', track), ds = $$('button', dots);
  function go(i) { sts[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  let cur = 0, timer = 0;
  function setCur(i) {
    cur = (i + ss.length) % ss.length;
    ss.forEach((s, k) => s.classList.toggle('cur', k === cur));
    const el = ss[cur], mid = slider.clientWidth / 2;
    track.style.transform = `translateX(${mid - (el.offsetLeft + el.offsetWidth / 2)}px)`;
  }
  function restart() { clearInterval(timer); timer = setInterval(() => setCur(cur + 1), 3200); }
  setCur(0); restart();
  addEventListener('resize', () => setCur(cur));
  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', restart);
  $('#toStory').addEventListener('click', () => go(cur));

  // ảnh hiện trước, chữ sau; chấm chỉ vị trí
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: 0, rootMargin: '0px 0px -15% 0px' });
  sts.forEach(s => sio.observe(s));
  let lastActive = -1;
  __scrollHooks.push(() => {
    const r = story.getBoundingClientRect();
    const show = r.top < innerHeight * .5 && r.bottom > innerHeight * .5;
    dots.classList.toggle('show', show);
    let a = 0;
    sts.forEach((s, k) => { if (s.getBoundingClientRect().top <= innerHeight * .4) a = k; });
    if (a !== lastActive && show) { lastActive = a; }
    ds.forEach((d, k) => d.classList.toggle('on', k === a));
  });
  // ảnh đứng (dọc) ngồi giữa khung
  // các .st dính lần lượt → ảnh sau trượt lên che ảnh trước như lật trang

  /* ---------- 4. Nghe lời cụ Bạc dặn dò ---------- */
  const wave = $('#wave'), btn = $('#listenBtn'), note = $('#listenNote');
  const HS = [10, 22, 14, 30, 18, 40, 26, 48, 34, 44, 28, 38, 20, 30, 12, 24, 10];
  HS.forEach((h, i) => { const b = document.createElement('i'); b.style.setProperty('--h', h); b.style.setProperty('--i', i); wave.appendChild(b); });
  let audio = null;
  const setPlaying = on => { wave.classList.toggle('play', on); btn.classList.toggle('playing', on); btn.textContent = on ? 'Đang phát lời cụ Bạc… (bấm để dừng)' : 'Nghe lời cụ Bạc dặn dò'; };
  btn.addEventListener('click', () => {
    if (!audio) {
      audio = new Audio(btn.dataset.audio);
      audio.onplay = () => setPlaying(true);
      audio.onended = audio.onpause = () => setPlaying(false);
    }
    if (!audio.paused) { audio.pause(); return; }
    player.pause();
    audio.currentTime = 0; audio.play().catch(() => { note.textContent = 'Chưa phát được âm thanh, bạn thử bấm lại nhé.'; });
  });
})();
