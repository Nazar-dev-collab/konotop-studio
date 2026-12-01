{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const slides=[...document.querySelectorAll('.slide')];
const ids=slides.map(s=>s.id);
const $=id=>document.getElementById(id);
const warp=$('warp'),board=$('board'),chipY=$('chipY'),chipE=$('chipE'),dotsBox=$('dots'),prev=$('prev'),next=$('next');
const notes=$('notes'),notesBtn=$('notesBtn');
const POOL='АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЮЯ';
let cur=-1,busy=false,queued=null,timers=[],wtimers=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let seed=7;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const R=(a,b)=>a+Math.random()*(b-a);
const later=(fn,ms)=>{timers.push(setTimeout(fn,ms))};
const clearTimers=()=>{timers.forEach(clearTimeout);timers=[]};
const wlater=(fn,ms)=>{wtimers.push(setTimeout(fn,ms))};
const f1=n=>n.toFixed(1);

/* headings split into letters */
document.querySelectorAll('.h').forEach(h=>{
  const t=h.textContent.trim().replace(/\s+/g,' ');
  h.setAttribute('aria-label',t);
  let i=0;
  h.innerHTML=t.split(' ').map(w=>'<span class="w" aria-hidden="true">'+[...w].map(c=>'<span class="ch" style="--i:'+(i++)+'">'+esc(c)+'</span>').join('')+'</span>').join(' ');
});

/* generated parts of the pictures */
const fill=(id,html)=>{const g=$(id);if(g)g.innerHTML=html};
let t='';
for(let i=0;i<120;i++){const a=i*3*Math.PI/180,big=i%10===0,r2=big?262:272;t+=`<line x1="${f1(300+284*Math.cos(a))}" y1="${f1(300+284*Math.sin(a))}" x2="${f1(300+r2*Math.cos(a))}" y2="${f1(300+r2*Math.sin(a))}" stroke="#FFD500" stroke-opacity="${big?1:.55}" stroke-width="${big?3:1.5}"/>`}
fill('ticks',t);
t='';const OL='АБВГҐДЕЄЖЗИІЇЙКЛМН';
[...OL].forEach((c,i)=>{const d=i*360/OL.length,a=d*Math.PI/180,x=300+164*Math.cos(a),y=300+164*Math.sin(a);t+=`<text x="${f1(x)}" y="${f1(y)}" transform="rotate(${f1(d+90)} ${f1(x)} ${f1(y)})" text-anchor="middle" dominant-baseline="central" font-family="Unbounded, sans-serif" font-size="22" font-weight="700" fill="#fff" fill-opacity=".9">${c}</text>`});
fill('orbit',t);
t='';
for(let i=0;i<24;i++){const a1=(i*15-3)*Math.PI/180,a2=(i*15+3)*Math.PI/180;t+=`<path d="M240 250L${f1(240+420*Math.cos(a1))} ${f1(250+420*Math.sin(a1))}L${f1(240+420*Math.cos(a2))} ${f1(250+420*Math.sin(a2))}Z" fill="#FFF6D8"/>`}
fill('rays',t);
t='';seed=11;
const GC=['#3E2A10','#5C3D16','#7A5420','#4A3312'];
for(let i=0;i<64;i++){const x=i*25+rnd()*20,y=800+rnd()*95,n=4+(rnd()*3|0);let b='';for(let k=0;k<n;k++){const h=40+rnd()*72,dx=(rnd()-.5)*28;b+=`<path d="M${f1(x+k*3)} ${f1(y)}q${f1(dx/3)} ${f1(-h/2)} ${f1(dx)} ${f1(-h)}" stroke="${GC[k%4]}" stroke-width="${f1(2+rnd()*1.6)}" fill="none" stroke-linecap="round"/>`}t+=`<g class="sway" style="transform-origin:${f1(x)}px ${f1(y)}px;animation-duration:${(3.2+rnd()*2).toFixed(2)}s;animation-delay:${(-rnd()*4).toFixed(2)}s">${b}</g>`}
fill('grass',t);
let s1='',s2='';
for(let i=0;i<10;i++){const l=`<line x1="${f1(199+i*2.4)}" y1="40" x2="${f1(156+i*9.4)}" y2="472"/>`;if(i%2)s2+=l;else s1+=l}
for(let j=0;j<14;j++){const y=150+j*21,x=292+44*Math.sin(Math.PI*(j+1)/15);const l=`<line x1="${f1(x)}" y1="${y}" x2="${f1(250+j*1.5)}" y2="472"/>`;if(j%2)s2+=l;else s1+=l}
fill('str1',s1);fill('str2',s2);
t='';
for(let i=0;i<28;i++){const x=70+i*10;t+=`<rect x="${x}" y="556" width="6" height="50" rx="3" class="bar" style="transform-origin:${x+3}px 581px;animation-delay:${(-i*.09).toFixed(2)}s"/>`}
fill('wavebars',t);
t='';
[[94,11],[126,10],[158,9]].forEach(([y,n])=>{for(let i=0;i<n;i++){const x=260+(i-(n-1)/2)*36;t+=`<g transform="translate(${x} ${y})"><g class="key"><circle r="13" fill="#2E2A24"/><circle r="10" fill="#EFE6D0"/></g></g>`}});
fill('keys',t);
const keys=[...document.querySelectorAll('.key')];
const press=()=>{if(!keys.length)return;const k=keys[Math.random()*keys.length|0];k.classList.add('dn');setTimeout(()=>k.classList.remove('dn'),90)};

/* scramble titles */
function scramble(el){
  const txt=el.dataset.text||(el.dataset.text=el.textContent);
  clearInterval(el._iv);
  if(reduce){el.textContent=txt;return}
  const ch=[...txt];let f=0;
  el._iv=setInterval(()=>{
    f++;let done=true;
    el.textContent=ch.map((c,i)=>{if(c===' ')return c;if(f>=5+i*1.4)return c;done=false;return POOL[Math.random()*POOL.length|0]}).join('');
    if(done){clearInterval(el._iv);el.textContent=txt}
  },45);
}

/* background particles */
const fxc=document.createElement('canvas');fxc.setAttribute('aria-hidden','true');
const fx=fxc.getContext('2d');
let W=1,H=1,mode='none',parts=[],raf=0,last=0;
const dot=(x,y,r,c)=>{fx.beginPath();fx.arc(x,y,r,0,6.283);fx.fillStyle=c;fx.fill()};
const MODES={
  stars:{n:110,mk:()=>({x:R(0,W),y:R(0,H),r:R(.6,2),p:R(0,6.3),s:R(.6,1.8),c:Math.random()<.35?'255,213,0':'255,255,255'}),
    up:(p,dt)=>{p.y-=dt*6;if(p.y<-4)p.y=H+4},
    dr:(p,t)=>dot(p.x,p.y,p.r,`rgba(${p.c},${(.35+.45*Math.sin(t*p.s+p.p)).toFixed(3)})`)},
  snow:{n:140,mk:()=>({x:R(0,W),y:R(-H,H),r:R(1,3.2),v:R(18,48),p:R(0,6.3)}),
    up:(p,dt,t)=>{p.y+=p.v*dt;p.x+=Math.sin(t*.8+p.p)*12*dt;if(p.y>H+5){p.y=-5;p.x=R(0,W)}},
    dr:p=>dot(p.x,p.y,p.r,'rgba(240,244,255,.85)')},
  dust:{n:70,mk:()=>({x:R(0,W),y:R(0,H),r:R(.8,2.6),v:R(5,16),p:R(0,6.3)}),
    up:(p,dt,t)=>{p.y-=p.v*dt;p.x+=Math.sin(t*.5+p.p)*6*dt;if(p.y<-5){p.y=H+5;p.x=R(0,W)}},
    dr:(p,t)=>dot(p.x,p.y,p.r,`rgba(190,135,30,${(.35+.3*Math.sin(t*1.3+p.p)).toFixed(3)})`)},
  pollen:{n:60,mk:()=>({x:R(0,W),y:R(0,H*.85),r:R(1,2.4),v:R(10,26),p:R(0,6.3)}),
    up:(p,dt,t)=>{p.x+=p.v*dt;p.y+=Math.sin(t+p.p)*8*dt;if(p.x>W+5){p.x=-5;p.y=R(0,H*.85)}},
    dr:(p,t)=>dot(p.x,p.y,p.r,`rgba(255,246,220,${(.5+.3*Math.sin(t*2+p.p)).toFixed(3)})`)},
  sparks:{n:46,mk:()=>({x:R(0,W),y:R(0,H),r:R(.8,2),v:R(14,34),p:R(0,6.3)}),
    up:(p,dt,t)=>{p.y-=p.v*dt;p.x+=Math.sin(t*1.5+p.p)*10*dt;if(p.y<-5){p.y=H+5;p.x=R(0,W)}},
    dr:(p,t)=>dot(p.x,p.y,p.r,`rgba(255,${170+(60*Math.sin(p.p)|0)},80,${(.5+.3*Math.sin(t*3+p.p)).toFixed(3)})`)},
  bubbles:{n:26,mk:()=>({x:R(0,W),y:R(0,H),r:R(5,20),v:R(10,26),p:R(0,6.3),c:Math.random()<.5?'0,87,183':'220,170,0'}),
    up:(p,dt,t)=>{p.y-=p.v*dt;p.x+=Math.sin(t*.7+p.p)*8*dt;if(p.y<-30){p.y=H+30;p.x=R(0,W)}},
    dr:p=>{fx.beginPath();fx.arc(p.x,p.y,p.r,0,6.283);fx.strokeStyle=`rgba(${p.c},.3)`;fx.lineWidth=2;fx.stroke()}},
  letters:{n:44,mk:()=>({x:R(0,W),y:R(-H,H),s:R(16,42),v:R(30,70),a:R(0,6.3),w:R(-1,1),c:POOL[Math.random()*POOL.length|0]}),
    up:(p,dt)=>{p.y+=p.v*dt;p.a+=p.w*dt;if(p.y>H+40){p.y=-40;p.x=R(0,W)}},
    dr:p=>{fx.save();fx.translate(p.x,p.y);fx.rotate(p.a);fx.font=`800 ${p.s|0}px Unbounded, sans-serif`;fx.fillStyle='rgba(0,87,183,.3)';fx.fillText(p.c,-p.s/3,p.s/3);fx.restore()}}
};
function sizeFx(){
  const host=fxc.parentNode;const r=host?host.getBoundingClientRect():{width:innerWidth,height:innerHeight};
  const d=Math.min(2,devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);
  fxc.width=Math.round(W*d);fxc.height=Math.round(H*d);fx.setTransform(d,0,0,d,0,0);
}
function setMode(m){
  mode=MODES[m]?m:'none';const M=MODES[mode];
  parts=M?Array.from({length:Math.round(M.n*Math.min(1.4,Math.max(.45,W*H/(1280*800))))},M.mk):[];
  fx.clearRect(0,0,W,H);
  if(reduce&&M){parts.forEach(p=>M.dr(p,0))}
  kick();
}

/* warp tunnel */
const wc=$('warpc'),wx=wc.getContext('2d');
let WW=1,WH=1,warpOn=false,wst=[],wt=0;
function sizeWarp(){const d=Math.min(2,devicePixelRatio||1);WW=innerWidth;WH=innerHeight;wc.width=Math.round(WW*d);wc.height=Math.round(WH*d);wx.setTransform(d,0,0,d,0,0)}
function drawWarp(dt){
  wt+=dt;
  const sp=wt<.8?.5+wt*2.6:Math.max(.35,2.58-(wt-.8)*3.2);
  wx.fillStyle='rgba(4,5,12,.32)';wx.fillRect(0,0,WW,WH);
  const cx=WW/2,cy=WH/2,f=Math.max(WW,WH)*.32;
  wx.lineCap='round';
  for(const s of wst){
    const pz=s.z;s.z-=dt*sp;
    if(s.z<=.03){s.x=R(-1,1);s.y=R(-1,1);s.z=R(.7,1.3);continue}
    const x1=cx+s.x/pz*f,y1=cy+s.y/pz*f,x2=cx+s.x/s.z*f,y2=cy+s.y/s.z*f;
    wx.strokeStyle=`rgba(${s.c},${Math.min(1,1.25-s.z).toFixed(3)})`;
    wx.lineWidth=Math.max(.6,(1.35-s.z)*2.6);
    wx.beginPath();wx.moveTo(x1,y1);wx.lineTo(x2,y2);wx.stroke();
  }
}

function frame(ts){
  raf=0;
  const dt=Math.min(.05,Math.max(0,(ts-last)/1000));last=ts;const t=ts/1000;
  const M=MODES[mode];
  if(M){fx.clearRect(0,0,W,H);for(const p of parts){M.up(p,dt,t);M.dr(p,t)}}
  if(warpOn)drawWarp(dt);
  if((M||warpOn)&&!document.hidden)raf=requestAnimationFrame(frame);
}
function kick(){if(!raf&&!reduce&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',kick);

const hex2rgb=h=>{const n=parseInt(h.slice(1),16);return `${n>>16&255},${n>>8&255},${n&255}`};
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" width="100%" height="100%">${p}</svg>`;
const ICONS={
  start:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  rus:I('<path d="M20 3C13 3 7 8 6 16l-2 5"/><path d="M6 16c5 0 10-3 12-9"/><path d="M9 12h5"/>'),
  vertep:I('<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/><circle cx="12" cy="12" r="3"/>'),
  kobzari:I('<path d="M12 2v6"/><path d="M12 8c-4 0-6.5 4-6.5 7.5S8.5 22 12 22s6.5-3 6.5-6.5S16 8 12 8z"/><circle cx="11" cy="14.5" r="1.6"/><path d="M10 19h4"/>'),
  knyha:I('<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>'),
  kalky:I('<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V4h10v6"/><path d="M7 14h.01M10 14h.01M13 14h.01M16 14h.01M8 17h8"/>'),
  sohodni:I('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/><path d="M9 7h6M9 10h4"/>'),
  vysnovky:I('<path d="M6 2h12M6 22h12"/><path d="M7 2c0 6 10 6 10 10S7 16 7 22"/><path d="M17 2c0 6-10 6-10 10s10 4 10 10"/>'),
  dyakuyu:I('<path d="M12 21s-8-5.4-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 10c0 5.6-8 11-8 11z"/>')
};
const FLAP='0123456789XVIЛАЄЇҐЖ';
function flapTo(label){
  const ch=[...label];
  board.innerHTML=ch.map(()=>'<div class="cell"><span></span></div>').join('');
  [...board.querySelectorAll('span')].forEach((sp,i)=>{
    let n=0;const stop=5+i*2;
    const tick=()=>{n++;const fin=n>=stop;sp.textContent=fin?ch[i]:FLAP[Math.random()*FLAP.length|0];
      if(sp.animate)sp.animate([{transform:'rotateX(-80deg)',opacity:.35},{transform:'none',opacity:1}],{duration:70,easing:'ease-out'});
      if(!fin)wlater(tick,64)};
    wlater(tick,140+i*40);
  });
}
function warpStart(from,to){
  const s=slides[to],acc=s.dataset.acc||'#FFD500',rgb=hex2rgb(acc);
  warp.style.setProperty('--wacc',acc);
  sizeWarp();wx.fillStyle='#04050C';wx.fillRect(0,0,WW,WH);
  const n=Math.round(150*Math.min(1.3,Math.max(.5,WW*WH/(1280*800))))+50;
  wst=Array.from({length:n},()=>({x:R(-1,1),y:R(-1,1),z:R(.2,1.3),c:Math.random()<.55?rgb:'255,255,255'}));
  wt=0;warpOn=true;
  $('wIco').innerHTML=ICONS[s.id]||ICONS.start;
  $('wEra').textContent=s.dataset.era;
  $('wThen').innerHTML=s.dataset.then.split(' ').map((w,i)=>`<span style="--i:${i}">${esc(w)}</span>`).join(' ');
  const a=+slides[from].dataset.yn,b=+s.dataset.yn;
  $('wDir').textContent=b<a?'Подорож у минуле':'Подорож у майбутнє';
  board.innerHTML='';
  warp.classList.remove('out');void warp.offsetWidth;warp.classList.add('in');
  flapTo(s.dataset.year);
  kick();
}

/* per-slide scenes */
function typeInto(el,str,t){[...str].forEach((c,i)=>later(()=>{el.textContent+=c;press()},t+i*42));return t+str.length*42}
function typeKalky(s){
  const rows=[...s.querySelectorAll('.pairs li')];
  if(reduce)return;
  rows.forEach(r=>{r.classList.remove('struck','done');r.querySelectorAll('[data-t]').forEach(x=>x.textContent='')});
  let t=900;
  rows.forEach(r=>{
    const bad=r.querySelector('.bad'),good=r.querySelector('.good');
    t=typeInto(bad,bad.dataset.t,t);
    t+=220;later(()=>r.classList.add('struck'),t);
    t+=320;t=typeInto(good,good.dataset.t,t);
    later(()=>r.classList.add('done'),t);t+=260;
  });
}
function chat(s){
  const msgs=[...s.querySelectorAll('.msg')],typing=s.querySelector('.typing');
  if(reduce)return;
  msgs.forEach(m=>m.classList.add('hid'));typing.classList.add('hid');
  let t=700;
  msgs.forEach(m=>{
    if(m.classList.contains('in')){later(()=>typing.classList.remove('hid'),t);t+=850;later(()=>typing.classList.add('hid'),t)}
    later(()=>m.classList.remove('hid'),t);t+=m.classList.contains('in')?450:1000;
  });
}
function enter(s){
  clearTimers();
  s.querySelectorAll('.scr').forEach(scramble);
  if(s.id==='kalky')typeKalky(s);
  if(s.id==='sohodni')chat(s);
}
function leave(s){
  clearTimers();
  s.querySelectorAll('.pairs li').forEach(r=>{r.querySelectorAll('[data-t]').forEach(x=>x.textContent=x.dataset.t);r.classList.add('struck','done')});
  s.querySelectorAll('.msg').forEach(m=>m.classList.remove('hid'));
  const ty=s.querySelector('.typing');if(ty)ty.classList.add('hid');
}

/* navigation */
dotsBox.innerHTML=slides.map((s,i)=>`<button class="dot" type="button" data-go="${i}" aria-label="${esc((i+1)+'. '+s.dataset.era)}">${esc(s.dataset.short)}</button>`).join('');
const dots=[...dotsBox.children];
function fillNotes(){
  const s=slides[cur];
  $('nCount').textContent=`Слайд ${cur+1} з ${slides.length}`;
  $('nTitle').textContent=s.getAttribute('aria-label');
  $('nBody').innerHTML=s.querySelector('.note').innerHTML;
}
function toggleNotes(force){
  const open=typeof force==='boolean'?force:!notes.classList.contains('open');
  notes.classList.toggle('open',open);notes.setAttribute('aria-hidden',String(!open));notesBtn.setAttribute('aria-expanded',String(open));
  if(open){fillNotes();$('notesClose').focus()}else if(notes.contains(document.activeElement))notesBtn.focus();
}
function updateUI(){
  const s=slides[cur];
  chipY.textContent=s.dataset.year;chipE.textContent=s.dataset.era;
  if(!reduce&&chipY.animate)chipY.animate([{transform:'rotateX(90deg)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)'});
  dots.forEach((d,i)=>{if(i===cur)d.setAttribute('aria-current','step');else d.removeAttribute('aria-current')});
  prev.disabled=cur===0;next.disabled=cur===slides.length-1;
  if(notes.classList.contains('open'))fillNotes();
}
function activate(n){
  const old=slides[cur];
  if(old){old.classList.remove('on');old.inert=true;old.setAttribute('aria-hidden','true');leave(old)}
  cur=n;const s=slides[n];
  s.inert=false;s.removeAttribute('aria-hidden');
  s.querySelector('.stage').scrollTop=0;
  void s.offsetWidth;
  s.classList.add('on');
  s.querySelector('.fx-slot').appendChild(fxc);sizeFx();setMode(s.dataset.fx);
  enter(s);updateUI();
  if(location.hash.slice(1)!==s.id){try{history.replaceState(null,'','#'+s.id)}catch(e){}}
}
function go(n){
  n=Math.max(0,Math.min(slides.length-1,n));
  if(n===cur)return;
  if(busy){queued=n;return}
  const from=cur;
  if(reduce||from<0){activate(n);return}
  busy=true;
  warpStart(from,n);
  setTimeout(()=>{warp.classList.add('out');warp.classList.remove('in');activate(n)},1300);
  setTimeout(()=>{
    warp.classList.remove('out');warpOn=false;wtimers.forEach(clearTimeout);wtimers=[];busy=false;
    if(queued!==null&&queued!==cur){const q=queued;queued=null;go(q)}else queued=null;
  },1760);
}
slides.forEach(s=>{s.inert=true;s.setAttribute('aria-hidden','true')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});
prev.addEventListener('click',()=>go(cur-1));
next.addEventListener('click',()=>go(cur+1));
notesBtn.addEventListener('click',()=>toggleNotes());
$('notesClose').addEventListener('click',()=>toggleNotes(false));
const fsBtn=$('fsBtn');
if(!document.fullscreenEnabled)fsBtn.hidden=true;
const fs=()=>{try{if(document.fullscreenElement)document.exitFullscreen();else{const p=document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
fsBtn.addEventListener('click',fs);
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;
  if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'||k===' '){if(k===' '&&e.target.closest&&e.target.closest('button'))return;e.preventDefault();go(cur+1)}
  else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();go(cur-1)}
  else if(k==='Home'){e.preventDefault();go(0)}
  else if(k==='End'){e.preventDefault();go(slides.length-1)}
  else if(k==='n'||k==='N'||k==='т'||k==='Т')toggleNotes();
  else if(k==='f'||k==='F'||k==='а'||k==='А')fs();
  else if(k==='Escape'&&notes.classList.contains('open'))toggleNotes(false);
});
let sx=0,sy=0;
const deck=$('deck');
deck.addEventListener('touchstart',e=>{const p=e.touches[0];sx=p.clientX;sy=p.clientY},{passive:true});
deck.addEventListener('touchend',e=>{const p=e.changedTouches[0],dx=p.clientX-sx,dy=p.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)go(dx<0?cur+1:cur-1)},{passive:true});
addEventListener('hashchange',()=>{const i=ids.indexOf(location.hash.slice(1));if(i>=0)go(i)});
let rz=0;
addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{sizeFx();if(reduce)setMode(mode);if(warpOn)sizeWarp()},120)});
const start=ids.indexOf(location.hash.slice(1));
activate(start>=0?start:0);
}
