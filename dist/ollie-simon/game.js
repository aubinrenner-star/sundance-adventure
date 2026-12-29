'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const E=OllieSimon,$=id=>document.getElementById(id),g=$('screen').getContext('2d');
g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
let state=E.create(),session='',sent=false,hostPaused=false,menu=false,menuIndex=0,instructions=false,last=performance.now(),shown='';
const art={};for(const [id,p] of Object.entries({glide:'../assets/characters/Ollie-Standing-on-Skis.png',wedge:'../assets/characters/Ollie-Ski-Wedge.png',blake:'../assets/characters/Blake-Snowboard-Pose.png'})){let im=new Image();im.src=p;art[id]=im}
function send(type,extra={}){if(embedded)window.parent.postMessage({type,session,...extra},location.origin)}
function finish(outcome){if(embedded){if(sent||!session||outcome==='complete'&&!state.done)return;sent=true;send('sundance-ollie-complete',{outcome,score:state.score});return}
 if(outcome==='quit'){if(leaveReplayGame())return;state.phase='exited';menu=false;instructions=false;state.held.clear();panel()}else reset()
}
function reset(){state=E.create();observeArcadeAudio();menu=false;instructions=false;shown='';last=performance.now();panel()}
function panel(){const s=state.phase,o=$('overlay');let signature=[s,menu,menuIndex,instructions,!!session,sent].join('|');if(signature===shown)return;shown=signature;o.hidden=!menu&&!instructions&&!['intro','finish','exited'].includes(s);if(o.hidden)return;
 if(instructions){o.innerHTML='<div class="panel"><h1>HOW TO PLAY</h1><p>Watch Blake’s calls. Then copy them in the same order.</p><div class="key-help"><span>A · Pizza<br>Skis in a wedge</span><span>B · Fries<br>Skis parallel</span></div><p>4 rounds. Each correct call = 10 points. Goal: '+E.GOAL+' points.</p><p class="secondary">A or B · Back</p></div>';return}
 if(menu){o.innerHTML='<div class="panel"><h1>PAUSED</h1>'+['Resume','Instructions','Leave'].map((x,i)=>'<div class="row '+(i===menuIndex?'current':'')+'">'+(i===menuIndex?'▶ ':'　')+x+'</div>').join('')+'<p class="secondary">A · Confirm</p></div>';return}
 if(s==='intro')o.innerHTML='<div class="panel"><h1>PIZZA / FRENCH FRIES</h1><p>Handle Tow · Help Ollie ski.</p><p>Watch Blake’s calls, then copy the pattern!</p><div class="key-help"><span>A · Pizza</span><span>B · Fries</span></div><p class="secondary">4 rounds · Goal '+E.GOAL+' points</p><div class="start-row">'+(embedded&&!session?'Getting ready…':'Start')+'</div></div>';
 if(s==='finish')o.innerHTML='<div class="panel"><h1>'+(state.score>=E.GOAL?'CONGRATULATIONS!':'GOOD PRACTICE!')+'</h1><p>Score: '+state.score+' points</p><p>Goal: '+E.GOAL+' points</p><p>'+ (state.score>=E.GOAL?'Ollie’s ready to ski the mountain!':'Keep practicing! Get Ollie to '+E.GOAL+' points.')+'</p><div class="start-row">'+(embedded?'A · Continue':'A · Play again')+'</div>'+(!embedded?'<p class="secondary">B · Leave</p>':'')+'</div>';
 if(s==='exited')o.innerHTML='<div class="panel"><h1>HANDLE TOW</h1><p>Practice ended.</p><div class="start-row">A · Play again</div></div>'
}
function toggle(){if(sent||state.phase==='finish'||state.phase==='exited')return;if(instructions){instructions=false;shown='';panel();return}menu=!menu;menuIndex=0;shown='';panel()}
function control(k,down){
 if(!down){state.held.delete(k);return}if(sent||hostPaused||state.held.has(k))return;
 if(k==='menu'){state.held.add(k);toggle();return}
 if(instructions){state.held.add(k);if(k==='a'||k==='b'){instructions=false;shown='';panel()}return}
 if(menu){state.held.add(k);if(k==='b'){toggle();return}if(k==='up'||k==='down'){menuIndex=(menuIndex+(k==='up'?2:1))%3;shown='';panel();return}
 if(k==='a'){if(menuIndex===0)toggle();else if(menuIndex===1){instructions=true;shown='';panel()}else finish('quit')}return}
 if(state.phase==='intro'){state.held.add(k);if(k==='a'&&(!embedded||session)){E.start(state);panel()}else if(k==='b')finish('quit');return}
 if(state.phase==='finish'){state.held.add(k);if(k==='a')finish('complete');else if(k==='b'&&!embedded)finish('quit');return}
 if(state.phase==='exited'){if(k==='a')reset();return}E.input(state,k,true)
}
function normalize(k){return({arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',escape:'menu',enter:'a',z:'a',x:'b',m:'menu'})[k]||k}
function hostMessage(e){let m=e.data;if(!embedded||e.source!==window.parent||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-ollie-init'&&!session&&typeof m.session==='string'&&m.session){session=m.session;globalThis.ArcadeOutfit?.set(m.equipment);panel();return}
 if(!session||m.session!==session)return;
 if(m.type==='sundance-ollie-key'&&typeof m.key==='string'){let k=normalize(m.key.toLowerCase());if(['a','b','up','down','left','right','menu'].includes(k))control(k,!!m.down)}
 if(m.type==='sundance-ollie-pause'){hostPaused=!!m.paused;state.held.clear()}
}
if(embedded){window.addEventListener('message',hostMessage);send('sundance-ollie-ready')}
const DARK='#243b4b',SNOW='#f6fbfb',PINK='#df577f',BLUE='#367baf',MID='#a7c8d2';
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(c,x0,y0,x1,y1,w=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;while(true){rect(c,x0-Math.floor(w/2),y0-Math.floor(w/2),w,w);if(x0===x1&&y0===y1)break;let a=e*2;if(a>=dy){e+=dy;x0+=sx}if(a<=dx){e+=dx;y0+=sy}}}
function tree(x,y){rect('#5b7374',x-1,y+6,3,7);for(let i=0;i<3;i++){let j=2+i*2;rect('#497878',x-j,y+i*3,j*2+1,4);rect('#d8efef',x-j,y+i*3,j+1,1)}}
function skiPose(c,x,y,pose,sz=1){let k=pose==='a'?[-1,1]:[-1,1],frontY=y-8*sz,tailY=y+8*sz;for(let side of k){let frontX=x+side*(pose==='a'?2:6)*sz,tailX=x+side*(pose==='a'?11:6)*sz;line(DARK,frontX,frontY,tailX,tailY,4*sz);line(c,frontX,frontY,tailX,tailY,2*sz);rect('#ffe6ef',frontX-1,frontY,2,2)}}
function character(id,cx,bottom,w,h,slice){let im=art[id];if(!im||!im.complete||!im.naturalWidth)return false;let sh=slice||im.naturalHeight;let box=id==='blake'?[10,4,46,54]:[0,0,im.naturalWidth,sh];g.drawImage(im,...box,Math.round(cx-w/2),Math.round(bottom-h),w,h);return true}
// The actual approved Ollie sprite is untouched: a tiny pink ski-tip clip is drawn over it.
function wormy(x1,y1,x2,y2){
 const mx=Math.round((x1+x2)/2),my=Math.round(Math.max(y1,y2))+2;
 line('#e84985',x1,y1,mx,my);line('#e84985',mx,my,x2,y2);rect('#f38cbb',mx,my,1,1);
}
function spriteWormy(cx,bottom,pose,w,h){
 const wedge=pose==='a',sw=wedge?83:56,sh=wedge?96:83,left=Math.round(cx-w/2),top=Math.round(bottom-h);
 const tip=x=>left+x*w/sw,y=top+(wedge?93:77)*h/sh;
 wormy(tip(wedge?38:7),y,tip(wedge?44:30),wedge?y:top+79*h/sh);
}
function sled(){let moving=['prep','show','gap','answer','feedback'].includes(state.phase),off=moving?Math.floor(state.time*19):0;
 rect('#d7eef2',0,0,160,144);rect('#b5d7df',0,18,160,104);
 // Distant banks and a narrow, groomed beginners' lane.
 for(let y=20;y<135;y++){let edge=15+Math.floor((135-y)*.19);rect('#cce5ea',edge-5,y,170-2*edge,1);rect(SNOW,edge,y,160-2*edge,1)}
 for(let i=0;i<9;i++){let y=((i*21-off)%126+126)%126+17;let x=25-Math.floor(y/18);tree(x-5,y);tree(160-x+4,y+4)}
 for(let i=0;i<8;i++){let y=((i*18+off)%112)+22;let x=35+(i*31)%90;rect('#dcecef',x,y,4,1)}
 let b=90+Math.sin(state.time*4)*1;let cy=87;const ow=state.pose==='a'?36:28;
 // Blake coaches from the upper left, Ollie skis the lane.
 if((globalThis.ArcadeOutfit?.matches(['jacket','blackpants','gloves','helmet','goggles','boots','board','bindings'])?null:globalThis.ArcadeOutfit?.draw(g,'snowboard-glide',35,105,52)??null)===null&&!character('blake',35,105,37,44)){rect(DARK,28,71,13,7);rect('#d18070',30,78,9,6);rect('#776ca0',27,84,16,12);rect(DARK,30,96,10,5);rect(DARK,23,102,25,3);rect('#3cb4b8',24,102,23,1)}
 if(!character(state.pose==='a'?'wedge':'glide',b,cy+22,ow,42)){skiPose('#e3417f',b,cy+15,state.pose,1.10);rect('#733ca0',b-8,cy-16,16,9);rect('#deb891',b-6,cy-7,12,6);rect('#e9579b',b-10,cy-1,20,15);rect(DARK,b-8,cy+14,5,4);rect(DARK,b+3,cy+14,5,4);let d=state.pose==='a'?2.2:6.6;wormy(b-d,cy+6,b+d,cy+6)}else spriteWormy(b,cy+22,state.pose,ow,42);
 // Color and shape identify the commands, even without sound.
 const pose=state.pose,cl=pose==='a'?PINK:BLUE;
 rect('#edf5f3',b-17,cy+26,34,12);rect(DARK,b-17,cy+26,34,1);skiPose(cl,b,cy+31,pose,.35);
}
function cueIcon(k,x,y,lit=true){const color=k==='a'?PINK:BLUE;rect(DARK,x,y,25,20);rect(lit?'#fff9f1':'#d4e7eb',x+1,y+1,23,18);skiPose(color,x+12,y+10,k,.65)}
function render(){
 sled();
 let hud=$('hud'),n=$('notice'),playing=!['intro','finish','exited'].includes(state.phase)&&!menu;hud.hidden=!playing;n.hidden=!playing;
 hud.textContent='R'+(state.round+1)+'/4   SCORE '+state.score+'   GOAL '+E.GOAL;
 if(!playing)return;
 // Large distinct cue location at top, between HUD and characters.
 const ph=state.phase,pattern=state.rounds[state.round],len=pattern.length;
 if(ph==='show'||ph==='gap'){
  if(state.cue)cueIcon(state.cue,68,24);
  for(let i=0;i<len;i++){rect(DARK,51+i*10,48,7,5);rect(i<state.index?'#7d9e93':i===state.index&&state.cue?'#edc864':'#deebed',52+i*10,49,5,3)}
  n.textContent=state.cue?(state.cue==='a'?'WATCH · PIZZA (A)':'WATCH · FRENCH FRIES (B)'):'WATCH THE PATTERN';
 }else if(ph==='answer'){
  cueIcon('a',47,24);cueIcon('b',87,24);for(let i=0;i<len;i++){rect(DARK,51+i*10,48,7,5);rect(i<state.index?'#70b980':i===state.index?'#efcb72':'#deebed',52+i*10,49,5,3)}
  rect(DARK,39,56,82,4);rect('#dce5e4',40,57,80,2);rect('#78a7a6',40,57,Math.max(1,80*state.timer/E.ANSWER[state.round]),2);
  n.textContent='YOUR TURN · '+(state.index+1)+' / '+len;
 }else if(ph==='feedback'){
  for(let i=0;i<len;i++){let x=44+i*12;rect(DARK,x,25,11,15);rect('#f7faf4',x+1,26,9,13);skiPose(pattern[i]==='a'?PINK:BLUE,x+5,32,pattern[i],.36);rect(state.replies[i]?.correct?'#70b980':state.replies[i]?'#d95e62':'#a7bdc1',x,42,11,4)}
  n.textContent=state.reason==='perfect'?'NICE! ALL CORRECT':state.reason==='wrong'?'TRY THE NEXT ROUND':'TIME! NEXT ROUND';
 }else n.textContent='GET READY!';
 $('hint').textContent='A Pizza · B French Fries · MENU Pause';
}
const pointers=new Map();function releasePointer(id,expected){let p=pointers.get(id);if(!p||(expected&&p.b!==expected))return;pointers.delete(id);p.b.classList.remove('on');if(![...pointers.values()].some(q=>q.k===p.k))control(p.k,false)}
function releaseAll(){state.held.clear();for(let {b} of pointers.values())b.classList.remove('on');pointers.clear()}
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(pointers.has(e.pointerId))releasePointer(e.pointerId);try{b.setPointerCapture?.(e.pointerId)}catch{}pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});let release=e=>releasePointer(e.pointerId,b);for(let evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,release)}
// Keep finger movement within the handheld rather than starting browser scrolling.
window.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
window.addEventListener('gesturestart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
window.addEventListener('pointermove',e=>{if(pointers.has(e.pointerId)&&e.cancelable)e.preventDefault()},{passive:false});
window.addEventListener('pointerup',e=>releasePointer(e.pointerId));window.addEventListener('pointercancel',e=>releasePointer(e.pointerId));window.addEventListener('pagehide',releaseAll);window.addEventListener('blur',releaseAll);
window.addEventListener('keydown',e=>{let k=normalize(e.key.toLowerCase());if(['a','b','menu','up','down','left','right'].includes(k)){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=normalize(e.key.toLowerCase());if(['a','b','menu','up','down','left','right'].includes(k)){e.preventDefault();control(k,false)}});
$('menu').onclick=()=>toggle();

// Audio observes committed gameplay events only; empty slots do nothing.
globalThis.SundanceAudio?.scene('ollie-simon');
let audioMissed=false,audioPrevious=null,audioPhase='',audioCounters={},audioCue='';
function observeArcadeAudio(){
 const current=state,phase=state.phase,counters={"score": "score"},transitions={"finish": "game-success"};
 if(audioPrevious!==current){audioPrevious=current;audioPhase=phase;audioCounters=Object.fromEntries(Object.keys(counters).map(k=>[k,Number(current[k])||0]));audioCue='';return}
 if(audioPhase==='intro'&&phase!=='intro'&&phase!=='exited')globalThis.SundanceAudio?.effect('game-start');
 {const missed=current.phase==='feedback'&&!!current.reason&&current.results?.at(-1)?.correct<current.results?.at(-1)?.length;if(missed&&!audioMissed)globalThis.SundanceAudio?.effect('game-fail');audioMissed=missed}
 for(const [key,event] of Object.entries(counters)){const n=Number(current[key])||0;if(n>audioCounters[key])globalThis.SundanceAudio?.effect(event);audioCounters[key]=n}
 if(phase!==audioPhase&&transitions[phase]&&current.score>=E.GOAL)globalThis.SundanceAudio?.effect(transitions[phase]);audioPhase=phase;globalThis.SundanceAudio?.state?.(phase);
 if(phase==='show'&&current.cue){const key=current.round+':'+current.index;if(audioCue!==key){audioCue=key;globalThis.SundanceAudio?.effect(current.cue==='a'?'pace-pizza':'pace-fries')}}
}
function frame(t){let dt=Math.max(0,Math.min(.08,(t-last)/1000));last=t;if(!menu&&!instructions&&!hostPaused&&!sent)E.tick(state,dt);observeArcadeAudio();panel();render();requestAnimationFrame(frame)}
panel();render();observeArcadeAudio();requestAnimationFrame(frame);
