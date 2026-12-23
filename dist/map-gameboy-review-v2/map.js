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
// The original map stores the actual colored trail polylines and independently
// transcribed name anchors. Associate each name with its closest same-grade
// route, then place the whole word directly along that route's local tangent.
const lines=D.routes.map((r,i)=>{const pts=r.points.filter((p,j,a)=>j===0||p[0]!==a[j-1][0]||p[1]!==a[j-1][1]),d=[0];for(let j=1;j<pts.length;j++)d.push(d[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));return {...r,i,pts,d,len:d.at(-1)||0}});
function routePoint(r,at){at=clamp(at,0,r.len);for(let j=1;j<r.d.length;j++)if(at<=r.d[j]){let q=(at-r.d[j-1])/(r.d[j]-r.d[j-1]);return [r.pts[j-1][0]+q*(r.pts[j][0]-r.pts[j-1][0]),r.pts[j-1][1]+q*(r.pts[j][1]-r.pts[j-1][1])]}return r.pts.at(-1)}
function associate(l){
 if(l.gameOnly||l.kind==='hub')return null;
 const color=l.kind==='lift'?'lift':l.difficulty==='double-black'?'black':l.difficulty||({'Far East':'black','Terrain Park':'blue'}[l.name]);
 if(!color)return null;let best=null;
 for(const r of lines.filter(q=>q.kind===color&&q.len))for(let j=1;j<r.pts.length;j++){
  const a=r.pts[j-1],b=r.pts[j],dx=b[0]-a[0],dy=b[1]-a[1],dd=dx*dx+dy*dy;
  const u=clamp(((l.x-a[0])*dx+(l.y-a[1])*dy)/dd,0,1),p=[a[0]+dx*u,a[1]+dy*u],dist=Math.hypot(l.x-p[0],l.y-p[1]);
  if(!best||dist<best.dist)best={r,at:r.d[j-1]+Math.sqrt(dd)*u,dist,p};
 }
 return best;
}
const associations=new Map(labels.map(l=>[l,associate(l)]));
function labelAnchor(l){return associations.get(l)?.p||[l.x,l.y]}
function inlineCandidate(l,at,n){
 const info=associations.get(l),r=info.r,scale=V.w/size()[0],w=width(l.name,n),span=w/scale,mid=project(...routePoint(r,at)),reach=Math.min(span/2,r.len/2);
 let q1=project(...routePoint(r,at-reach)),q2=project(...routePoint(r,at+reach)),angle=Math.atan2(q2[1]-q1[1],q2[0]-q1[0]);if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI;
 // Measure how closely the route follows this straight baseline and favor
 // long clean segments without relocating a name to an unrelated branch.
 let bend=0;for(let i=-2;i<=2;i++){let p=project(...routePoint(r,at+reach*i/2));bend=Math.max(bend,Math.abs((p[0]-mid[0])*Math.sin(angle)-(p[1]-mid[1])*Math.cos(angle)))}
 let xx=Math.abs(Math.cos(angle))*(w/2+3)+Math.abs(Math.sin(angle))*7,yy=Math.abs(Math.sin(angle))*(w/2+3)+Math.abs(Math.cos(angle))*7;
 return {l,at,mid,angle,w,n,bend,room:r.len*scale-w,x:mid[0]-xx,y:mid[1]-yy,box:{x:mid[0]-xx,y:mid[1]-yy,w:xx*2,h:yy*2}};
}
function inlineLabel(l,n,boxes){
 const a=associations.get(l);if(!a)return false;const r=a.r,scale=V.w/size()[0],half=width(l.name,n)/scale/2;
 // Explore nearby positions, preserving the historical mapping. At a low zoom
 // a short trail may not have enough room for a whole name; it becomes visible on zoom.
 if(r.len*scale<width(l.name,n)*.7&&state.zoom<3)return false;
 let ats=[a.at];for(let d of [2,4,6,9,12,17,24])ats.push(a.at-d,a.at+d);
 if(r.len>=2*half)ats=ats.map(x=>clamp(x,half,r.len-half));else ats=ats.map(x=>clamp(x,0,r.len));
 let choices=ats.map(at=>inlineCandidate(l,at,n)).filter(c=>c.box.x>=V.x+2&&c.box.y>=V.y+2&&c.box.x+c.box.w<=V.x+V.w-2&&c.box.y+c.box.h<=V.y+V.h-2&&!boxes.some(b=>intersects(b,c.box)));
 choices.sort((x,y)=>(x.bend*2+Math.abs(x.at-a.at)*.8)-(y.bend*2+Math.abs(y.at-a.at)*.8));
 const c=choices[0];if(!c)return false;boxes.push(c.box);
 g.save();g.translate(c.mid[0],c.mid[1]);g.rotate(c.angle);font(c.n);g.textAlign='center';g.textBaseline='middle';
 // Thin snowy halo interrupts the line only beneath the actual glyphs; no labels, boxes or leaders float above the map.
 g.lineJoin='round';g.strokeStyle='#f6f5e9';g.lineWidth=3;g.strokeText(l.name,0,0);g.fillStyle=palette[r.kind]||'#465951';g.fillText(l.name,0,0);g.restore();return true;
}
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
function nearest(){let visible=labels.filter(l=>!l.gameOnly&&l.kind==='trail'&&inView(...project(...labelAnchor(l))));return visible.sort((a,b)=>Math.hypot(labelAnchor(a)[0]-state.x,labelAnchor(a)[1]-state.y)-Math.hypot(labelAnchor(b)[0]-state.x,labelAnchor(b)[1]-state.y))[0]||null}
function drawMap(){constrain();g.fillStyle='#e6ede3';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(V.x,V.y,V.w,V.h);g.clip();
 const [x,y]=project(0,0),[x2,y2]=project(256,256);if(terrain.complete&&terrain.naturalWidth)g.drawImage(terrain,x,y,x2-x,y2-y);
 for(const r of D.routes){if(r.kind==='boundary'&&state.zoom===0)continue;g.strokeStyle=palette[r.kind];g.lineWidth=r.kind==='lift'?state.zoom?2:1.4:state.zoom?1.7:1.2;g.lineCap='round';g.lineJoin='round';g.setLineDash(['hike','boundary'].includes(r.kind)?[3,3]:[]);g.beginPath();r.points.forEach((p,i)=>{const [a,b]=project(...p);i?g.lineTo(a,b):g.moveTo(a,b)});g.stroke()}g.setLineDash([]);
 const visible=labels.filter(l=>!l.gameOnly&&inView(...project(...labelAnchor(l))));let focus=state.selected&&visible.includes(state.selected)?state.selected:nearest();
 const ordered=visible.slice().sort((a,b)=>Number(b===focus)-Number(a===focus)||Math.hypot(labelAnchor(a)[0]-state.x,labelAnchor(a)[1]-state.y)-Math.hypot(labelAnchor(b)[0]-state.x,labelAnchor(b)[1]-state.y));
 const boxes=[],n=state.zoom===0?13:state.zoom===1?15:state.zoom===2?17:19;
 for(const l of ordered.filter(q=>associations.get(q))){
  if(!state.zoom&&l.kind==='trail'&&l!==focus&&associations.get(l).r.len*V.w/size()[0]<width(l.name,n)*1.5)continue;
  inlineLabel(l,n,boxes);
 }
 // Hubs are plain map text beside their anchor, never route boxes.
 for(const l of ordered.filter(q=>!associations.get(q))){
  const [ax,ay]=project(...labelAnchor(l)),w=width(l.name,n),h=13;
  const opts=[{x:ax+4,y:ay-h/2,w,h},{x:ax-w-4,y:ay-h/2,w,h},{x:ax-w/2,y:ay-h-3,w,h}];
  const b=opts.find(b=>b.x>=2&&b.x+b.w<=318&&b.y>=V.y+2&&b.y+b.h<=V.y+V.h-2&&!boxes.some(q=>intersects(q,b)));
  if(!b)continue;boxes.push(b);font(n);g.strokeStyle='#f6f5e9';g.lineWidth=2;g.strokeText(l.name,b.x,b.y+h/2);g.fillStyle='#465951';g.fillText(l.name,b.x,b.y+h/2);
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
 if(state.menu){if(k==='u'||k==='l')state.index=(state.index+labels.length-1)%labels.length;else if(k==='d'||k==='r')state.index=(state.index+1)%labels.length;else if(k==='a'){let l=labels[state.index];if(!l.gameOnly){[state.x,state.y]=labelAnchor(l);state.zoom=3;state.selected=l;state.menu=false}}else if(k==='b')state.menu=false;draw();return}
 if(k==='a'){state.zoom=Math.min(levels.length-1,state.zoom+1)}else if(k==='b'){state.zoom=Math.max(0,state.zoom-1);if(!state.zoom){state.x=128;state.y=123;state.selected=null}}else{let step=size()[0]*.085;state.selected=null;state.x+=(k==='r'?step:k==='l'?-step:0);state.y+=(k==='d'?step:k==='u'?-step:0)}constrain();draw();
}
let held=null,repeat=null;const keys={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',z:'a',x:'b',Enter:'a',Escape:'b',m:'m'};
function stop(){if(repeat)clearInterval(repeat);repeat=null;if(held)document.getElementById(held).classList.remove('on');held=null}
function begin(k){if(held===k)return;stop();held=k;document.getElementById(k).classList.add('on');command(k);if('ulrd'.includes(k))repeat=setInterval(()=>command(k),100)}
for(const k of ['u','l','r','d','a','b','m']){let el=document.getElementById(k);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);begin(k)});el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('lostpointercapture',stop);el.addEventListener('pointermove',e=>{if(!held||!'ulrd'.includes(held)||e.pointerType==='mouse')return;let hit=document.elementFromPoint(e.clientX,e.clientY);if(hit&&'ulrd'.includes(hit.id)&&hit.id!==held)begin(hit.id)})}
window.addEventListener('keydown',e=>{let k=keys[e.key];if(k&&!e.repeat){e.preventDefault();begin(k)}});window.addEventListener('keyup',e=>{if(keys[e.key]===held)stop()});window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
draw();document.fonts?.ready.then(draw);
