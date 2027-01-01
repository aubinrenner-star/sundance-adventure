'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const S=SkiUtah,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
const KEY='ski-utah-demo-record-v1',CELL=21,L=34,T=27,ORIGIN_X=L+CELL,ORIGIN_Y=T+CELL;
const embedded=typeof location!=='undefined'&&/[?&]embedded=1/.test(location.search||'')&&window.parent!==window;
const replay=/[?&]replay=1/.test(globalThis.location?.search||'')&&globalThis.window?.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
let session='',sent=false,hostPaused=false;
const post=(type,extra={})=>window.parent.postMessage({type,session,...extra},location.origin);
function done(){if(sent||!session)return;if(['play','finish'].includes(state.phase))reportScore();const catches=Math.max(sessionBest,state.catches);sent=true;post('sundance-rj-complete',{outcome:catches>=S.GOAL?'rescued':'quit',catches})}
// The adventure keeps the best score in the main save and pays the Sun Dollar.
let sunPaid=false,hostBest=Number(/[?&]best=(\d+)/.exec(globalThis.location?.search||'')?.[1]||0),sessionBest=0,recorded=false;
function reportScore(){if(recorded||!(embedded||replay))return;recorded=true;sessionBest=Math.max(sessionBest,state.catches);
 earned=state.catches>hostBest?1:0;sunPaid=Math.ceil(state.catches/5)>Math.ceil(hostBest/5);if(earned)hostBest=state.catches;
 if(embedded){if(session)post('sundance-ski-utah-score',{catches:state.catches})}else window.parent.postMessage({type:'sundance-ski-utah-score',catches:state.catches},location.origin)}
function newState(){const s=S.create(Date.now());if(embedded){s.snake=s.snake.slice(0,1);S.spawn(s)}return s}
let state=newState(),last=performance.now(),shown='',menuOpen=false,menuCursor=0,instructionsOpen=false,record=S.cleanRecord(null),earned=0,banked=false,lastHud='';
try{record=S.cleanRecord(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{}
const names=['pine-small','coin'];for(let d of Object.keys(S.DIR)){names.push('blake-'+d);for(let i=1;i<=4;i++)names.push('student-'+i+'-'+d)}
const imgs=Object.fromEntries(names.map(n=>{let im=new Image();im.src='assets/'+n+'.png';return[n,im]}));
function ready(){return Object.values(imgs).every(i=>i.complete&&i.naturalWidth>0)}
function reset(){recorded=false;state=newState();observeArcadeAudio();earned=0;banked=false;shown='';menuOpen=false;instructionsOpen=false;updatePanel()}
function start(){if(!ready())return;S.start(state);last=performance.now();shown='';updatePanel()}
function bank(){if(embedded||replay){reportScore();return}if(banked)return;banked=true;const r=S.bankRecord(record,state.catches);
 earned=r.earned;record={best:r.best,demoCoins:r.demoCoins,sunDollars:r.sunDollars};try{localStorage.setItem(KEY,JSON.stringify(record))}catch{}}
const sessionGoal=()=>S.goalReached(state)||(embedded&&sessionBest>=S.GOAL);
function updatePanel(){if(menuOpen)return;let o=$('overlay');if(shown===state.phase)return;shown=state.phase;o.hidden=state.phase==='play';o.classList.toggle('full-screen',state.phase==='finish');
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>SKI UTAH</h1><p>Classroom Snake</p><p class="secondary">Collect '+S.GOAL+' coins to round up the kids. Avoid trees and your own line!</p><p class="secondary">Keep playing after the goal.</p><div>▶ Start</div></div>';
 if(state.phase==='finish'){
  bank();const goal=sessionGoal(),full=state.reason==='FULL CLASS!',title=full?'FULL CLASS!':goal?'CLASS GOAL MET!':'OOF! GAME OVER';
  o.innerHTML=embedded?'<div class="panel"><h1>'+title+'</h1><p>Coins '+state.catches+' · Best '+hostBest+'</p><p class="secondary">'+(goal?'Goal earned. Escort ready.':'Goal: '+state.catches+'/'+S.GOAL+' kids')+'</p>'+(earned?'<p class="secondary">NEW HIGH SCORE!'+(sunPaid?' · Sun Dollar +1':'')+'</p>':'')+'<div>A · Keep riding</div><p class="secondary">B · Play again</p></div>':'<section class="panel full finish-panel"><div class="topline"><span class="title">'+title+'</span><span>'+(goal?'✓':'')+'</span></div><div class="scorecard"><div><span>Class size</span><span>'+ (state.snake.length-1)+' students</span></div><div><span>Kids collected</span><span>'+state.catches+(S.goalReached(state)?' ✓':' / '+S.GOAL)+'</span></div><div class="score-total"><span>SCORE / BEST</span><span>'+state.catches+' / '+(replay?hostBest:record.best)+'</span></div><div class="run-stats"><span>TIME <b>'+(state.time/1000).toFixed(1)+'s</b></span><span>'+(replay?'':'SUN DOLLARS <b>'+record.sunDollars+'</b>')+'</span></div>'+(earned?'<div class="sun-record"><strong>NEW RECORD!</strong><span><img src="../assets/items/sundollar.png" alt="Sun Dollar"> +1</span></div>':'')+'<div class="score-reward"><span>'+(full?'Board complete':goal?'Goal met!':earned?'Class record!':'Try again!')+'</span><span>A · Replay</span></div></div><div class="mini">Classroom Snake</div></section>'
 }
}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function drawSprite(name,x,y,size){let i=imgs[name];if(!i?.complete||!i.naturalWidth)return;let k=Math.min(size/i.naturalWidth,size/(i.naturalHeight||i.naturalWidth)),w=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round((i.naturalHeight||i.naturalWidth)*k));const person=name.startsWith('blake-')||name.startsWith('student-');if(person){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'}g.drawImage(i,Math.round(x-w/2),Math.round(y-h/2),w,h);if(person)g.imageSmoothingEnabled=false}
function render(){
 rect('#d9e8ee',0,0,320,288);
 rect('#f8fbfc',L,T,CELL*(S.W+2),CELL*(S.H+2));rect('#bdd6df',ORIGIN_X-2,ORIGIN_Y-2,CELL*S.W+4,CELL*S.H+4);
 for(let y=0;y<S.H;y++)for(let x=0;x<S.W;x++){const tx=ORIGIN_X+x*CELL,ty=ORIGIN_Y+y*CELL;rect((x+y)%2?'#eff6f9':'#f6fafc',tx,ty,CELL,CELL);if((x*3+y*7)%9===0)rect('#dcebf0',tx+8,ty+9,3,1)}
 for(let y=-1;y<=S.H;y++)for(let x=-1;x<=S.W;x++)if(x===-1||x===S.W||y===-1||y===S.H){
  let cx=ORIGIN_X+x*CELL+CELL/2,cy=ORIGIN_Y+y*CELL+CELL/2;drawSprite('pine-small',cx,cy,CELL+1)}
 if(state.coin){drawSprite('coin',ORIGIN_X+state.coin.x*CELL+CELL/2,ORIGIN_Y+state.coin.y*CELL+CELL/2,13)}
 // Distinct upright student silhouettes follow Blake's grid heading in exact order.
 for(let i=state.snake.length-1;i>=0;i--){let p=S.visualPosition(state,i),x=ORIGIN_X+p.x*CELL+CELL/2,y=ORIGIN_Y+p.y*CELL+CELL/2;rect('#b8d1db',x-6,y+6,12,2);if(i)drawSprite('student-'+(1+((i-1)%4))+'-'+p.dir,x,y,21);else{const eq=globalThis.ArcadeOutfit?.get();let drawn=null;if(eq){const mode=eq.skis||eq.shop_skis?'ski':'snowboard';g.save();g.translate(x,y);/* always upright */const art=typeof SundanceSprites!=='undefined'&&SundanceSprites.composite?.(mode+'-glide',eq);if(art?.width){const h=23,w=h*art.width/art.height;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';g.drawImage(art,-w/2,-h/2,w,h);drawn=true}g.restore()}if(drawn===null)drawSprite('blake-'+p.dir,x,y,23)}}
 let hud=$('hud');hud.hidden=state.phase!=='play'||menuOpen;let txt='<span>CLASS '+(state.snake.length-1)+'</span><span>'+(sessionGoal()?'GOAL ✓':'KIDS '+state.catches+'/'+S.GOAL)+'</span><span>SPD '+S.level(state)+'</span><span>BEST '+(embedded||replay?hostBest:record.best)+'</span>';if(txt!==lastHud){lastHud=txt;hud.innerHTML=txt}
 $('hint').textContent=state.phase==='play'?(sessionGoal()?'Goal met! Keep riding · MENU Leave':'D-pad · Guide the class · MENU Pause'):state.phase==='finish'?(embedded?'A · Keep riding · B Play again':'A · Replay · B Leave'):'A · Start';
}
function drawMenu(){const o=$('overlay');o.hidden=false;o.classList.remove('full-screen');o.innerHTML=instructionsOpen?'<div class="panel"><h1>HOW TO PLAY</h1><p>D-pad steers. Collect '+S.GOAL+' kids without hitting trees or your own line.</p><p class="secondary">Keep playing after the goal. B · Back</p></div>':'<div class="panel"><h1>MENU</h1>'+['Resume','Restart','Instructions',embedded&&sessionGoal()?'Leave · Escort ready':'Leave'].map((label,i)=>'<div class="pick-row '+(menuCursor===i?'current':'')+'">'+(menuCursor===i?'▶ ':'　')+label+'</div>').join('')+'<p class="secondary">A select · B back</p></div>'}
function closeMenu(){menuOpen=false;instructionsOpen=false;last=performance.now();shown='';updatePanel()}
function toggleMenu(){if(sent||hostPaused||document.hidden)return;if(embedded&&state.phase!=='play'){if(state.phase==='intro')done();return}if(menuOpen){if(instructionsOpen){instructionsOpen=false;drawMenu();return}closeMenu();return}if(state.phase!=='play')return;menuOpen=true;menuCursor=0;instructionsOpen=false;drawMenu()}
function control(k){if(sent||hostPaused||document.hidden)return;
 if(menuOpen){
  if(instructionsOpen){if(k==='a'||k==='b'){instructionsOpen=false;drawMenu()}return}
  if(k==='b')closeMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawMenu()}else if(k==='a'){
   if(menuCursor===0)closeMenu();else if(menuCursor===2){instructionsOpen=true;drawMenu()}
   else if(menuCursor===3&&replay){reportScore();leaveReplayGame()}
   else if(embedded&&menuCursor===3)done();
   else{if(menuCursor===1&&(embedded||replay))reportScore();let again=menuCursor===1;reset();if(again)start()}
  }return
 }
 if(embedded&&state.phase==='finish'){reportScore();if(k==='a')done();else if(k==='b'){reset();start()}return}
 if(embedded&&k==='b'&&state.phase==='intro'){done();return}
 if(k==='b'&&state.phase==='intro'&&leaveReplayGame())return;
 if(k==='b'&&state.phase==='finish'){if(replay)reportScore();if(leaveReplayGame())return;reset();return}
 if(k==='a'&&(state.phase==='intro'||state.phase==='finish')){if(state.phase==='finish')reset();start()}else S.turn(state,k)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b'};
const pointers=new Map();const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{pointers.set(id,b);control(k)},id=>pointers.delete(id),document,window,{paddingFraction:.08,deadZoneFraction:.1,clipLowerRight:true});
for(let b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b);b.classList.add('on');control(b.dataset.key)});const release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on')};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k)}});function releaseTouches(){for(const b of pointers.values())b.classList.remove('on');pointers.clear()}
// Mobile browser focus can change while a D-pad press is in progress.
// Only the physical MENU button opens the menu; genuinely hidden pages suspend silently.
window.addEventListener('blur',releaseTouches);
document.addEventListener?.('visibilitychange',()=>{releaseTouches();last=performance.now()});
$('m').onclick=toggleMenu;

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('ski-utah');
let audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"catches": "coin"},transitions={"finish": "run-complete"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')globalThis.SundanceAudio?.effect('game-start');
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase])globalThis.SundanceAudio?.effect(phase==='finish'?(sessionGoal()?'game-success':'game-fail'):transitions[phase]);audioPhase=phase;globalThis.SundanceAudio?.state?.(phase);
}
function frame(t){let dt=Math.min(100,Math.max(0,t-last));last=t;if(!menuOpen&&!hostPaused&&!document.hidden)S.tick(state,dt);observeArcadeAudio();updatePanel();render();requestAnimationFrame(frame)}updatePanel();observeArcadeAudio();requestAnimationFrame(frame);

if(embedded){window.addEventListener('message',e=>{const m=e.data;if(e.source!==window.parent||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-rj-init'&&!session&&typeof m.session==='string'){session=m.session;globalThis.ArcadeOutfit?.set?.(m.equipment);hostBest=Math.max(0,Math.floor(Number(m.best)||0));return}
 if(!session||m.session!==session)return;
 if(m.type==='sundance-rj-key'&&m.down){if(m.key==='menu')toggleMenu();else if(['up','down','left','right','a','b'].includes(m.key))control(m.key)}
 if(m.type==='sundance-rj-pause')hostPaused=!!m.paused});post('sundance-rj-ready')}
