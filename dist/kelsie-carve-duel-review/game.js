(()=>{'use strict';const $=id=>document.getElementById(id),g=$('race').getContext('2d'),ui=$('ui'),hint=$('hint'),E=CarveDuelEngine;
g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const images={};for(const n of ['blake','kelsie','pine-small']){const im=new Image();im.src='assets/'+n+'.png';images[n]=im}
const held=new Set(),active=new Map();let phase='intro',choice=0,s,last=performance.now(),markup='';
function reset(){s=E.create(29);phase='play';choice=0;held.clear();active.clear()}
function tick(dt){if(phase!=='play')return;E.tick(s,dt,(held.has('right')?1:0)-(held.has('left')?1:0),held.has('b')?-1:held.has('down')?1:0);if(s.winner){phase='result';choice=0;held.clear();active.clear()}}
function rect(col,x,y,w,h){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function text(t,x,y,col='#233749',sz=11){g.fillStyle=col;g.font=sz+'px MonogramExtended,monospace';g.fillText(t,Math.round(x),Math.round(y))}
function sprite(n,x,y,size,a=0){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);const im=images[n];if(im?.complete&&im.naturalWidth)g.drawImage(im,-size/2,-size/2,size,size);else rect('#b34c46',-3,-5,6,10);g.restore()}
function arrow(dir,x,y,col='#b87817'){rect(col,x-5,y-1,10,2);for(let i=0;i<4;i++)rect(col,x+dir*(5-i),y-i,1,i*2+1)}
function score(label,who,x,col){text(label+' '+who.score+'/5',x,9,'#fff7de',12);for(let i=0;i<5;i++){rect(i<who.score?col:'#607684',x+i*9,12,7,4);if(i<who.score)rect('#fff8dc',x+i*9+1,13,5,1)}}
function drawBurst(b){const boardY=92+b.y-s.scroll,travel=Math.min(b.travel,b.range),intensity=Math.min(1,b.range/52),fade=Math.max(0,1-Math.max(0,b.age-b.range/b.speed)*2.6);
 if(travel<.5||fade<=0)return;
 const origin=b.x+b.dir*5;const n=Math.max(3,Math.ceil(travel/3));
 // Board-linked, stepped white powder fan. Its clean broad silhouette grows
 // outward only from the apex; blue shadow separates white snow from the slope.
 const puffs=[];
 for(let i=0;i<n;i++){
  let p=(i+1)/n,spread=(1+p*10*intensity)*fade,px=origin+b.dir*p*Math.max(1,travel-5),base=boardY-p*3;
  const py=base+Math.sin(i*4.7+b.age*9)*spread*.66;
  let size=Math.max(2,Math.round((2+p*5*intensity)*fade));puffs.push({x:px,y:py,size});
  if(intensity>.25&&i%2===0)puffs.push({x:px+b.dir*1,y:base+spread*.65,size:Math.max(2,size-1)});
 }
 // Solid connected base and widening puffs, then individual airy pixels.
 for(let i=0;i<puffs.length;i++){const p=puffs[i],z=p.size;rect('#94b5c8',p.x-z/2,p.y-z/2+2,z+2,z);}
 for(let i=0;i<puffs.length;i++){const p=puffs[i],z=p.size;rect('#d1e6ee',p.x-z/2,p.y-z/2,z+1,z);rect('#ffffff',p.x-z/2+1,p.y-z/2-1,z,Math.max(2,z-1));if(i%2===0)rect('#fff',p.x+b.dir*2,p.y-z-2,2,2)}
 const fx=origin+b.dir*Math.max(1,travel-5),fy=boardY-3;rect('#a4c3d3',fx-2,fy-2,4,5);rect('#fff',fx-1,fy-4,4,5);
}
function draw(){rect('#edf4f7',0,0,160,144);let scroll=s?.scroll||0;
 rect('#d8e7ee',9,20,142,124);rect('#ecf5f7',11,20,138,124);
 for(let j=Math.floor(scroll/19)*19;j<scroll+160;j+=19){let py=j-scroll;rect('#d3e3e9',20+(Math.floor(j)*7)%112,py,3,1);sprite('pine-small',5,py,12);sprite('pine-small',154,py+8,12)}
 if(!s){sprite('blake',43,84,38);sprite('kelsie',117,84,26);return}
 // Persistent carve tracks record real x and actual downhill distance independently.
 for(const r of [s.blake,s.kelsie]){const a=s.trail[r.id];g.strokeStyle=r.id==='blake'?'#7298ab':'#b7908e';g.lineWidth=1;g.beginPath();for(let i=0;i<a.length;i++){const p=a[i],y=82+p.y-s.scroll;i?g.lineTo(p.x,y):g.moveTo(p.x,y)}g.stroke()}
 for(const q of s.apexes){const py=82+q.y-s.scroll;if(py<20||py>144)continue;const len=Math.min(7,q.reach*.16);g.strokeStyle='#9ebdc9';g.lineWidth=1;g.beginPath();g.moveTo(q.x,py);g.lineTo(q.x+q.dir*len,py-2);g.stroke()}
 // Actual rider positions, never an automatic player oscillation.
 for(let b of s.bursts)drawBurst(b);
 for(const [who,name,size] of [[s.blake,'blake',38],[s.kelsie,'kelsie',31]]){rect('#c4dbe6',who.x-8,99,16,2);sprite(name,who.x,82,size,who.edge*.35);if(who.hitFlash>0){for(let i=0;i<5;i++)rect('#fff',who.x-9+i*4,72+((i*7)%13),3,2)}}
 text('B',s.blake.x-3,106,'#425d73',10);text('K',s.kelsie.x-3,106,'#425d73',10);
 rect('#24394c',0,0,160,20);score('BLAKE',s.blake,5,'#a3d3b2');score('KELSIE',s.kelsie,89,'#efc37a');
 if(s.npc.phase==='warning'||s.npc.phase==='charge'){rect('#f8e5b0',33,23,94,13);text(s.npc.phase==='warning'?'KELSIE WINDING UP!':'KELSIE CARVING!',38,32,'#7c5417');arrow(-1,s.kelsie.x,58);if(s.npc.phase==='warning')rect('#b87817',34,34,Math.max(0,92*(1-(s.npc.at-s.t)/.45)),2)}
 if(s.noticeUntil>s.t){rect('#fff7dc',38,114,84,15);text(s.notice,42,124,s.notice.startsWith('CLEAN')?'#2e6b4a':s.notice.startsWith('KELSIE')?'#975317':'#304f5c',12)}else if(s.t<2.4&&!s.events.some(e=>e.type==='spray'&&e.owner==='blake')){rect('#edf7ee',28,114,104,14);text('GO RIGHT, SNAP LEFT!',32,124,'#3d6672',11)}
}
const btn=(n,i)=>'<button class="'+(choice===i?'selected':'')+'" data-choice="'+i+'">'+(choice===i?'▶ ':'　')+n+'</button>';
function render(){let m='',h='';if(phase==='intro'){m='<div class="race-panel"><h1>CARVE DUEL</h1><p>First to five hits wins!</p><p>Hold RIGHT, then switch LEFT to spray Kelsie.</p><p>Wide turns spray farther. DOWN: fast. B: brake.</p>'+btn('Start',0)+'</div>';h='D-pad · A Start'}else if(phase==='pause'){m='<div class="race-panel"><h1>PAUSED</h1>'+['Resume','Retry','Leave'].map(btn).join('')+'</div>';h='D-pad select · A confirm'}else if(phase==='result'){m='<div class="race-panel"><h1>'+(s.winner==='blake'?'YOU WIN!':'KELSIE WINS!')+'</h1><p>Blake '+s.blake.score+' · Kelsie '+s.kelsie.score+'</p>'+btn('Retry',0)+btn('Leave',1)+'</div>';h='D-pad select · A confirm'}else h='← → Carve · ↓ Fast · B Brake';if(m!==markup){ui.innerHTML=m;markup=m;ui.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{choice=Number(b.dataset.choice);press('a');release('a')})}hint.textContent=h}
function press(k){if(held.has(k))return;held.add(k);if(phase==='play'){if(k==='menu'){phase='pause';choice=0;held.clear()}render();return}if(k==='up'||k==='down'){let n=phase==='intro'?1:phase==='pause'?3:2;choice=(choice+(k==='up'?-1:1)+n)%n}if(k==='a'){if(phase==='intro')reset();else if(phase==='pause'){if(choice===0){phase='play';held.clear()}else if(choice===1)reset();else{phase='intro';s=undefined;choice=0}}else if(phase==='result'){if(choice===0)reset();else{phase='intro';s=undefined;choice=0}}}if(k==='b'){if(phase==='pause'){phase='play';held.clear()}else if(phase==='result'){phase='intro';s=undefined;choice=0}}render()}
function release(k){held.delete(k)}
const pad=document.querySelector('nav'),buttons=[...pad.querySelectorAll('[data-key]')];
function change(id,k){let old=active.get(id);if(old===k)return;if(old){active.delete(id);if(![...active.values()].includes(old))release(old);buttons.find(b=>b.dataset.key===old)?.classList.remove('on')}if(k){active.set(id,k);buttons.find(b=>b.dataset.key===k)?.classList.add('on');press(k)}}
function pick(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);change('p'+e.pointerId,pick(e))};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))change('p'+e.pointerId,pick(e))};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>change('p'+e.pointerId,null);
for(const b of document.querySelectorAll('article [data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');change('p'+e.pointerId,b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('on');change('p'+e.pointerId,null)}}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',z:'a',x:'b',Escape:'menu',m:'menu'};window.addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)change('k'+e.key,keys[e.key])}});window.addEventListener('keyup',e=>change('k'+e.key,null));window.addEventListener('blur',()=>{active.clear();held.clear();if(phase==='play'){phase='pause';choice=0;render()}});$('menu').onclick=()=>{press('menu');release('menu')};
if(typeof globalThis.__DUEL_TEST__!=='undefined')globalThis.__DUEL_TEST__={tick,press,release,reset,draw,get:()=>({phase,choice,s,held})};
function loop(t){tick((t-last)/1000);last=t;draw();render();requestAnimationFrame(loop)}draw();render();requestAnimationFrame(loop);
})();
