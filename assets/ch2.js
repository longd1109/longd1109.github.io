/* Chương 2 – Nghệ nhân Lương Sơn Bạc */
(() => {
  const { $, $$, clamp } = DD;

  /* ---------- 1. Video phóng sự + các mốc nội dung sáng theo thời gian ---------- */
  const vbox = $('#vbox'), segs = $$('.seg');
  let player = null, pending = 0, poll = 0;
  function markSeg(t) {
    segs.forEach((s, i) => {
      const a = +s.dataset.a, b = +s.dataset.b, on = t >= a && t < b;
      if (on && !s.classList.contains('on')) Snd.note(i);
      s.classList.toggle('on', on);
      s.querySelector('.bar').style.width = (clamp((t - a) / (b - a)) * 100) + '%';
    });
  }
  function startVideo(at = 0) {
    vbox.classList.add('playing');
    if (player && player.seekTo) { player.seekTo(at, true); player.playVideo(); return; }
    pending = at;
    if (player) return;
    player = 'loading';
    loadYT().then(YT => {
      player = new YT.Player('ytMain', {
        videoId: vbox.dataset.yt,
        playerVars: { autoplay: 1, start: Math.floor(pending), rel: 0, playsinline: 1, modestbranding: 1 },
        events: {
          onReady: e => { player = e.target; if (pending) player.seekTo(pending, true); player.playVideo(); },
        }
      });
      clearInterval(poll);
      poll = setInterval(() => { if (player && player.getCurrentTime) markSeg(player.getCurrentTime()); }, 250);
    });
  }
  vbox.addEventListener('click', () => startVideo(0));
  vbox.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startVideo(0); } });
  segs.forEach(s => s.addEventListener('click', () => { markSeg(+s.dataset.a); startVideo(+s.dataset.a); }));

  /* ---------- 2. Sợi chỉ nối các mốc, dài dần khi cuộn ---------- */
  const life = $('#lifeline'), path = $('#threadPath'), svg = $('#thread');
  let len = 0;
  function buildThread() {
    const R = life.getBoundingClientRect(), W = R.width, H = R.height;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pts = $$('.mile', life).map((m, i) => {
      const r = m.querySelector('.card').getBoundingClientRect();
      const left = i % 2 === 1; // mốc ở bên trái → chỉ đi qua mép phải thẻ
      return { x: (left ? r.right + 30 : r.left - 260) - R.left, y: r.top - R.top + r.height * .5 };
    });
    let d = `M ${-W * .25} ${pts[0].y - 140}`;
    let prev = { x: -W * .25, y: pts[0].y - 140 };
    pts.forEach((p, i) => {
      const out = i % 2 === 0 ? W * 1.02 : -W * .02;
      d += ` C ${prev.x + (p.x - prev.x) * .6} ${prev.y}, ${p.x - 40} ${p.y - 60}, ${p.x} ${p.y}`;
      d += ` S ${out} ${p.y + 40}, ${(p.x + out) / 2} ${p.y + 120}`;
      prev = { x: (p.x + out) / 2, y: p.y + 120 };
    });
    d += ` S ${-W * .2} ${H - 60}, ${-W * .3} ${H}`;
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
    ['c2-s10.jpg', 'Cụ vẫn đan đó mỗi ngày, lặng lẽ và bền bỉ. Nhưng mai này, khi đôi tay cụ không còn làm nổi nữa, ai sẽ là người tiếp tục giữ lửa cho những chiếc đó của làng Thủ Sỹ ấy vẫn là câu hỏi đang bỏ ngỏ…']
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
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .35 });
  sts.forEach(s => sio.observe(s));
  let lastActive = -1;
  __scrollHooks.push(() => {
    const r = story.getBoundingClientRect();
    const show = r.top < innerHeight * .5 && r.bottom > innerHeight * .5;
    dots.classList.toggle('show', show);
    let a = 0;
    sts.forEach((s, k) => { if (s.getBoundingClientRect().top <= innerHeight * .4) a = k; });
    if (a !== lastActive && show) { lastActive = a; Snd.note(a); }
    ds.forEach((d, k) => d.classList.toggle('on', k === a));
  });
  // ảnh đứng (dọc) ngồi giữa khung
  // các .st dính lần lượt → ảnh sau trượt lên che ảnh trước như lật trang

  /* ---------- 4. Nghe lời cụ Bạc dặn dò ---------- */
  const wave = $('#wave'), btn = $('#listenBtn'), note = $('#listenNote');
  const HS = [10, 22, 14, 30, 18, 40, 26, 48, 34, 44, 28, 38, 20, 30, 12, 24, 10];
  HS.forEach((h, i) => { const b = document.createElement('i'); b.style.setProperty('--h', h); b.style.setProperty('--i', i); wave.appendChild(b); });
  let audio = null, ytA = null, playing = false, stopT = 0;
  const setPlaying = on => { playing = on; wave.classList.toggle('play', on); btn.classList.toggle('playing', on); btn.textContent = on ? 'Đang phát lời cụ Bạc… (bấm để dừng)' : 'Nghe lời cụ Bạc dặn dò'; };
  function playYT() {
    const a = +btn.dataset.a, b = +btn.dataset.b;
    if (ytA && ytA.seekTo) { ytA.seekTo(a, true); ytA.unMute(); ytA.playVideo(); setPlaying(true); }
    else loadYT().then(YT => {
      ytA = new YT.Player('ytAudio', {
        width: 1, height: 1, videoId: btn.dataset.yt,
        playerVars: { autoplay: 1, start: a, end: b, playsinline: 1, controls: 0 },
        events: {
          onReady: e => { ytA = e.target; ytA.seekTo(a, true); ytA.playVideo(); setPlaying(true); },
          onStateChange: e => { if (e.data === 0 || e.data === 2) setPlaying(false); }
        }
      });
    });
    clearTimeout(stopT); stopT = setTimeout(() => { if (ytA && ytA.pauseVideo) ytA.pauseVideo(); setPlaying(false); }, (b - a) * 1000 + 2500);
    note.textContent = 'Âm thanh trích từ phóng sự “Một đời giữ nghề”.';
  }
  btn.addEventListener('click', () => {
    if (player && player.pauseVideo) player.pauseVideo();
    if (playing) { if (audio) audio.pause(); if (ytA && ytA.pauseVideo) ytA.pauseVideo(); setPlaying(false); return; }
    if (audio) { audio.currentTime = 0; audio.play(); setPlaying(true); return; }
    const src = btn.dataset.audio;
    fetch(src, { method: 'HEAD' }).then(r => {
      if (!r.ok) throw 0;
      audio = new Audio(src); audio.onended = () => setPlaying(false); audio.onpause = () => setPlaying(false);
      audio.play(); setPlaying(true);
    }).catch(playYT);
  });
})();
