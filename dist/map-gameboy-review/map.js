'use strict';
const canvas=document.getElementById('gameCanvas'),g=canvas.getContext('2d'),hint=document.getElementById('hint'),D=MAP_DATA;
const W=320,H=288,V={x:0,y:21,w:320,h:238},levels=[276,168,104,64,40],palette={green:'#29784e',blue:'#337aaa',black:'#454455','double-black':'#34313d',lift:'#a04e60',hike:'#8e7e66',boundary:'#82988c'};
const terrain=new Image();terrain.src='sundance-square-terrain.png';terrain.onload=()=>draw();g.imageSmoothingEnabled=false;
const labels=[...D.labels].sort((a,b)=>a.name.localeCompare(b.name));let state={zoom:0,x:128,y:123,menu:false,index:0,selected:null};
const anchor=[55,212],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function size(){let w=levels[state.zoom];return [w,w*V.h/V.w]}
function constrain(){const [w,h]=size();state.x=w>=256?128:clamp(state.x,w/2,256-w/2);state.y=h>=256?128:clamp(state.y,h/2,256-h/2)}
function project(x,y){const [w,h]=size(),s=V.w/w;return [Math.round(V.x+V.w/2+(x-state.x)*s),Math.round(V.y+V.h/2+(y-state.y)*s)]}
function labelName(l){return l.name}
function font(n){g.font=n+'px MonogramExtended, monospace';g.textBaseline='middle'}
function text(t,x,y,n=16,c='#263e43'){font(n);g.fillStyle=c;g.fillText(t,x,y)}
function width(t,n){font(n);return Math.ceil(g.measureText(t).width)}
function line(x1,y1,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function icon(l,x,y,s=7){const d=l.difficulty;if(l.kind==='lift'){g.fillStyle=palette.lift;g.fillRect(x-s/2,y-s/2,s,s);g.fillStyle='#fffdf1';g.fillRect(x-1,y-s/2+1,2,s-2);return}
 if(d==='green'){g.fillStyle=palette.green;g.beginPath();g.arc(x,y,s/2,0,Math.PI*2);g.fill()}
 else if(d==='blue'){g.fillStyle=palette.blue;g.fillRect(x-s/2,y-s/2,s,s)}
 else if(d==='black'||d==='double-black'){g.fillStyle=palette.black;for(let i=0;i<(d==='double-black'?2:1);i++){let dx=d==='double-black'?(i*6-3):0;g.beginPath();g.moveTo(x+dx,y-s/2);g.lineTo(x+dx+s/2,y);g.lineTo(x+dx,y+s/2);g.lineTo(x+dx-s/2,y);g.closePath();g.fill()}}
 else {g.fillStyle=l.kind==='hub'?'#586d69':'#9a7752';g.fillRect(x-2,y-2,4,4)}}
const intersects=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y;
function inView(x,y){return x>=V.x+2&&x<=V.x+V.w-2&&y>=V.y+2&&y<=V.y+V.h-2}
function nearest(){let visible=labels.filter(l=>!l.gameOnly&&l.kind==='trail'&&inView(...project(l.x,l.y)));return visible.sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0]||null}
function drawMap(){constrain();g.fillStyle='#e6ede3';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(V.x,V.y,V.w,V.h);g.clip();
 const [x,y]=project(0,0),[x2,y2]=project(256,256);if(terrain.complete&&terrain.naturalWidth)g.drawImage(terrain,x,y,x2-x,y2-y);
 for(const r of D.routes){if(r.kind==='boundary'&&state.zoom===0)continue;g.strokeStyle=palette[r.kind];g.lineWidth=r.kind==='lift'?state.zoom?2:1.4:state.zoom?1.7:1.2;g.lineCap='round';g.lineJoin='round';g.setLineDash(['hike','boundary'].includes(r.kind)?[3,3]:[]);g.beginPath();r.points.forEach((p,i)=>{const [a,b]=project(...p);i?g.lineTo(a,b):g.moveTo(a,b)});g.stroke()}g.setLineDash([]);
 const visible=labels.filter(l=>!l.gameOnly&&inView(...project(l.x,l.y)));let focus=state.selected&&visible.includes(state.selected)?state.selected:nearest();const ordered=visible.slice().sort((a,b)=>Number(b===focus)-Number(a===focus)||Number(a.kind==='trail')-Number(b.kind==='trail')||Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y));
 const boxes=[];const n=state.zoom===0?15:state.zoom===1?16:18;
 for(const l of ordered){const [ax,ay]=project(l.x,l.y);
  if(!state.zoom&&l.kind==='trail'&&l!==focus)continue;
  icon(l,ax,ay,state.zoom?6:5);
  let w=width(labelName(l),n)+18,h=17;const candidates=[];
  for(let r of [7,16,26,38,50])for(let pos of [[r,-h/2],[-w-r,-h/2],[-w/2,r],[-w/2,-r-h],[r,r],[-w-r,r],[r,-r-h],[-w-r,-r-h]])candidates.push({x:Math.round(ax+pos[0]),y:Math.round(ay+pos[1]),w,h});
  let b=candidates.find(b=>b.x>=V.x+2&&b.x+b.w<=V.x+V.w-2&&b.y>=V.y+2&&b.y+b.h<=V.y+V.h-2&&!boxes.some(q=>intersects(q,b)));
  if(!b)continue;
  boxes.push(b);line(ax,ay,clamp(ax,b.x,b.x+b.w),clamp(ay,b.y,b.y+b.h),'#85918c');g.fillStyle=l===focus?'#f4d889':'#fcf8e4';g.fillRect(b.x,b.y,b.w,b.h);icon(l,b.x+8,b.y+h/2,7);text(labelName(l),b.x+15,b.y+h/2,n);
 }
 const [px,py]=project(...anchor);if(inView(px,py)){g.fillStyle='#b63e4b';g.beginPath();g.arc(px,py,4,0,Math.PI*2);g.fill();g.strokeStyle='#fffdf1';g.lineWidth=1;g.stroke()}
 // Subtle map-centre sight; nearby full trail name is in the fixed status line.
 if(state.zoom){const xx=V.w/2,yy=V.y+V.h/2;line(xx-5,yy,xx-2,yy,'#55675f');line(xx+2,yy,xx+5,yy,'#55675f');line(xx,yy-5,xx,yy-2,'#55675f');line(xx,yy+2,xx,yy+5,'#55675f')}
 g.restore();g.fillStyle='#263e43';g.fillRect(0,0,W,V.y);text('SUNDANCE TRAILS',8,10,18,'#fffdf1');const mode=state.zoom?'ZOOM '+(state.zoom+1)+'X':'OVERVIEW';text(mode,W-width(mode,16)-8,10,16,'#fffdf1');
 g.fillStyle='#fbf5de';g.fillRect(0,V.y+V.h,W,H-(V.y+V.h));line(0,V.y+V.h,W,V.y+V.h,'#526b5a',2);
 if(focus){icon(focus,12,273,9);let f=labelName(focus),n=width(f,22)>290?18:22;text(f,24,273,n)}else text('Explore the mountain',8,273,20);
 hint.textContent='D-pad Pan · A Zoom · B Out';
}
function drawMenu(){g.fillStyle='#fffdf1';g.fillRect(0,0,W,H);g.fillStyle='#263e43';g.fillRect(0,0,W,25);text('TRAIL INDEX',10,12,22,'#fffdf1');const start=Math.max(0,Math.min(labels.length-9,state.index-4));
 for(let i=start;i<Math.min(labels.length,start+9);i++){let l=labels[i],y=41+(i-start)*25;if(i===state.index){g.fillStyle='#e3eace';g.fillRect(7,y-11,306,22);text('▶',10,y,18)}icon(l,28,y,9);let n=width(labelName(l),22)>266?18:22;text(labelName(l),40,y,n);if(l.gameOnly)text('•',302,y,16)}
 g.fillStyle='#263e43';g.fillRect(0,267,W,21);text('A Show map · B Back',10,277,17,'#fffdf1');hint.textContent='D-pad Select · A Locate · B Back';
}
function draw(){g.imageSmoothingEnabled=false;state.menu?drawMenu():drawMap()}
function command(k){
 if(k==='m'){state.menu=!state.menu;if(state.menu){let n=nearest();if(n)state.index=labels.indexOf(n)}draw();return}
 if(state.menu){if(k==='u'||k==='l')state.index=(state.index+labels.length-1)%labels.length;else if(k==='d'||k==='r')state.index=(state.index+1)%labels.length;else if(k==='a'){let l=labels[state.index];if(!l.gameOnly){state.x=l.x;state.y=l.y;state.zoom=3;state.selected=l;state.menu=false}}else if(k==='b')state.menu=false;draw();return}
 if(k==='a'){state.zoom=Math.min(levels.length-1,state.zoom+1)}else if(k==='b'){state.zoom=Math.max(0,state.zoom-1);if(!state.zoom){state.x=128;state.y=123;state.selected=null}}else{let step=size()[0]*.085;state.selected=null;state.x+=(k==='r'?step:k==='l'?-step:0);state.y+=(k==='d'?step:k==='u'?-step:0)}constrain();draw();
}
let held=null,repeat=null;const keys={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',z:'a',x:'b',Enter:'a',Escape:'b',m:'m'};
function stop(){if(repeat)clearInterval(repeat);repeat=null;if(held)document.getElementById(held).classList.remove('on');held=null}
function begin(k){if(held===k)return;stop();held=k;document.getElementById(k).classList.add('on');command(k);if('ulrd'.includes(k))repeat=setInterval(()=>command(k),100)}
for(const k of ['u','l','r','d','a','b','m']){let el=document.getElementById(k);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);begin(k)});el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('lostpointercapture',stop);el.addEventListener('pointermove',e=>{if(!held||!'ulrd'.includes(held)||e.pointerType==='mouse')return;let hit=document.elementFromPoint(e.clientX,e.clientY);if(hit&&'ulrd'.includes(hit.id)&&hit.id!==held)begin(hit.id)})}
window.addEventListener('keydown',e=>{let k=keys[e.key];if(k&&!e.repeat){e.preventDefault();begin(k)}});window.addEventListener('keyup',e=>{if(keys[e.key]===held)stop()});window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
draw();document.fonts?.ready.then(draw);
