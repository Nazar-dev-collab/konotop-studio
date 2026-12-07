{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const root = document.documentElement;

/* sound: tiny synthesized effects, off until the visitor switches them on */
const SFX = (() => {
  let ac = null, noise = null, on = false;
  const init = () => {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC(); } catch (e) { return null; }
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  };
  const burst = (dur, freq, q, gain, type, when = 0) => {
    const t = ac.currentTime + when, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.playbackRate.value = .8 + Math.random() * .4;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(ac.destination);
    s.start(t, Math.random() * .5, dur + .05);
  };
  const thump = (f0, f1, dur, gain) => {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .03);
  };
  const play = name => {
    if (!on || !ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (name === 'key') burst(.035, 3000 + Math.random() * 1600, 1.2, .22, 'bandpass');
    else if (name === 'stamp') { thump(150, 45, .24, .75); burst(.12, 800, .8, .35, 'lowpass'); }
    else if (name === 'rip') for (let k = 0; k < 6; k++) burst(.05, 1600 + Math.random() * 2000, 2, .2, 'bandpass', k * .035);
    else if (name === 'flip') burst(.22, 1100, .6, .25, 'bandpass');
    else if (name === 'crack') { burst(.09, 4200, 1, .45, 'highpass'); for (let k = 1; k < 5; k++) burst(.03, 2500 + Math.random() * 3000, 3, .22, 'bandpass', k * .03); thump(90, 40, .15, .3); }
    else if (name === 'pen') burst(.2, 2600, 5, .16, 'bandpass');
    else if (name === 'pick') burst(.05, 1900, 1, .2, 'bandpass');
  };
  return { play, get on() { return on; }, set(v) { on = v; if (v && init() && ac.state === 'suspended') ac.resume().catch(() => {}); } };
})();
const snd = $('#snd');
snd.addEventListener('click', () => {
  SFX.set(!SFX.on);
  snd.setAttribute('aria-pressed', String(SFX.on));
  snd.setAttribute('aria-label', SFX.on ? 'Звук увімкнено' : 'Звук вимкнено');
  SFX.play('stamp');
});
snd.setAttribute('aria-label', 'Звук вимкнено');

/* photocopier intro: once per visit, never blocks the page */
const xerox = $('#xerox');
const ready = () => {
  root.classList.add('ready');
  if (xerox && xerox.isConnected) xerox.remove();
  try { sessionStorage.setItem('est-seen', '1'); } catch (e) {}
};
if (!xerox || reduce || root.classList.contains('seen')) ready();
else { xerox.addEventListener('animationend', e => { if (e.animationName === 'scan') ready(); }); setTimeout(ready, 2300); }

/* split text into words (for staggered entrances) */
const splitWords = el => {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'wd';
          w.style.setProperty('--i', i++);
          w.textContent = part;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'svg') walk(n);
    });
  };
  walk(el);
};
splitWords($('#pull'));
splitWords($('#endline'));

/* ransom-note title: every letter cut from a different scrap */
const title = $('#title');
const text = title.textContent.trim();
title.setAttribute('aria-label', text);
title.textContent = '';
const kinds = ['rA', 'rB', 'rC', 'rD', 'rE', 'rF'];
let li = 0, seed = 7;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
text.split(' ').forEach((word, wi) => {
  const w = document.createElement('span');
  w.className = 'w';
  w.setAttribute('aria-hidden', 'true');
  [...word].forEach(c => {
    const s = document.createElement('span');
    s.className = 'rl ' + kinds[Math.floor(rnd() * kinds.length)];
    s.style.setProperty('--rr', ((rnd() * 14) - 7).toFixed(1) + 'deg');
    s.style.setProperty('--i', li++);
    s.style.fontSize = (0.82 + rnd() * 0.3).toFixed(2) + 'em';
    s.textContent = c;
    w.appendChild(s);
  });
  title.appendChild(w);
  if (wi === 0) title.appendChild(document.createTextNode(' '));
});

/* typewriter on masking tape */
const typed = $('#typed');
const full = typed.dataset.text;
typed.setAttribute('aria-label', full);
const typeOut = document.createElement('span');
typeOut.setAttribute('aria-hidden', 'true');
const cursor = document.createElement('span');
cursor.className = 'cur';
cursor.setAttribute('aria-hidden', 'true');
typed.textContent = '';
typed.append(typeOut, cursor);
let typeT = 0;
const typeStart = () => {
  clearTimeout(typeT);
  if (reduce) { typeOut.textContent = full; return; }
  let n = 0;
  typeOut.textContent = '';
  const tick = () => { typeOut.textContent = full.slice(0, ++n); if (full[n - 1] !== ' ') SFX.play('key'); if (n < full.length) typeT = setTimeout(tick, n === 1 ? 950 : 38 + Math.random() * 45); };
  tick();
};
const typeStop = () => { clearTimeout(typeT); typeOut.textContent = ''; };

/* reveal on scroll */
const reveal = $$('.rv, #pull, #endline, #label');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  reveal.forEach(el => io.observe(el));
} else reveal.forEach(el => el.classList.add('in'));

/* hero: the scraps fly off as you scroll, the ransom title slams in */
const hero = $('#hero'), calm = $('#calm'), hush = $('#hush'), eq = $('#eq'), ptape = $('#ptape'), mega = $('#mega');
const words = $$('.nw').map(el => ({ el, t: +el.dataset.t, dx: +el.dataset.dx, dy: +el.dataset.dy, gone: false }));
let ticking = false, calmOn = false, lastP = -1, maxScroll = 1;
const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
const frame = () => {
  ticking = false;
  /* read everything first, then write: no forced layout while scrolling */
  const r = hero.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  const p = clamp(-r.top / span);
  const page = clamp(scrollY / maxScroll);
  if (p !== lastP) {
    lastP = p;
    words.forEach(w => {
      const k = clamp((p - w.t) / .24);
      const g = k >= 1;
      if (g && w.gone) return;
      w.el.style.opacity = (1 - k).toFixed(3);
      w.el.style.transform = k ? 'translate3d(' + (w.dx * k).toFixed(1) + 'px,' + (w.dy * k).toFixed(1) + 'px,0) rotate(' + (k * (w.dx > 0 ? 50 : -50)).toFixed(1) + 'deg)' : '';
      if (g !== w.gone) { w.gone = g; w.el.classList.toggle('gone', g); }
    });
    const on = p > .42;
    if (on !== calmOn) { calmOn = on; calm.classList.toggle('on', on); on ? typeStart() : typeStop(); }
    hush.style.opacity = (1 - clamp(p / .25)).toFixed(3);
    hush.style.pointerEvents = p > .2 ? 'none' : '';
    mega.style.opacity = (.14 * (1 - clamp(p / .55))).toFixed(3);
    mega.style.transform = 'translate3d(-50%,' + (-50 - p * 12).toFixed(2) + '%,0) rotate(' + (-8 + p * 6).toFixed(2) + 'deg)';
  }
  ptape.style.transform = 'scaleX(' + page.toFixed(4) + ')';
  eq.style.setProperty('--a', (1 - clamp(p * .5 + page * .95)).toFixed(3));
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
measure();
frame();

/* pause looping animations in sections that are off screen */
if ('IntersectionObserver' in window) {
  const idle = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('idle', !e.isIntersecting)), { rootMargin: '150px 0px' });
  $$('.hero, .mq, main > section').forEach(el => idle.observe(el));
}
hush.addEventListener('click', () => {
  const r = hero.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + r.height - innerHeight, behavior: reduce ? 'auto' : 'smooth' });
});

/* flyers that flip */
$$('.flip').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); SFX.play('flip'); }));

/* the chat: one situation, four ways to answer; the louder, the more the screen cracks */
const S = [
  { who: 'Макс', ava: 'М', note: 'ти чекаєш уже 40 хвилин', first: 'Я вже біжу, буду хвилин через 5 😅',
    me: ['Я чекав сорок хвилин, і мені прикро. Наступного разу напиши, якщо затримуєшся, — так буде чесно щодо нас обох.',
         'Ну звісно. Хто б сумнівався. Нічого, я ж нікуди не поспішаю…',
         'Та скільки можна?! Ти завжди запізнюєшся!',
         'Ти #@%! знущаєшся?! Сорок хвилин!!! Задовбав!'],
    them: ['Ти правий, вибач. Наступного разу напишу заздалегідь 🙏', 'Ой, все. Не починай.', 'Та чого ти кричиш, я ж не спеціально!', 'Ну і сиди сам. Бувай.'] },
  { who: 'Олена Петрівна', ava: 'О', note: 'оцінка за контрольну: 7', first: 'Оцінки за контрольну вже в журналі.',
    me: ['Чи можна дізнатися, за що знижено бал? Я хочу зрозуміти свої помилки й виправити їх.',
         'Ага, зрозуміло. Іншим можна, а мені ні…',
         'Чому сім?! Я все зробив!',
         'Це #@%! несправедливо! Ви мене просто не любите!'],
    them: ['Звісно! Підійди після уроку, разом подивимося помилки.', 'Якщо є питання, поясни, що саме не так.', 'Будь ласка, не підвищуй голос. Поговоримо, коли заспокоїшся.', 'Такий тон неприпустимий. Поговоримо разом із батьками.'] },
  { who: 'kyrylo.tsk', ava: 'K', note: 'коментарі під постом про книжки', first: 'Книжки читати вже не модно. Є ж відосики 🤷',
    me: ['Я бачу це інакше: книжка вчить думати довше, ніж тридцять секунд відео. Хоча корисні відео теж бувають, згоден.',
         'Ну-ну. Знайшовся експерт…',
         'Це маячня!!! Прочитай хоч щось!',
         'Ти #@%! нічого не тямиш, сиди мовчи!'],
    them: ['Хм, а що порадиш почитати для початку?', 'О, ще один розумник 🙄', 'Чого ти кричиш? Я просто спитав.', 'Сам мовчи. Блок.'] }
];
const HEARS = ['«Мене поважають, можна домовитися»', '«З мене глузують»', '«На мене тиснуть»', '«Мене принижують, треба захищатися»'];
const CHANCE = ['Високий', 'Сумнівний', 'Низький', 'Майже нуль'];
const LIT = [4, 2, 1, 0];
const TICK = ['Спокійно й аргументовано', 'Пасивна агресія', 'Крик', 'Крик і лайка'];
const COLOR = ['#F2C230', '#8F8A80', '#B4471A', '#B3140E'];
const msgs = $('#msgs'), range = $('#volume'), hears = $('#hears'), chance = $('#chance'), phone = $('#phone');
const tally = $$('#tally i'), ticks = $$('.ticks span'), scenBtns = $$('.scen button');
let scen = 0, timers = [];
const el = (cls, txt) => { const d = document.createElement('div'); d.className = cls; if (txt != null) d.textContent = txt; return d; };
const typing = me => { const t = el('typing' + (me ? ' me' : '')); t.innerHTML = '<i></i><i></i><i></i>'; t.setAttribute('aria-hidden', 'true'); return t; };
const later = (fn, ms) => timers.push(setTimeout(fn, reduce ? 0 : ms));
const chat = () => {
  timers.forEach(clearTimeout); timers = [];
  const v = +range.value, i = v - 1, s = S[scen];
  $('#who').textContent = s.who; $('#ava').textContent = s.ava;
  msgs.replaceChildren(el('sys', s.note), el('bub them', s.first));
  const t1 = typing(true); msgs.appendChild(t1);
  later(() => {
    t1.replaceWith(el('bub me l' + v, s.me[i]));
    phone.dataset.l = '0';
    void phone.offsetWidth;
    phone.dataset.l = v;
    if (v >= 4) SFX.play('crack');
    const t2 = typing(false);
    later(() => {
      msgs.appendChild(t2);
      later(() => t2.replaceWith(el('bub them', s.them[i])), 900);
    }, 500);
  }, 600);
};
const paint = () => {
  const v = +range.value, i = v - 1;
  range.style.setProperty('--f', ((v - 1) / 3 * 100) + '%');
  range.style.setProperty('--c', COLOR[i]);
  range.setAttribute('aria-valuetext', TICK[i]);
  ticks.forEach((t, k) => t.classList.toggle('on', k === i));
  hears.textContent = HEARS[i];
  chance.textContent = CHANCE[i];
  tally.forEach((b, k) => b.classList.toggle('on', k < LIT[i]));
  chat();
};
let started = false;
range.addEventListener('input', paint);
scenBtns.forEach(b => b.addEventListener('click', () => {
  scen = +b.dataset.s;
  scenBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  paint();
}));
/* start the chat when the phone comes into view, so the typing is seen */
if ('IntersectionObserver' in window) {
  const po = new IntersectionObserver(es => { if (es[0].isIntersecting && !started) { started = true; paint(); po.disconnect(); } }, { threshold: .4 });
  po.observe(phone);
} else paint();

/* red pen */
const fx = $$('.fx'), fixedEl = $('#fixed');
$('#total').textContent = fx.length;
const count = () => { fixedEl.textContent = fx.filter(b => b.classList.contains('fixed')).length; };
const setFix = (b, on) => { b.classList.toggle('fixed', on); b.setAttribute('aria-pressed', String(on)); };
fx.forEach(b => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { const on = !b.classList.contains('fixed'); setFix(b, on); if (on) SFX.play('pen'); count(); });
});
$('#fixAll').addEventListener('click', () => {
  SFX.play('stamp');
  fx.filter(b => !b.classList.contains('fixed')).forEach((b, k) => setTimeout(() => { setFix(b, true); SFX.play('pen'); count(); }, reduce ? 0 : 200 + k * 120));
});
$('#fixReset').addEventListener('click', () => { fx.forEach(b => setFix(b, false)); count(); });

/* street flyers: tear-off tabs */
$$('.tabs').forEach(t => {
  for (let k = 0; k < 7; k++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'говори тихо';
    b.setAttribute('aria-label', 'Відірвати корінець');
    b.dataset.cur = 'відірви';
    b.addEventListener('click', () => { b.classList.add('off'); SFX.play('rip'); });
    t.appendChild(b);
  }
});
const rail = $('#rail');
const step = dir => { const c = rail.querySelector('.fly'); rail.scrollBy({ left: dir * (c.offsetWidth + 26), behavior: reduce ? 'auto' : 'smooth' }); };
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));

/* quiz: how quiet is your luxury */
const QUIZ = [
  { q: 'Друг перебиває тебе вже втретє. Що скажеш?', a: [['«Та дай сказати, блін!»', 0], ['Нічого. Просто закочу очі.', 1], ['«Дай мені, будь ласка, договорити.»', 2]] },
  { q: 'Тобі не подобається чужа думка в коментарях.', a: [['Напишу, з чим саме не згоден, і додам аргумент.', 2], ['Напишу, що автор нічого не тямить.', 0], ['Поставлю дизлайк і мовчки піду.', 1]] },
  { q: 'Як часто ти кажеш «короче» і «типу»?', a: [['Постійно, короче.', 0], ['Майже ніколи: стежу за мовою.', 2], ['Іноді ловлю себе на цьому.', 1]] },
  { q: 'Ти помилився у відповіді перед класом.', a: [['«Так, я помилився. Дякую, що підказали.»', 2], ['«Та це просто погано пояснили!»', 0], ['Промовчу й почервонію.', 1]] },
  { q: 'Що ти робиш, коли злишся?', a: [['Кричу: так швидше.', 0], ['Мовчу й ображаюся.', 1], ['Роблю паузу, а потім пояснюю, що мене зачепило.', 2]] }
];
const RES = [
  [8, 'тихий люкс', 'Тебе хочеться слухати: ти говориш спокійно, точно й з повагою. Це і є розкіш, яку не купиш.'],
  [4, 'майже тихий', 'Ти на правильному шляху. Менше слів-паразитів, більше аргументів — і буде справжній тихий люкс.'],
  [0, 'гучний бренд', 'Поки що гучно. Почни з формули ПОПС і фраз тихої сили: вони працюють сильніше за крик.']
];
const qcard = $('#qcard'), qn = $('#qn'), qq = $('#qq'), qa = $('#qa'), qfill = $('#qfill'), qres = $('#qres');
let qi = 0, qscore = 0, qbusy = false;
const qrender = () => {
  const item = QUIZ[qi];
  qn.textContent = (qi + 1) + ' / ' + QUIZ.length;
  qq.textContent = item.q;
  qa.replaceChildren(...item.a.map(([t, v]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t; b.dataset.cur = 'обери';
    b.addEventListener('click', () => qpick(b, v));
    return b;
  }));
};
const qpick = (b, v) => {
  if (qbusy) return;
  qbusy = true;
  const hadFocus = qcard.contains(document.activeElement);
  qscore += v;
  b.classList.add('pick');
  [...qa.children].forEach(x => { x.disabled = true; });
  SFX.play('pick');
  qfill.style.transform = 'scaleX(' + ((qi + 1) / QUIZ.length) + ')';
  setTimeout(() => {
    qcard.classList.add('out');
    setTimeout(() => {
      qi++;
      qcard.classList.remove('out');
      if (qi >= QUIZ.length) { qshow(hadFocus); return; }
      qcard.classList.add('pre');
      qrender();
      void qcard.offsetWidth;
      qcard.classList.remove('pre');
      qbusy = false;
      if (hadFocus) qq.focus({ preventScroll: true });
    }, reduce ? 0 : 320);
  }, reduce ? 0 : 380);
};
const qshow = hadFocus => {
  const r = RES.find(x => qscore >= x[0]);
  qcard.hidden = true;
  $('#qstamp').textContent = r[1];
  $('#qscore').textContent = 'Твій результат: ' + qscore + ' з ' + QUIZ.length * 2;
  $('#qtext').textContent = r[2];
  qres.hidden = false;
  qres.classList.remove('show'); void qres.offsetWidth; qres.classList.add('show');
  setTimeout(() => SFX.play('stamp'), reduce ? 0 : 180);
  qbusy = false;
  if (hadFocus) $('#qagain').focus({ preventScroll: true });
};
$('#qagain').addEventListener('click', () => {
  qi = 0; qscore = 0; qfill.style.transform = 'scaleX(0)';
  qres.hidden = true; qcard.hidden = false; qrender();
  qq.focus({ preventScroll: true });
});
qrender();

/* marker cursor that follows the mouse (fine pointers only) */
const ring = $('#cring');
if (ring && matchMedia('(pointer: fine)').matches && !reduce) {
  const lbl = ring.querySelector('b');
  let x = -100, y = -100, tx = -100, ty = -100, raf = 0, label = '';
  const loop = () => {
    x += (tx - x) * .24; y += (ty - y) * .24;
    ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .4 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    ring.classList.add('on');
    if (!raf) raf = requestAnimationFrame(loop);
    const t = e.target.closest ? e.target.closest('[data-cur], button, a, input[type="range"]') : null;
    const want = t ? (t.dataset.cur || (t.type === 'range' ? 'крути' : 'тисни')) : '';
    if (t && t.disabled) { ring.classList.remove('hot'); return; }
    ring.classList.toggle('hot', !!t);
    if (want && want !== label) { label = want; lbl.textContent = want; }
  }, { passive: true });
  addEventListener('pointerdown', () => ring.classList.add('down'), { passive: true });
  addEventListener('pointerup', () => ring.classList.remove('down'), { passive: true });
  document.addEventListener('mouseleave', () => ring.classList.remove('on'));
  const darkEls = $$('.dark');
  if ('IntersectionObserver' in window) {
    /* yellow label over dark sections */
    let darkVisible = new Set();
    const dio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? darkVisible.add(e.target) : darkVisible.delete(e.target)), { threshold: 0 });
    darkEls.forEach(d => dio.observe(d));
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !darkVisible.size) { ring.classList.remove('dk'); return; }
      const over = [...darkVisible].some(d => { const r = d.getBoundingClientRect(); return e.clientY >= r.top && e.clientY <= r.bottom; });
      ring.classList.toggle('dk', over);
    }, { passive: true });
  }
}
}

