'use strict';
const P=ParkEngine,$=id=>document.getElementById(id),g=$('park').getContext('2d'),ui=$('ui'),hint=$('hint');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const s=P.create(),load=name=>{let im=new Image();im.src='assets/'+name+'.png';return im};
const arts=Object.fromEntries(['downhill','ollie','nollie','nosepress','tailpress','wipeout','pine','coin','red-rail','a-frame','rainbow-rail','zigzag-rail','wide-box','raised-box','quarter-pipe','kicker'].map(n=>[n,load(n)]));
try{const best=JSON.parse(localStorage.getItem('sundance-terrain-park-prototype-best-v1')||'{}');for(const line of P.LINES)if(Number.isFinite(best[line.id]))s.best[line.id]=best[line.id]}catch{}
let last=performance.now(),markup='',lastPhase='',previousHint='';
const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function image(im,x,y,w,h){if(im&&(im.complete&&im.naturalWidth||im.getContext&&im.width))g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function project(x,y,sy){return{x:Math.round(x+(y-sy)*.13),y:Math.round(60+(y-sy)*.88)}}
function feature(f,sy){const p=project(f.x,f.y,sy),x=p.x,y=p.y,w=f.width;
 if(y<-20||y>165)return;
 // Long, shallow approach guides; the rail/box remains individually visible.
 rect('#adcbd8',x-w,y-12,w*2,24);rect('#f4f8fa',x-w+2,y-11,w*2-4,22);
 const art=arts[f.variant];if(art?.complete&&art.naturalWidth){let aw=f.type==='jump'?w*2:36,ah=f.type==='jump'?30:50;image(art,x-aw/2,y-ah/2,aw,ah)}else{rect('#9b4b43',x-2,y-23,4,45)}
 rect('#435b6b',x-w-3,y-18,2,16);rect('#435b6b',x+w+1,y-18,2,16);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x-w-2,y-18,5,5);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x+w-2,y-18,5,5);
}
function drawTop(){
 const r=s.run,l=P.LINES[s.line],sy=r?.y||0;rect('#edf4f7',0,0,160,144);
 for(let y=Math.floor((sy-80)/9)*9;y<sy+110;y+=9){const a=project(12,y,sy),b=project(148,y,sy);rect('#d2e4eb',a.x,a.y,b.x-a.x,9);rect('#e5eff3',a.x+4,a.y,b.x-a.x-8,9);for(const xx of [32,80,128]){const p=project(xx,y,sy);if(y%27===0)rect('#d0e0e5',p.x,p.y,4,1)}}
 for(let y=Math.floor((sy-75)/34)*34;y<sy+108;y+=34)for(const x of [5,155]){const p=project(x,y,sy);image(arts.pine,p.x-7,p.y-16,14,21)}
 for(const f of l.features)feature(f,sy);for(const c of l.coins)if(!r?.coinPassed.has(c.id)){const p=project(c.x,c.y,sy);if(p.y>0&&p.y<144)image(arts.coin,p.x-4,p.y-6,9,9)}
 if(r){const p=project(r.x,r.y,sy);let pose=r.flash>0?'wipeout':r.hop||r.flatHop>0||s.mode==='balance'&&r.stage<.24?'ollie':s.mode==='balance'?(r.move?.pose||r.move?.id||'nosepress'):s.mode==='land'?(r.move?.pose||r.move?.id||'ollie'):'downhill',lift=r.hop?Math.sin(Math.min(1,r.hop.elapsed/r.hop.duration)*Math.PI)*7:r.flatHop>0?Math.sin(Math.PI*(1-r.flatHop/.38))*10:s.mode==='land'?Math.sin(Math.min(1,r.stage/P.landingWindow(s).duration)*Math.PI)*(r.feature?.type==='jump'?18:6):0;
 rect('#9db6c0',p.x-7,p.y,14,2);if(s.mode==='balance'&&r.feature)lift+=P.railProfile(r.feature,r.stage/P.balanceDuration(r.feature)).height;if(s.mode==='land'&&r.feature?.type!=='jump'&&r.feature)lift+=P.railProfile(r.feature,1).height*(1-Math.min(1,r.stage/P.landingWindow(s).duration));image(arts[pose]||arts.downhill,p.x-20,p.y-32-lift,40,40);
 if(r.flash>0){rect('#fffdf1',p.x-12,p.y-39,24,8);g.fillStyle='#81283f';g.font='8px Snow';g.textAlign='center';g.fillText('OOF!',p.x,p.y-33);g.textAlign='left'}
 }
}
// Rear view projection: a fixed camera behind Blake, with lane depth toward
// the same downhill physics coordinates. Optional ?view=top compares old view.
const topView=typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='top';
const REAR_POSES=['downhill','left','right','ollie','nollie','nosepress','tailpress','wipeout','slide'];
for(const name of [...REAR_POSES,'red-rail','a-frame','zigzag-rail','rainbow-rail','wide-box','raised-box','kicker','quarter-pipe'])arts['rear-'+name]=load('rear-'+name);
const outfit=typeof ParkOutfit!=='undefined'&&window.ParkOutfitManifest?ParkOutfit.createCompositor(window.ParkOutfitManifest,{loadImage:(path,ok,bad)=>{const im=new Image();im.onload=ok;im.onerror=bad;im.src=path;return im},canvasFactory:()=>document.createElement('canvas'),onGap:k=>console.warn('Park outfit fallback:',k)}):null;
function readParkEquipment(){if(!outfit)return;try{outfit.setEquipment(ParkOutfit.readEquipment(localStorage))}catch{outfit.setEquipment(null)}}
readParkEquipment();window.addEventListener('storage',e=>{if(outfit&&(e.key===ParkOutfit.KEY||e.key===null))readParkEquipment()});
function rearPose(pose){const im=arts['rear-'+pose];const base=im?.complete&&im.naturalWidth?im:arts['rear-downhill'];return outfit?.draw('rear-'+pose,base)||base}
function posePreview(move){const pose=move.pose||move.id;if(topView)return 'assets/'+(pose==='slide'?'downhill':pose)+'.png';const im=arts['rear-'+pose]||arts['rear-downhill'];return outfit?.preview('rear-'+pose,im)||im.src}

function rearProject(x,y,sy){const d=y-sy,scale=d>=0?1/(1+d/55):Math.min(1.55,1-d/55);return{x:80+(x-80)*scale,y:23+91*scale,scale,d}}
function polygon(c,pts){g.fillStyle=c;g.beginPath();g.moveTo(Math.round(pts[0].x),Math.round(pts[0].y));for(const p of pts.slice(1))g.lineTo(Math.round(p.x),Math.round(p.y));g.closePath();g.fill()}
function rearStrip(sy,y,width,color){const a=rearProject(80-width,y,sy),b=rearProject(80+width,y,sy),c=rearProject(80+width,y-10,sy),d=rearProject(80-width,y-10,sy);polygon(color,[a,b,c,d])}
function rearLine(color,a,b,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(Math.round(a.x),Math.round(a.y));g.lineTo(Math.round(b.x),Math.round(b.y));g.stroke()}
function fencePost(x,y,sy){const p=rearProject(x,y,sy);return{base:p,top:{x:p.x,y:p.y-14*p.scale},scale:p.scale}}
function rearFence(x,y,sy){const a=fencePost(x,y,sy),b=fencePost(x,y-30,sy);if(a.scale<.10)return;const blend=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 polygon('#be50453b',[a.top,b.top,b.base,a.base]);
 for(let i=0;i<=3;i++){const k=i/3;rearLine('#d34f3c',blend(a.top,a.base,k),blend(b.top,b.base,k),Math.max(.5,a.scale));}
 for(let i=0;i<=5;i++){const k=i/5;rearLine('#d34f3c',blend(a.top,b.top,k),blend(a.base,b.base,Math.min(1,k+.17)),Math.max(.5,a.scale));}
 rearLine('#973c36',a.top,a.base,Math.max(1,2*a.scale));rearLine('#f27b50',b.top,b.base,Math.max(1,1.6*b.scale));}
// Same raster transform used by rearFeature. Foot anchors are measured on the actual rail/box deck pixels.
function rearRailAnchor(f,t,sy){const p=rearProject(f.x,f.y,sy),q=p.scale,aw=37*q,ah=34*q,w=Math.max(2,Math.round(aw)),h=Math.max(2,Math.round(ah)),track=P.railProfile(f,t);return{x:Math.round(p.x-aw/2)+track.u*w,y:Math.round(p.y-ah)+track.v*h}}
function boardRailAnchor(r,p,sy){if(!r.feature||r.feature.type==='jump'||!['balance','land'].includes(s.mode))return p;const im=arts['rear-'+r.feature.variant];if(!im?.complete||!im.naturalWidth)return{x:p.x,y:p.y-P.railProfile(r.feature,Math.min(1,r.stage/P.balanceDuration(r.feature))).height};if(s.mode==='balance'){const a=rearRailAnchor(r.feature,r.stage/P.balanceDuration(r.feature),sy),k=P.clamp(r.stage/.28,0,1),start=rearProject(r.entryX,r.y,sy);return{x:start.x+(a.x-start.x)*k,y:start.y+(a.y-start.y)*k}}if(s.mode==='land'){const a=rearRailAnchor(r.feature,1,sy),k=Math.min(1,r.stage/P.landingWindow(s).duration);return{x:a.x+(p.x-a.x)*k,y:a.y+(p.y-a.y)*k}}return p;}
function rearFeature(f,sy){const p=rearProject(f.x,f.y,sy);if(p.d< -24||p.d>440)return;const q=p.scale,aw=(f.type==='jump'?f.width*2:37)*q,ah=(f.type==='jump'?23:34)*q;polygon('#b7d1dd',[rearProject(f.x-f.width,f.y+10,sy),rearProject(f.x+f.width,f.y+10,sy),rearProject(f.x+f.width,f.y-10,sy),rearProject(f.x-f.width,f.y-10,sy)]);image(arts['rear-'+f.variant],p.x-aw/2,p.y-ah,Math.max(2,Math.round(aw)),Math.max(2,Math.round(ah)));for(const offset of [-f.width,f.width]){const flag=rearProject(f.x+offset,f.y,sy);rect('#415d6b',flag.x,flag.y-9*q,Math.max(1,2*q),Math.max(2,9*q));rect(f.type==='jump'?'#e4ae5f':'#9e5147',flag.x,flag.y-9*q,Math.max(2,5*q),Math.max(1,4*q))}}
function drawRear(){const r=s.run,l=P.LINES[s.line],sy=r?.y||0;rect('#c7e0ed',0,0,160,144);polygon('#94aec0',[{x:0,y:25},{x:25,y:7},{x:44,y:18},{x:72,y:3},{x:102,y:18},{x:131,y:8},{x:160,y:25},{x:160,y:32},{x:0,y:32}]);polygon('#eef5f8',[{x:0,y:33},{x:160,y:33},{x:160,y:144},{x:0,y:144}]);
 for(let y=Math.ceil((sy+440)/10)*10;y>=sy-45;y-=10){rearStrip(sy,y,73,'#c8dfe8');rearStrip(sy,y,67,Math.floor(y/10)%2?'#e8f1f5':'#edf5f8')}
 const objects=[];for(let y=Math.ceil((sy+420)/56)*56;y>=sy-30;y-=56)for(const x of [3,157])objects.push({type:'pine',x,y});for(let y=Math.ceil((sy+400)/30)*30;y>=sy-30;y-=30)for(const x of [15,145])objects.push({type:'fence',x,y});for(const f of l.features)if(f.y-sy<440&&f.y-sy>-24)objects.push({...f,type:'feature',feature:f});for(const c of l.coins)if(!r?.coinPassed.has(c.id)&&c.y-sy<440&&c.y-sy>-18)objects.push({...c,type:'coin'});
 objects.sort((a,b)=>b.y-a.y);for(const o of objects){if(o.type==='feature'){rearFeature(o.feature,sy);continue}if(o.type==='fence'){rearFence(o.x,o.y,sy);continue}const p=rearProject(o.x,o.y,sy),q=p.scale;if(o.type==='pine')image(arts.pine,p.x-15*q,p.y-37*q,Math.max(2,Math.round(30*q)),Math.max(3,Math.round(37*q)));else image(arts.coin,p.x-5*q,p.y-10*q,Math.max(2,Math.round(10*q)),Math.max(2,Math.round(10*q)))}
 if(r){const p=rearProject(r.x,r.y,sy),m=s.mode==='trick'?P.choices(s)[s.index]:r.move;let pose=r.flash>0?'wipeout':r.hop||r.flatHop>0||s.mode==='balance'&&r.stage<.24?'ollie':s.mode==='balance'||s.mode==='land'?(m?.pose||m?.id||'downhill'):r.vx<-10?'left':r.vx>10?'right':'downhill';let im=rearPose(pose);let lift=r.hop?Math.sin(Math.min(1,r.hop.elapsed/r.hop.duration)*Math.PI)*7:r.flatHop>0?Math.sin(Math.PI*(1-r.flatHop/.38))*10:s.mode==='land'?Math.sin(Math.min(1,r.stage/P.landingWindow(s).duration)*Math.PI)*(r.feature?.type==='jump'?18:6):0;const w=54,h=im?.naturalWidth?Math.round(w*(im.naturalHeight||im.naturalWidth)/im.naturalWidth):im?.width?Math.round(w*im.height/im.width):58;rect('#9db6c0',p.x-12,p.y+3,24,3);const foot=boardRailAnchor(r,p,sy);if(r.feature&&r.feature.type!=='jump'&&(s.mode==='balance'||s.mode==='land'))lift=s.mode==='balance'&&r.stage<.28?Math.sin(Math.PI*r.stage/.28)*12:s.mode==='land'?Math.sin(Math.min(1,r.stage/P.landingWindow(s).duration)*Math.PI)*6:0;image(im,foot.x-w/2,foot.y-h*(110/120)-lift,w,h);if(r.flash>0){rect('#fffdf1',p.x-12,p.y-56,24,8);g.fillStyle='#81283f';g.font='8px Snow';g.textAlign='center';g.fillText('OOF!',p.x,p.y-50);g.textAlign='left'}}
}
function draw(){if(topView)drawTop();else drawRear()}
function meter(value,lo,hi){return '<div class="meter"><div class="zone" style="left:'+(lo*100)+'%;width:'+((hi-lo)*100)+'%"></div><div class="needle" style="left:50%"></div></div>'}
function row(text,sub,pts){return '<div class="result-row"><span>'+text+'</span><span>'+sub+(pts?' pts':'')+'</span></div>'}
function crystalRows(list,cursor,setup=false){return list.map((t,i)=>'<div class="move priced '+(cursor===i?'current':'')+'"'+(!setup?' data-trick="'+i+'"':'')+'><span>▶</span><span>'+t.name+'</span><span class="move-points">'+(setup&&s.slots.includes(t.id)?'✓':t.score)+'</span></div>').join('')}
function crystalInfo(t){return '<div class="info"><strong>'+t.name+'</strong><span>'+t.score+' PTS</span><span class="trick-type">'+t.type.toUpperCase()+'</span></div>'}
function renderUI(){const r=s.run,l=P.LINES[s.line];let html='',h='';const hud=r?'<div class="hud"><span>'+l.name+'</span><span>'+r.score+' PTS</span><span>x'+r.combo+'</span><span>'+Math.floor(r.speed)+' SPD</span><span>'+r.coins.size+'/3</span></div>':'';
 if(s.mode==='select'){html='<div class="panel full"><h1>TERRAIN PARK</h1><p>Choose your line.</p>'+P.LINES.map((x,i)=>'<button class="choice '+(i===s.line?'current':'')+'" data-line="'+i+'"><img src="assets/difficulty-'+x.id+'.png" alt=""><span>'+x.name+'<span class="sub">'+x.desc+'</span></span></button>').join('')+'<p class="subtle">Steer onto features. B lands.</p></div>';h='↑ ↓ Select · A Prepare'}
 else if(s.mode==='prepare'){const t=s.available[s.index],total=s.available.length;html=total?'<section class="panel full crystal-prep"><div class="topline"><span class="title">TRICKS</span><span class="mini">'+s.slots.length+'/'+total+' SET</span></div><div class="summary"><div><div>BLAKE</div><div class="mini">Terrain Park · '+l.name+'</div><div class="mini">Best '+(s.best[l.id]||0)+' pts</div></div><img class="trick-preview" src="assets/'+(t.pose||t.id)+'.png" alt="Blake '+t.name+'"></div><div class="movebox">'+crystalInfo(t)+'<div class="moves">'+crystalRows(s.available,s.index,true)+'</div></div><div class="textbar mini">'+(s.slots.length===total?'A Ride · B Undo':'↑ ↓ Select · A Set · B Undo')+'</div></section>':'<div class="panel full"><h1>TRICKS</h1><p>No tricks learned yet.</p><p>Slide is always available on rails and boxes.</p><p>A Ride · B Back</p></div>';h=s.slots.length===total?'A Ride · B Undo':'↑ ↓ Select · A Set'}
 else if(s.mode==='menu'){html='<div class="panel full"><h1>PAUSED</h1><p>A Resume</p><p>B Leave park</p><p class="subtle">Unfinished score is not saved.</p></div>';h='A Resume · B Leave'}
 else if(s.mode==='ride'){html=hud;h=r.feature&&r.move?'Ready: '+r.move.name+' · line up':r.messageTime>0?r.message:(topView?'Steer · ↓ Fast · ↑ Brake/Hop':'Steer · ↑ Fast · ↓ Brake/Hop')}
 else if(s.mode==='trick'){const options=P.choices(s),m=options[s.index];html=hud+'<div class="compact-picker"><div class="picker-heading"><span>TRICK</span><span class="clock"></span></div><div class="moves">'+crystalRows(options,s.index)+'</div></div>';h='↑ ↓ Pick · A Set · ← → Steer' }
 else if(s.mode==='balance'){html=hud+'<div class="panel upper-meter"><h1>BALANCE · '+r.feature.variant.replace(/-/g,' ').toUpperCase()+'</h1>'+meter((r.balance+1)/2,.25,.75)+'</div>';h='← → Balance'}
 else if(s.mode==='land'){html=hud+'<div class="panel upper-meter"><h1>TIME YOUR LANDING</h1>'+meter(r.stage/P.landingWindow(s).duration,P.landingWindow(s).from,P.landingWindow(s).to)+'</div>';h='B Land in green'}
 else if(s.mode==='results'){const q=r.result;html='<div class="panel full"><h1>LINE COMPLETE!</h1>'+row('Features',q.featureScore,true)+row('Speed bonus',q.speedBonus,true)+row('Landed / missed',q.passes+' / '+q.missed)+row('Falls',q.falls)+row('Variety / combo',q.variety+' / '+q.combo)+row('Time / top speed',q.time.toFixed(1)+'s / '+q.top)+row('Practice coins',q.coins+'/3')+'<div class="result-total">'+row('SCORE / BEST',q.total+' / '+q.best)+'</div><p>A Ride again · B Choose line</p><p class="subtle">Demo only · no main-game rewards.</p></div>';h='A Retry · B Choose line'}
 if(html!==markup){ui.innerHTML=html;markup=html;for(const b of ui.querySelectorAll('[data-line]'))b.onclick=()=>{P.chooseLine(s,+b.dataset.line);P.prepare(s);renderUI()};for(const b of ui.querySelectorAll('[data-trick]'))b.onclick=()=>{P.select(s,+b.dataset.trick);renderUI()};const retry=ui.querySelector('[data-retry]'),menu=ui.querySelector('[data-menu]');if(retry)retry.onclick=()=>P.start(s);if(menu)menu.onclick=()=>{s.mode='select';s.held.clear()}}
 const clock=ui.querySelector('.clock'),needle=ui.querySelector('.needle');
 if(clock)clock.textContent=P.approachSeconds(s).toFixed(1)+'s';
 if(needle)needle.style.left=(P.clamp(s.mode==='balance'?(r.balance+1)/2:r.stage/P.landingWindow(s).duration,0,1)*100)+'%';
 if(h!==previousHint){hint.textContent=h;previousHint=h}
 if(s.mode==='results'&&lastPhase!=='results')try{localStorage.setItem('sundance-terrain-park-prototype-best-v1',JSON.stringify(s.best))}catch{}
 lastPhase=s.mode;
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
const physicalHeld=new Map();
function mapRideKey(k){return !topView&&s.mode==='ride'?(k==='up'?'down':k==='down'?'up':k):k}
function physicalPress(source,k){if(physicalHeld.has(source))return;const logical=mapRideKey(k),already=[...physicalHeld.values()].includes(logical);physicalHeld.set(source,logical);if(!already)P.input(s,logical,true)}
function physicalRelease(source,cancel=false){const logical=physicalHeld.get(source);if(logical===undefined)return;physicalHeld.delete(source);if([...physicalHeld.values()].includes(logical))return;if(cancel){s.held.delete(logical);if(logical==='up'&&s.run)s.run.upHeldAt=null}else P.input(s,logical,false)}
function clearPhysical(){physicalHeld.clear();s.held.clear();if(s.run)s.run.upHeldAt=null;document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))}
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');physicalPress('pointer:'+k+':'+e.pointerId,k)});const release=e=>{b.classList.remove('on');physicalRelease('pointer:'+k+':'+e.pointerId)};const cancel=e=>{b.classList.remove('on');physicalRelease('pointer:'+k+':'+e.pointerId,true)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',cancel);b.addEventListener('lostpointercapture',cancel)}
window.addEventListener('keydown',e=>{const k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)physicalPress('key:'+e.key,k)}});window.addEventListener('keyup',e=>{const k=keys[e.key];if(k){e.preventDefault();physicalRelease('key:'+e.key)}});window.addEventListener('blur',clearPhysical);
$('menu').onclick=()=>{clearPhysical();P.openMenu(s);renderUI()};
function loop(t){P.tick(s,(t-last)/1000);last=t;draw();renderUI();requestAnimationFrame(loop)}draw();renderUI();requestAnimationFrame(loop);
