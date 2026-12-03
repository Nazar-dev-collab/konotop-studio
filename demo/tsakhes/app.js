{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* title letters */
const l1 = $('.title .l1');
if (l1) {
  const t = l1.textContent.trim();
  l1.setAttribute('aria-label', t);
  let i = 0;
  l1.innerHTML = t.split(' ').map(w => '<span class="w" aria-hidden="true">' + [...w].map(c => '<span class="ch" style="--i:' + (i++) + '">' + esc(c) + '</span>').join('') + '</span>').join(' ');
}

/* golden sparks in the hero */
const sp = $('.sparks');
if (sp && !reduce) {
  let h = '';
  for (let i = 0; i < 16; i++) {
    h += '<i class="spark" style="--x:' + (Math.random() * 100).toFixed(1) + '%;--y:' + (10 + Math.random() * 80).toFixed(1) + '%;--d:' + (3 + Math.random() * 3).toFixed(2) + 's;--dl:' + (-Math.random() * 5).toFixed(2) + 's"></i>';
  }
  sp.innerHTML = h;
}

/* twenty buttons on Zaches' coat */
const btns = $('#btns');
if (btns) {
  let h = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) h += '<circle cx="' + (300 + c * 10) + '" cy="' + (424 + r * 14) + '" r="2.7"/>';
  btns.innerHTML = h;
}

/* reveal on scroll */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -10% 0px' }) : null;
document.querySelectorAll('.rv,.ladder,.arc').forEach(el => { if (io && !reduce) io.observe(el); else el.classList.add('in'); });

/* section links scroll without putting #anchors into the address */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const el = document.getElementById(a.getAttribute('href').slice(1));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
});

/* reading progress */
const prog = $('.prog');
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const d = document.documentElement, max = d.scrollHeight - d.clientHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? d.scrollTop / max : 0) + ')';
    ticking = false;
  });
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Prosper Alpanus's glass */
const svg = $('#scene'), clip = $('#lensC'), ring = $('#lensRing');
if (svg && clip && ring) {
  let x = 300, y = 330, tx = 300, ty = 330, auto = !reduce, visible = true, raf = 0, idle = 0, t0 = performance.now();
  const clampX = v => Math.max(70, Math.min(530, v)), clampY = v => Math.max(90, Math.min(580, v));
  const draw = () => {
    clip.setAttribute('cx', x.toFixed(1)); clip.setAttribute('cy', y.toFixed(1));
    ring.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
  };
  const loop = ts => {
    raf = 0;
    if (!visible) return;
    if (auto) { const t = (ts - t0) / 1000; tx = 300 + 120 * Math.sin(t * .5); ty = 360 + 150 * Math.sin(t * .83 + 1.2); }
    x += (clampX(tx) - x) * .12; y += (clampY(ty) - y) * .12;
    draw();
    if (auto || Math.abs(tx - x) + Math.abs(ty - y) > .5) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (reduce) { x = clampX(tx); y = clampY(ty); draw(); return; } if (!raf && visible) raf = requestAnimationFrame(loop); };
  const toSvg = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); };
  const aim = e => { const p = toSvg(e); if (!p) return; auto = false; tx = p.x; ty = p.y; kick(); };
  const resume = () => { clearTimeout(idle); if (reduce) return; idle = setTimeout(() => { auto = true; t0 = performance.now() - 3000; kick(); }, 4000); };
  svg.addEventListener('pointerdown', e => { aim(e); resume(); });
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) { aim(e); resume(); } });
  svg.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] }[e.key];
    if (!d) return;
    e.preventDefault(); auto = false; tx = clampX(x + d[0]); ty = clampY(y + d[1]); kick(); resume();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(svg);
  draw(); kick();
}
}
