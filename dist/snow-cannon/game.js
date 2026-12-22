'use strict';
const S=SnowCannon,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
const KEY='snow-cannon-demo-record-v1';
let state=S.create(),last=performance.now(),shown='',menuOpen=false,menuCursor=0,best=S.record(null),banked=false,earned=0,lastHud='',lastHint='';
try{best=S.record(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{}
const blake=new Image();blake.src='assets/blake.png';
function reset(){state=S.create();banked=false;earned=0;shown='';menuOpen=false;updatePanel()}
function start(){if(!blake.complete||!blake.naturalWidth)return;S.start(state);last=performance.now();shown='';updatePanel()}
function bank(){if(banked)return;banked=true;let r=S.bankRecord(best,state.score);earned=r.earned;best={best:r.best,demoCoins:r.demoCoins};try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}}
function updatePanel(){if(menuOpen)return;let o=$('overlay');if(shown===state.phase)return;shown=state.phase;o.hidden=state.phase==='play';o.classList.toggle('full-screen',state.phase==='finish');
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>SNOW CANNON</h1><p>Cover the dirt before it reaches the base.</p><p class="secondary">← → Aim · Hold A to spray.<br>Brown patches take one hit, chunky clumps take two.</p><div>▶ Start</div></div>';
 if(state.phase==='finish'){bank();o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">SNOW REPORT</span></div><div class="scorecard"><div><span>Dirt patches cleared</span><span>'+state.cleared+'</span></div><div><span>Waves cleared</span><span>'+state.wavesCleared+'</span></div><div class="score-total"><span>SCORE / BEST</span><span>'+state.score+' / '+best.best+'</span></div><div class="run-stats"><span>WAVE <b>'+state.wave+'</b></span><span>ACCURACY <b>'+Math.round(state.hitCount/Math.max(1,state.shotCount)*100)+'%</b></span><span>TIME <b>'+(state.time/1000).toFixed(1)+'s</b></span><span>DEMO COINS <b>'+best.demoCoins+'</b></span></div><div class="score-reward"><span>'+(earned?'<img src="assets/coin.png" alt="Coin"> +1 RECORD!':'Try again!')+'</span><span>A · Replay</span></div></div><div class="mini">Snow only · Demo records</div></section>'}
}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function patch(p){
 let x=p.x,y=p.y,w=p.w,h=p.h,chunk=p.maxHp>1,cracked=chunk&&p.hp===1;
 rect('#5e4637',x+2,y+1,w-4,h-1);rect('#5e4637',x,y+4,w,h-7);
 rect(cracked?'#b9c4be':chunk?'#7a5741':'#98704e',x+2,y+3,w-4,h-5);
 rect(cracked?'#e1e8e1':chunk?'#ac8061':'#c49b72',x+3,y+4,w-7,3);
 rect(cracked?'#e8f6f8':chunk?'#e0c4a2':'#e6d5b8',x+5,y+5,4,3);
 for(let i=0;i<5;i++)rect(cracked?'#e9f4f7':chunk?'#674a37':'#855f40',x+4+(i*11)%(w-8),y+8+(i*7)%(h-10),2+(i%2),2);
 if(chunk){if(cracked){rect('#fcffff',x+12,y+1,2,8);rect('#fcffff',x+14,y+8,7,2);rect('#fcffff',x+21,y+10,2,8);rect('#fcffff',x+7,y+14,9,4)}else{rect('#624538',x+6,y+8,w-12,3);rect('#6b4b38',x+14,y+11,3,6)}}
 if(p.flash>0)rect('#ffffff',x+6,y+4,w-12,3);
}
function cannon(x){
 // Stationary snowmaking machine; snow nozzle emits only pale flakes.
 const y=243;rect('#b9cfd7',x-20,y+27,40,4);
 rect('#365766',x-12,y+7,24,20);rect('#5e8696',x-10,y+5,20,18);rect('#9ab2bd',x-7,y+8,14,10);
 rect('#2a4e60',x-7,y-7+Math.round(state.recoil*20),14,15);rect('#6b93a7',x-5,y-8+Math.round(state.recoil*20),10,12);rect('#edf8fc',x-4,y-10,8,4);
 rect('#2a3942',x-13,y+24,9,5);rect('#2a3942',x+4,y+24,9,5);rect('#83a0a8',x-11,y+25,5,2);rect('#83a0a8',x+6,y+25,5,2);
 if(blake.complete&&blake.naturalWidth){let h=39,w=Math.round(blake.naturalWidth*h/(blake.naturalHeight||blake.naturalWidth)),side=x>280?-1:1;g.drawImage(blake,Math.round(x+side*15-w/2),239,w,h)}
}
function render(){
 rect('#e5f0f6',0,0,320,288);rect('#f3f9fc',6,36,308,246);
 for(let y=44;y<236;y+=24)for(let x=14;x<306;x+=29)if((x+y)%3===0)rect('#dfeef3',x,y,2,1);
 rect('#bfd7e2',6,S.LOSS_Y-3,308,2);for(let x=8;x<313;x+=14)rect('#b27c5f',x,S.LOSS_Y-3,6,2);
 for(let f of state.flashes){rect('#d6ebf2',f.x,f.y,f.w,f.h);rect('#ffffff',f.x+2,f.y+2,f.w-4,f.h-4);rect('#f4fcff',f.x+5,f.y+6,f.w-10,f.h-9)}
 for(let p of state.patches)patch(p);
 for(let sh of state.shots){rect('#a7cfdf',sh.x-2,sh.y,5,10);rect('#ffffff',sh.x-1,sh.y-1,3,7);rect('#ffffff',sh.x-5,sh.y+7,2,2);rect('#eafaff',sh.x+4,sh.y+11,2,2)}
 for(let p of state.particles)rect(p.life>.3?'#ffffff':'#c4e1ed',p.x,p.y,p.life>.3?3:2,p.life>.3?3:2);
 cannon(state.x);
 if(state.messageTime>0&&state.phase==='play'){g.save();g.font='30px MonogramExtended, monospace';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#fffdf1';g.strokeText(state.message,160,190);g.fillStyle='#32788b';g.fillText(state.message,160,190);g.restore()}
 let hud=$('hud');hud.hidden=state.phase!=='play'||menuOpen;let str='<span>WAVE '+state.wave+'</span><span>'+state.score+' PTS</span><span>'+state.patches.length+' LEFT</span>';if(str!==lastHud){lastHud=str;hud.innerHTML=str}
 let hint=state.phase==='play'?'← → Aim · Hold A · MENU Pause':state.phase==='finish'?'A · Replay':'A · Start';if(hint!==lastHint){lastHint=hint;$('hint').textContent=hint}
}
function drawMenu(){let o=$('overlay');o.hidden=false;o.classList.remove('full-screen');o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Restart','Instructions'].map((l,i)=>'<div class="pick-row '+(i===menuCursor?'current':'')+'">'+(i===menuCursor?'▶ ':'　')+l+'</div>').join('')+'<p class="secondary">A select · B back</p></div>'}
function closeMenu(){menuOpen=false;state.held.clear();last=performance.now();shown='';updatePanel()}
function toggleMenu(){if(menuOpen){closeMenu();return}if(state.phase!=='play')return;menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function control(k,down){if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?2:1))%3;drawMenu()}else if(k==='a'){if(menuCursor===0)closeMenu();else{let again=menuCursor===1;reset();if(again)start()}}return}
 if(down&&k==='a'&&(state.phase==='intro'||state.phase==='finish')){if(state.phase==='finish')reset();start();return}
 if(down&&k==='b'&&state.phase==='play'){toggleMenu();return}S.input(state,k,down)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b'};
const pointers=new Map();for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');if(![...pointers.values()].some(p=>p.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear();if(state.phase==='play'&&!menuOpen)toggleMenu()});
$('m').onclick=toggleMenu;
function frame(t){let dt=Math.min(60,Math.max(0,t-last));last=t;if(!menuOpen)S.tick(state,dt);updatePanel();render();requestAnimationFrame(frame)}updatePanel();requestAnimationFrame(frame);
