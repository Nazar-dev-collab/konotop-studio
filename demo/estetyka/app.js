{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* split text into letters or words for the staggered entrances */
const splitWords = (el, letters) => {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'wd w';
          if (letters) {
            [...part].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c; w.appendChild(s); });
          } else { w.style.setProperty('--i', i++); w.textContent = part; }
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        if (!letters) n.style.setProperty('--i', i);
        walk(n);
      }
    });
  };
  walk(el);
};
const title = $('#title');
title.setAttribute('aria-label', title.textContent);
splitWords(title, true);
[...title.children].forEach(c => c.setAttribute('aria-hidden', 'true'));
splitWords($('#pull'), false);
splitWords($('#endline'), false);

/* reveal on scroll */
const reveal = $$('.rv, #pull, #endline, #label');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  reveal.forEach(el => io.observe(el));
} else reveal.forEach(el => el.classList.add('in'));

/* hero: the noise flies off as you scroll, the calm title comes through */
const hero = $('#hero'), calm = $('#calm'), hush = $('#hush'), eq = $('#eq');
const words = $$('.nw').map(el => ({ el, t: +el.dataset.t, dx: +el.dataset.dx, dy: +el.dataset.dy, gone: false }));
let ticking = false, calmOn = false;
const frame = () => {
  ticking = false;
  const r = hero.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  const p = clamp(-r.top / span);
  words.forEach(w => {
    const k = clamp((p - w.t) / .24);
    w.el.style.opacity = (1 - k).toFixed(3);
    w.el.style.transform = k ? 'translate(' + (w.dx * k).toFixed(1) + 'px,' + (w.dy * k).toFixed(1) + 'px) rotate(' + (k * (w.dx > 0 ? 40 : -40)).toFixed(1) + 'deg) scale(' + (1 - .3 * k).toFixed(3) + ')' : '';
    const g = k >= 1;
    if (g !== w.gone) { w.gone = g; w.el.classList.toggle('gone', g); }
  });
  const on = p > .42;
  if (on !== calmOn) { calmOn = on; calm.classList.toggle('on', on); }
  hush.style.opacity = (1 - clamp(p / .25)).toFixed(3);
  hush.style.pointerEvents = p > .2 ? 'none' : '';
  const d = document.documentElement, max = d.scrollHeight - d.clientHeight;
  const page = max > 0 ? d.scrollTop / max : 0;
  eq.style.setProperty('--a', (1 - clamp(p * .5 + page * .95)).toFixed(3));
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
frame();
hush.addEventListener('click', () => {
  const r = hero.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + r.height - innerHeight, behavior: reduce ? 'auto' : 'smooth' });
});

/* flip cards */
$$('.flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

/* the chat: one situation, four ways to answer, and how the other person replies */
const S = [
  { who: 'Макс', ava: 'М', note: 'Ти чекаєш уже 40 хвилин', first: 'Я вже біжу, буду хвилин через 5 😅',
    me: ['Я чекав сорок хвилин, і мені прикро. Наступного разу напиши, якщо затримуєшся, — так буде чесно щодо нас обох.',
         'Ну звісно. Хто б сумнівався. Нічого, я ж нікуди не поспішаю…',
         'Та скільки можна?! Ти завжди запізнюєшся!',
         'Ти #@%! знущаєшся?! Сорок хвилин!!! Задовбав!'],
    them: ['Ти правий, вибач. Наступного разу напишу заздалегідь 🙏', 'Ой, все. Не починай.', 'Та чого ти кричиш, я ж не спеціально!', 'Ну і сиди сам. Бувай.'] },
  { who: 'Олена Петрівна', ava: 'О', note: 'Оцінка за контрольну: 7', first: 'Оцінки за контрольну вже в журналі.',
    me: ['Чи можна дізнатися, за що знижено бал? Я хочу зрозуміти свої помилки й виправити їх.',
         'Ага, зрозуміло. Іншим можна, а мені ні…',
         'Чому сім?! Я все зробив!',
         'Це #@%! несправедливо! Ви мене просто не любите!'],
    them: ['Звісно! Підійди після уроку, разом подивимося помилки.', 'Якщо є питання, поясни, що саме не так.', 'Будь ласка, не підвищуй голос. Поговоримо, коли заспокоїшся.', 'Такий тон неприпустимий. Поговоримо разом із батьками.'] },
  { who: 'kyrylo.tsk', ava: 'K', note: 'Коментарі під постом про книжки', first: 'Книжки читати вже не модно. Є ж відосики 🤷',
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
const COLOR = ['#4FE0B0', '#9A8FB8', '#FF8A2B', '#FF3B30'];
const msgs = $('#msgs'), range = $('#volume'), hears = $('#hears'), chance = $('#chance'), batt = $('#batt');
const battI = $$('#batt i'), ticks = $$('.ticks span'), scenBtns = $$('.scen button');
let scen = 0, timers = [];
const el = (cls, text) => { const d = document.createElement('div'); d.className = cls; if (text != null) d.textContent = text; return d; };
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
    const t2 = typing(false);
    later(() => {
      msgs.appendChild(t2);
      later(() => t2.replaceWith(el('bub them', s.them[i])), 900);
    }, 500);
  }, 550);
};
const paint = () => {
  const v = +range.value, i = v - 1;
  range.style.setProperty('--f', ((v - 1) / 3 * 100) + '%');
  range.style.setProperty('--c', COLOR[i]);
  range.setAttribute('aria-valuetext', TICK[i]);
  ticks.forEach((t, k) => t.classList.toggle('on', k === i));
  hears.textContent = HEARS[i];
  chance.textContent = CHANCE[i];
  battI.forEach((b, k) => b.classList.toggle('on', k < LIT[i]));
  batt.classList.toggle('low', LIT[i] > 0 && LIT[i] < 3);
  batt.classList.toggle('zero', LIT[i] === 0);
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
const phone = $('.phone');
if ('IntersectionObserver' in window) {
  const po = new IntersectionObserver(es => { if (es[0].isIntersecting && !started) { started = true; paint(); po.disconnect(); } }, { threshold: .4 });
  po.observe(phone);
} else paint();
range.style.setProperty('--f', '100%');

/* spellcheck game */
const fx = $$('.fx'), fixedEl = $('#fixed');
$('#total').textContent = fx.length;
const count = () => { fixedEl.textContent = fx.filter(b => b.classList.contains('fixed')).length; };
fx.forEach(b => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { const on = !b.classList.contains('fixed'); b.classList.toggle('fixed', on); b.setAttribute('aria-pressed', String(on)); count(); });
});
$('#fixAll').addEventListener('click', () => {
  fx.filter(b => !b.classList.contains('fixed')).forEach((b, k) => setTimeout(() => { b.classList.add('fixed'); b.setAttribute('aria-pressed', 'true'); count(); }, reduce ? 0 : k * 90));
});
$('#fixReset').addEventListener('click', () => { fx.forEach(b => { b.classList.remove('fixed'); b.setAttribute('aria-pressed', 'false'); }); count(); });

/* phrase cards */
const rail = $('#rail');
const step = dir => { const c = rail.querySelector('.ph'); rail.scrollBy({ left: dir * (c.offsetWidth + 18), behavior: reduce ? 'auto' : 'smooth' }); };
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
}
