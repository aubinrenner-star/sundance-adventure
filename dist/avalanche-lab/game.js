(()=>{
'use strict';
const E=AvalancheGame,s=E.create(),canvas=document.getElementById('screen'),g=canvas.getContext('2d'),ui=document.getElementById('ui'),hint=document.getElementById('hint');
g.imageSmoothingEnabled=false;
const embedded=typeof location!=='undefined'&&typeof parent!=='undefined'&&parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
// Full downhill activity uses its authenticated embedded protocol. A practice
// replay is a different iframe: leaving it must return to the existing host
// menu/entrance without posting an activity completion or changing rewards.
const replay=!embedded&&typeof location!=='undefined'&&typeof parent!=='undefined'&&parent!==window&&new URLSearchParams(location.search).get('replay')==='1';
let replayDone=false;
function leaveReplayGame(){
 if(!replay||replayDone)return false;
 replayDone=true;clear();parent.postMessage({type:'sundance-replay-leave'},location.origin);return true
}
let session=null,parentPaused=false,embeddedDone=false,resultAge=0,gameSport='snowboard',lastSentHint='';
if(embedded)document.documentElement.classList.add('embedded');
const post=(type,detail={})=>{if(embedded)parent.postMessage({type,session,...detail},location.origin)};
const assets={};for(let n of ['blake','pine-small','snow-boulder','approved-log','approved-rock','approved-drift','approved-stump','ice','grass']){let im=new Image();im.src='assets/'+n+'.png';assets[n]=im}
for(let n of ['patrol-ski-left','patrol-ski-right','patrol-sled-loaded']){let im=new Image();im.src='../downhill/assets/'+n+'.png';assets[n]=im}
for(let n of ['log','rock','drift','snow-stump','deer','turkey']){let im=new Image();im.src='../carve-runner/assets/'+n+'.png';assets[n]=im}
let markup='',last=performance.now(),menuChoice=0,prevPhase='',held=new Map();
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function pixelLine(c,x1,y1,x2,y2){g.fillStyle=c;let x=Math.round(x1),y=Math.round(y1),dx=Math.abs(Math.round(x2)-x),dy=-Math.abs(Math.round(y2)-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;while(true){g.fillRect(x,y,1,1);if(x===Math.round(x2)&&y===Math.round(y2))break;let t=2*e;if(t>=dy){e+=dy;x+=sx}if(t<=dx){e+=dx;y+=sy}}}
function label(c,str,x,y,size=9,align='left'){g.fillStyle=c;g.font=size+'px MonogramExtended,monospace';g.textAlign=align;g.textBaseline='top';g.fillText(str,Math.round(x),Math.round(y))}
function sprite(n,x,y,w,h){const im=assets[n];if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function powder(front,t){
 // Giant advancing bank, crenellated like rolling pixel clouds, not a plain screen mask.
 const y=Math.round(front);
 R('#dbeaf0',-5,-6,170,y+3);
 // Snow clouds sweep over one another inside the advancing bank.
 for(let i=0;i<14;i++){let x=E.wrap(i*29+t*13,176)-8,py=y-12-E.wrap(i*19+t*15,Math.max(9,y+8));R('#c3dbe4',x,py+3,21+i%3*3,8);R('#eef7f8',x+3,py,16+i%3*3,8);R('#fcffff',x+6,py-3,8+i%2*4,5);R('#d2e5eb',x+1,py+7,26,2)}
 for(let x=-8;x<168;x+=12){
  let v=Math.round(Math.sin(x*.28+t*7)*3),yy=y+v;
  R('#9cbccc',x,yy-9,12,10);
  R('#eaf5f7',x+1,yy-12,11,10);R('#fefefe',x+3,yy-15,7,8);
  R('#e9f4f5',x-1,yy-7,15,4);R('#bdd6e1',x+3,yy-1,8,2);
 }
 for(let i=0;i<36;i++){
  const x=E.wrap(i*41+t*(13+i%3),168)-4,dy=E.wrap(i*17-t*(10+i%4),Math.max(4,y+16)),py=y-dy+4;
  if(py<0)continue;R(i%3===0?'#ffffff':'#b4cdd8',x,py,i%4+1,1+(i%3===0));
 }
 for(let i=0;i<15;i++){
  const x=E.wrap(i*37+t*(8+i%4)*-3,166)-3,py=y+E.wrap(i*11-t*21,11);
  R(i%2?'#f8ffff':'#c2dce6',x,py,1+i%3,2);
 }
}
function debris(o,cam){
 const x=Math.round(o.x),y=Math.round(o.y-cam);
 const art={rock:['rock',18,12],log:['log',26,14],stump:['snow-stump',18,14],drift:['drift',26,14],deer:['deer',23,22],turkey:['turkey',17,15],ice:['ice',28,14],grass:['grass',24,12]}[o.kind];
 if(art){const [n,w,h]=art;sprite(n,x-w/2,y-h+4,w,h)}
}
function terrain(active){
 R('#e9f1f3',-10,-10,180,164);
 if(!active){
  for(let y=0;y<144;y+=5)for(let i=0;i<11;i++){let x=((y*9+i*43)%161);R(i%3===0?'#fafeff':'#d7e6eb',x,y,3+i%3,1)}
  sprite('pine-small',6,39,10,17);sprite('pine-small',141,81,14,19);sprite('pine-small',3,89,12,17);
  sprite('snow-boulder',137,41,12,7);sprite('snow-boulder',18,110,12,7);
  if(s.phase==='intro'&&s.intro>.5){for(let r=0;r<5;r++){let y=25+r*15,x=17+((r*53)%120);pixelLine('#8da8b5',x,y,x+14,y+3);pixelLine('#8da8b5',x+14,y+3,x+24,y-1);pixelLine('#8da8b5',x+24,y-1,x+36,y+4)}}
  return
 }
 const cam=Math.round(E.camera(s));
 // A continuous snow-covered slope scrolls beneath the rider. The speckles and small trees
 // are anchored to world coordinates, so the movement reads as downhill snowboarding.
 for(let world=Math.floor(cam/7)*7;world<cam+150;world+=7){
  let y=world-cam;
  for(let i=0;i<8;i++){let x=E.wrap(world*19+i*41,160);R(i%3?'#f4faf9':'#d7e7ec',x,y,3+i%3,1)}
  if(world%35===0){sprite('pine-small',-4,y-10,13,19);sprite('pine-small',151,y-9,13,19)}
  if(world%49===0){R('#d8e5e8',9,y,13,2);R('#f6fbfb',136,y+3,14,3)}
 }
 for(const d of s.course.debris){const o=E.obstacleAt(d,s.time);if(o.y>cam-12&&o.y<cam+156)debris(o,cam)}
 let finish=E.END-cam;if(finish>-20&&finish<154){
  R('#e6f1e8',0,finish-3,160,17);
  for(let i=0;i<20;i++)R(i%2?'#54765d':'#fef8e4',i*8,finish,8,2);
  R('#29495b',4,finish-13,1,17);R('#edaf61',5,finish-13,6,4);R('#29495b',154,finish-13,1,17);R('#edaf61',147,finish-13,7,4);
  label('#315348',s.section===E.SECTIONS?'SAFE ZONE':'NEXT SLOPE',80,finish+5,9,'center');
 }
}
function avatar(x,y,w,h){
 const defaultGear=['jacket','pants','gloves','boots','board','bindings'];
 const outfit=globalThis.ArcadeOutfit;
 const draw=outfit?.matches(defaultGear)?null:outfit?.draw(g,gameSport==='ski'?'ski-glide':'snowboard-glide',x+w/2,y+h-2,h*1.25)??null;
 if(draw===null)sprite('blake',x,y,w,h);
}
function player(){
 const p=E.position(s),x=p.x,y=p.y;
 R('#a9c3ce',x-5,y+1,10,2);if(!s.hop){R('#fbfefe',x-8,y-1,3,2);R('#fbfefe',x+6,y-4,3,2)}if(s.flash>0&&Math.floor(s.flash*20)%2)return;
 if(assets.blake?.naturalWidth)avatar(x-11,y-22-p.z,24,24);
 else{R('#443447',x-5,y-15-p.z,10,10);R('#efbf94',x-3,y-20-p.z,6,6);R('#ab9db8',x-7,y-2-p.z,13,2)}
 if(s.hop){R('#fffefd',x-8,y-2,3,1);R('#fffefd',x+7,y-3,3,1)}
}
function heart(x,y,full){let c=full?'#a93e59':'#8294a0';R(c,x+1,y,2,2);R(c,x+5,y,2,2);R(c,x,y+2,8,2);R(c,x+1,y+4,6,1);R(c,x+2,y+5,4,1);R(c,x+3,y+6,2,1)}
function hud(){
 R('#263747',0,0,160,11);for(let i=0;i<3;i++)heart(4+i*10,2,i<s.hearts);
 label('#fff3d7',['EASY','MEDIUM','HARD'][s.section-1]+' '+s.section+'/3',74,2,9,'center');label('#fff3d7',s.total.toFixed(1)+'s',154,2,9,'right');
 R('#92aab4',36,10,88,2);R('#f0ca88',36,10,Math.max(0,Math.min(88,s.y/E.END*88)),2)
}
function draw(){
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 let entered=s.phase==='rescue'||s.phase==='play'||s.phase==='between'||s.phase==='result'||(s.phase==='paused'&&s.previous!=='intro');
 let intro=s.phase==='intro'||s.phase==='paused'&&s.previous==='intro';
 let shake=intro?Math.sin(s.intro*52)*Math.min(3,s.intro*3):0;
 g.save();g.translate(Math.round(shake),Math.round(shake*.45));terrain(entered);
 if(entered){const front=s.wall-E.camera(s);if(front>-8)powder(front,s.time);
 if(s.phase==='rescue'){
  // Ski Patrol arrives, loads Blake onto the familiar rescue sled and skis away.
  const t=s.rescue,x=s.x,y=52;
  if(t<1.05){player();sprite('patrol-ski-right',Math.max(0,x-8-(1.05-t)*43),y-17,19,25)}
  else{const slide=(t-1.05)*44;const left=x>80?-1:1;const xx=x+left*slide;
   sprite('patrol-sled-loaded',xx-13,y-10,31,20);sprite(left<0?'patrol-ski-left':'patrol-ski-right',xx+left*24-9,y-17,19,25)}
 }else player()}
 else if(intro){
   // Start behind Blake and rush into view before the descent begins.
   if(s.intro>.25)powder(Math.min(76,-32+(s.intro-.25)*52),s.intro);
   // Zoomed establishing shot: Blake looks back at a wide wall rolling downhill.
   R('#48677c',73,103,14,2);avatar(63,78,34,34);
   if(s.intro<1.05){R('#263747',30,110,100,17);label('#fff3d7','RUMBLE...',80,113,14,'center')}
   else{R('#263747',22,108,116,28);label('#fff3d7','AVALANCHE!',80,111,16,'center');label('#fee4a1','RIDE! DODGE! JUMP!',80,126,8,'center')}
 }
 else {player();powder(7,0)}
 g.restore();if(entered)hud();
 if(s.phase==='play'&&E.jumpCue(s)){R('#263747',57,24,46,13);label('#fee4a1','JUMP!',80,25,12,'center')}
 if(s.phase==='rescue'){R('#263747',17,103,126,26);label('#fff3d7','SKI PATROL',80,106,13,'center');label('#fee4a1','BACK TO THE TOP...',80,119,9,'center')}
 if(s.phase==='between'){R('#263747',17,56,126,31);label('#fff3d7','KEEP MOVING!',80,60,15,'center');label('#fee4a1','SLOPE '+(s.section+1)+' AHEAD',80,76,9,'center')}
}
const but=(id,str,sel=false)=>'<button data-action="'+id+'" class="'+(sel?'selected':'')+'">'+(sel?'▶ ':'　')+str+'</button>';
function menuActions(){
 if(s.phase==='title')return replay?['start','leave']:['start'];
 if(s.phase==='paused')return replay?['resume','restart','leave']:['resume','restart'];
 if(s.phase==='result'){const exit=replay?'leave':'title';return s.result.won?[exit,'restart']:['restart',exit]}
 return []
}
function menuButton(action,label){return but(action,label,menuActions()[menuChoice]===action)}
function render(){
 const phase=s.phase;if(phase!==prevPhase){menuChoice=0;prevPhase=phase}
 let out='',msg='';
 if(phase==='title'&&embedded){msg='The slope begins to shake…'}
 else if(phase==='title'){out='<div class="panel"><h1>AVALANCHE!</h1><p>Snowboard away from the avalanche.</p><p>Hop logs, rocks and ice. Carve around wildlife.</p><p class="muted">D-pad: steer · ↑ brake<br>A: jump · B: boost · MENU: pause</p>'+menuButton('start','Start')+(replay?menuButton('leave','Leave replay'):'')+'</div>';msg=replay?'A: select · B: leave':'Downhill escape · Three slopes'}
 else if(phase==='intro')msg='The slope begins to shake…';
 else if(phase==='between')msg='Safe bench! Keep going!';
 else if(phase==='rescue')msg='Ski Patrol is coming to help.';
 else if(phase==='play')msg=s.flash>0?'Wipeout! Keep moving!':'Steer · A: jump · B: boost';
 else if(phase==='paused'){out='<div class="panel"><h1>PAUSED</h1>'+menuButton('resume','Resume')+menuButton('restart','Restart')+(replay?menuButton('leave','Leave replay'):'')+'</div>';msg='↑ ↓ Select · A confirm'}
 else if(phase==='result'&&embedded){
  const w=s.result.won;msg=w?'Phew! You survived!':'Ski Patrol returned you to the top. Try again…';
  out='<div class="panel"><h1>'+(w?'ESCAPED!':'BACK AT THE TOP')+'</h1><p>'+msg+'</p></div>';
 }
 else if(phase==='result'){
  const w=s.result.won;
  out='<div class="panel"><h1>'+(w?'ESCAPED!':'SKI PATROL')+'</h1><p>'+s.result.reason+'</p><p>Slopes: '+Math.min(3,Math.floor(s.result.progress/E.END))+'/3 · '+s.result.time.toFixed(1)+'s</p>'+(w?menuButton(replay?'leave':'title',replay?'Leave replay':'Back to title')+menuButton('restart','Ride again'):'<p>Back at the top. Ready?</p>'+menuButton('restart','Try again')+menuButton(replay?'leave':'title',replay?'Leave replay':'Back to title'))+'</div>';
  msg=replay?'↑ ↓ Select · B: leave':w?'Blake made it!':'A: retry · D-pad: select';
 }
 if(out!==markup){markup=out;ui.innerHTML=out;for(const b of ui.querySelectorAll('[data-action]'))b.onclick=()=>select(b.dataset.action)}
 if(hint.textContent!==msg)hint.textContent=msg;if(embedded&&session&&msg!==lastSentHint){lastSentHint=msg;post('sundance-avalanche-hint',{text:msg})}
}
function select(action){if(replayDone)return;if(action==='leave'){leaveReplayGame();return}if(action==='title'){s.phase='title';s.y=0;s.section=1;s.x=80;s.hop=null;s.flash=0;s.held.clear()}else if(action==='start'||action==='restart')E.start(s);else if(action==='resume')E.pause(s);render()}
function act(k,on){
 if(replayDone||embedded&&(!session||embeddedDone||parentPaused))return;
 if(embedded&&s.phase==='result'){if(on&&k==='a'&&!s.result.won){resultAge=0;E.start(s);render()}return}
 if(on&&(s.phase==='paused'||s.phase==='result'||replay&&s.phase==='title')){
  const choices=menuActions();
  if(['up','down','left','right'].includes(k)){menuChoice=(menuChoice+(['up','left'].includes(k)?choices.length-1:1))%choices.length;render();return}
  if(k==='a'){select(choices[menuChoice]);return}
  if(replay&&(s.phase==='title'||s.phase==='result')&&(k==='b'||k==='menu')){leaveReplayGame();return}
  if(k==='b'&&s.phase==='result'){select('title');return}
 }
 E.input(s,k,on);render();
}
if(embedded)window.addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||!e.data||typeof e.data!=='object')return;const m=e.data;
 if(m.type==='sundance-avalanche-init'&&!session&&typeof m.session==='string'&&m.session){session=m.session;gameSport=m.sport==='ski'?'ski':'snowboard';parentPaused=!!m.paused;globalThis.ArcadeOutfit?.set(m.equipment);resultAge=0;E.start(s);render();return}
 if(session!==m.session||embeddedDone)return;
 if(m.type==='sundance-avalanche-key'&&['left','right','up','down','a','b'].includes(m.key))act(m.key,m.down===true);
 else if(m.type==='sundance-avalanche-pause'){parentPaused=m.paused===true;clear();s.held.clear();last=performance.now()}
 else if(m.type==='sundance-avalanche-release')clear()
});
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'menu',m:'menu'};
window.addEventListener('keydown',e=>{let k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)act(k,true)}});
window.addEventListener('keyup',e=>{let k=keys[e.key];if(k){e.preventDefault();act(k,false)}});
function clear(){touchIds.clear();for(let k of new Set(held.values()))act(k,false);held.clear();s.held.clear();document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))}
window.addEventListener('blur',()=>{clear();if(!embedded&&['play','intro','between'].includes(s.phase))E.pause(s)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(!embedded&&['play','intro','between'].includes(s.phase))E.pause(s)}});
function press(id,k){if(held.has(id))return;let already=[...held.values()].includes(k);held.set(id,k);if(!already)act(k,true)}
function release(id){let k=held.get(id);held.delete(id);if(k&&![...held.values()].includes(k))act(k,false)}
const pad=document.querySelector('nav'),dirs=['up','down','left','right'],padKeys=[...pad.querySelectorAll('[data-key]')];
function slide(id,k){const old=held.get(id);if(old===k)return;if(old){padKeys.find(b=>b.dataset.key===old)?.classList.remove('on');release(id)}if(k){padKeys.find(b=>b.dataset.key===k)?.classList.add('on');press(id,k)}}
function direction(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
// Keep gestures originating on the controls in the game, not the page.
// Touch uses explicit non-passive listeners (including Safari); mouse uses capture.
const touchIds=new Map();
pad.onpointerdown=e=>{if(e.pointerType==='touch')return;e.preventDefault();pad.setPointerCapture(e.pointerId);slide('p'+e.pointerId,direction(e))};
pad.onpointermove=e=>{if(e.pointerType!=='touch'&&pad.hasPointerCapture(e.pointerId)){e.preventDefault();slide('p'+e.pointerId,direction(e))}};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>slide('p'+e.pointerId,null);
function touchStart(el,k){el.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){const id='t'+t.identifier;touchIds.set(id,{k,el});if(k==='pad')slide(id,direction(t));else{el.classList.add('on');press(id,k)}}},{passive:false})}
touchStart(pad,'pad');
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;if(dirs.includes(k))return;
 b.onpointerdown=e=>{if(e.pointerType==='touch')return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');press('p'+e.pointerId,k)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('on');release('p'+e.pointerId)};
 touchStart(b,k)
});
document.addEventListener('touchmove',e=>{let active=false;for(const t of e.changedTouches){const id='t'+t.identifier,control=touchIds.get(id);if(!control)continue;active=true;if(control.k==='pad')slide(id,direction(t))}if(active)e.preventDefault()},{passive:false});
function touchEnd(e){let active=false;for(const t of e.changedTouches){const id='t'+t.identifier,control=touchIds.get(id);if(!control)continue;active=true;touchIds.delete(id);if(control.k==='pad')slide(id,null);else{control.el.classList.remove('on');release(id)}}if(active)e.preventDefault()}
document.addEventListener('touchend',touchEnd,{passive:false});document.addEventListener('touchcancel',touchEnd,{passive:false});
document.getElementById('menu').onclick=()=>{if(replayDone)return;if(s.phase==='result')select(replay?'leave':'title');else{E.pause(s);render()}};
let avHeard={phase:s.phase,hearts:s.hearts,hop:false};
function avSound(){const A=window.SundanceAudio;if(A){if(s.phase!==avHeard.phase){if(s.phase==='rescue')A.effect('patrol-rescue');else if(s.phase==='between')A.effect('game-round');else if(s.phase==='result'&&s.result)A.effect(s.result.won?'game-success':'game-fail')}
 if(s.hearts<avHeard.hearts)A.effect('health-loss');if(s.hop&&!avHeard.hop)A.effect('jump')}avHeard={phase:s.phase,hearts:s.hearts,hop:!!s.hop}}
window.SundanceAudio?.scene('avalanche');
function frame(now){if(replayDone)return;const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 if(!embedded||session&&!parentPaused&&!embeddedDone){E.tick(s,dt);
  if(embedded&&s.phase==='result'){resultAge+=dt;if(s.result.won&&resultAge>=1.3){embeddedDone=true;post('sundance-avalanche-complete',{won:true,progress:s.result.progress,time:s.result.time,hearts:s.result.hearts})}else if(!s.result.won&&resultAge>=1.6){resultAge=0;E.start(s)}}
  else resultAge=0;
 }
 avSound();draw();render();requestAnimationFrame(frame)}
draw();render();if(embedded)post('sundance-avalanche-ready');requestAnimationFrame(frame);
})();
