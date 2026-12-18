/* Chương 5 – Nghề xưa chạm nhịp sống mới */
(() => {
  const { $, $$ } = DD;

  /* ---------- 1. Bấm điểm đến → cuộn tới phần tương ứng ---------- */
  const pins = $$('.pinpt');
  pins.forEach((b, i) => {
    b.addEventListener('click', () => {
      const sec = document.getElementById(b.dataset.go);
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash');
      Snd.note(i + 2);
    });
  });
  // ghim rơi xuống lần lượt khi con đường vào khung nhìn; vạch kẻ đường chạy
  const road = $('#road');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    pins.forEach((p, i) => { p.style.animationDelay = (i * .25) + 's'; p.classList.add('drop'); });
    o.disconnect();
  }, { threshold: .3 }).observe(road);
  // đặt ghim đúng lên con đường
  function placePins() {
    pins.forEach(b => {
      const path = document.getElementById(b.dataset.lane), L = path.getTotalLength(), tx = +b.dataset.x * 1440;
      let lo = 0, hi = L;
      for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (path.getPointAtLength(m).x < tx) lo = m; else hi = m; }
      const pt = path.getPointAtLength(lo);
      b.style.left = (pt.x / 1440 * 100) + '%'; b.style.top = (pt.y / 720 * 100) + '%';
    });
  }
  placePins();
  const dashes = $$('.dash', road);
  let off = 0;
  (function run() { off -= .6; dashes.forEach(d => d.style.strokeDashoffset = off); requestAnimationFrame(run); })();

  /* ---------- 2. Video điểm đến 1: rời khỏi màn hình thì tạm dừng ---------- */
  const v = $('#d1Video');
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }).observe(v);

  /* ---------- 3. Bộ ảnh có nút trước / sau ---------- */
  const tr = $('#carTr'), items = $$('.it', tr);
  let ci = 0;
  function show(i) {
    ci = (i + items.length) % items.length;
    items.forEach((it, k) => it.classList.toggle('on', k === ci));
    const it = items[ci];
    tr.style.transform = `translateX(${tr.parentElement.clientWidth / 2 - (it.offsetLeft + it.offsetWidth / 2)}px)`;
    Snd.tick(ci);
  }
  tr.style.padding = '0';
  $('#carPrev').addEventListener('click', () => show(ci - 1));
  $('#carNext').addEventListener('click', () => show(ci + 1));
  items.forEach((it, k) => it.addEventListener('click', () => show(k)));
  addEventListener('resize', () => show(ci));
  addEventListener('load', () => show(ci));
  show(0);
  let sx = null;
  tr.addEventListener('pointerdown', e => sx = e.clientX);
  tr.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) show(ci + (e.clientX < sx ? 1 : -1)); sx = null; });

  /* ---------- 4. Thư ngỏ: gửi về email ---------- */
  const form = $('#letter'), btn = $('#sendBtn'), out = $('#sentMsg');
  const TO = 'chiicaa2511@gmail.com';
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const msg = (fd.get('message') || '').trim();
    if (!msg) { out.textContent = 'Bạn hãy viết đôi dòng trước khi gửi nhé.'; $('#msg').focus(); return; }
    if (fd.get('_honey')) return;
    btn.disabled = true; out.textContent = 'Đang gửi thư…';
    const data = { message: msg, _subject: 'Thư ngỏ từ website Đan Đó Thủ Sỹ', _template: 'box', _captcha: 'false' };
    fetch('https://formsubmit.co/ajax/' + TO, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(r => r.json().then(j => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!ok || String(j.success) !== 'true') throw new Error(j.message || 'failed');
        fly(); form.reset();
        out.textContent = 'Cảm ơn bạn! Lá thư đã được gửi đến những người giữ nghề.';
        [0, .1, .2].forEach((d, i) => Snd.tone([659, 784, 988][i], .35, 'triangle', .1, d));
      })
      .catch(err => {
        // Không mở ứng dụng email; giữ nguyên nội dung để người viết bấm gửi lại.
        const m = String(err && err.message || '');
        console.warn('FormSubmit:', m);
        out.textContent = /activat/i.test(m)
          ? 'Hộp thư nhận đang chờ kích hoạt nên thư chưa gửi được. Bạn thử lại sau ít phút nhé, nội dung thư vẫn được giữ nguyên.'
          : 'Thư chưa gửi được do kết nối. Bạn bấm Gửi thư lại giúp nhé, nội dung thư vẫn được giữ nguyên.';
      })
      .finally(() => { btn.disabled = false; });
  });
  function fly() {
    const r = btn.getBoundingClientRect();
    const p = document.createElement('div'); p.className = 'plane';
    p.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 12l20-9-6 18-4-7z M12 14l10-11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    p.style.left = r.left + r.width / 2 - 30 + 'px'; p.style.top = r.top - 20 + 'px';
    document.body.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${innerWidth * .4}px,${-innerHeight * .7}px) rotate(-20deg) scale(.4)`, opacity: 0 }], { duration: 1600, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => p.remove();
  }
})();
