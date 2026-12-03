{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* title letters */
const title = $('.title');
if (title) {
  const t = title.textContent.trim();
  title.setAttribute('aria-label', t);
  let i = 0;
  title.innerHTML = t.split(' ').map(w => '<span class="w" aria-hidden="true">' + [...w].map(c => '<span class="ch" style="--i:' + (i++) + '">' + esc(c) + '</span>').join('') + '</span>').join(' ');
}

/* SMIL birds stop when motion is reduced */
const scene = $('#scene');
if (scene && reduce && scene.pauseAnimations) scene.pauseAnimations();

/* section links scroll without #anchors in the address */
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

/* reveal on scroll */
const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -10% 0px' }) : null;
document.querySelectorAll('.rv,.moodline').forEach(el => { if (io) io.observe(el); else el.classList.add('in'); });

/* progress bar and the road of life filling as you read */
const prog = $('.prog'), road = $('#road');
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const d = document.documentElement, max = d.scrollHeight - d.clientHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? d.scrollTop / max : 0) + ')';
    if (road) {
      const r = road.getBoundingClientRect(), mid = innerHeight * .6;
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      road.style.setProperty('--p', reduce ? 1 : p.toFixed(3));
    }
    ticking = false;
  });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* gentle parallax of the mountain layers */
if (scene && fine && !reduce) {
  const layers = [...scene.querySelectorAll('.layer')];
  let raf = 0, mx = 0, my = 0;
  scene.parentElement.addEventListener('pointermove', e => {
    const r = scene.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      layers.forEach(l => { const d = +l.dataset.d || 0; l.style.transform = 'translate(' + (-mx * d).toFixed(1) + 'px,' + (-my * d * .5).toFixed(1) + 'px)'; });
    });
  });
}

/* two worlds slider */
const cmp = $('#cmp'), range = $('#cmpRange');
if (cmp && range) {
  const set = v => cmp.style.setProperty('--x', v + '%');
  range.addEventListener('input', () => set(range.value));
  set(range.value);
  if (!reduce && 'IntersectionObserver' in window) {
    let shown = false;
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting || shown) return;
      shown = true; obs.disconnect();
      const t0 = performance.now();
      const step = ts => {
        if (document.activeElement === range) return;
        const t = Math.min(1, (ts - t0) / 2200);
        const v = 50 + 28 * Math.sin(t * Math.PI * 2) * (1 - t);
        range.value = v.toFixed(0); set(v.toFixed(1));
        if (t < 1) requestAnimationFrame(step); else { range.value = 50; set(50); }
      };
      requestAnimationFrame(step);
    }, { threshold: .6 }).observe(cmp);
  }
}
}
