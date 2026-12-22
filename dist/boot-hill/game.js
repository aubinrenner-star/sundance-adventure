'use strict';
const M=BootMaze,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
// The parent game owns saves, health, currency and its own console controls.
const embedded=typeof window!=='undefined'&&!!window.parent&&window.parent!==window;
let sentOutcome=false,paused=false,lastHint='',localMenu=false,menuCursor=0;
function post(type,data={}){if(embedded)window.parent.postMessage({type,...data},window.location.origin)}
function complete(outcome){
 if(!embedded||sentOutcome)return;
 sentOutcome=true;paused=true;state.held.clear();
 post('sundance-chase-complete',{outcome});
}
function setHint(text){$('hint').textContent=text;if(text!==lastHint){lastHint=text;post('sundance-chase-hint',{text})}}
const tile=28,left=6,view=288,load=n=>{const i=new Image();i.src='assets/'+n+'.png';return i},art={blake:load('blake'),pine:load('pine-small'),pine2:load('pine-medium'),rock:load('snow-boulder'),coin:load('coin'),patrolLeft:load('patrol-ski-left'),patrolRight:load('patrol-ski-right'),patrolBack:load('patrol-ski-back')};
let seed=(Date.now()>>>0),state=M.create(seed),last=performance.now(),shown='',camera=0;
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a));
function reset(newSeed){if(newSeed)seed=(Math.imul(seed,1664525)+1013904223)>>>0;state=M.create(seed);camera=0;shown='';renderOverlay()}
function begin(){M.start(state);shown='';renderOverlay()}
function fmt(t){return Math.floor(t/1000)+'s'}
function renderOverlay(){
 if(localMenu)return;if(shown===state.phase)return;shown=state.phase;const o=$('overlay');o.hidden=state.phase==='ride';
 if(state.phase==='intro'){
  o.innerHTML=embedded?'<div class="panel"><h1>BOOT HILL CHASE</h1><p>Uh oh. Ski Patrol saw you!</p><p class="secondary">A fictional flashback. Escape the snowy arcade maze!</p><button id="start">▶ Start chase (A)</button><button id="quit">Leave (B)</button><p class="secondary">D-pad: steer<br>A: boost &nbsp; B: brake</p></div>':'<div class="panel"><h1>BOOT HILL CHASE</h1><p>Uh oh. Ski Patrol saw you!</p><p class="secondary">Escape through the snowy maze. Follow the paths downhill and grab coins.</p><button id="start">▶ Start chase</button><p class="secondary">D-pad: steer<br>A: boost &nbsp; B: brake</p></div>';
  $('start').onclick=begin;if(embedded)$('quit').onclick=()=>complete('quit')
 }
 if(state.phase==='caught'||state.phase==='escaped'){
  const caught=state.phase==='caught';
  const buttons=embedded?'<button id="continue">▶ Return to village (A)</button><p class="secondary">Maze coins don’t transfer.</p>':'<button id="again">▶ Retry maze</button><button id="another">▶ New maze</button><p class="secondary">B · Leave · Lab coins only.</p>';
  o.innerHTML='<div class="panel"><h1>'+ (caught?'BUSTED!':'YOU ESCAPED!')+'</h1><p>'+ (caught?'Patrol: Nice try, Blake. Back to the village you go.':'Blake: Not bad. See you at the bottom!')+'</p><p>Maze coins: '+state.collected+' &nbsp; Time: '+fmt(state.time)+'</p>'+buttons+'</div>';
  if(embedded)$('continue').onclick=()=>complete(state.phase);else{$('again').onclick=()=>reset(false);$('another').onclick=()=>reset(true)}
 }
 setHint(state.phase==='ride'?'Steer · A boost · B brake':state.phase==='intro'?(embedded?'Boot Hill · Optional flashback':'Boot Hill Chase Lab • prototype'):state.phase==='caught'?'Back to the village!':'Trail exit reached!');
}
function image(im,x,y,w,h){if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function interpolated(a){const q=clamp((state.time-a.movedAt)/(a.period||190),0,1);return{x:a.from.x+(a.x-a.from.x)*q,y:a.from.y+(a.y-a.from.y)*q}}
function skier(x,y,p,a){ // Same approved ski-patrol poses as the master game's rescue animation.
 const im=a.x<a.from.x?art.patrolLeft:a.x>a.from.x?art.patrolRight:a.y<a.from.y?art.patrolBack:(p?art.patrolLeft:art.patrolRight);
 if(im.complete&&im.naturalWidth){const w=Math.round(im.naturalWidth*1.32),h=Math.round(im.naturalHeight*1.32);image(im,x-w/2,y-h/2,w,h);return}
 // Safe visual fallback while transparent PNGs load.
 const C=p?'#c34b45':'#ad3d3e', dark='#293d4b';rect('#819daa',x-9,y+8,18,3);rect(dark,x-7,y-13,14,6);rect('#e8b45a',x-5,y-15,10,3);rect('#f4c59a',x-5,y-7,10,7);rect(dark,x-5,y-6,10,3);rect(C,x-8,y,16,10);rect('#f7eedc',x-3,y+2,6,2);rect('#f7eedc',x-1,y,2,6);rect(dark,x-7,y+10,6,6);rect(dark,x+1,y+10,6,6);rect('#e2b660',x-9,y+16,4,4);rect('#e2b660',x+5,y+16,4,4);rect(dark,x-10,y-1,3,12);rect(dark,x+7,y-1,3,12);
}
function render(){
 const p=interpolated(state.player),target=clamp(p.y*tile-92,0,M.H*tile-view);camera+=(target-camera)*.18;
 rect('#d6e6eb',0,0,320,288);const min=Math.max(0,Math.floor(camera/tile)-1),max=Math.min(M.H-1,Math.ceil((camera+view)/tile)+1);
 for(let y=min;y<=max;y++)for(let x=0;x<M.W;x++){const tx=left+x*tile,ty=y*tile-camera,open=state.maze.cells[y][x],r=state.maze.wallArt[y][x];
  if(open){rect('#f4f8f8',tx,ty,tile,tile);if(x===0||!state.maze.cells[y][x-1])rect('#b4d1db',tx,ty,3,tile);if(x===M.W-1||!state.maze.cells[y][x+1])rect('#c3dce3',tx+tile-3,ty,3,tile);if(y===0||!state.maze.cells[y-1][x])rect('#c3dce3',tx,ty,tile,2);if(r>.4)rect('#dfecef',tx+7,ty+10,5,2)}
  else{rect('#c7dfe5',tx,ty,tile,tile);rect('#a9ccd5',tx+4,ty+tile-5,tile-8,3);if(r<.19)image(art.rock,tx+4,ty+8,20,16);else if(r>.67)image(art.pine2,tx+1,ty-3,26,30);else image(art.pine,tx+4,ty+1,21,24)}
  if(state.coins.has(M.key(x,y)))image(art.coin,tx+8,ty+8,12,12)
 }
 let ey=state.maze.exit.y*tile-camera;if(ey<view&&ey>0){rect('#526e52',left+5*tile,ey,tile,5);rect('#f6edcc',left+5*tile+2,ey+2,24,3);for(let i=0;i<4;i++)rect('#526e52',left+5*tile+2+i*6,ey+2,3,3)}
 for(let i=0;i<state.patrol.length;i++){const a=state.patrol[i];if(!a.active)continue;const q=interpolated(a);skier(left+q.x*tile+14,q.y*tile-camera+10,i,a)}
 const px=left+p.x*tile+14,py=p.y*tile-camera+14;rect('#91b1bd',px-7,py+9,14,2);
 // Native approved action art, same silhouette at all headings; horizontal turns mirror.
 if(art.blake.complete&&art.blake.naturalWidth){g.save();g.translate(Math.round(px),Math.round(py));if(state.player.dir==='left')g.scale(-1,1);image(art.blake,-22,-23,44,44);g.restore()}
 const distance=Math.max(0,Math.round((1-state.player.y/(M.H-1))*100));$('hud').textContent='COINS '+state.collected+'  •  '+fmt(state.time)+'  •  '+distance+'% LEFT';
 if(state.phase==='ride'){setHint(state.time<4400?'Patrol is coming! Keep going.':'Steer · A boost '+Math.round(state.boost)+'% · B brake')}
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'a',z:'a',b:'b',x:'b',d:'right',Enter:'a',Escape:'b',m:'menu'};
function drawLocalMenu(){const o=$('overlay');o.hidden=false;o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Retry','New maze','Leave'].map((label,i)=>'<div>'+(menuCursor===i?'▶ ':'　')+label+'</div>').join('')+'<p>A select · B back</p></div>'}
function closeLocalMenu(){localMenu=false;paused=false;last=performance.now();shown='';renderOverlay()}
function toggleLocalMenu(){if(embedded)return;if(localMenu){closeLocalMenu();return}if(state.phase==='intro')return;localMenu=true;paused=true;state.held.clear();menuCursor=0;drawLocalMenu()}
function control(k,down){
 if(!embedded&&localMenu){if(!down)return;if(k==='b'||k==='menu')closeLocalMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawLocalMenu()}else if(k==='a'){if(menuCursor===0)closeLocalMenu();else{localMenu=false;paused=false;reset(menuCursor===2);if(menuCursor!==3)begin()}}return}
 if(!embedded&&k==='menu'&&down){toggleLocalMenu();return}
 if(paused||sentOutcome)return;
 if(down&&state.phase!=='ride'){
  if(embedded){
   if(state.phase==='intro'){if(k==='a')begin();else if(k==='b')complete('quit')}
   else if(k==='a'||k==='b')complete(state.phase);
  }else if(k==='a'){if(state.phase==='intro')begin();else{reset(false);begin()}}else if(k==='b'&&state.phase!=='intro')reset(false);
  return;
 }
 M.input(state,k,down);
}
if(embedded)window.addEventListener('message',event=>{
 if(event.source!==window.parent||event.origin!==window.location.origin||!event.data||typeof event.data!=='object'||sentOutcome)return;
 const m=event.data;
 if(m.type==='sundance-chase-key'&&['up','down','left','right','a','b'].includes(m.key)&&typeof m.down==='boolean')control(m.key,m.down);
 else if(m.type==='sundance-chase-pause'&&typeof m.paused==='boolean'){paused=m.paused;state.held.clear();last=performance.now()}
 else if(m.type==='sundance-chase-quit')complete(state.phase==='escaped'||state.phase==='caught'?state.phase:'quit');
});
const pointers=new Map();
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(const {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('m').onclick=toggleLocalMenu;

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('boot-hill');
let audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"collected": "coin"},transitions={"escaped": "game-success", "caught": "game-fail"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase])globalThis.SundanceAudio?.effect(transitions[phase]);audioPhase=phase;
}
function frame(t){if(!paused)M.tick(state,Math.min(80,t-last));last=t;observeArcadeAudio();renderOverlay();render();requestAnimationFrame(frame)}post('sundance-chase-ready');renderOverlay();requestAnimationFrame(frame);
