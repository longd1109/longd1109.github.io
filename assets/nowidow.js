/* Tránh 1 chữ lẻ ở dòng cuối đoạn văn: nối 2 khoảng trắng cuối bằng dấu cách không ngắt,
   để dòng cuối luôn có ít nhất 3 tiếng (cỡ chữ mỗi máy khác nhau vẫn đẹp). */
(() => {
  const SEL = 'p, li, figcaption, blockquote, dd, h3, h4, button, .ticket, .badge, .cap, cite';
  const fix = el => {
    if (el.dataset.nw || (el.textContent || '').trim().split(/\s+/).length < (el.matches('p, li, figcaption, blockquote, dd') ? 8 : 4)) return;
    el.dataset.nw = '1';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    let left = 2, seenWord = false;
    for (let i = nodes.length - 1; i >= 0 && left > 0; i--) {
      const n = nodes[i]; let t = n.nodeValue;
      for (let j = t.length - 1; j >= 0 && left > 0; j--) {
        if (t[j] === ' ' || t[j] === '\n' || t[j] === '\t') {
          if (!seenWord) continue;                 // khoảng trắng ở cuối đoạn
          let k = j; while (k > 0 && /\s/.test(t[k - 1])) k--;
          t = t.slice(0, k) + ' ' + t.slice(j + 1); j = k; left--;
        } else seenWord = true;
      }
      n.nodeValue = t;
    }
  };
  const run = root => (root.querySelectorAll ? root.querySelectorAll(SEL) : []).forEach(fix);
  const go = () => {
    run(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 3) { const pe = n.parentElement && n.parentElement.closest(SEL); if (pe) { delete pe.dataset.nw; fix(pe); } return; }
      if (n.nodeType !== 1) return;
      if (n.matches(SEL)) fix(n); run(n);
    }))).observe(document.body, { childList: true, subtree: true });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
