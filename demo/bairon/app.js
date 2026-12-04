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

/* nav: mark the section being read and keep its link in view */
const navWrap = $('.nav .wrap');
if (navWrap && 'IntersectionObserver' in window) {
  const map = new Map([...navWrap.querySelectorAll('a[href^="#"]')].map(a => [a.getAttribute('href').slice(1), a]));
  let cur = null;
  const setOn = id => {
    const a = map.get(id);
    if (!a || a === cur) return;
    if (cur) cur.classList.remove('on');
    cur = a; a.classList.add('on');
    if (navWrap.scrollWidth <= navWrap.clientWidth) return;
    const wr = navWrap.getBoundingClientRect(), ar = a.getBoundingClientRect();
    const left = navWrap.scrollLeft + (ar.left - wr.left) - (navWrap.clientWidth - ar.width) / 2;
    navWrap.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  };
  const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: '-40% 0px -55% 0px' });
  map.forEach((a, id) => { const el = document.getElementById(id); if (el) so.observe(el); });
}

/* the harp: every string plays a note, opens a line of the poem and warms the night */
const night = $('#nich'), harp = $('#harp');
if (night && harp) {
  const svg = harp.querySelector('svg');
  const strs = [...harp.querySelectorAll('.strs .s')];
  const sparks = harp.querySelector('.sparks');
  const lines = [...night.querySelectorAll('.poem .ln')];
  const hint = $('#harpHint'), hintHTML = hint.innerHTML;
  const playBtn = $('#harpPlay'), resetBtn = $('#harpReset'), soundBtn = $('#harpSound');
  const geo = strs.map(p => { const m = p.getAttribute('d').match(/[\d.]+/g).map(Number); return { x: m[0], y1: m[1], y2: m[5], mid: m[3] }; });
  /* D minor pentatonic, low strings next to the pillar */
  const freqs = [146.83, 174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 392.00];
  let shown = 0, sound = true, sel = 0;

  /* sound: a plucked string (Karplus-Strong) with a soft echo */
  let ac = null, out = null;
  const bufs = [];
  const audio = () => {
    if (!sound) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ac) {
      try { ac = new AC(); } catch (e) { return null; }
      const comp = ac.createDynamicsCompressor();
      out = ac.createGain(); out.gain.value = .7;
      const dl = ac.createDelay(1); dl.delayTime.value = .23;
      const fb = ac.createGain(); fb.gain.value = .3;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      const wet = ac.createGain(); wet.gain.value = .35;
      out.connect(comp); out.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(comp);
      comp.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  };
  const unlock = () => { if (ac && sound && ac.state === 'suspended') ac.resume().catch(() => {}); };
  const buffer = i => {
    if (bufs[i]) return bufs[i];
    const sr = ac.sampleRate, n = Math.round(sr / freqs[i]), len = Math.floor(sr * 2.6);
    const b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(n);
    let prev = 0;
    for (let k = 0; k < n; k++) { prev = prev * .5 + (Math.random() * 2 - 1) * .5; ring[k] = prev; }
    for (let k = 0, p = 0; k < len; k++) {
      const a = ring[p], nx = ring[(p + 1) % n];
      d[k] = a; ring[p] = (a + nx) * .4985; p = (p + 1) % n;
    }
    return (bufs[i] = b);
  };
  const note = i => {
    const c = audio();
    if (!c) return;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buffer(i); g.gain.value = .34;
    src.connect(g); g.connect(out); src.start();
  };

  /* the string shivers and settles */
  const vib = new Map();
  let vraf = 0;
  const shape = (g, off) => 'M' + g.x + ' ' + g.y1 + 'Q' + (g.x + off).toFixed(2) + ' ' + g.mid + ' ' + g.x + ' ' + g.y2;
  const drawVib = ts => {
    vraf = 0;
    vib.forEach((t0, i) => {
      const t = Math.max(0, ts - t0) / 1000;
      if (t > 1.4) { strs[i].setAttribute('d', shape(geo[i], 0)); vib.delete(i); return; }
      strs[i].setAttribute('d', shape(geo[i], 10 * Math.exp(-t * 3.4) * Math.sin(t * Math.PI * 22)));
    });
    if (vib.size) vraf = requestAnimationFrame(drawVib);
  };
  const spark = i => {
    if (reduce || !sparks) return;
    const g = geo[i], y = g.y1 + (g.y2 - g.y1) * .3;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.setAttribute('fill', '#FFD9A8');
    el.innerHTML = '<ellipse cx="' + (g.x + 9) + '" cy="' + y + '" rx="5.5" ry="4"/><path d="M' + (g.x + 14.5) + ' ' + y + 'V' + (y - 18) + '" stroke="#FFD9A8" stroke-width="2"/>';
    el.addEventListener('animationend', () => el.remove());
    sparks.appendChild(el);
  };

  const update = () => {
    night.style.setProperty('--l', (shown / lines.length).toFixed(3));
    if (shown >= lines.length) {
      hint.textContent = 'Ніч розвіялась. Так і у вірші: тільки пісня може врятувати душу від темряви.';
      hint.classList.add('done');
    } else {
      if (hint.classList.contains('done')) { hint.innerHTML = hintHTML; hint.classList.remove('done'); }
      const c = $('#harpCount');
      if (c) c.textContent = shown;
    }
  };
  const reveal = () => {
    if (shown >= lines.length) return;
    lines.forEach(l => l.classList.remove('now'));
    lines[shown++].classList.add('on', 'now');
    update();
  };
  const pluck = i => {
    note(i);
    const s = strs[i];
    s.classList.add('hot');
    clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('hot'), 140);
    if (!reduce) { vib.set(i, performance.now()); if (!vraf) vraf = requestAnimationFrame(drawVib); }
    spark(i);
    reveal();
  };

  /* touch or click a string, or sweep across several */
  const pick = e => {
    const r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 360, y = (e.clientY - r.top) / r.height * 440;
    let best = -1, bd = 13.5;
    geo.forEach((g, i) => { const d = Math.abs(x - g.x); if (d < bd && y > g.y1 - 18 && y < g.y2 + 18) { bd = d; best = i; } });
    return best;
  };
  let down = false, last = -1;
  harp.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    audio();
    down = true; last = pick(e);
    if (last >= 0) { sel = last; pluck(last); }
  });
  harp.addEventListener('pointermove', e => {
    if (!down) return;
    const i = pick(e);
    if (i < 0 || i === last) return;
    if (last >= 0) { const dir = i > last ? 1 : -1; for (let k = last + dir; k !== i; k += dir) pluck(k); }
    pluck(i); last = sel = i;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => harp.addEventListener(t, () => { down = false; }));
  harp.addEventListener('pointerup', unlock);
  harp.addEventListener('click', unlock);
  harp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); audio(); pluck(sel); sel = (sel + 1) % strs.length; }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); audio(); sel = (sel + (e.key === 'ArrowRight' ? 1 : strs.length - 1)) % strs.length; pluck(sel); }
  });

  /* a short sad tune that opens the remaining lines */
  const tune = [5, 3, 4, 2, 3, 0, 5, 6, 7, 6, 5, 3, 4, 3, 2, 0];
  let timer = 0, playing = false;
  playBtn.addEventListener('click', () => {
    if (playing) return;
    audio();
    playing = true; playBtn.disabled = true;
    let k = 0;
    const step = () => {
      pluck(tune[k++]);
      if (k < tune.length) timer = setTimeout(step, k % 6 === 0 ? 520 : 320);
      else { playing = false; playBtn.disabled = false; }
    };
    step();
  });
  resetBtn.addEventListener('click', () => {
    clearTimeout(timer); playing = false; playBtn.disabled = false;
    shown = 0; lines.forEach(l => l.classList.remove('on', 'now'));
    update();
  });
  soundBtn.addEventListener('click', () => {
    sound = !sound;
    soundBtn.setAttribute('aria-pressed', String(sound));
    soundBtn.textContent = sound ? 'Звук увімкнено' : 'Звук вимкнено';
    if (ac) (sound ? ac.resume() : ac.suspend()).catch(() => {});
  });
  update();
}
}
