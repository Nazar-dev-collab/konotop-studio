{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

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
  const tick = () => { typeOut.textContent = full.slice(0, ++n); if (n < full.length) typeT = setTimeout(tick, n === 1 ? 950 : 32 + Math.random() * 40); };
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
const hero = $('#hero'), calm = $('#calm'), hush = $('#hush'), eq = $('#eq');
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
  }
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
$$('.flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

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
const COLOR = ['#F2C230', '#8F8A80', '#B4471A', '#D21F1A'];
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
  b.addEventListener('click', () => { setFix(b, !b.classList.contains('fixed')); count(); });
});
$('#fixAll').addEventListener('click', () => {
  fx.filter(b => !b.classList.contains('fixed')).forEach((b, k) => setTimeout(() => { setFix(b, true); count(); }, reduce ? 0 : k * 120));
});
$('#fixReset').addEventListener('click', () => { fx.forEach(b => setFix(b, false)); count(); });

/* street flyers: tear-off tabs */
$$('.tabs').forEach(t => {
  for (let k = 0; k < 7; k++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'говори тихо';
    b.setAttribute('aria-label', 'Відірвати корінець');
    b.addEventListener('click', () => b.classList.add('off'));
    t.appendChild(b);
  }
});
const rail = $('#rail');
const step = dir => { const c = rail.querySelector('.fly'); rail.scrollBy({ left: dir * (c.offsetWidth + 26), behavior: reduce ? 'auto' : 'smooth' }); };
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
}
