/* Obelisk Group · Happy New Year 2027 celebration. Shown 31 Dec 2026 – 4 Jan 2027 (Dhaka time), once per visit; replayable from the Archive section. */
(function(){
'use strict';
const FROM='2026-12-31',TO='2027-01-04',MUSIC='celebrations/ny2027/ny2027-piano.mp3';
const CSS=`:root{--nav:#0b3d91;--blue2:#2f80ed;--gold:#c9961a;--gold2:#f0c14b;--gold3:#ffe39a;--ink:#12261b;--deep:#041238}
*{box-sizing:border-box;margin:0;padding:0}
.ny{position:fixed;inset:0;z-index:99999;overflow:hidden;font-family:'Inter',system-ui,sans-serif;color:#fff;
 background:radial-gradient(120% 90% at 50% 38%,#4aa0f7 0%,#2f80ed 34%,#1a5fcf 64%,#0d3f95 100%)}
.ny canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
/* cinematic lighting */
.ny .beam{position:absolute;top:-20%;width:46%;height:140%;pointer-events:none;mix-blend-mode:screen;opacity:.0;
 background:linear-gradient(180deg,rgba(255,226,140,.22),rgba(255,226,140,0) 70%);filter:blur(26px)}
.ny .b1{left:-6%;transform:rotate(18deg);transform-origin:50% 0}
.ny .b2{right:-6%;transform:rotate(-18deg);transform-origin:50% 0}
.ny .halo{filter:saturate(.9);position:absolute;left:50%;top:46%;width:90vmin;height:90vmin;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;
 background:radial-gradient(circle,rgba(255,226,150,.3) 0%,rgba(255,200,90,.1) 38%,rgba(255,190,70,0) 68%);opacity:0}
.ny .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(6,28,90,.5) 100%)}
.ny .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,#fff7d6,rgba(255,220,120,.5) 35%,rgba(255,220,120,0) 70%);opacity:0;pointer-events:none}
/* brand cards (as on the website hero) */
.ny .brands{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;gap:12px;padding:clamp(10px,2.2vw,26px) clamp(12px,3.2vw,46px);z-index:3}
.ny .bc{display:flex;align-items:center;gap:12px;background:#fff;color:#0b3d91;border-radius:18px;padding:8px 18px 8px 8px;box-shadow:0 14px 34px rgba(0,0,0,.35),0 0 0 1px rgba(240,193,75,.55);font-weight:800;font-size:clamp(13px,1.75vw,22px);line-height:1.2}
.ny .bc img{width:clamp(44px,5.8vw,80px);height:clamp(44px,5.8vw,80px);object-fit:contain;border-radius:12px;display:block;background:#fff}
.ny .bc.r{flex-direction:row-reverse;padding:8px 8px 8px 18px;text-align:right}
/* message */
.ny .msg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:clamp(40px,6vh,70px) 5vw clamp(92px,13vh,128px);z-index:2}
.ny .hny{font-weight:800;color:var(--gold2);letter-spacing:.52em;margin-right:-.52em;font-size:clamp(16px,min(3.1vw,3.8vh),42px);text-transform:uppercase;color:#ffd75e;text-shadow:0 2px 3px rgba(6,28,90,.7),0 4px 18px rgba(6,28,90,.7)}
.ny .stage{perspective:1400px;margin:clamp(4px,1vh,14px) 0 clamp(16px,4vh,56px);padding:0 2vw}
.ny .num{position:relative;display:inline-block;transform-style:preserve-3d;font-family:'Playfair Display',Georgia,serif;font-weight:900;font-size:clamp(100px,min(26vw,31vh),370px);line-height:1;letter-spacing:.015em;user-select:none}
.ny .num .ly{position:absolute;left:0;top:0;white-space:nowrap;color:#6e4a06;transform:translateZ(calc(var(--i)*var(--sp,-.0115em)))}
.ny .num .ly.f{position:relative;display:block;transform:translateZ(0);
 background:linear-gradient(180deg,#fffbe6 0%,#ffe9a0 18%,#f4cc55 38%,#c9961a 56%,#f6d672 74%,#9a6c0c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
 filter:drop-shadow(0 0 .02em rgba(255,240,180,.9))}
.ny .num .ly.f::after{content:attr(data-t);position:absolute;left:0;top:0;white-space:nowrap;background:linear-gradient(105deg,transparent 36%,rgba(255,255,255,.95) 50%,transparent 64%);background-size:260% 100%;background-position:130% 0;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 4.2s ease-in-out 2.6s infinite}
@keyframes shine{0%{background-position:130% 0}55%,100%{background-position:-60% 0}}
.ny .glowwrap{filter:drop-shadow(0 .06em .1em rgba(0,0,0,.55)) drop-shadow(0 0 .12em rgba(255,196,70,.45))}
.ny .tag{display:flex;flex-wrap:wrap;justify-content:center;gap:.4em 1.2em;font-weight:800;letter-spacing:.2em;font-size:clamp(14px,min(2.35vw,3vh),32px);text-transform:uppercase;text-shadow:0 2px 3px rgba(6,28,90,.75),0 4px 16px rgba(6,28,90,.7)}
.ny .tag span{opacity:0;transform:translateY(14px)}
.ny .tag span:nth-child(2){color:#ffe07a}
.ny .rule{width:min(46vw,420px);height:2px;margin:clamp(12px,2.2vh,24px) auto clamp(10px,1.8vh,20px);background:linear-gradient(90deg,transparent,var(--gold2),transparent);transform:scaleX(0)}
.ny .co{font-family:'Playfair Display',Georgia,serif;font-weight:900;color:var(--gold2);font-size:clamp(22px,min(3.8vw,5vh),52px);letter-spacing:.04em;opacity:0;text-shadow:0 2px 3px rgba(6,28,90,.7),0 4px 16px rgba(6,28,90,.6)}
.ny .slogan{font-weight:600;letter-spacing:.24em;text-transform:uppercase;font-size:clamp(10px,min(1.45vw,1.9vh),19px);color:#fff;margin-top:8px;opacity:0;text-shadow:0 2px 10px rgba(6,28,90,.8)}
/* buttons */
.ny .btns{position:absolute;left:0;right:0;bottom:clamp(14px,3.4vh,36px);display:flex;justify-content:center;gap:12px;z-index:4;opacity:0}
.ny .btn{font:800 clamp(14px,1.6vw,19px)/1 'Inter',sans-serif;cursor:pointer;border-radius:999px;padding:13px 26px;border:2px solid #fff;background:transparent;color:#fff;text-decoration:none}
.ny .btn.g{background:var(--gold);border-color:var(--gold);color:var(--ink)}
.ny .btn:hover{filter:brightness(1.12)}
.ny .x{position:absolute;right:clamp(10px,2vw,22px);top:clamp(70px,9vw,118px);z-index:5;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(255,255,255,.55);background:rgba(3,12,43,.35);color:#fff;font-size:20px;line-height:1;cursor:pointer}
@media (max-width:700px){.ny .num{font-size:31vw}.ny .bc span{display:none}.ny .bc,.ny .bc.r{padding:6px}.ny .hny{letter-spacing:.34em;margin-right:-.34em}.ny .tag{flex-direction:column;gap:.5em;letter-spacing:.16em}.ny .x{top:78px}}
@media (max-height:520px){.ny .brands{display:none}.ny .x{top:10px}.ny .num{font-size:min(30vh,18vw)}}

.ny .cos{display:flex;align-items:center;justify-content:space-between;width:min(88vw,940px);margin-top:clamp(14px,2.6vh,30px);padding-top:clamp(10px,1.6vh,18px);border-top:1px solid rgba(255,224,122,.45);font-weight:800;font-size:clamp(12px,min(1.75vw,2.4vh),24px);letter-spacing:.03em;text-shadow:0 2px 3px rgba(6,28,90,.7),0 3px 12px rgba(6,28,90,.6)}
.ny .cos i{width:6px;height:6px;border-radius:50%;background:#ffd75e;flex:none}
@media (max-width:700px){.ny .cos{flex-direction:column;gap:6px;font-size:13px}.ny .cos i{display:none}}


.ny .cos span{display:flex;flex-direction:column;align-items:center;gap:clamp(8px,1.4vh,14px);text-align:center}
.ny .cos{align-items:flex-end}
.ny .cos span img{width:clamp(48px,min(8vw,8vh),96px);height:clamp(48px,min(8vw,8vh),96px);border-radius:20px;background:#fff;box-shadow:0 10px 26px rgba(3,20,70,.4),0 0 0 2px rgba(240,193,75,.85)}
@media (max-width:700px){.ny .cos{align-items:center}}
.ny .x{top:12px}

.ny .btn{display:inline-block;text-decoration:none;line-height:1}
.ny .glowwrap{filter:none}.ny .num .ly.f{filter:none}.ny .num{will-change:transform}.ny .num .ly{backface-visibility:hidden}
.ny .sndb{position:absolute;right:12px;bottom:10px;z-index:6;font:700 12px 'Inter',sans-serif;color:#fff;background:rgba(6,28,90,.55);border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:8px 14px;cursor:pointer;backdrop-filter:blur(4px)}
.ny .sndb.pulse{animation:nypl 1.6s ease-in-out infinite}@keyframes nypl{50%{box-shadow:0 0 0 7px rgba(255,215,94,.28)}}
`;
/* Golden fireworks engine: lightweight canvas, additive blending, capped particles */
(function(g){
const GOLD=['#fff3c4','#ffe08a','#f0c14b','#ffd24a','#c9961a','#ffffff','#ffcf70'];
function FX(cv,o){o=o||{};this.cv=cv;this.c=cv.getContext('2d');this.p=[];this.r=[];this.s=[];this.rnd=o.rnd||Math.random;this.k=o.k||1;this.max=o.max||900;this.resize();}
FX.prototype.resize=function(){const d=Math.min(window.devicePixelRatio||1,1.75),w=this.cv.clientWidth||innerWidth,h=this.cv.clientHeight||innerHeight;this.cv.width=w*d;this.cv.height=h*d;this.d=d;this.w=w;this.h=h;this.c.setTransform(d,0,0,d,0,0);this.k=w<700?.62:1;};
FX.prototype.rocket=function(x,y){x=x==null?this.w*(.12+.76*this.rnd()):x;y=y==null?this.h*(.14+.3*this.rnd()):y;this.r.push({x:x+(this.rnd()-.5)*40,y:this.h+10,tx:x,ty:y,vy:-(this.h*(.9+.3*this.rnd())),col:GOLD[2],t:0});};
FX.prototype.burst=function(x,y,type){
 type=type||['peony','peony','ring','willow','heart'][Math.floor(this.rnd()*5)];
 const n=Math.round((type==='willow'?90:type==='ring'?70:120)*this.k),sp=(Math.min(this.w,this.h)*.0075)*(.85+.4*this.rnd()),base=this.rnd()<.92?GOLD[1+Math.floor(this.rnd()*4)]:'#fff3c4';
 for(let i=0;i<n&&this.p.length<this.max;i++){let a=i/n*6.2832+this.rnd()*.1,v=type==='ring'?sp:sp*(.25+this.rnd()*.95);
  if(type==='heart'){const t=a;this.p.push({x:x,y:y,vx:16*Math.pow(Math.sin(t),3)*sp*.075,vy:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*sp*.075,life:1,dec:.011+this.rnd()*.004,col:base,g:.018,f:.985,sz:1.8,tr:1});continue}
  this.p.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,dec:(type==='willow'?.0065:.0115)+this.rnd()*.006,col:this.rnd()<.2?GOLD[[0,1,2,3,6][Math.floor(this.rnd()*5)]]:base,g:type==='willow'?.03:.022,f:type==='willow'?.975:.972,sz:type==='willow'?1.7:2.1,tr:1});}
 this.s.push({x:x,y:y,l:1});
};
FX.prototype.step=function(dt,clear){const c=this.c,k=dt*60;
 c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,'+(clear==null?.2:clear)+')';c.fillRect(0,0,this.w,this.h);
 c.globalCompositeOperation='lighter';
 for(let i=this.r.length-1;i>=0;i--){const r=this.r[i];r.t+=dt;r.y+=r.vy*dt*(1-Math.min(.9,r.t*.55));
  const lg=c.createLinearGradient(r.x,r.y,r.x,r.y+46);lg.addColorStop(0,'rgba(255,230,150,.95)');lg.addColorStop(1,'rgba(255,190,70,0)');c.strokeStyle=lg;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x,r.y+46);c.stroke();
  c.fillStyle='rgba(255,244,200,1)';c.beginPath();c.arc(r.x,r.y,2.2,0,6.3);c.fill();
  if(r.y<=r.ty||r.t>1.6){this.burst(r.tx,r.y);this.r.splice(i,1);}}
 c.globalCompositeOperation='source-over';
 for(let i=this.p.length-1;i>=0;i--){const q=this.p[i];q.vx*=Math.pow(q.f,k);q.vy=q.vy*Math.pow(q.f,k)+q.g*k;q.x+=q.vx*k;q.y+=q.vy*k;q.life-=q.dec*k;
  if(q.life<=0){this.p.splice(i,1);continue}
  const a=Math.max(0,q.life),tw=q.life<.35?(.5+.5*Math.sin(q.life*90+i)):1;
  c.strokeStyle=q.col;c.globalAlpha=a*tw;c.lineWidth=q.sz*1.2*(.5+.5*a);c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.vx*2.2,q.y-q.vy*2.2);c.stroke();
  if(q.life>.55){c.fillStyle='#fff6d0';c.globalAlpha=a*.4;c.beginPath();c.arc(q.x,q.y,q.sz*.55,0,6.3);c.fill()}}
 c.globalCompositeOperation='lighter';
 for(let i=this.s.length-1;i>=0;i--){const s=this.s[i];s.l-=.07*k;if(s.l<=0){this.s.splice(i,1);continue}
  const R=Math.min(this.w,this.h)*.34,gr=c.createRadialGradient(s.x,s.y,0,s.x,s.y,R*(1.1-s.l*.5));gr.addColorStop(0,'rgba(255,230,150,'+(.07*s.l)+')');gr.addColorStop(1,'rgba(255,200,80,0)');c.globalAlpha=1;c.fillStyle=gr;c.fillRect(s.x-R,s.y-R,R*2,R*2)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
};
g.FX=FX;
/* build the 3D extruded number */
g.build3D=function(el,text,depth){el.innerHTML='';const n=depth||30;el.style.setProperty('--sp',(-.345/n)+'em');
 for(let i=n;i>=1;i--){const s=document.createElement('span');s.className='ly';s.textContent=text;s.style.setProperty('--i',i);const t=i/n;
  s.style.color='rgb('+Math.round(190-120*t)+','+Math.round(138-92*t)+','+Math.round(18-8*t)+')';el.appendChild(s)}
 const f=document.createElement('span');f.className='ly f';f.textContent=text;f.setAttribute('data-t',text);el.appendChild(f)};
})(window);

let active=null;
const inRange=()=>{const d=new Date(Date.now()+6*3600e3).toISOString().slice(0,10);return d>=FROM&&d<=TO};
function logos(){const im=[...document.querySelectorAll('#home .brands img')].map(i=>i.src).filter(Boolean);return [im[0]||'',im[1]||im[0]||'']}
function run(){
 if(active)return;
 if(!document.getElementById('ny-css')){const s=document.createElement('style');s.id='ny-css';s.textContent=CSS;document.head.appendChild(s)}
 const L=logos();
 const root=document.createElement('div');root.className='ny';root.setAttribute('role','dialog');root.setAttribute('aria-label','Happy New Year 2027 from Obelisk Group');
 root.innerHTML=`<div class="halo" id="ny-halo"></div><div class="beam b1" id="ny-b1"></div><div class="beam b2" id="ny-b2"></div>
 <canvas id="ny-cv"></canvas><canvas id="ny-dust"></canvas><div class="vig"></div><div class="flash" id="ny-flash"></div>
 
 <button class="x" id="ny-x" aria-label="Close celebration">×</button>
 <div class="msg"><div class="hny" id="ny-hny" style="opacity:0">Happy New Year</div>
 <div class="stage"><div class="glowwrap"><div class="num" id="ny-num" style="opacity:0"></div></div></div>
 <div class="tag" id="ny-tag"><span>A New Year.</span><span>New Possibilities.</span><span>New Achievements.</span></div><div class="rule" id="ny-rule"></div>
 <div class="co" id="ny-co">Obelisk Group</div><div class="slogan" id="ny-slg">Enriching Lifestyles &amp; Legacies of Excellence</div>
 <div class="cos" id="ny-cos" style="opacity:0"><span><img src="${L[0]}" alt="Obelisk Properties Ltd. logo">Obelisk Properties Ltd.</span><i></i><span><img src="${L[1]}" alt="Obelisk Dairy Industries PLC logo">Obelisk Dairy Industries PLC</span></div></div>
 <div class="btns" id="ny-btns"><a class="btn g" href="#" id="ny-enter">Enter Website</a><button class="btn" id="ny-replay" type="button">Replay</button></div>
 <button class="sndb" id="ny-snd" type="button" aria-pressed="false">🔇 Music off</button>
 <audio id="ny-au" loop preload="auto" src="${MUSIC}"></audio>`;
 document.body.appendChild(root);const prevOv=document.body.style.overflow;document.body.style.overflow='hidden';
 const $=id=>document.getElementById('ny-'+id);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 build3D($('num'),'2027',innerWidth<700?14:20);
 const cv=$('cv'),dust=$('dust'),fx=new FX(cv,{max:850}),dc=dust.getContext('2d');let D=[];
 dust.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 function sizeDust(){const d=Math.min(devicePixelRatio||1,1.5);dust.width=innerWidth*d;dust.height=innerHeight*d;dc.setTransform(d,0,0,d,0,0);D=[];const n=innerWidth<700?34:70;for(let i=0;i<n;i++)D.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.6+Math.random()*1.7,v:.1+Math.random()*.35,p:Math.random()*6.3})}
 sizeDust();const onRs=()=>{fx.resize();sizeDust()};addEventListener('resize',onRs);
 let T=0,running=false,last=0,ev=[],loopAt=0,dead=false;
 const A=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:'cubic-bezier(.2,.8,.2,1)'},o));
 const at=(t,f)=>ev.push([t,f]);
 function reset(){ev=[];T=0;loopAt=0;fx.p.length=fx.r.length=fx.s.length=0;fx.c.clearRect(0,0,fx.w,fx.h);
  ['hny','num','co','slg','cos','btns'].forEach(i=>{const e=$(i);e.getAnimations().forEach(a=>a.cancel());e.style.opacity=0});
  [...$('tag').children].forEach(s=>{s.getAnimations().forEach(a=>a.cancel());s.style.opacity=0});
  $('rule').getAnimations().forEach(a=>a.cancel());$('rule').style.transform='scaleX(0)';
  ['halo','b1','b2','flash'].forEach(i=>{$(i).getAnimations().forEach(a=>a.cancel());$(i).style.opacity=0})}
 function plan(){const W=fx.w,H=fx.h;
  A($('b1'),[{opacity:0},{opacity:1}],{duration:3000,delay:200});A($('b2'),[{opacity:0},{opacity:1}],{duration:3000,delay:500});
  at(.2,()=>fx.rocket(W*.22,H*.30));at(.7,()=>fx.rocket(W*.78,H*.26));at(1.25,()=>fx.rocket(W*.5,H*.2));at(1.6,()=>fx.rocket(W*.35,H*.4));at(1.9,()=>fx.rocket(W*.66,H*.38));
  at(1.0,()=>A($('hny'),[{opacity:0,transform:'translateY(10px)',letterSpacing:'.9em'},{opacity:1,transform:'none',letterSpacing:'.52em'}],{duration:1600}));
  at(2.55,()=>{fx.burst(W*.5,H*.46,'ring');fx.burst(W*.5,H*.46,'peony');
   A($('flash'),[{opacity:0},{opacity:.9,offset:.18},{opacity:0}],{duration:1300,easing:'ease-out'});
   A($('halo'),[{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:2400});
   const n=$('num');A(n,[{opacity:0,transform:'rotateY(-110deg) rotateX(20deg) scale(.5)'},{opacity:1,transform:'rotateY(-16deg) rotateX(5deg) scale(1)'}],{duration:2300,easing:'cubic-bezier(.16,.84,.24,1)'}).onfinish=()=>{
    if(dead)return;n.style.opacity=1;n.style.transform='rotateY(-16deg) rotateX(5deg)';n.getAnimations().forEach(a=>a.cancel());
    n.animate([{transform:'rotateY(-16deg) rotateX(5deg)'},{transform:'rotateY(16deg) rotateX(3deg)'}],{duration:6500,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})}});
  at(2.9,()=>{fx.rocket(W*.14,H*.3);fx.rocket(W*.86,H*.32)});
  [4.8,5.5,6.2].forEach((t,i)=>at(t,()=>A($('tag').children[i],[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:900})));
  at(6.4,()=>A($('rule'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:1200}));
  at(6.9,()=>{A($('co'),[{opacity:0},{opacity:1}],{duration:1000});A($('slg'),[{opacity:0},{opacity:1}],{duration:1000,delay:300});A($('cos'),[{opacity:0},{opacity:1}],{duration:1000,delay:600})});
  at(7.8,()=>A($('btns'),[{opacity:0},{opacity:1}],{duration:900}));
  at(5.0,()=>{fx.rocket();fx.rocket()});at(6.0,()=>fx.rocket());at(7.0,()=>{fx.rocket();fx.rocket();fx.rocket()})}
 function plain(){['hny','co','slg','cos','btns'].forEach(i=>$(i).style.opacity=1);$('num').style.opacity=1;$('num').style.transform='rotateY(-12deg) rotateX(4deg)';
  [...$('tag').children].forEach(s=>{s.style.opacity=1;s.style.transform='none'});$('rule').style.transform='none';$('halo').style.opacity=1;fx.burst(fx.w*.25,fx.h*.3);fx.burst(fx.w*.75,fx.h*.28);for(let i=0;i<40;i++)fx.step(.016,i?0:1)}
 function frame(ts){if(!running)return;requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;T+=dt;
  while(ev.length&&ev[0][0]<=T)ev.shift()[1]();
  if(T>8.5&&T>loopAt){loopAt=T+.65+Math.random()*.9;fx.rocket();if(Math.random()<.45)setTimeout(()=>{if(!dead)fx.rocket()},160);if(Math.random()<.12)fx.burst(fx.w*(.3+.4*Math.random()),fx.h*(.15+.3*Math.random()),'willow')}
  fx.step(dt);dc.clearRect(0,0,innerWidth,innerHeight);
  for(const p of D){p.y-=p.v;p.p+=.03;if(p.y<-6){p.y=innerHeight+6;p.x=Math.random()*innerWidth}dc.globalAlpha=.25+.55*Math.abs(Math.sin(p.p));dc.fillStyle='#ffe08a';dc.beginPath();dc.arc(p.x+Math.sin(p.p)*6,p.y,p.r,0,6.3);dc.fill()}}
 function start(){reset();if(reduce){plain();return}plan();ev.sort((a,b)=>a[0]-b[0]);running=true;last=performance.now();requestAnimationFrame(frame)}
 /* music: on by default; browsers only allow sound after the visitor's first tap/click, so it starts then if needed */
 const au=$('au'),sb=$('snd');let on=false,wanted=true,fadeT;
 const fade=(to,ms,cb)=>{clearInterval(fadeT);const from=au.volume,t0=performance.now();fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);au.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(fadeT);cb&&cb()}},40)};
 const ui=()=>{sb.textContent=on?'🔊 Music on':'🔇 Music off';sb.setAttribute('aria-pressed',on);sb.classList.remove('pulse')};
 function play(){au.volume=0;const p=au.play();if(p&&p.then)p.then(()=>{on=true;fade(.55,1800);ui();off()}).catch(er=>{on=false;ui();if(er&&er.name==='NotAllowedError'){sb.textContent='\uD83D\uDD07 Tap for music';sb.classList.add('pulse')}else{sb.textContent='\uD83D\uDD07 Music unavailable';try{console.warn('Obelisk NY music:',er&&er.name,au.error&&au.error.code)}catch(x){}}});else{on=true;ui();off()}}
 function stop(){on=false;fade(0,500,()=>au.pause());ui()}
 sb.onclick=e=>{e.stopPropagation();wanted=!on;on?stop():play()};
 /* any first real gesture anywhere (click, key, finger lift) starts the music; keep retrying until it works, unless the visitor switched it off */
 const GE=['pointerup','mouseup','click','touchend','keydown'];
 const first=e=>{if(e.target===sb||on||!wanted||dead)return;if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Tab'||e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta'))return;play()};
 const off=()=>GE.forEach(t=>document.removeEventListener(t,first,true));
 GE.forEach(t=>document.addEventListener(t,first,{capture:true,passive:true}));
 const onVis=()=>{if(document.hidden){running=false;if(on)au.pause()}else{if(!reduce&&!running&&!dead){running=true;last=performance.now();requestAnimationFrame(frame)}if(on)au.play().catch(()=>{})}};
 document.addEventListener('visibilitychange',onVis);
 function close(e){if(e)e.preventDefault();if(dead)return;dead=true;running=false;try{sessionStorage.setItem('ob_ny','1')}catch(x){}
  removeEventListener('resize',onRs);off();document.removeEventListener('visibilitychange',onVis);removeEventListener('keydown',onKey);
  fade(0,500,()=>au.pause());root.style.transition='opacity .6s';root.style.opacity=0;
  setTimeout(()=>{root.remove();document.body.style.overflow=prevOv;active=null},650)}
 const onKey=e=>{if(e.key==='Escape')close()};addEventListener('keydown',onKey);
 $('x').onclick=close;$('enter').onclick=close;$('replay').onclick=()=>{au.currentTime=0;start()};
 active={close};ui();play();
 (document.fonts&&document.fonts.ready||Promise.resolve()).then(start);
}
window.obeliskNY=run;
function auto(){let seen=false;try{seen=!!sessionStorage.getItem('ob_ny')}catch(e){}
 const force=/[?&]ny=1\b/.test(location.search);
 if((inRange()&&!seen&&location.hash!=='#portal')||force)run()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();
