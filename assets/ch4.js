/* Chương 4 – Những bàn tay giữ nghề */
(() => {
  const { $, $$, clamp, reduce } = DD;
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  /* ---------- 1. Chân dung: mỗi lần cuộn hiện một nhân vật ---------- */
  const cast = $('#cast'), people = $$('.person', cast), stepTxt = $('#castStep');
  const NAMES = ['Bà cụ đeo khăn', 'Bà cụ tóc trắng', 'Ông cụ tóc trắng', 'Bác gái tóc đen'];
  let shown = -1;
  function castFrame() {
    const p = prog(cast);
    const n = reduce ? 4 : Math.min(4, Math.floor(p * 5.2));
    if (n !== shown) {
      people.forEach((el, i) => el.classList.toggle('on', i < n));

      shown = n;
      stepTxt.textContent = n === 0 ? 'Cuộn để gặp từng người thợ' : n < 4 ? `${n} / 4` : 'Những bàn tay giữ nghề làng Thủ Sỹ';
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
  $$('img', track).forEach(im => im.addEventListener('load', () => { hsIdx = -1; hsFrame(); }));

  /* ---------- 3. Sự gắn kết: nền mờ + tối dần, bà cụ vẫn rõ, một dòng chữ hiện lên ---------- */
  const bond = $('#bond'), bg = $('#bondBg'), dim = $('#bondDim'), line = $('#bondLine');
  function bondFrame() {
    const p = prog(bond);
    const k = reduce ? 1 : clamp((p - .08) / .42);
    bg.style.filter = `blur(${(k * 14).toFixed(1)}px)`;
    dim.style.opacity = (k * .68).toFixed(3);
    line.classList.toggle('on', k > .55);
  }

  /* ---------- 4. Giữa tiếp nối và đổi thay: ảnh chuyển mờ đen nhẹ, chữ cuộn dọc ---------- */
  const imgs = $$('.sc-bg img'), steps = $$('.sc-step'), dark = $('#scDark');
  let cur = 0;
  function scFrame() {
    let a = 0;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .6) a = i; });
    if (a === cur) return;
    imgs.forEach((im, i) => { im.classList.toggle('prev', i === cur); im.classList.toggle('on', i === a); });
    cur = a;
    dark.classList.remove('dip'); void dark.offsetWidth; dark.classList.add('dip');
  }

  __scrollHooks.push(castFrame, hsFrame, bondFrame, scFrame);
  __onScroll();
})();
