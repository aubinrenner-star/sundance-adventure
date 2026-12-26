'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const S=SnowCannon,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
const QUEST=typeof location!=='undefined'&&typeof parent!=='undefined'&&parent!==window?new URLSearchParams(location.search).get('quest'):null,SESSION=QUEST?new URLSearchParams(location.search).get('session'):null;
let questSent=false,questCleared=0;function questResult(){if(QUEST&&!questSent){questCleared=Math.max(questCleared,state.wavesCleared);questSent=true;parent.postMessage({type:'sundance-kelsie-result',session:SESSION,result:questCleared>0?'won':'quit'},location.origin)}}
const MODE=typeof location!=='undefined'&&new URLSearchParams(location.search).get('aim')==='slide'?'slide':'pivot';
const KEY=MODE==='pivot'?'snow-cannon-pivot-record-v1':'snow-cannon-demo-record-v1';
const CHECKPOINT_KEY=KEY+'-checkpoint';let resume=null;try{resume=S.checkpoint(JSON.parse(localStorage.getItem(CHECKPOINT_KEY)||'null'))}catch{}
let state=S.create(MODE,QUEST?null:resume),last=performance.now(),shown='',menuOpen=false,menuCursor=0,introCursor=0,best=S.record(null),banked=false,earned=0,lastHud='',lastHint='',savedWave=state.checkpoint.wave;
try{best=S.record(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{}
const blake=new Image();blake.src='assets/blake.png';
function saveCheckpoint(){if(QUEST){savedWave=state.checkpoint.wave;return}try{localStorage.setItem(CHECKPOINT_KEY,JSON.stringify(state.checkpoint))}catch{}savedWave=state.checkpoint.wave}
function reset(fresh=false){state=S.create(MODE,QUEST||fresh?null:state.checkpoint);banked=false;earned=0;shown='';menuOpen=false;introCursor=0;saveCheckpoint();updatePanel()}
function start(){if(!blake.complete||!blake.naturalWidth)return;S.start(state);last=performance.now();shown='';updatePanel()}
function bank(){if(QUEST)return;if(banked)return;banked=true;let r=S.bankRecord(best,state.score);earned=r.earned;best={best:r.best,demoCoins:r.demoCoins,sunDollars:r.sunDollars};try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}}
function updatePanel(){if(menuOpen)return;let o=$('overlay');if(shown===state.phase)return;shown=state.phase;o.hidden=state.phase==='play';o.classList.toggle('full-screen',state.phase==='finish');
 if(state.phase==='intro'){const choices=state.checkpoint.wave>1?['Continue wave '+state.checkpoint.wave,'Start over']:['Start'];o.innerHTML='<div class="panel"><h1>SNOW CANNON</h1><p>'+(QUEST?'Clear waves until you lose. Clear at least one full wave to fix this trail.':'Improve the snow before the patches reach the base.')+'</p><p class="secondary">'+(MODE==='pivot'?'← → Tilt':'← → Move')+' · Hold A to spray.<br>Dirt and grass: 1 hit. Ice: 2. Rock: 3.</p>'+choices.map((label,i)=>'<div class="pick-row '+(introCursor===i?'current':'')+'">'+(introCursor===i?'▶ ':'　')+label+'</div>').join('')+'</div>'}
 if(state.phase==='finish'&&QUEST){const done=questCleared>0;o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">SNOW REPORT</span></div><div class="scorecard"><div><span>Waves cleared</span><span>'+questCleared+'</span></div><div><span>Reached wave</span><span>'+state.wave+'</span></div><div><span>Patches covered</span><span>'+state.cleared+'</span></div><div class="score-total"><span>SCORE</span><span>'+state.score+'</span></div><div class="score-reward"><span>'+(done?'Trail fixed! <span class="reward-currency" style="display:inline-flex;align-items:center;white-space:nowrap;gap:.2em"><img src="../assets/items/sundollar.png" alt="Sun Dollar"> +1</span>':'No full wave cleared')+'</span><span>'+(done?'Finish':'Retry · Leave')+'</span></div></div></section>';return}
 if(state.phase==='finish'){bank();o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">SNOW REPORT</span></div><div class="scorecard"><div><span>Patches covered</span><span>'+state.cleared+'</span></div><div><span>Waves cleared</span><span>'+state.wavesCleared+'</span></div><div class="score-total"><span>SCORE / BEST</span><span>'+state.score+' / '+best.best+'</span></div><div class="run-stats"><span>WAVE <b>'+state.wave+'</b></span><span>ACCURACY <b>'+Math.round(state.hitCount/Math.max(1,state.shotCount)*100)+'%</b></span><span>TIME <b>'+(state.time/1000).toFixed(1)+'s</b></span><span>SUN DOLLARS <b>'+best.sunDollars+'</b></span></div>'+(earned?'<div class="nacho-record"><strong>NEW HIGH SCORE!</strong><span><img src="../assets/items/sundollar.png" alt="Sun Dollar"> +1</span></div>':'')+'<div class="score-reward"><span>'+(earned?'Snow record!':'Try again!')+'</span><span>A · Retry wave '+state.checkpoint.wave+'</span></div></div><div class="mini">Snow records</div></section>'}
}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function polygon(c,points){g.fillStyle=c;g.beginPath();g.moveTo(...points[0]);for(let q of points.slice(1))g.lineTo(...q);g.closePath();g.fill()}
function patch(p){
 const x=Math.round(p.x),y=Math.round(p.y),type=p.type||'dirt',pts=(arr)=>arr.map(([a,b])=>[x+a,y+b]);
 if(type==='dirt'){
  // Uneven, chunky earth clods, not identical brown squares.
  polygon('#5f4735',pts([[0,16],[3,9],[8,7],[11,3],[18,5],[22,2],[29,6],[34,11],[33,19],[28,21],[5,21]]));
  polygon('#95704c',pts([[2,16],[5,10],[11,9],[14,5],[20,8],[24,4],[30,8],[32,15],[29,19],[8,19]]));
  polygon('#b18b60',pts([[5,12],[9,9],[15,8],[17,14],[11,16],[5,15]]));
  polygon('#79593d',pts([[19,11],[24,8],[29,11],[29,17],[21,18]]));
  rect('#c2a27b',x+9,y+10,4,2);rect('#664d37',x+13,y+16,4,3);rect('#b39d87',x+26,y+6,3,2);rect('#cfb68b',x+2,y+17,3,2);
 }else if(type==='ice'){
  polygon('#407991',pts([[1,9],[8,5],[19,2],[30,5],[34,11],[31,18],[24,21],[6,19],[0,14]]));
  polygon('#a9d7e4',pts([[3,11],[9,7],[19,4],[28,7],[31,11],[29,16],[22,19],[8,17]]));
  polygon('#d9f6ff',pts([[5,11],[11,7],[20,5],[25,7],[17,10],[10,13]]));rect('#6da1b4',x+15,y+11,12,2);rect('#eefbff',x+25,y+13,4,2);
 }else if(type==='grass'){
  polygon('#594b34',pts([[1,14],[5,12],[12,13],[18,11],[27,12],[34,15],[31,21],[4,21]]));
  polygon('#54733b',pts([[1,14],[3,5],[8,11],[9,2],[14,10],[18,5],[20,12],[24,1],[27,11],[32,4],[34,15],[29,19],[5,18]]));
  for(let [a,b,l] of [[5,8,7],[10,3,10],[17,9,6],[23,3,10],[29,8,7]]){rect('#7b9c4d',x+a,y+b,2,l);rect('#b5b270',x+a+1,y+b,1,4)}
 }else{
  polygon('#47565c',pts([[1,15],[3,10],[9,4],[16,2],[23,5],[30,9],[34,16],[31,21],[5,21]]));
  polygon('#829196',pts([[4,13],[10,6],[16,4],[22,7],[27,13],[22,19],[7,18]]));
  polygon('#aab7b8',pts([[7,12],[12,6],[17,5],[22,9],[16,12]]));polygon('#62747c',pts([[21,10],[29,10],[32,16],[28,19],[22,17]]));
 }
 // Frost accumulates visibly on multi-hit hazards, leaving their silhouettes intact.
 if(p.hp<p.maxHp){let n=p.maxHp-p.hp;polygon('#e5f6fa',pts([[3,15],[7,12],[11,14],[14,10],[19,13],[23,n>1?5:13],[29,n>1?8:15],[33,17],[30,20],[5,20]]));rect('#ffffff',x+7,y+16,wClamp(n*9),3)}
 if(p.flash>0)rect('#ffffff',x+6,y+4,22,3);
}
function wClamp(n){return Math.min(25,n)}
function cannon(x){
 // Stationary snowmaking machine; snow nozzle emits only pale flakes.
 const y=243;rect('#b9cfd7',x-20,y+27,40,4);
 rect('#365766',x-12,y+7,24,20);rect('#5e8696',x-10,y+5,20,18);rect('#9ab2bd',x-7,y+8,14,10);
 g.save();g.translate(x, S.BLAST_Y+12);g.rotate(state.mode==='pivot'?state.angle:0);rect('#2a4e60',-7,-18+Math.round(state.recoil*20),14,18);rect('#6b93a7',-5,-18+Math.round(state.recoil*20),10,15);rect('#edf8fc',-4,-20,8,4);g.restore();
 rect('#2a3942',x-13,y+24,9,5);rect('#2a3942',x+4,y+24,9,5);rect('#83a0a8',x-11,y+25,5,2);rect('#83a0a8',x+6,y+25,5,2);
 if((globalThis.ArcadeOutfit?.draw(g,x>280?'w-idle':'e-idle',x+(x>280?-15:15),278,46)??null)===null&&blake.complete&&blake.naturalWidth){let h=39,w=Math.round(blake.naturalWidth*h/(blake.naturalHeight||blake.naturalWidth)),side=x>280?-1:1;g.drawImage(blake,Math.round(x+side*15-w/2),239,w,h)}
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
 let hint=state.phase==='play'?(MODE==='pivot'?'← → Tilt · Hold A':'← → Move · Hold A')+' · MENU Pause':state.phase==='finish'?(QUEST&&questCleared>0?'Finish':QUEST?'A · Retry · B Leave':'A · Retry wave '+state.checkpoint.wave+' · B Leave'):'A · Start';if(hint!==lastHint){lastHint=hint;$('hint').textContent=hint}
}
function drawMenu(){let o=$('overlay');o.hidden=false;o.classList.remove('full-screen');o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume',QUEST?'Restart at wave 1':'Retry wave '+state.checkpoint.wave,'Instructions','Leave'].map((l,i)=>'<div class="pick-row '+(i===menuCursor?'current':'')+'">'+(i===menuCursor?'▶ ':'　')+l+'</div>').join('')+'<p class="secondary">A select · B back</p></div>'}
function closeMenu(){menuOpen=false;state.held.clear();last=performance.now();shown='';updatePanel()}
function toggleMenu(){if(menuOpen){closeMenu();return}if(state.phase!=='play')return;menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function control(k,down){if(QUEST&&down&&k==='menu'){if(state.phase==='play')toggleMenu();else if(state.phase==='intro')questResult();return}if(QUEST&&down&&state.phase==='finish'&&(k==='b'||(k==='a'&&questCleared>0))){questResult();return}if(QUEST&&down&&menuOpen&&menuCursor===3&&k==='a'){questResult();return}if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawMenu()}else if(k==='a'){if(menuCursor===0)closeMenu();else if(menuCursor===3&&leaveReplayGame())return;else{let again=menuCursor===1;reset();if(again)start()}}return}
 if(state.phase==='intro'&&down){if(state.checkpoint.wave>1&&['up','down'].includes(k)){introCursor=1-introCursor;shown='';updatePanel();return}if(k==='a'){if(introCursor===1)reset(true);start();return}}
 if(down&&k==='b'&&state.phase==='finish'){reset();return}
 if(down&&k==='a'&&state.phase==='finish'){reset();start();return}
 if(down&&k==='b'&&state.phase==='play'){toggleMenu();return}S.input(state,k,down)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b'};
const pointers=new Map();const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{let already=[...pointers.values()].some(q=>q.k===k);pointers.set(id,{b,k});if(!already)control(k,true)},(id,b,k)=>{if(!pointers.has(id))return;pointers.delete(id);if(![...pointers.values()].some(q=>q.k===k))control(k,false)});
for(let b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');if(![...pointers.values()].some(p=>p.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('m').onclick=toggleMenu;

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('snow-cannon');
let audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"shotCount": "cannon", "cleared": "score", "wavesCleared": "game-success"},transitions={"finish": "run-complete"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')globalThis.SundanceAudio?.effect('game-start');
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase])globalThis.SundanceAudio?.effect(current.message==='PATCHES REACHED THE BASE'?'game-fail':transitions[phase]);audioPhase=phase;globalThis.SundanceAudio?.state?.(phase);
}
function frame(t){let dt=Math.min(60,Math.max(0,t-last));last=t;if(!menuOpen)S.tick(state,dt);if(QUEST)questCleared=Math.max(questCleared,state.wavesCleared);observeArcadeAudio();if(savedWave!==state.checkpoint.wave)saveCheckpoint();updatePanel();render();requestAnimationFrame(frame)}updatePanel();requestAnimationFrame(frame);

if(QUEST){window.addEventListener('message',e=>{let m=e.data;if(e.source!==parent||e.origin!==location.origin||m?.session!==SESSION)return;if(m.type==='sundance-kelsie-init'){globalThis.ArcadeOutfit?.set(m.equipment);return}if(m.type==='sundance-kelsie-key')control(m.key,m.down!==false)});parent.postMessage({type:'sundance-kelsie-ready',session:SESSION},location.origin)}
