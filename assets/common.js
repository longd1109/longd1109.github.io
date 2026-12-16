/* Đan Đó – phần dùng chung cho trang chủ và các chương 2–5 */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- Chữ hiện dần từ trái sang phải (từng từ) ---------- */
  $$('[data-words]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
    $$('.w', el).forEach((w, i) => w.style.transitionDelay = Math.min(i * 3, 220) + 'ms');
  });

  /* ---------- Hiện dần khi cuộn ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); e.target.dispatchEvent(new Event('inview')); }
  }), { threshold: 0, rootMargin: '0px 0px 6% 0px' });
  $$('.reveal,[data-words],.from-l,.from-r,.img-first,[data-count],.pop').forEach(el => io.observe(el));

  /* ---------- Đếm số ---------- */
  $$('[data-count]').forEach(el => {
    el.addEventListener('inview', () => setTimeout(() => {
      const st = el.closest('.stat'), lag = st ? [...st.parentElement.children].indexOf(st) * 300 : 0;
      setTimeout(() => {
      const to = +el.dataset.count, dur = 1600, t0 = performance.now();
      const step = now => {
        const t = clamp((now - t0) / dur);
        el.textContent = Math.round(to * ease(t));
        if (t < 1) requestAnimationFrame(step);
      };
      reduce ? (el.textContent = to) : requestAnimationFrame(step);
      }, lag);
    }, 0), { once: true });
  });

  /* ---------- Hiệu ứng theo cuộn (scrub) ---------- */
  const scrubs = $$('[data-scrub]');
  function scrub() {
    const vh = innerHeight;
    scrubs.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const t = reduce ? 1 : clamp((vh * .98 - r.top) / (vh * .5));
      const e = ease(t), k = el.dataset.scrub;
      let tf = '', op = e, fl = 'none';
      if (k === 'left') tf = `translate3d(${-(1 - e) * 180}px,0,0)`;
      else if (k === 'right') tf = `translate3d(${(1 - e) * 180}px,0,0)`;
      else if (k === 'up') tf = `translate3d(0,${(1 - e) * 70}px,0)`;
      else if (k === 'fade') tf = `scale(${1.06 - .06 * e})`;
      else if (k === 'blur') { fl = `blur(${((1 - e) * 16).toFixed(1)}px)`; op = .15 + .85 * e; tf = `scale(${1.04 - .04 * e})`; }
      el.style.opacity = op; el.style.filter = fl === 'none' ? '' : (el.classList.contains('glow') && !el.classList.contains('timg') ? fl + ' url(#dd-rough)' : fl); el.style.transform = tf;
    });
  }

  /* ---------- Âm thanh (WebAudio, không cần file) ---------- */
  let actx = null, soundOn = localStorage.getItem('dando-sound') !== 'off';
  const unlock = () => { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  function tone(freq, dur, type = 'sine', vol = .15, when = 0) {
    if (!soundOn || !actx || actx.state !== 'running') return;
    const t0 = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  const PENTA = [196, 233.1, 261.6, 311.1, 349.2, 392, 466.2, 523.3, 622.3, 698.5];
  const Snd = window.Snd = {
    tone,
    tick: i => { tone(1800 + i * 90, .035, 'square', .05); tone(900 + i * 45, .08, 'triangle', .09); },
    note: i => { const f = PENTA[i % PENTA.length]; tone(f, .9, 'sine', .16); tone(f * 2, .5, 'triangle', .05, .02); },
    whoosh: () => { tone(220, .35, 'sine', .08); tone(330, .3, 'sine', .05, .05); },
    get on() { return soundOn; }
  };
  const btn = $('#soundBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', soundOn);
    btn.onclick = () => { soundOn = !soundOn; localStorage.setItem('dando-sound', soundOn ? 'on' : 'off'); btn.setAttribute('aria-pressed', soundOn); if (soundOn) tone(660, .06, 'triangle', .12); };
  }
  $$('a,button,.clicky').forEach((el, i) => el.addEventListener('click', () => Snd.tick(i % 6)));

  /* ---------- Parallax + thanh tiến độ ---------- */
  const para = $$('[data-parallax]');
  const bar = $('#progress');
  const hooks = window.__scrollHooks = [];
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      if (bar) bar.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
      if (!reduce) para.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.transform = `translate3d(0,${r.top * -(+el.dataset.parallax)}px,0)`;
      });
      scrub();
      hooks.forEach(f => f());
      ticking = false;
    });
  }
  window.__onScroll = onScroll;
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('load', onScroll);
  onScroll();

  /* ---------- YouTube API (nạp khi cần) ---------- */
  let ytReady = null;
  window.loadYT = () => ytReady || (ytReady = new Promise(res => {
    if (window.YT && YT.Player) return res(YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  }));

  // Cổng cử chỉ con lăn / touchpad: mỗi cú vuốt (kể cả đuôi quán tính dài của touchpad Mac) chỉ tính là MỘT lần.
  // Trả về true khi sự kiện này mở đầu một cú vuốt mới.
  function wheelGate() {
    let last = 0, startAt = -1e9, hist = [];
    return e => {
      const now = performance.now(), ad = Math.abs(e.deltaY), gap = now - last; last = now;
      let fresh = false;
      if (gap > 300) { fresh = true; hist = []; }
      else if (hist.length > 3 && now - startAt > 600) {
        const avg = hist.reduce((a, b) => a + b, 0) / hist.length;
        if (ad > avg * 2.5 && ad > 24) fresh = true;          // cú vuốt mới chen vào giữa đuôi quán tính
      }
      hist.push(ad); if (hist.length > 6) hist.shift();
      if (fresh) startAt = now;
      return fresh;
    };
  }
  window.DD = { $, $$, clamp, ease, reduce, wheelGate };
})();

/* viền chữ tiêu đề hơi sần như thiết kế Figma */
(() => {
  if (document.getElementById('dd-rough')) return;
  const d = document.createElement('div');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="dd-rough" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
  document.body.prepend(d.firstChild);
})();
