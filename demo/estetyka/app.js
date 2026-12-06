{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* hero: the noise settles as you scroll, the calm title comes through */
const hero = $('#hero'), calm = $('#calm'), hush = $('#hush'), vol = $('#vol');
const words = [...document.querySelectorAll('.nw')].map(el => ({ el, t: +el.dataset.t, dx: +el.dataset.dx, dy: +el.dataset.dy, gone: false }));
const bars = vol ? [...vol.children] : [];
let ticking = false;
const frame = () => {
  ticking = false;
  const r = hero.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  const p = clamp(-r.top / span);
  words.forEach(w => {
    const k = clamp((p - w.t) / .22);
    w.el.style.opacity = (1 - k).toFixed(3);
    w.el.style.transform = k ? 'translate(' + (w.dx * k).toFixed(1) + 'px,' + (w.dy * k).toFixed(1) + 'px) scale(' + (1 - .25 * k).toFixed(3) + ')' : '';
    const g = k >= 1;
    if (g !== w.gone) { w.gone = g; w.el.classList.toggle('gone', g); }
  });
  const c = clamp((p - .2) / .5);
  calm.style.opacity = (.14 + .86 * c).toFixed(3);
  calm.style.transform = 'translateY(' + ((1 - c) * 14).toFixed(1) + 'px)';
  hush.style.opacity = (1 - clamp(p / .25)).toFixed(3);
  hush.style.pointerEvents = p > .2 ? 'none' : '';
  if (bars.length) {
    const d = document.documentElement, max = d.scrollHeight - d.clientHeight;
    const page = max > 0 ? d.scrollTop / max : 0;
    const level = Math.max(1, Math.round(10 - 9 * clamp(p * .55 + page * .9)));
    bars.forEach((b, i) => b.classList.toggle('on', i < level));
    vol.classList.toggle('hot', level >= 8);
  }
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
frame();
hush.addEventListener('click', () => {
  const r = hero.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + r.height - innerHeight, behavior: reduce ? 'auto' : 'smooth' });
});

/* the volume knob: one situation, four ways to react */
const S = [
  ['Я чекав сорок хвилин, і мені прикро. Наступного разу напиши, якщо затримуєшся, — так буде чесно щодо нас обох.',
   'Ну звісно. Хто б сумнівався. Нічого, я ж нікуди не поспішаю…',
   'Та скільки можна?! Ти завжди запізнюєшся!',
   'Ти #@%! знущаєшся?! Сорок хвилин!!! Задовбав!'],
  ['Чи можна дізнатися, за що знижено бал? Я хочу зрозуміти свої помилки й виправити їх.',
   'Ага, зрозуміло. Іншим можна, а мені ні…',
   'Чому чотири?! Я все зробив!',
   'Це #@%! несправедливо! Ви мене просто не любите!'],
  ['Я бачу це інакше. Ось джерело, де пояснено чому. Якщо маєш інші дані, поділися, — розберемося.',
   'Ну-ну. Знайшовся експерт…',
   'Це маячня!!! Прочитай хоч щось!',
   'Ти #@%! нічого не тямиш, сиди мовчи!']
];
const HEARS = ['«Мене поважають, можна домовитися»', '«З мене глузують»', '«На мене тиснуть»', '«Мене принижують, треба захищатися»'];
const CHANCE = ['Високий', 'Сумнівний', 'Низький', 'Майже нуль'];
const LIT = [4, 2, 1, 0];
const TICK = ['Спокійно й аргументовано', 'Пасивна агресія', 'Крик', 'Крик і лайка'];
const say = $('#say'), phrase = $('#phrase'), range = $('#volume'), hears = $('#hears'), chance = $('#chance');
const barI = [...document.querySelectorAll('#bar i')], ticks = [...document.querySelectorAll('.ticks span')];
const scenBtns = [...document.querySelectorAll('.scen button')];
let scen = 0, swapT = 0;
const paint = (animate) => {
  const v = +range.value, i = v - 1;
  range.style.setProperty('--f', ((v - 1) / 3 * 100) + '%');
  range.style.setProperty('--c', ['#8E9B80', '#C9B27A', '#D9823F', '#E0241B'][i]);
  range.setAttribute('aria-valuetext', TICK[i]);
  ticks.forEach((t, k) => t.classList.toggle('on', k === i));
  hears.textContent = HEARS[i];
  chance.textContent = CHANCE[i];
  barI.forEach((b, k) => b.classList.toggle('on', k < LIT[i]));
  const apply = () => { say.dataset.l = v; phrase.textContent = S[scen][i]; phrase.classList.remove('swap'); };
  clearTimeout(swapT);
  if (animate && !reduce) { phrase.classList.add('swap'); swapT = setTimeout(apply, 120); } else apply();
};
range.addEventListener('input', () => paint(true));
scenBtns.forEach(b => b.addEventListener('click', () => {
  scen = +b.dataset.s;
  scenBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  paint(true);
}));
paint(false);
}
