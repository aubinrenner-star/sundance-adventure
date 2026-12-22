'use strict';
const E=RJRescue,$=id=>document.getElementById(id),g=$('screen').getContext('2d');g.imageSmoothingEnabled=false;
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
let session='',sent=false,state=E.create(),last=performance.now(),menu=false,menuIndex=0,instructions=false,hostPaused=false,shown='';
const art={};for(let id of ['blake','rj-buried','rj-rescued']){let im=new Image();im.src='assets/'+id+'.png';art[id]=im}
function send(type,extra={}){if(embedded)window.parent.postMessage({type,session,...extra},location.origin)}
function finish(outcome){if(embedded){if(sent||!session)return;sent=true;send('sundance-rj-complete',{outcome});return}
 if(outcome==='quit'){state.phase='exited';state.held.clear();menu=false;instructions=false;shown='';panel()}
}
function reset(){state=E.create();menu=false;instructions=false;shown='';last=performance.now();panel()}
function panel(){
 let s=state.phase,signature=[s,menu,menuIndex,instructions,session,sent].join('|');if(signature===shown)return;shown=signature;let o=$('overlay');o.hidden=!menu&&s==='dig'||!menu&&s==='pop';
 if(o.hidden)return;
 if(instructions){o.innerHTML='<div class="panel"><h1>HOW TO DIG</h1><p>D-pad moves and aims.</p><p>A clears snow ahead. Deep snow takes two scoops.</p><p>Watch for rolling snowballs and fresh drifts!</p><p class="secondary">B · Back</p></div>';return}
 if(menu){o.innerHTML='<div class="panel"><h1>PAUSED</h1>'+['Resume','Instructions','Start over','Leave'].map((x,i)=>'<div class="row '+(i===menuIndex?'current':'')+'">'+(i===menuIndex?'▶ ':'　')+x+'</div>').join('')+'<p class="secondary">A · Confirm</p></div>';return}
 if(s==='intro')o.innerHTML='<div class="panel"><h1>DIG RJ OUT!</h1><p>Bishop’s Bowl</p><p>RJ: Dad, I’m stuck! Help!</p><p class="secondary">Clear the marked snow. Dodge incoming snowballs.</p><div>'+(embedded&&!session?'Getting the shovel…':'▶ A · Start')+'</div></div>';
 else if(s==='finish')o.innerHTML='<div class="panel"><h1>RJ IS FREE!</h1><p>RJ: I meant to do that.</p><div>Snow scoops: '+state.scoops+'</div><div>Snowball bumps: '+state.bumps+'</div><div>✓ Rescue complete</div><p>'+ (embedded?'A · Continue riding':'A · Play again')+'</p>'+(embedded?'':'<p class="secondary">B · Leave</p>')+'</div>';
 else if(s==='exited')o.innerHTML='<div class="panel"><h1>BISHOP’S BOWL</h1><p>Rescue practice ended.</p><p>▶ A · Play again</p></div>';
}
function toggle(){if(sent)return;if(instructions){instructions=false;shown='';panel();return}if(menu){menu=false;state.held.clear();shown='';panel();return}if(state.phase==='finish'||state.phase==='pop')return;menu=true;menuIndex=0;state.held.clear();shown='';panel()}
function control(k,down){
 if(sent||hostPaused)return;if(k==='menu'){if(down)toggle();return}if(!down){E.input(state,k,false);return}
 if(instructions){if(k==='b'||k==='a'){instructions=false;shown='';panel()}return}
 if(menu){if(k==='b'){toggle();return}if(k==='up'||k==='down'){menuIndex=(menuIndex+(k==='up'?3:1))%4;panel();return}if(k==='a'){if(menuIndex===0)toggle();else if(menuIndex===1){instructions=true;panel()}else if(menuIndex===2){reset();E.start(state);panel()}else finish('quit')}return}
 if(state.phase==='intro'){if(k==='a'&&(!embedded||session)){E.start(state);panel()}else if(k==='b')finish('quit');return}
 if(state.phase==='finish'){if(k==='a'){if(embedded)finish('rescued');else reset()}else if(k==='b'){if(embedded)finish('rescued');else finish('quit')}return}
 if(state.phase==='exited'){if(k==='a')reset();return}
 if(state.phase==='dig'&&k==='b'){toggle();return}E.input(state,k,true)
}
function hostMessage(e){const m=e.data;if(!embedded||e.source!==window.parent||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-rj-init'&&!session&&typeof m.session==='string'&&m.session){session=m.session;panel();return}
 if(!session||m.session!==session)return;
 if(m.type==='sundance-rj-key'&&['up','down','left','right','a','b','menu'].includes(m.key))control(m.key,!!m.down);
 if(m.type==='sundance-rj-pause'){hostPaused=!!m.paused;state.held.clear()}
}
if(embedded){window.addEventListener('message',hostMessage);send('sundance-rj-ready')}
const TILE=14, X=10,Y=16;
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function cell(c,x,y,w,h){rect(c,X+x*TILE,Y+y*TILE,w,h)}
function image(id,cx,bottom){let im=art[id];if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(cx-im.naturalWidth/2),Math.round(bottom-im.naturalHeight))}
function tree(x,y){rect('#385f63',x-1,y,3,9);rect('#3d6d67',x-2,y+1,5,4);rect('#437872',x-3,y+4,7,4);rect('#72988c',x-2,y+4,3,1);rect('#e8f5f7',x-1,y+1,2,1)}
function render(){
 rect('#c3e1e8',0,0,160,144);rect('#d7edf0',1,15,158,116);
 for(let y=0;y<8;y++){tree(5,18+y*14);tree(154,20+y*14)}
 for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++){let d=state.grid[y][x],px=X+x*TILE,py=Y+y*TILE;
  cell(d===0?'#a0ceda':d===1?'#e5f3f5':'#f9fcf9',x,y,TILE,TILE);
  rect(d===0?'#91c0ce':'#a7d0df',px,py+13,14,1);rect(d===0?'#a6d2df':'#b0d4df',px+13,py,1,14);
  if(d){rect('#fbfdfc',px+2,py+2+(x+y)%3,6,1);rect(d===2?'#c7e5ee':'#cce5ec',px+6,py+8,5,2);if(d===2){rect('#fff',px+2,py+4,2,4);rect('#9bc8da',px+3,py+10,8,2);rect('#9bc8da',px+9,py+7,3,3)}}
  else if((x+y)%3===0)rect('#c8e5e7',px+3,py+6,3,1);
  if(E.target(x,y)&&d>0){rect('#c2995a',px+1,py+1,5,1);rect('#c2995a',px+1,py+1,1,5);rect('#c2995a',px+7,py+11,5,1);rect('#c2995a',px+11,py+7,1,5)}
 }
 if(state.phase!=='finish'&&state.phase!=='pop'){image('rj-buried',X+5*TILE,Y+4*TILE-2)}
 else{let t=state.phase==='pop'?Math.max(0,Math.min(1,(state.time-state.popStart)/.85)):1;let jump=Math.sin(t*Math.PI)*17;image('rj-rescued',X+5*TILE,Y+4*TILE+2-jump);if(t<1){for(let i=0;i<8;i++){let a=i*Math.PI/4;rect('#fff',X+5*TILE+Math.cos(a)*20*t,Y+3*TILE+Math.sin(a)*14*t,2,2)}}}
 if(state.roll){let r=state.roll,sy=Y+r.y*TILE;
  if(r.warning>0){let sx=r.dir===1?1:151;rect('#efbf5d',sx,sy+1,8,12);rect('#78592d',sx+3,sy+3,2,5);rect('#78592d',sx+3,sy+9,2,2);for(let i=0;i<10;i+=2)rect('#f0cd79',X+i*TILE,sy+1,4,1)}
  else{let cx=X+r.x*TILE+7,cy=sy+7;rect('#76a8c2',cx-5,cy-3,10,7);rect('#e9f6fa',cx-4,cy-5,8,10);rect('#fff',cx-3,cy-3,5,3);rect('#b1d6e5',cx-2,cy+2,6,3);rect('#d1e8ee',cx-6,cy+5,12,1)}
 }
 const px=X+state.x*TILE+7,py=Y+state.y*TILE+13;
 if(state.stun<=0||Math.floor(state.time*12)%2===0){image('blake',px,py);const [dx,dy]=E.DIR[state.facing],shx=px+dx*5,shy=py-7+dy*5;
  // Distinct short-handled shovel adjacent to the equipped rider, facing target.
  rect('#694b36',shx,shy,2,5);rect('#335f78',shx-2,shy+4,5,4);rect('#a2d3e0',shx-1,shy+4,3,2);
 }
 if(state.anim&&state.time-state.anim.start<.3){let a=state.anim,t=(state.time-a.start)/.3;for(let i=0;i<6;i++){let dx=(i-2.5)*2*t;rect('#fff',X+a.x*TILE+7+dx,Y+a.y*TILE+7-(5+Math.abs(i-2.5))*t,2,2)}}
 const playing=['dig','pop'].includes(state.phase)&&!menu;let hud=$('hud'),n=$('notice');hud.hidden=!playing;n.hidden=!playing;hud.textContent='DIG RJ OUT   Snow left: '+E.remaining(state);n.textContent=state.phase==='pop'?'RJ is free!':state.stun>0?'Shake off the snow…':state.noticeUntil>state.time?state.notice:'D-pad Aim / Move · A Shovel';
 $('hint').textContent=playing?'D-pad Aim / Move · A Shovel':state.phase==='finish'?'A · Continue': 'A · Select · MENU Pause';
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'menu',m:'menu'},pointers=new Map();
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});let release=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);b.classList.remove('on');if(![...pointers.values()].some(p=>p.k===k))control(k,false)};for(let event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear()});
$('menu').onclick=toggle;
function frame(t){let dt=Math.min(.08,Math.max(0,(t-last)/1000));last=t;if(!menu&&!hostPaused&&!sent)E.tick(state,dt);panel();render();requestAnimationFrame(frame)}panel();render();requestAnimationFrame(frame);
