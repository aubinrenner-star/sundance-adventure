'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const N=Nachos,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
let state=N.create(Date.now()),last=performance.now(),shown='',menuOpen=false,menuCursor=0,best=0,bestHeight=0,lastPreview='',lastHud='',lastNotice='',demoCoins=0;
const coinKey='nacho-demo-record-v2',finishedRounds=new WeakMap();
function count(v){return Number.isSafeInteger(v)&&v>=0?v:0}
function readRecord(){try{const r=JSON.parse(localStorage.getItem(coinKey)||'null');if(r&&typeof r==='object')return {best:count(r.best),height:count(r.height),coins:count(r.coins)};return {best:count(Number(localStorage.getItem('nacho-demo-best'))),height:count(Number(localStorage.getItem('nacho-demo-height'))),coins:0}}catch{return {best:0,height:0,coins:0}}}
const embedded=typeof location!=='undefined'&&new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
let hostSession='',roundNumber=1,waitingRound=0,hostError='',lastHostHint='';
if(!embedded)({best,height:bestHeight,coins:demoCoins}=readRecord());
else document.documentElement.classList.add('embedded');
function sendHost(message){if(embedded)window.parent.postMessage({...message,session:hostSession},location.origin)}
function quitNachos(){state.held.clear();if(embedded){sendHost({type:'sundance-nacho-quit'});return}if(leaveReplayGame())return;state.phase='exited';shown='';updatePanel()}
function hostMessage(e){const m=e.data;if(!embedded||e.origin!==location.origin||e.source!==window.parent||!m||typeof m!=='object')return;
 if(m.type==='sundance-nacho-init'&&!hostSession){hostSession=String(m.session);best=count(m.best);bestHeight=count(m.height);demoCoins=count(m.coins);shown='';updatePanel();return}
 if(m.session!==hostSession||!hostSession)return;
 if(m.type==='sundance-nacho-key'){if(m.key==='menu'){if(m.down)toggleMenu();return}if(['up','down','left','right','a','b'].includes(m.key))control(m.key,!!m.down);return}
 if(m.type==='sundance-nacho-record'&&state.phase==='finish'&&m.round===waitingRound){best=count(m.best);bestHeight=count(m.height);demoCoins=count(m.coins);finishedRounds.set(state,m.earned===1);waitingRound=0;hostError='';shown='';updatePanel();return}
 if(m.type==='sundance-nacho-error'&&m.round===waitingRound){hostError=String(m.message||'Could not save.');waitingRound=0;shown='';updatePanel()}
}
if(embedded){window.addEventListener('message',hostMessage);sendHost({type:'sundance-nacho-ready'})}
const art=Object.fromEntries(Object.keys(N.ART).map(id=>{let im=new Image();im.src='assets/'+id+'.png';return[id,im]}));
function loaded(){return Object.values(art).every(im=>im.complete&&im.naturalWidth>0)}
function reset(){roundNumber++;waitingRound=0;hostError='';state=N.create(Date.now());observeArcadeAudio();shown='';menuOpen=false;lastPreview='';updatePanel()}
function start(){if(embedded&&!hostSession)return;if(!loaded()){state.message='Loading ingredients…';state.messageTime=1;return}N.start(state);shown='';updatePanel()}
function remember(){if(finishedRounds.has(state))return finishedRounds.get(state);
 if(embedded){if(!waitingRound&&!hostError){waitingRound=roundNumber;sendHost({type:'sundance-nacho-score',round:roundNumber,score:state.score,caught:state.caught,perfect:state.perfect,height:state.bestHeight,misses:state.misses,streak:state.bestStreak})}return false}
 const prior=readRecord();best=Math.max(best,prior.best);bestHeight=Math.max(bestHeight,prior.height);demoCoins=Math.max(demoCoins,prior.coins);const newRecord=state.score>best;if(newRecord)demoCoins++;best=Math.max(best,state.score);bestHeight=Math.max(bestHeight,state.bestHeight);finishedRounds.set(state,newRecord);try{localStorage.setItem(coinKey,JSON.stringify({best,height:bestHeight,coins:demoCoins}))}catch{}return newRecord}
const heightInches=px=>(px/12).toFixed(1)+' in';
function updatePanel(){
 if(menuOpen)return;
 let o=$('overlay'),sig=state.phase;if(shown===sig)return;shown=sig;o.hidden=state.phase==='ride';o.classList.toggle('full-screen',state.phase==='finish');
 if(state.phase==='intro'&&embedded&&!hostSession){o.innerHTML='<div class="panel"><p>Getting your order ready…</p></div>';return}
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>NACHO STACK</h1><p>Bearclaw Cabin</p><p class="secondary">Move the basket left and right to catch falling toppings. Build the highest nachos you can. Three misses end the round.</p><div>▶ Start</div></div>';
 if(state.phase==='exited')o.innerHTML='<div class="panel"><h1>BEARCLAW CABIN</h1><p>Nacho challenge complete.</p><div>▶ Play again</div></div>';
 if(state.phase==='finish'){const record=remember();if(embedded&&(waitingRound||hostError)){o.innerHTML='<div class="panel"><h1>NACHOS COMPLETE</h1><p>'+(hostError||'Saving your order…')+'</p>'+(hostError?'<div>B · Leave</div>':'')+'</div>';return}o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">NACHOS COMPLETE</span><span>✓</span></div><div class="scorecard"><div><span>Toppings</span><span>'+state.caught+'</span></div><div><span>Perfect catches</span><span>'+state.perfect+'</span></div><div><span>Best streak</span><span>×'+state.bestStreak+'</span></div><div class="score-total"><span>TOTAL / BEST</span><span>'+state.score+' / '+best+'</span></div><div class="run-stats"><span>HEIGHT <b>'+heightInches(state.bestHeight)+'</b></span><span>MISSES <b>'+state.misses+'/3</b></span><span>TIME <b>'+state.time.toFixed(1)+'s</b></span><span>BEST HT <b>'+heightInches(bestHeight)+'</b></span></div>'+(record?'<div class="nacho-record"><strong>NEW HIGH SCORE!</strong><span><img src="../assets/items/coin.png" alt="Coin"> +1</span></div>':'')+'<div class="score-reward"><span>Coins '+demoCoins+'</span><span>A · Retry</span></div><div class="exit-row">B · Leave</div></div></section>'}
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
 const hintText=state.phase==='ride'?'← → Move basket · MENU Pause':state.phase==='finish'?'A · Retry · B · Leave':state.phase==='exited'?'Bearclaw Cabin':'A · Start stacking';$('hint').textContent=hintText;if(embedded&&hintText!==lastHostHint){lastHostHint=hintText;sendHost({type:'sundance-nacho-hint',text:hintText})}
}
function drawMenu(){let o=$('overlay');o.hidden=false;o.classList.remove('full-screen');o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Start over','Instructions','Leave'].map((l,i)=>'<div class="pick-row '+(i===menuCursor?'current':'')+'">'+(i===menuCursor?'▶ ':'　')+l+'</div>').join('')+'<p class="secondary">A select · B back</p></div>'}
function closeMenu(){menuOpen=false;state.held.clear();last=performance.now();shown='';updatePanel()}
function toggleMenu(){if(menuOpen){closeMenu();return}if(state.phase==='intro'||state.phase==='exited'){if(embedded)quitNachos();return}menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function control(k,down){if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawMenu()}else if(k==='a'){if(menuCursor===0)closeMenu();else if(menuCursor===3){menuOpen=false;quitNachos()}else{let again=menuCursor===1;reset();if(again)start()}}return}
 if(down&&k==='b'&&!embedded&&state.phase==='intro'&&leaveReplayGame())return;
 if(down&&k==='b'&&(state.phase==='finish'||embedded&&state.phase==='intro')){quitNachos();return}
 if(down&&(state.phase==='intro'||state.phase==='finish'||state.phase==='exited')&&k==='a'){if(embedded&&(waitingRound||hostError))return;if(state.phase!=='intro')reset();start();return}N.input(state,k,down)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b'};
const pointers=new Map();
const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{let already=[...pointers.values()].some(q=>q.k===k);pointers.set(id,{b,k});if(!already)control(k,true)},(id,b,k)=>{if(!pointers.has(id))return;pointers.delete(id);if(![...pointers.values()].some(q=>q.k===k))control(k,false)});
for(let b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});let release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');if(![...pointers.values()].some(p=>p.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('m').onclick=toggleMenu;

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('nacho');
let audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"caught": "score", "misses": "game-fail"},transitions={"finish": "run-complete"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')globalThis.SundanceAudio?.effect('game-start');
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase])globalThis.SundanceAudio?.effect(transitions[phase]);audioPhase=phase;globalThis.SundanceAudio?.state?.(phase);
}
function frame(t){let dt=Math.min(.06,Math.max(0,(t-last)/1000));if(!menuOpen)N.tick(state,dt);last=t;observeArcadeAudio();updatePanel();render();requestAnimationFrame(frame)}updatePanel();observeArcadeAudio();requestAnimationFrame(frame);
