'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const E=RJRescue,$=id=>document.getElementById(id),g=$('screen').getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
const defaultDigGear={jacket:true,pants:true,gloves:true,helmet:true,goggles:true,boots:true};
let equippedDigGear={...defaultDigGear},startQueued=false;
const gearReady=()=>typeof SundanceSprites==='undefined'||!!SundanceSprites.composite('s-idle',equippedDigGear);
let chosenLevel=embedded?1:0;let session='',sent=false,state=E.create(undefined,chosenLevel),last=performance.now(),menu=false,menuIndex=0,instructions=false,hostPaused=false,shown='';
const art={};for(let id of ['blake','rj-buried','rj-rescued']){let im=new Image();im.src=id==='rj-rescued'?'../assets/characters/standing/RJ-Standing-No-Skis.png':'assets/'+id+'.png';art[id]=im}
function send(type,extra={}){if(embedded)window.parent.postMessage({type,session,...extra},location.origin)}
function finish(outcome){if(embedded){if(sent||!session)return;sent=true;send('sundance-rj-complete',{outcome});return}
 if(outcome==='quit'){if(leaveReplayGame())return;state.phase='exited';state.held.clear();menu=false;instructions=false;shown='';panel()}
}
function reset(){startQueued=false;state=E.create(undefined,chosenLevel);observeArcadeAudio();menu=false;instructions=false;shown='';last=performance.now();panel()}
function panel(){
 let s=state.phase,signature=[s,menu,menuIndex,instructions,session,sent,chosenLevel,gearReady()].join('|');if(signature===shown)return;shown=signature;let o=$('overlay');o.hidden=!menu&&s==='dig'||!menu&&s==='pop';
 if(o.hidden)return;
 if(instructions){o.innerHTML='<div class="panel"><h1>HOW TO DIG</h1><p>D-pad moves and aims.</p><p>A shovels. Red gets brighter as you approach. RJ moves every 5s, even while digging. Dig him completely free before he moves. Easy 1–3, Medium 2–3, Hard 3–4 scoops.</p><p>Amber lines warn you. Move into another row or column to dodge.</p><p class="secondary">B · Back</p></div>';return}
 if(menu){o.innerHTML='<div class="panel"><h1>PAUSED</h1>'+['Resume','Instructions','Start over','Leave'].map((x,i)=>'<div class="row '+(i===menuIndex?'current':'')+'">'+(i===menuIndex?'▶ ':'　')+x+'</div>').join('')+'<p class="secondary">A · Confirm</p></div>';return}
 if(s==='intro')o.innerHTML='<div class="panel"><h1>DIG RJ OUT!</h1><p>Bishop’s Bowl</p><p class="secondary">RJ is stuck. Find him, then dig him free.</p>'+(!embedded?'<div class="difficulty-options">'+E.LEVELS.map((level,i)=>'<span class="'+(i===chosenLevel?'current':'')+'">'+level.name+'</span>').join('')+'</div>':'')+'<div class="start-row">'+(embedded&&!session?'Getting the shovel…':!gearReady()?'Getting geared up…':'Start')+'</div></div>';
 else if(s==='finish')o.innerHTML='<div class="panel"><h1>RJ IS FREE!</h1><div>Snow scoops: '+state.scoops+'</div><div>Snowball bumps: '+state.bumps+'</div><div>✓ Rescue complete</div><p>'+ (embedded?'A · Continue riding':'A · Play again')+'</p>'+(embedded?'':'<p class="secondary">B · Leave</p>')+'</div>';
 else if(s==='exited')o.innerHTML='<div class="panel"><h1>BISHOP’S BOWL</h1><p>Rescue practice ended.</p><p>▶ A · Play again</p></div>';
}
function toggle(){if(sent)return;if(instructions){instructions=false;shown='';panel();return}if(menu){menu=false;state.held.clear();shown='';panel();return}if(state.phase==='finish'||state.phase==='pop')return;menu=true;menuIndex=0;state.held.clear();shown='';panel()}
function control(k,down){
 if(sent||hostPaused||document.hidden)return;if(k==='menu'){if(down)toggle();return}if(!down){E.input(state,k,false);return}
 if(instructions){if(k==='b'||k==='a'){instructions=false;shown='';panel()}return}
 if(menu){if(k==='b'){toggle();return}if(k==='up'||k==='down'){menuIndex=(menuIndex+(k==='up'?3:1))%4;panel();return}if(k==='a'){if(menuIndex===0)toggle();else if(menuIndex===1){instructions=true;panel()}else if(menuIndex===2){reset();E.start(state);panel()}else finish('quit')}return}
 if(state.phase==='intro'){if(!embedded&&['left','right','up','down'].includes(k)){chosenLevel=Math.max(0,Math.min(2,chosenLevel+(['right','down'].includes(k)?1:-1)));state=E.create(undefined,chosenLevel);observeArcadeAudio();panel();return}if(k==='a'&&(!embedded||session)){if(gearReady()){E.start(state);panel()}else startQueued=true}else if(k==='b'){if(embedded)toggle();else finish('quit')}return}
 if(state.phase==='finish'){if(k==='a'){if(embedded)finish('rescued');else reset()}else if(k==='b'){if(embedded)finish('rescued');else finish('quit')}return}
 if(state.phase==='exited'){if(k==='a')reset();return}
 if(state.phase==='dig'&&k==='b'){toggle();return}E.input(state,k,true)
}
function hostMessage(e){const m=e.data;if(!embedded||e.source!==window.parent||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-rj-init'&&!session&&typeof m.session==='string'&&m.session){session=m.session;if(m.equipment&&typeof m.equipment==='object')equippedDigGear=Object.fromEntries(Object.entries(m.equipment).filter(([k,v])=>v===true));panel();return}
 if(!session||m.session!==session)return;
 if(m.type==='sundance-rj-key'&&['up','down','left','right','a','b','menu'].includes(m.key))control(m.key,!!m.down);
 if(m.type==='sundance-rj-pause'){hostPaused=!!m.paused;state.held.clear()}
}
if(embedded){window.addEventListener('message',hostMessage);send('sundance-rj-ready')}
const TILE=14, X=10,Y=16;
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function cell(c,x,y,w,h){rect(c,X+x*TILE,Y+y*TILE,w,h)}
// Use the visible bounds rather than the buried PNG's empty headroom.
function image(id,cx,bottom){let im=art[id];if(im.complete&&im.naturalWidth){const source=id==='rj-buried'?[0,9,52,33]:id==='rj-rescued'?[2,2,31,53]:[0,0,im.naturalWidth,im.naturalHeight],h=id==='rj-rescued'?25:id==='rj-buried'?18:27,w=Math.round(source[2]*h/source[3]);g.drawImage(im,...source,Math.round(cx-w/2),Math.round(bottom-h),w,h)}}
function tree(x,y){rect('#385f63',x-1,y,3,9);rect('#3d6d67',x-2,y+1,5,4);rect('#437872',x-3,y+4,7,4);rect('#72988c',x-2,y+4,3,1);rect('#e8f5f7',x-1,y+1,2,1)}
// RJ's avalanche beacon: a small transceiver on the snow with a flashing red light.
function beacon(x,y){
 const cx=X+x*TILE+7,cy=Y+y*TILE+7,on=Math.floor(state.time*4)%2===0,{level}=E.beaconSignal(state);
 rect('#26394a',cx-3,cy-2,6,6);rect(on?['','#d65042','#ee3e32','#ff2a1f'][level]:['','#74403a','#82332b','#8c2a24'][level],cx-1,cy-1,3,3);
 // Same pulse cadence at every distance; brightness and short rays strengthen.
 if(on&&level>=2){rect('#ee6a5c',cx,cy-5,1,2);rect('#ee6a5c',cx-6,cy+1,2,1);rect('#ee6a5c',cx+4,cy+1,2,1)}
 if(on&&level===3){rect('#ff9a87',cx-2,cy-6,2,1);rect('#ff9a87',cx+1,cy-6,2,1);rect('#ff9a87',cx-7,cy,1,3);rect('#ff9a87',cx+6,cy,1,3)}
}
function render(){
 rect('#c3e1e8',0,0,160,144);rect('#d7edf0',1,15,158,116);
 for(let y=0;y<8;y++){tree(5,18+y*14);tree(154,20+y*14)}
 for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++){let d=state.grid[y][x],px=X+x*TILE,py=Y+y*TILE;
  cell(d?'#e5f1f4':'#a9d2dd',x,y,TILE,TILE);
  // Snow connects between cells; only cut edges show the raised, uneven banks.
  if(d){const seed=(x*17+y*23)%7,open=(dx,dy)=>!state.grid[y+dy]?.[x+dx];
   const hi=d>=3?'#f6fafb':'#edf7f8';
   rect(hi,px+1,py+1,11,9);rect('#f8fbfb',px+seed%4+2,py+2+seed%3,5+seed%3,2);
   if(seed%3===0)rect('#d3e8ef',px+5,py+7,6,1);if(seed%4===0)rect('#d7e7ee',px+3,py+10,4,1);
   if(open(0,1)){rect('#98c0cf',px,py+12,14,2);rect('#c9e2eb',px+1,py+10+(seed%2),12,2);rect('#ecf5f7',px+3,py+8,8,2)}
   if(open(0,-1)){rect('#b7d8e3',px,py,14,1);rect('#f7fafb',px+2,py+1,10,2)}
   if(open(-1,0)){rect('#aacbd8',px,py,1,14);rect('#d7e9ef',px+1,py+1,2,12)}
   if(open(1,0)){rect('#a5cad8',px+13,py,1,14);rect('#d0e4ed',px+11,py+2,2,10)}
   // Tiny, subdued snow-depth slashes; avoid a repeated brick pattern.
   if(d>=3){for(let i=0;i<d-1;i++)rect('#b4cfd9',px+4+i*2,py+11,1,1)}
  }else{if((x+y)%3===0)rect('#c6e2e5',px+3,py+6,3,1)}
  if(state.discovered&&E.target(state,x,y)&&d>0){rect('#c2995a',px+1,py+1,5,1);rect('#c2995a',px+1,py+1,1,5);rect('#c2995a',px+7,py+11,5,1);rect('#c2995a',px+11,py+7,1,5)}
 }
 if(state.phase!=='finish'&&state.phase!=='pop'){if(state.discovered)image('rj-buried',X+state.goal.x*TILE+7,Y+state.goal.y*TILE+13);else if(state.phase==='dig')beacon(state.goal.x,state.goal.y)}
 else{let t=state.phase==='pop'?Math.max(0,Math.min(1,(state.time-state.popStart)/.85)):1;let jump=Math.sin(t*Math.PI)*17;image('rj-rescued',X+state.goal.x*TILE+7,Y+state.goal.y*TILE+15-jump);if(t<1){for(let i=0;i<8;i++){let a=i*Math.PI/4;rect('#fff',X+state.goal.x*TILE+7+Math.cos(a)*20*t,Y+state.goal.y*TILE+7+Math.sin(a)*14*t,2,2)}}}
 for(const r of state.activeRolls){
  if(r.warning>0){
   if(r.horizontal){const sy=Y+r.lane*TILE,sx=r.dir===1?1:151;rect('#efbf5d',sx,sy+1,8,12);rect('#78592d',sx+3,sy+3,2,5);rect('#78592d',sx+3,sy+9,2,2);for(let i=0;i<10;i+=2)rect('#f0cd79',X+i*TILE,sy+1,4,1)}
   else{const sx=X+r.lane*TILE,sy=r.dir===1?14:125;rect('#efbf5d',sx+1,sy,12,8);rect('#78592d',sx+6,sy+1,2,4);rect('#78592d',sx+6,sy+6,2,1);for(let i=0;i<8;i+=2)rect('#f0cd79',sx+1,Y+i*TILE,1,4)}
  }else{const cx=X+(r.horizontal?r.pos:r.lane)*TILE+7,cy=Y+(r.horizontal?r.lane:r.pos)*TILE+7;rect('#76a8c2',cx-5,cy-3,10,7);rect('#e9f6fa',cx-4,cy-5,8,10);rect('#fff',cx-3,cy-3,5,3);rect('#b1d6e5',cx-2,cy+2,6,3);rect('#d1e8ee',cx-6,cy+5,12,1)}
 }
 const px=X+state.x*TILE+7,py=Y+state.y*TILE+13;
 if(state.stun<=0||Math.floor(state.time*12)%2===0){const facing={up:'n',down:'s',left:'w',right:'e'}[state.facing]||'s';if(typeof SundanceSprites!=='undefined'){SundanceSprites.blake(g,facing+'-idle',equippedDigGear,px,py,27)}else image('blake',px,py);const [dx,dy]=E.DIR[state.facing],shx=px+dx*5,shy=py-7+dy*5;
  // Distinct short-handled shovel adjacent to the equipped rider, facing target.
  rect('#694b36',shx,shy,2,5);rect('#335f78',shx-2,shy+4,5,4);rect('#a2d3e0',shx-1,shy+4,3,2);
 }
 if(state.anim&&state.time-state.anim.start<.3){let a=state.anim,t=(state.time-a.start)/.3;for(let i=0;i<6;i++){let dx=(i-2.5)*2*t;rect('#fff',X+a.x*TILE+7+dx,Y+a.y*TILE+7-(5+Math.abs(i-2.5))*t,2,2)}}
 const playing=['dig','pop'].includes(state.phase)&&!menu;let hud=$('hud'),n=$('notice');hud.hidden=!playing;n.hidden=!playing;hud.textContent=state.discovered?'DIG RJ OUT · '+E.remaining(state)+' snow · '+Math.max(1,Math.ceil(state.search))+'s':'FIND RJ · '+E.beaconSignal(state).label+' · '+Math.max(1,Math.ceil(state.search))+'s';n.textContent=state.phase==='pop'?'RJ is free!':state.stun>0?'Shake off the snow…':state.noticeUntil>state.time?state.notice:'D-pad Aim / Move · A Shovel';
 $('hint').textContent=playing?'D-pad Aim / Move · A Shovel':state.phase==='finish'?'A · Continue': 'A · Select · MENU Pause';
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'menu',m:'menu'},pointers=new Map();
function releasePointer(id,expected){const p=pointers.get(id);if(!p||(expected&&p.b!==expected))return;pointers.delete(id);p.b.classList.remove('on');if(![...pointers.values()].some(q=>q.k===p.k))control(p.k,false)}
function releaseAll(){state.held.clear();for(const {b} of pointers.values())b.classList.remove('on');pointers.clear()}
const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{for(const [other,p] of [...pointers])if(E.DIR[p.k]&&p.k!==k)releasePointer(other);pointers.set(id,{b,k});control(k,true)},(id,b)=>releasePointer(id,b));
for(let b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;let k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(pointers.has(e.pointerId))releasePointer(e.pointerId);if(E.DIR[k])for(const [id,p] of [...pointers])if(E.DIR[p.k]&&p.k!==k)releasePointer(id);b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});
 const release=e=>releasePointer(e.pointerId,b);for(let event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release)
}
window.addEventListener('pointerup',e=>releasePointer(e.pointerId));window.addEventListener('pointercancel',e=>releasePointer(e.pointerId));window.addEventListener('pagehide',releaseAll);
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',releaseAll);
$('menu').onclick=toggle;
document.addEventListener?.('visibilitychange',()=>{releaseAll();last=performance.now()});

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('rj-rescue');
let audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"scoops": "shovel", "bumps": "snowball"},transitions={"pop": "rescue"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')globalThis.SundanceAudio?.effect('game-start');
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase])globalThis.SundanceAudio?.effect(transitions[phase]);audioPhase=phase;globalThis.SundanceAudio?.state?.(phase);
}
function frame(t){let dt=Math.min(.08,Math.max(0,(t-last)/1000));last=t;if(startQueued&&!document.hidden&&!menu&&!hostPaused&&!sent&&state.phase==='intro'&&gearReady()&&(!embedded||session)){startQueued=false;E.start(state)}if(!document.hidden&&!menu&&!hostPaused&&!sent)E.tick(state,dt);observeArcadeAudio();panel();render();requestAnimationFrame(frame)}panel();render();observeArcadeAudio();requestAnimationFrame(frame);
