'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const E=RentalSort,A=RENTAL_SORT_ASSETS,$=id=>document.getElementById(id),g=$('screen').getContext('2d');
g.imageSmoothingEnabled=false;
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
let state=E.create(),session='',sent=false,saveError=false,hostPaused=false,menu=false,menuIndex=0,instructions=false,last=performance.now(),shown='';
const BEST_KEY='sundance-rental-sort-best';let best=0;try{best=Math.max(0,parseInt(localStorage.getItem(BEST_KEY),10)||0)}catch{}
// credited: the eight-row goal was reached in this sitting. It survives Start over so the host hears it once.
let credited=false,banner=0;
const wallArt=new Image();wallArt.src='../assets/shop/Ski-Shop-Blank-Zoom-Wall.png';
const items=()=>['Resume','Instructions','Start over',credited?(embedded?'Finish shift':'Finish'):'Leave'];

// --- artwork: one pre-rotated sheet per piece and turn, so art and mask turn together ---
const sheets={},placeholder={};
function sheet(type,source,preTurn=0){const spawn=E.SHAPES[type],w=spawn[0].length*A.cell,h=spawn.length*A.cell;
 sheets[type]=[0,1,2,3].map(rot=>{const c=document.createElement('canvas');c.width=rot%2?h:w;c.height=rot%2?w:h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.translate(c.width/2,c.height/2);x.rotate((rot+preTurn)*Math.PI/2);const sw=preTurn%2?h:w,sh=preTurn%2?w:h;x.drawImage(source,-sw/2,-sh/2,sw,sh);return c})}
function temporary(type){const spawn=E.SHAPES[type],n=A.cell,c=document.createElement('canvas');c.width=spawn[0].length*n;c.height=spawn.length*n;const x=c.getContext('2d');
 for(const[cx,cy]of E.cells(type,0)){const px=cx*n,py=cy*n;x.fillStyle='#233749';x.fillRect(px,py,n,n);x.fillStyle=A.pieces[type].tint;x.fillRect(px+1,py+1,n-2,n-2);x.fillStyle='#ffffff';for(let i=3;i<n-3;i+=3)x.fillRect(px+i,py+n-1-i,2,1)}
 return c}
for(const type of E.TYPES){placeholder[type]=true;sheet(type,temporary(type));const im=new Image();im.onload=()=>{placeholder[type]=false;sheet(type,im,A.pieces[type].artTurns||0)};im.src='assets/'+A.pieces[type].file}
function cell(type,rot,cx,cy,x,y,size){const n=A.cell;g.drawImage(sheets[type][rot],cx*n,cy*n,n,n,x,y,size,size)}

// --- host protocol (same shape as the other arcade games) ---
function send(type,extra={}){if(embedded)window.parent.postMessage({type,session,...extra},location.origin)}
function progress(){if(state.lines>best){best=state.lines;try{localStorage.setItem(BEST_KEY,String(best))}catch{}}
 if(!credited&&state.lines>=E.GOAL){credited=true;banner=3;if(embedded&&session)send('sundance-rental-complete',{outcome:'goal',lines:state.lines})}}
function finish(outcome){if(embedded){if(sent||!session||outcome==='complete'&&!credited)return;sent=true;saveError=false;send('sundance-rental-complete',{outcome,lines:Math.max(state.lines,credited?E.GOAL:0)});return}
 menu=instructions=false;state.held.clear();if(outcome==='quit'&&leaveReplayGame())return;state.phase='exited';shown='';panel()}
// Choosing to finish, or leaving after the goal, always reports the completed shift.
const leave=()=>finish(embedded&&credited?'complete':'quit');
function reset(){state=E.create();saveError=false;menu=instructions=false;banner=0;credited=credited&&embedded;shown='';last=performance.now();panel()}
function panel(){const s=state.phase,o=$('overlay'),sig=[s,menu,menuIndex,instructions,!!session,sent,saveError,credited,state.lines,best].join('|');if(sig===shown)return;shown=sig;o.hidden=!menu&&!instructions&&s==='play';if(o.hidden)return;
 const box=(title,body)=>o.innerHTML='<div class="panel"><h1>'+title+'</h1>'+body+'</div>';
 if(instructions)return box('HOW TO PLAY','<p>◀ ▶ Move · ▼ Drop faster<br>A Turn right · B Turn left</p><p>Fill a row to put it away. '+E.GOAL+' rows finishes the shift; keep sorting until the racks fill.</p><p class="secondary">A or B · Back</p>');
 if(menu)return box('PAUSED',items().map((x,i)=>'<div class="row '+(i===menuIndex?'current':'')+'">'+(i===menuIndex?'▶ ':'　')+x+'</div>').join('')+'<p class="secondary">A · Confirm · B Resume</p>');
 if(s==='intro')return box('RENTAL SORT','<p>Stack the gear. Sort '+E.GOAL+' rows.'+(best?' Best: '+best+'.':'')+'</p><p class="secondary">A Turn · ▼ Drop · MENU Pause</p><div class="start-row">'+(embedded&&!session?'Getting ready…':'A · Start')+'</div><p class="secondary">B · Leave</p>');
 const score='<p>Rows sorted: '+state.lines+'<br>Best: '+best+'</p>'+(saveError?'<p>Could not save. Your result is safe.</p>':'');
 if(s==='lost'&&embedded&&credited)return box('SHIFT DONE!',score+'<div class="start-row">'+(saveError?'A · Retry save':'A · Continue')+'</div>');
 if(s==='lost')return box('RACKS FULL!',score+'<div class="start-row">A · Try again</div><p class="secondary">B · Leave</p>');
 box('RENTAL SORT',score+'<div class="start-row">A · Play again</div>')}
function toggle(){if(sent||state.phase!=='play'&&state.phase!=='intro')return;if(instructions){instructions=false}else{menu=!menu;menuIndex=0}state.held.clear();shown='';panel()}
function control(k,down){
 if(!down){state.held.delete(k);return}if(sent||hostPaused||state.held.has(k))return;
 if(k==='menu'){toggle();return}
 if(instructions){state.held.add(k);if(k==='a'||k==='b'){instructions=false;shown='';panel()}return}
 if(menu){state.held.add(k);if(k==='b'){toggle();return}if(k==='up'||k==='down'){menuIndex=(menuIndex+(k==='up'?items().length-1:1))%items().length;shown='';panel();return}
  if(k==='a'){if(menuIndex===0)toggle();else if(menuIndex===1){instructions=true;shown='';panel()}else if(menuIndex===2)reset();else leave()}return}
 if(state.phase==='play'){E.input(state,k,true);return}
 state.held.add(k);
 if(state.phase==='intro'){if(k==='a'&&(!embedded||session)){state.held.clear();E.start(state);panel()}else if(k==='b')leave()}
 else if(state.phase==='lost'){if(k==='a'){if(embedded&&credited)finish('complete');else reset()}else if(k==='b')leave()}
 else if(k==='a')reset()}
const normalize=k=>({arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',escape:'menu',enter:'a',z:'a',x:'b',m:'menu'})[k]||k;
const KEYS=['a','b','up','down','left','right','menu'];
function hostMessage(e){const m=e.data;if(!embedded||e.source!==window.parent||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-rental-init'&&!session&&typeof m.session==='string'&&m.session){session=m.session;panel();return}
 if(!session||m.session!==session)return;
 if(m.type==='sundance-rental-save-ack'&&m.saved===false){sent=false;saveError=true;banner=3;shown='';panel();return}
 if(m.type==='sundance-rental-key'&&typeof m.key==='string'){const k=normalize(m.key.toLowerCase());if(KEYS.includes(k))control(k,!!m.down)}
 if(m.type==='sundance-rental-pause'){hostPaused=!!m.paused;state.held.clear()}}
if(embedded){window.addEventListener('message',hostMessage);send('sundance-rental-ready')}

// --- sound: follow the board instead of changing the rules ---
let heard={phase:'intro',lines:0,locks:0,piece:''};
function listen(){const s=state,p=s.piece,now={phase:s.phase,lines:s.lines,locks:s.events,piece:p?p.type+p.rot+','+p.x:''},A2=window.SundanceAudio;
 if(A2){if(now.phase!==heard.phase){if(now.phase==='play')A2.effect('game-start');else if(now.phase==='lost')A2.effect('game-fail')}
  else if(now.lines>heard.lines)A2.effect(heard.lines<E.GOAL&&now.lines>=E.GOAL?'game-success':'score');else if(now.locks>heard.locks)A2.effect('button');else if(now.piece&&heard.piece&&now.piece!==heard.piece&&now.piece[0]===heard.piece[0])A2.effect('menu-move')}
 heard=now}
window.SundanceAudio?.scene('rental-shift');

// --- drawing, in 160x144 game pixels on a 2x canvas ---
const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x*2,y*2,w*2,h*2)};
function text(t,x,y,size=12){g.fillStyle='#233749';g.font=size*2+'px MonogramExtended,monospace';g.textAlign='center';g.fillText(t,x*2,y*2)}
function render(){progress();listen();
 rect('#a7c8d2',0,0,160,144);rect('#c18751',4,0,80,144);if(wallArt.complete&&wallArt.naturalWidth)g.drawImage(wallArt,8,0,160,288);rect('#45646d',2,0,2,144);rect('#45646d',84,0,2,144);
 for(let x=1;x<E.COLS;x++)rect('#9d704c55',4+x*8,0,1,144);
 state.board.forEach((row,y)=>row.forEach((c,x)=>{if(c)cell(c.type,c.rot,c.cx,c.cy,8+x*16,y*16,16)}));
 const p=state.piece;if(p)for(const[cx,cy]of E.cells(p.type,p.rot))if(p.y+cy>=0)cell(p.type,p.rot,cx,cy,8+(p.x+cx)*16,(p.y+cy)*16,16);
 rect('#f2e9cf',92,6,62,48);text('NEXT',123,18);
 if(state.next){const m=E.SHAPES[state.next],x0=123-m[0].length*4,y0=36-m.length*4;for(const[cx,cy]of E.cells(state.next,0))cell(state.next,0,cx,cy,(x0+cx*8)*2,(y0+cy*8)*2,16)}
 rect('#f2e9cf',92,58,62,38);text('ROWS',123,71);text(credited?String(state.lines):state.lines+' / '+E.GOAL,123,90,18);
 rect('#f2e9cf',92,101,62,34);text('BEST',123,113);text(String(best),123,130,18);
 if(banner>0&&state.phase==='play'){rect('#233749',4,62,80,28);g.font='24px MonogramExtended,monospace';g.textAlign='center';g.fillStyle='#fff6df';g.fillText(saveError?'NOT SAVED YET':'SHIFT DONE!',88,148);g.fillText(saveError?'Retries at finish':'Keep sorting',88,170)}
 if(Object.values(placeholder).some(Boolean)){rect('#fffdf1',92,137,62,7);text('TEMP ART',123,143,8)}
}
const pointers=new Map();
function releasePointer(id,expected){const p=pointers.get(id);if(!p||expected&&p.b!==expected)return;pointers.delete(id);p.b.classList.remove('on');if(![...pointers.values()].some(q=>q.k===p.k))control(p.k,false)}
function releaseAll(){state.held.clear();for(const{b}of pointers.values())b.classList.remove('on');pointers.clear()}
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(pointers.has(e.pointerId))releasePointer(e.pointerId);b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>releasePointer(e.pointerId,b))}
window.addEventListener('pointerup',e=>releasePointer(e.pointerId));window.addEventListener('pointercancel',e=>releasePointer(e.pointerId));window.addEventListener('pagehide',releaseAll);window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseAll();if(state.phase==='play'&&!menu&&!embedded)toggle()}});
window.addEventListener('keydown',e=>{const k=normalize(e.key.toLowerCase());if(KEYS.includes(k)){e.preventDefault();if(!e.repeat)control(k,true)}});
window.addEventListener('keyup',e=>{const k=normalize(e.key.toLowerCase());if(KEYS.includes(k)){e.preventDefault();control(k,false)}});
$('menu').onclick=()=>toggle();
function frame(t){const dt=Math.max(0,Math.min(.08,(t-last)/1000));last=t;if(!menu&&!instructions&&!hostPaused&&!sent&&!document.hidden){E.tick(state,dt);banner=Math.max(0,banner-dt)}panel();render();requestAnimationFrame(frame)}
panel();render();requestAnimationFrame(frame);
