'use strict';
const N=Nachos,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
let state=N.create(Date.now()),last=performance.now(),shown='',menuOpen=false,menuCursor=0,best=0,bestHeight=0,lastPreview='',lastHud='',lastNotice='',demoCoins=0;
const coinKey='nacho-demo-record-v2',finishedRounds=new WeakMap();
function count(v){return Number.isSafeInteger(v)&&v>=0?v:0}
function readRecord(){try{const r=JSON.parse(localStorage.getItem(coinKey)||'null');if(r&&typeof r==='object')return {best:count(r.best),height:count(r.height),coins:count(r.coins)};return {best:count(Number(localStorage.getItem('nacho-demo-best'))),height:count(Number(localStorage.getItem('nacho-demo-height'))),coins:0}}catch{return {best:0,height:0,coins:0}}}
({best,height:bestHeight,coins:demoCoins}=readRecord());
const art=Object.fromEntries(Object.keys(N.ART).map(id=>{let im=new Image();im.src='assets/'+id+'.png';return[id,im]}));
function loaded(){return Object.values(art).every(im=>im.complete&&im.naturalWidth>0)}
function reset(){state=N.create(Date.now());shown='';menuOpen=false;lastPreview='';updatePanel()}
function start(){if(!loaded()){state.message='Loading ingredients…';state.messageTime=1;return}N.start(state);shown='';updatePanel()}
function remember(){if(finishedRounds.has(state))return finishedRounds.get(state);const prior=readRecord();best=Math.max(best,prior.best);bestHeight=Math.max(bestHeight,prior.height);demoCoins=Math.max(demoCoins,prior.coins);const newRecord=state.score>best;if(newRecord)demoCoins++;best=Math.max(best,state.score);bestHeight=Math.max(bestHeight,state.bestHeight);finishedRounds.set(state,newRecord);try{localStorage.setItem(coinKey,JSON.stringify({best,height:bestHeight,coins:demoCoins}))}catch{}return newRecord}
const heightInches=px=>(px/12).toFixed(1)+' in';
function updatePanel(){
 if(menuOpen)return;
 let o=$('overlay'),sig=state.phase;if(shown===sig)return;shown=sig;o.hidden=state.phase==='ride';o.classList.toggle('full-screen',state.phase==='finish');
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>NACHO STACK</h1><p>Bearclaw Cabin</p><p class="secondary">Move the basket left and right to catch falling toppings. Build the highest nachos you can. Three misses end the round.</p><div>▶ Start</div></div>';
 if(state.phase==='exited')o.innerHTML='<div class="panel"><h1>BEARCLAW CABIN</h1><p>Nacho challenge complete.</p><div>▶ Play again</div></div>';
 if(state.phase==='finish'){const record=remember();o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">NACHOS COMPLETE</span><span>✓</span></div><div class="scorecard"><div><span>Toppings</span><span>'+state.caught+'</span></div><div><span>Perfect catches</span><span>'+state.perfect+'</span></div><div><span>Best streak</span><span>×'+state.bestStreak+'</span></div><div class="score-total"><span>TOTAL / BEST</span><span>'+state.score+' / '+best+'</span></div><div class="run-stats"><span>HEIGHT <b>'+heightInches(state.bestHeight)+'</b></span><span>MISSES <b>'+state.misses+'/3</b></span><span>TIME <b>'+state.time.toFixed(1)+'s</b></span><span>BEST HT <b>'+heightInches(bestHeight)+'</b></span></div>'+(record?'<div class="nacho-record"><strong>NEW HIGH SCORE!</strong><span><img src="../assets/items/coin.png" alt="Coin"> +1 coin</span></div>':'')+'<div class="score-reward"><span>Coins '+demoCoins+'</span><span>A · Retry</span></div><div class="exit-row">B · Leave</div></div></section>'}
}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function sprite(id,cx,y){let im=art[id],m=N.ART[id];if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(cx-m.anchor[0]),Math.round(y))}
function render(){
 const yoff=state.camera;
 // Plain warm cabin backdrop; actual ingredients stay visually distinct with no competing art.
 rect('#f6e7c8',0,0,320,288);rect('#efe0bd',0,38,320,250);
 for(let row=-1;row<8;row++){let y=row*40-(yoff%40);rect('#e8d6ad',0,y,320,1);for(let x=0;x<320;x+=64)rect('#eadbb7',x+((row&1)*32),y,1,40)}
 rect('#735f49',0,0,5,288);rect('#735f49',315,0,5,288);
 let floor=263-yoff;if(floor<288){rect('#6d4b38',0,floor,320,5);rect('#ab8054',0,floor+5,320,Math.max(0,288-floor-5));rect('#d6aa70',0,floor+5,320,3)}
 // Stack is stable in basket-local coordinates; later layers occlude lower layers.
 for(let l of state.layers){let sy=l.y-yoff;if(sy+N.ART[l.id].h<0||sy>288)continue;sprite(l.id,state.x+l.x,sy)}
 let f=state.falling;if(f)sprite(f.id,f.x,f.y-yoff);
 // Tiny aim guide underneath target only; never alters collision.
 if(state.phase==='ride'&&!state.falling?.missed){
  let p=N.top(state),cx=state.x+p.x,yy=N.topY(p)-yoff-6;
  if(yy>35&&yy<270){rect('#966f43',cx-14,yy,4,1);rect('#966f43',cx-14,yy,1,4);rect('#966f43',cx+10,yy,4,1);rect('#966f43',cx+13,yy,1,4)}
 }
 let playing=state.phase==='ride'&&!menuOpen,hud=$('hud'),n=$('next'),notice=$('notice');hud.hidden=!playing;n.hidden=!playing;notice.hidden=!playing||!state.messageTime;
 let txt='<span>'+state.score+' PTS</span><span>×'+state.streak+' STREAK</span><span>'+('♥'.repeat(3-state.misses))+('♡'.repeat(state.misses))+'</span>';if(txt!==lastHud){lastHud=txt;hud.innerHTML=txt}
 if(state.preview!==lastPreview){lastPreview=state.preview;n.innerHTML='<span>NEXT</span><img src="assets/'+state.preview+'.png" alt="">'}
 if(state.message!==lastNotice){lastNotice=state.message;notice.textContent=state.message}
 $('hint').textContent=state.phase==='ride'?'← → Move basket · MENU Pause':state.phase==='finish'?'A · Retry · B · Leave':state.phase==='exited'?'Bearclaw Cabin':'A · Start stacking';
}
function drawMenu(){let o=$('overlay');o.hidden=false;o.classList.remove('full-screen');o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Start over','Instructions','Leave'].map((l,i)=>'<div class="pick-row '+(i===menuCursor?'current':'')+'">'+(i===menuCursor?'▶ ':'　')+l+'</div>').join('')+'<p class="secondary">A select · B back</p></div>'}
function closeMenu(){menuOpen=false;state.held.clear();last=performance.now();shown='';updatePanel()}
function toggleMenu(){if(menuOpen){closeMenu();return}if(state.phase==='intro'||state.phase==='exited')return;menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function control(k,down){if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawMenu()}else if(k==='a'){if(menuCursor===0)closeMenu();else if(menuCursor===3){menuOpen=false;state.phase='exited';state.held.clear();shown='';updatePanel()}else{let again=menuCursor===1;reset();if(again)start()}}return}
 if(down&&state.phase==='finish'&&k==='b'){state.phase='exited';state.held.clear();shown='';updatePanel();return}
 if(down&&(state.phase==='intro'||state.phase==='finish'||state.phase==='exited')&&k==='a'){if(state.phase!=='intro')reset();start();return}N.input(state,k,down)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b'};
const pointers=new Map();
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});let release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');if(![...pointers.values()].some(p=>p.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('m').onclick=toggleMenu;
function frame(t){let dt=Math.min(.06,Math.max(0,(t-last)/1000));if(!menuOpen)N.tick(state,dt);last=t;updatePanel();render();requestAnimationFrame(frame)}updatePanel();requestAnimationFrame(frame);
