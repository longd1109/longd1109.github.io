/* Chương 4 – Những bàn tay giữ nghề */
(() => {
  const { $, $$, clamp, reduce } = DD;
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  /* ---------- 1. Chân dung: mỗi lần cuộn hiện một nhân vật ---------- */
  const cast = $('#cast'), people = $$('.person', cast);
  const NAMES = ['Bà cụ đeo khăn', 'Bà cụ tóc trắng', 'Ông cụ tóc trắng', 'Bác gái tóc đen'];
  let shown = -1;
  function castFrame() {
    const p = prog(cast);
    const n = reduce ? 4 : Math.min(4, Math.floor(p * 5.2));
    if (n !== shown) {
      people.forEach((el, i) => el.classList.toggle('on', i < n));

      shown = n;
    }
  }

  /* ---------- 2. Bộ ảnh cuộn ngang: mỗi nấc cuộn một ảnh ---------- */
  const hs = $('#hs'), track = $('#hsTrack'), figs = $$('figure', track), cnt = $('#hsCount');
  hs.style.height = (figs.length * 70 + 100) + 'vh';
  let hsIdx = -1;
  function hsFrame() {
    const p = prog(hs);
    const i = Math.round(p * (figs.length - 1));
    if (i === hsIdx) return;
    hsIdx = i;
    const f = figs[i], vw = track.parentElement.clientWidth;
    track.style.transform = `translate3d(${vw / 2 - (f.offsetLeft + f.offsetWidth / 2)}px,0,0)`;
    figs.forEach((el, k) => { el.style.opacity = k === i ? 1 : .45; el.style.transform = k === i ? 'scale(1)' : 'scale(.92)'; el.style.transition = 'opacity .6s, transform .8s'; });
    cnt.innerHTML = `${String(i + 1).padStart(2, '0')} <small>/ ${String(figs.length).padStart(2, '0')}</small>`;

  }
  addEventListener('resize', () => { hsIdx = -1; hsFrame(); });
  // con lăn / touchpad: mỗi cú vuốt chỉ sang MỘT ảnh (không trôi 2–3 ảnh vì quán tính)
  const hsGate = DD.wheelGate();
  let hsLastGo = 0, hsWas = false, hsI = 0;
  const hsOn = () => { const r = hs.getBoundingClientRect(); return r.top <= 2 && r.bottom >= innerHeight - 2; };
  const hsY = i => hs.getBoundingClientRect().top + scrollY + i / (figs.length - 1) * (hs.offsetHeight - innerHeight);
  hs.addEventListener('wheel', e => {
    const now = performance.now(), dir = Math.sign(e.deltaY), fresh = hsGate(e), on = hsOn(), n = figs.length;
    if (!on || !dir) { hsWas = on; return; }
    if (!hsWas) { hsWas = true; hsI = Math.round(prog(hs) * (n - 1)); if (!fresh) hsLastGo = now; }
    if ((dir < 0 && hsI === 0) || (dir > 0 && hsI === n - 1)) {
      if (fresh && now - hsLastGo > 500) return;
      e.preventDefault(); return;
    }
    e.preventDefault();
    if (fresh && now - hsLastGo > 500) { hsI += dir; hsLastGo = now; scrollTo({ top: hsY(hsI), behavior: 'instant' }); }
  }, { passive: false });
  $$('img', track).forEach(im => im.addEventListener('load', () => { hsIdx = -1; hsFrame(); }));

  /* ---------- 3. Sự gắn kết: nền mờ + tối dần, bà cụ vẫn rõ, một dòng chữ hiện lên ---------- */
  const bond = $('#bond'), bg = $('#bondBg'), dim = $('#bondDim'), media = $('.bond-media', bond),
    shade = $('#bondShade'), qparts = $$('#bondLine > *');
  const ease = t => t * t * (3 - 2 * t), seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  let bTarget = 0, bCur = -1, bRaf = 0;
  function bondPaint() {
    bCur = bCur < 0 ? bTarget : bCur + (bTarget - bCur) * .09;
    if (Math.abs(bTarget - bCur) < .001) bCur = bTarget;
    const p = bCur, e = ease(p);
    bg.style.filter = `blur(${(e * 16).toFixed(1)}px) brightness(${(1 - e * .35).toFixed(3)})`;
    dim.style.opacity = (e * .35).toFixed(3);
    shade.style.opacity = seg(p, .1, .7).toFixed(3);
    media.style.transform = `scale(${(1 + e * .03).toFixed(4)})`;
    const win = [[.12, .35, 8], [.22, .62, 18], [.5, .75, 8], [.68, .98, 10]];
    qparts.forEach((el, i) => {
      const [a, b, dy] = win[Math.min(i, win.length - 1)], k = seg(p, a, b);
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateY(${((1 - k) * dy).toFixed(1)}px)`;
      el.style.filter = k > .99 ? 'none' : `blur(${((1 - k) * 6).toFixed(1)}px)`;
    });
    bRaf = bCur !== bTarget ? requestAnimationFrame(bondPaint) : 0;
  }
  function bondFrame() {
    bTarget = reduce ? 1 : clamp((prog(bond) - .05) / .6);
    if (!bRaf) bRaf = requestAnimationFrame(bondPaint);
  }

  /* ---------- 4. Giữa tiếp nối và đổi thay: ảnh chuyển mờ đen nhẹ, chữ cuộn dọc ---------- */
  const imgs = $$('.sc-bg img'), steps = $$('.sc-step'), dark = $('#scDark');
  let scKey = '';
  function scFrame() {
    const H = innerHeight;
    // vị trí liên tục: i + t (t chạy 0→1 khi khung chữ kế tiếp đi từ đáy lên giữa màn hình)
    let f = 0;
    for (let i = 1; i < steps.length; i++) {
      const t = clamp((H * .95 - steps[i].getBoundingClientRect().top) / (H * .55));
      if (t <= 0) break;
      f = i - 1 + t;
    }
    if (reduce) f = Math.round(f);
    const i = Math.min(imgs.length - 1, Math.floor(f)), t = f - i;
    const key = f.toFixed(3);
    if (key === scKey) return;
    scKey = key;
    imgs.forEach((im, k) => {
      const o = k === i ? 1 : k === i + 1 ? t : 0;
      im.style.opacity = o.toFixed(3);
      im.style.zIndex = k === i + 1 ? 2 : k === i ? 1 : 0;
      im.style.transform = `scale(${(1.06 - .06 * Math.min(1, Math.max(0, f - k + 1) / 1.6)).toFixed(4)})`;
    });
    dark.style.opacity = (.18 + .22 * Math.sin(Math.PI * t)).toFixed(3);
  }

  __scrollHooks.push(castFrame, hsFrame, bondFrame, scFrame);
  __onScroll();
})();
