'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const M=BootMaze,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
// The parent game owns saves, health, currency and its own console controls.
const withCam=/(?:^|[?&])cam=1(?:&|$)/.test(window.location.search||'');
const embedded=typeof window!=='undefined'&&!!window.parent&&window.parent!==window&&!(typeof location!=='undefined'&&/[?&]replay=1(?:&|$)/.test(location.search||''));
const chaseToken=(window.location.search||'').match(/(?:^|[?&])session=([a-zA-Z0-9-]+)/)?.[1]||'';
let sentOutcome=false,paused=false,lastHint='',localMenu=false,menuCursor=0,panelCursor=0,panelPhase='';
function post(type,data={}){if(embedded)window.parent.postMessage({type,session:chaseToken,...data},window.location.origin)}
function complete(outcome){
 if(!embedded||sentOutcome)return;
 sentOutcome=true;paused=true;state.held.clear();
 post('sundance-chase-complete',{outcome,stage:level,mazeCoins:state.collected,totalMazeCoins:priorCoins+state.collected});
}
function setHint(text){$('hint').textContent=text;if(text!==lastHint){lastHint=text;post('sundance-chase-hint',{text})}}
const tile=28,left=6,view=288,load=n=>{const i=new Image();i.src='assets/'+n+'.png';return i},art={blake:load('blake'),cam:Object.assign(new Image(),{src:'../assets/characters/finale/cam-ride.png'}),pine:load('pine-small'),pine2:load('pine-medium'),rock:load('snow-boulder'),coin:load('coin'),patrolLeft:load('patrol-ski-left'),patrolRight:load('patrol-ski-right'),patrolBack:load('patrol-ski-back')};
let level=1,priorCoins=0,priorTime=0;
let seed=(Date.now()>>>0),state=M.create(seed,withCam,level),last=performance.now(),shown='',camera=0;
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a));
function reset(newSeed,whole=false){if(whole){level=1;priorCoins=0;priorTime=0}if(newSeed)seed=(Math.imul(seed,1664525)+1013904223)>>>0;state=M.create(seed,withCam,level);observeArcadeAudio();camera=0;shown='';panelPhase='';renderOverlay()}
function advanceStage(){if(state.phase!=='escaped'||level>=M.MAX_LEVEL)return false;priorCoins+=state.collected;priorTime+=state.time;post('sundance-chase-stage',{cleared:level,name:M.STAGES[level-1],mazeCoins:state.collected,totalMazeCoins:priorCoins});level++;reset(true);begin();return true}
function finalEscape(){if(state.phase!=='escaped'||level!==M.MAX_LEVEL)return false;if(embedded)complete('escaped');else{reset(true,true);begin()}return true}
function leavePanel(){if(leaveReplayGame())return;if(embedded)complete(state.phase==='escaped'&&level===M.MAX_LEVEL?'escaped':'caught');else reset(false,true)}

function begin(){chaseSound('scene','boot-hill');M.start(state);observeArcadeAudio();shown='';renderOverlay()}
function fmt(t){return Math.floor(t/1000)+'s'}
function panelChoices(){
 if(state.phase==='intro')return [{id:'start',label:'Start chase',action:begin},...(embedded?[{id:'quit',label:'Leave',action:askExit}]:[])];
 if(state.phase==='escaped'&&level<M.MAX_LEVEL)return [{id:'continue',label:'Next: '+M.STAGES[level],action:advanceStage},{id:'leave',label:'Leave chase',action:askExit}];
 if(state.phase==='escaped')return embedded?[{id:'continue',label:'Return to village',action:finalEscape}]:[{id:'again',label:'Play again',action:finalEscape},{id:'leave',label:'Leave',action:leavePanel}];
 if(state.phase==='caught'){
  if(embedded)return [{id:'continue',label:'Return to village',action:()=>complete('caught')}];
  return [{id:'again',label:'Retry from Marmot',action:()=>{reset(true,true);begin()}},{id:'another',label:'New chase',action:()=>{reset(true,true);begin()}},{id:'leave',label:'Leave',action:leavePanel}];
 }
 return [];
}
// Steering still in flight when a ride ends must not work the result menu.
let settle=0;
function choosePanel(){panelChoices()[panelCursor]?.action()}
let exitConfirm=false,exitChoice=0;
function resolveExit(leave){if(!exitConfirm)return;exitConfirm=false;shown='';if(leave)leavePanel();else if(localMenu)drawLocalMenu();else renderOverlay()}
function askExit(){exitConfirm=true;exitChoice=0;state.held.clear();renderOverlay()}
function renderOverlay(){
 if(exitConfirm){const key='exit-'+exitChoice;if(shown===key)return;shown=key;const o=$('overlay');o.hidden=false;o.innerHTML='<div class="panel"><h1>Are you sure?</h1><p>'+(embedded?'Leaving counts as caught.':'Chase progress will be lost.')+'</p>'+(embedded?'<p class="secondary">Patrol keeps your Sun Dollars.</p>':'')+['Keep playing','Leave chase'].map((label,i)=>'<button id="exit-'+i+'" class="'+(exitChoice===i?'current':'')+'">'+(exitChoice===i?'▶ ':'　')+label+'</button>').join('')+'</div>';for(let i=0;i<2;i++)$('exit-'+i).onclick=()=>resolveExit(i===1);setHint('↑ ↓ Choose · A Confirm · B Stay');return}
 if(localMenu)return;if(panelPhase!==state.phase){panelPhase=state.phase;panelCursor=0}if(shown===state.phase)return;shown=state.phase;const o=$('overlay');o.hidden=state.phase==='ride';if(state.phase==='ride'){setHint('Steer · B boost · A brake');return}
 const rows=panelChoices(),buttons=rows.map((v,i)=>'<button id="'+v.id+'" class="'+(i===panelCursor?'current':'')+'" aria-current="'+(i===panelCursor?'true':'false')+'">'+(i===panelCursor?'▶ ':'　')+v.label+'</button>').join('');
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>MARMOT CHASE</h1><p>Level '+level+' / '+M.MAX_LEVEL+' · '+M.STAGES[level-1]+'</p><p>'+(withCam?'Uh oh! Ski Patrol saw Blake and Cam!':'Uh oh. Ski Patrol saw you!')+'</p><p class="secondary">'+(withCam?'Escape together! Cam follows your path.':'Escape through the snowy maze. Follow the paths downhill. Hide in snowy pockets.')+'</p>'+buttons+'<p class="secondary">D-pad: steer · B boost · A brake</p></div>';
 if(state.phase==='caught'||state.phase==='escaped'){const caught=state.phase==='caught',intermediate=!caught&&level<M.MAX_LEVEL;const title=caught?'BUSTED!':intermediate?'LEVEL PASSED!':'YOU ESCAPED!';const message=caught?(withCam?'Patrol caught you both!':'Patrol caught Blake!'):intermediate?'Patrol is still coming! Keep going toward the village.':(withCam?'Cam: We made it to the bottom!':'Blake: Made it to the bottom!');o.innerHTML='<div class="panel results"><h1>'+title+'</h1><p>'+M.STAGES[level-1]+' · Level '+level+'/'+M.MAX_LEVEL+'</p><p>'+message+'</p><p>Maze coins: '+(priorCoins+state.collected)+' &nbsp; Time: '+fmt(priorTime+state.time)+'</p>'+buttons+'<p class="secondary">'+(caught?(embedded?'Patrol keeps any Sun Dollars you had. Your coins are safe.':''):!intermediate&&embedded?'Escape reward: <img src="assets/coin.png" style="width:1em;height:1em;vertical-align:middle;image-rendering:pixelated" alt="coin"> +'+Math.min(3,Math.floor((priorCoins+state.collected)/10))+' to Bag':'')+'</p></div>'}
 for(let i=0;i<rows.length;i++)$(rows[i].id).onclick=()=>{panelCursor=i;choosePanel()};
 setHint(rows.length>1?'↑ ↓ Select · A Confirm · B Back':'A Confirm · B Back');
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
 const p=interpolated(state.player),target=clamp(p.y*tile-92,0,state.maze.height*tile-view);camera+=(target-camera)*.18;
 rect('#d6e6eb',0,0,320,288);const min=Math.max(0,Math.floor(camera/tile)-1),max=Math.min(state.maze.height-1,Math.ceil((camera+view)/tile)+1);
 for(let y=min;y<=max;y++)for(let x=0;x<M.W;x++){const tx=left+x*tile,ty=y*tile-camera,open=state.maze.cells[y][x],r=state.maze.wallArt[y][x];
  if(open){rect('#f4f8f8',tx,ty,tile,tile);if(x===0||!state.maze.cells[y][x-1])rect('#b4d1db',tx,ty,3,tile);if(x===M.W-1||!state.maze.cells[y][x+1])rect('#c3dce3',tx+tile-3,ty,3,tile);if(y===0||!state.maze.cells[y-1][x])rect('#c3dce3',tx,ty,tile,2);if(r>.4)rect('#dfecef',tx+7,ty+10,5,2)}
  else{rect('#c7dfe5',tx,ty,tile,tile);rect('#a9ccd5',tx+4,ty+tile-5,tile-8,3);if(r<.19)image(art.rock,tx+4,ty+8,20,16);else if(r>.67)image(art.pine2,tx+1,ty-3,26,30);else image(art.pine,tx+4,ty+1,21,24)}
  if(state.maze.pockets.has(M.key(x,y))){rect('#c6e0e9',tx+3,ty+3,tile-6,tile-6);rect('#aecbd6',tx+5,ty+5,tile-10,2);image(art.pine,tx+1,ty+2,13,17);rect('#f4f8f8',tx+14,ty+14,8,8)}
  if(state.coins.has(M.key(x,y)))image(art.coin,tx+8,ty+8,12,12)
 }
 let ey=state.maze.exit.y*tile-camera;if(ey<view&&ey>0){rect('#526e52',left+5*tile,ey,tile,5);rect('#f6edcc',left+5*tile+2,ey+2,24,3);for(let i=0;i<4;i++)rect('#526e52',left+5*tile+2+i*6,ey+2,3,3)}
 for(let i=0;i<state.patrol.length;i++){const a=state.patrol[i];if(!a.active)continue;const q=interpolated(a);skier(left+q.x*tile+14,q.y*tile-camera+10,i,a)}
 if(state.companion){const c=interpolated(state.companion),px=left+p.x*tile+14,py=p.y*tile-camera+14;let cx=left+c.x*tile+14,cy=c.y*tile-camera+14;
  // Draw Cam in his approved riding profile, and resolve near overlap beside
  // Blake at equal ground level. This is render-only, not a collision shortcut.
  if(Math.abs(cx-px)<33&&Math.abs(cy-py)<34){const side=px<39?1:px>281?-1:cx>=px?1:-1;cx=px+side*34;cy=py+1}
  cx=clamp(cx,14,306);const h=34,w=Math.round(h*(art.cam.naturalWidth||54)/(art.cam.naturalHeight||76)),foot=cy+13;
  rect('#91b1bd',cx-w/2,foot+1,w,2);
  g.save();g.translate(Math.round(cx),Math.round(foot));if(state.companion.x<state.companion.from.x)g.scale(-1,1);image(art.cam,-w/2,-h,w,h);g.restore()
 }
 const px=left+p.x*tile+14,py=p.y*tile-camera+14;rect('#91b1bd',px-7,py+9,14,2);
 // Native approved action art, same silhouette at all headings; horizontal turns mirror.
 if((globalThis.ArcadeOutfit?.draw(g,state.player.dir==='left'?'snowboard-turn-left':state.player.dir==='right'?'snowboard-turn-right':'snowboard-glide',px,py+13,44)??null)===null&&art.blake.complete&&art.blake.naturalWidth){g.save();g.translate(Math.round(px),Math.round(py));if(state.player.dir==='left')g.scale(-1,1);image(art.blake,-22,-23,44,44);g.restore()}
 const distance=Math.max(0,Math.round((1-state.player.y/(state.maze.height-1))*100));$('hud').innerHTML='<span>LEVEL '+level+'/'+M.MAX_LEVEL+' · '+M.STAGES[level-1].toUpperCase()+'</span><span>COINS '+(priorCoins+state.collected)+' · '+distance+'% LEFT</span>';
 if(state.phase==='ride'){setHint(state.hidden?'Hidden · Wait for Patrol to pass':state.time<state.headStart?'Patrol is coming! Keep going.':'Steer · B '+Math.round(state.boost)+'% · A brake')}
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'a',z:'a',b:'b',x:'b',d:'right',Enter:'a',Escape:'b',m:'menu'};
function drawLocalMenu(){const o=$('overlay');o.hidden=false;o.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Retry chase','New chase','Leave'].map((label,i)=>'<div>'+(menuCursor===i?'▶ ':'　')+label+'</div>').join('')+'<p>A select · B back</p></div>'}
function closeLocalMenu(){localMenu=false;paused=false;last=performance.now();chaseSound('scene','boot-hill');chaseSound('phase',state.phase);shown='';renderOverlay()}
function toggleLocalMenu(){if(embedded)return;if(localMenu){closeLocalMenu();return}if(state.phase==='intro')return;localMenu=true;paused=true;state.held.clear();menuCursor=0;drawLocalMenu()}
function control(k,down){
 if(exitConfirm){if(!down)return;if(k==='b'||k==='menu'){resolveExit(false);return}if(['up','down','left','right'].includes(k)){exitChoice=1-exitChoice;renderOverlay()}else if(k==='a')resolveExit(exitChoice===1);return}
 if(!embedded&&localMenu){if(!down)return;if(k==='b'||k==='menu')closeLocalMenu();else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawLocalMenu()}else if(k==='a'){if(menuCursor===0)closeLocalMenu();else if(menuCursor===3&&typeof location!=='undefined'&&window.parent!==window&&/[?&]replay=1(?:&|$)/.test(location.search||'')){askExit();return}else if(menuCursor===3&&leaveReplayGame())return;else{localMenu=false;paused=false;reset(true,true);if(menuCursor!==3)begin()}}return}
 if(!embedded&&k==='menu'&&down){toggleLocalMenu();return}
 if(paused||sentOutcome)return;
 if(state.phase!=='ride'){
  if(!down||settle>0)return;if(panelPhase!==state.phase){panelPhase=state.phase;panelCursor=0}
  const rows=panelChoices();
  if(['up','down','left','right'].includes(k)&&rows.length>1){panelCursor=(panelCursor+(k==='up'||k==='left'?rows.length-1:1))%rows.length;shown='';renderOverlay()}
  else if(k==='a')choosePanel();
  else if(k==='b'){if(embedded&&state.phase==='intro'||state.phase==='escaped'&&level<M.MAX_LEVEL)askExit();else leavePanel()}
  return;
 }
 // Real movement inputs get the existing common snow/brake cues once per press (no per-frame loop).
 if(down&&!state.held.has(k)){if(k==='a')chaseSound('effect','brake');else if(k==='left'||k==='right')chaseSound('effect','snowboard-carve')}
 M.input(state,k,down);
}
if(embedded)window.addEventListener('message',event=>{
 if(event.source!==window.parent||event.origin!==window.location.origin||!event.data||typeof event.data!=='object'||sentOutcome)return;
 const m=event.data;
 if(m.type==='sundance-chase-init'&&m.session===chaseToken){globalThis.ArcadeOutfit?.set(m.equipment);return}
 if(m.type==='sundance-chase-key'&&['up','down','left','right','a','b'].includes(m.key)&&typeof m.down==='boolean')control(m.key,m.down);
 else if(m.type==='sundance-chase-pause'&&typeof m.paused==='boolean'){paused=m.paused;state.held.clear();last=performance.now();if(!paused){chaseSound('scene','boot-hill');chaseSound('phase',state.phase)}}
 else if(m.type==='sundance-chase-quit')leavePanel();
});
const pointers=new Map(),pad=document.querySelector?.('nav'),directions=['up','down','left','right'];
const padButtons=Array.from(document.querySelectorAll('[data-key]')).filter(b=>directions.includes(b.dataset.key));
function padDirection(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
const ridePointers=new Set();
function slidePad(e,k){if(k&&state.phase!=='ride'&&ridePointers.has(e.pointerId))return;const prev=pointers.get(e.pointerId);if(prev?.k===k)return;if(prev){prev.b.classList.remove('on');control(prev.k,false);pointers.delete(e.pointerId)}if(k){const b=padButtons.find(b=>b.dataset.key===k);if(b){pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)}}}
if(pad){pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);if(state.phase==='ride')ridePointers.add(e.pointerId);else ridePointers.delete(e.pointerId);slidePad(e,padDirection(e))});pad.addEventListener('pointermove',e=>{if(pad.hasPointerCapture(e.pointerId))slidePad(e,padDirection(e))});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>slidePad(e,null))}
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;if(pad&&directions.includes(k))continue;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(const {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('m').onclick=toggleLocalMenu;

// One audio owner. The chase and its replay relay to the main game even if a
// cached/late child audio script isn't ready. Standalone preview uses its own API.
let chaseAudioParent=false;
try{chaseAudioParent=window.parent!==window&&window.parent.location.origin===window.location.origin&&!!window.parent.SundanceAudio}catch{}
function chaseSound(kind,id){
 if(chaseAudioParent){try{window.parent.postMessage({type:'sundance-audio-event',kind,id},window.location.origin);return}catch{}}
 const a=globalThis.SundanceAudio;
 if(kind==='scene')a?.scene?.(id,true);else if(kind==='phase')a?.state?.(id);else if(kind==='effect')a?.effect?.(id);
}
// A replay iframe's trusted tap does not bubble to the main console. Forward the
// real gesture synchronously to its existing audio owner for Safari unlock/resume.
if(chaseAudioParent)for(const kind of ['pointerup','touchend','click','keydown'])window.addEventListener(kind,e=>{if(e.isTrusted)try{window.parent.SundanceAudio?.unlock?.(true)}catch{}},{capture:true,passive:true});
chaseSound('scene','boot-hill');
let audioPrevious=null,audioPhase='',audioCounters={};
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"collected": "coin"},transitions={"escaped": "game-success", "caught": "game-fail"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));chaseSound('phase',phase);return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')chaseSound('effect','game-start');
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])chaseSound('effect',event);audioCounters[key]=n}
 if(phase!==audioPhase){if(transitions[phase])chaseSound('effect',transitions[phase]);audioPhase=phase;chaseSound('phase',phase)}
}
function frame(t){const dt=Math.max(0,Math.min(80,t-last)),before=state.phase;if(!paused){M.tick(state,Math.min(80,t-last));if(before==='ride'&&state.phase!=='ride'){settle=450;panelPhase=state.phase;panelCursor=0;shown=''}else settle=Math.max(0,settle-dt)}last=t;observeArcadeAudio();renderOverlay();render();requestAnimationFrame(frame)}post('sundance-chase-ready');renderOverlay();observeArcadeAudio();requestAnimationFrame(frame);
