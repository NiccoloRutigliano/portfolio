// Motion layer shared by every page. Everything here is skipped with prefers-reduced-motion.
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// 1. Entrance: the first frame draws itself (outline, handles), then its content fills from the top.
const first = document.querySelector('[data-intro]');
const finishIntro = () => { root.classList.remove('intro'); root.classList.add('intro-done'); first && first.querySelector('.fd') && setTimeout(() => first.querySelector('.fd')?.remove(), 700); };
if (first && !RM && root.classList.contains('intro')) {
  const fd = document.createElement('div'); fd.className = 'fd'; fd.setAttribute('aria-hidden', 'true');
  fd.innerHTML = '<svg preserveAspectRatio="none"><rect x="0.75" y="0.75" fill="none"/></svg><i></i><i></i><i></i><i></i>';
  first.appendChild(fd);
  const r = first.getBoundingClientRect(), svg = fd.querySelector('svg'), rect = fd.querySelector('rect');
  svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  rect.setAttribute('width', r.width - 1.5); rect.setAttribute('height', r.height - 1.5);
  const len = 2 * (r.width + r.height); rect.style.strokeDasharray = len; rect.style.strokeDashoffset = len;
  requestAnimationFrame(() => requestAnimationFrame(() => { root.classList.add('intro-go'); }));
  const t = setTimeout(finishIntro, 1500);
  const skip = () => { clearTimeout(t); finishIntro(); off(); };
  const off = () => ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => removeEventListener(e, skip));
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, skip, { passive: true, once: true }));
} else { root.classList.remove('intro'); }

if (!RM && 'IntersectionObserver' in window) {
  // 2. Frames get selected, Figma style, as they scroll into view.
  const so = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      const f = e.target; so.unobserve(f);
      const s = document.createElement('div'); s.className = 'fsel'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i><i></i><i></i><i></i>';
      f.appendChild(s); f.classList.add('is-sel');
      setTimeout(() => { s.classList.add('out'); f.classList.remove('is-sel'); }, 1100);
      setTimeout(() => s.remove(), 1800);
    }
  }, { threshold: .35 });
  const watch = () => document.querySelectorAll('main .frame:not([data-intro]):not(.end):not(.next)').forEach(f => so.observe(f));
  root.classList.contains('intro') ? setTimeout(watch, 1600) : watch();

  // 3. Numbers in the section labels count up when they appear.
  const count = el => {
    const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (/\d/.test(w.currentNode.nodeValue)) nodes.push([w.currentNode, w.currentNode.nodeValue]);
    const t0 = performance.now(), D = 700;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      for (const [n, v] of nodes) n.nodeValue = v.replace(/\d+/g, m => String(Math.round(+m * e)).padStart(m.length, '0'));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const co = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { co.unobserve(e.target); count(e.target); } }, { threshold: .6 });
  document.querySelectorAll('main .sh .m').forEach(el => co.observe(el));

  // 4. Light depth on cover images while scrolling.
  const par = [...document.querySelectorAll('.cover img, .cover video')];
  if (par.length) {
    let raf = 0;
    const upd = () => { raf = 0; const vh = innerHeight; for (const im of par) { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue; const p = (r.top + r.height / 2 - vh / 2) / vh; im.style.transform = `translateY(${(p * -28).toFixed(1)}px)`; } };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  }
}

// 5. Page transitions: the clicked image becomes the cover of the next page (browsers with View Transitions).
addEventListener('click', e => {
  const a = e.target.closest('a[href$=".html"]'); if (!a || RM) return;
  document.querySelectorAll('[style*="view-transition-name"]').forEach(x => x.style.viewTransitionName = '');
  let m = null;
  if (a.closest('.case')) m = a.closest('.case').querySelector('.shot img, .shot video');
  else if (a.closest('#groups')) m = document.querySelector('#pimg img');
  if (m) m.style.viewTransitionName = 'hero-media';
});
}
