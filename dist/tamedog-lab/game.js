'use strict';
const labAudio=(id)=>{try{window.SundanceAudio?.effect?.(id)}catch{}};
const labAudioScene=()=>{try{window.SundanceAudio?.scene?.('tamedog-lab')}catch{}};
const P=TameDogLab,$=id=>document.getElementById(id),g=$('game').getContext('2d'),ui=$('ui'),hint=$('hint');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const s=P.create(),load=n=>{const i=new Image();i.src='assets/'+n+'.png';return i},names=['downhill','nollie','wipeout','pine-medium','pipeline-left','pipeline-right','rear-downhill','rear-nollie','rear-wipeout','rear-kicker','normal-pop','normal-invert','normal-land','rear-pop','rear-invert','rear-land'],art=Object.fromEntries(names.map(n=>[n,load(n)]));
const views={downhill:'Downhill',pipeline:'Pipeline',park:'Terrain Park'},moves={nollie:'Nollie',tamedog:'Tame Dog'};
const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function img(n,x,y,w,h){const im=art[n];if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(c,pts){g.fillStyle=c;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill()}
function project(x,y){const d=y-s.y;return{x:x+d*.23,y:68+d*.91}}
function rear(x,y){const d=y-s.y,k=d>=0?1/(1+d/55):Math.min(1.55,1-d/55);return{x:80+(x-80)*k,y:23+91*k,k}}
function drawNormal(){rect('#edf4f7',0,0,160,144);const pipe=s.view==='pipeline';for(let y=Math.floor((s.y-70)/4)*4;y<s.y+110;y+=4){const a=project(pipe?12:23,y),b=project(pipe?148:137,y);rect('#b9d4e4',a.x,a.y,b.x-a.x,5);rect(pipe?'#e3eef3':'#d9e8ef',a.x+3,a.y,b.x-a.x-6,5);if(y%16===0)rect('#eff6f8',a.x+13,a.y+2,6,1)}
 for(let y=Math.floor((s.y-70)/35)*35;y<s.y+110;y+=35){for(const x of pipe?[25,135]:[4,156]){const p=project(x,y);img(pipe?(x<80?'pipeline-left':'pipeline-right'):'pine-medium',p.x-(pipe?15:7),p.y-(pipe?28:20),pipe?30:14,pipe?35:22)}}
 if(!pipe){const p=project(80,104);rect('#6c8d9a',p.x-28,p.y-4,56,7);rect('#fffdf3',p.x-27,p.y-6,54,4);for(const d of [-29,29]){rect('#435b6b',p.x+d,p.y-15,2,13);rect('#e7a94f',p.x+d,p.y-15,5,4)}}else{for(const x of [34,126]){const p=project(x,104);rect('#e7a94f',p.x-4,p.y-6,8,6)}}
}
function drawRear(){rect('#c7e0ed',0,0,160,144);poly('#94aec0',[[0,27],[25,9],[42,18],[73,3],[110,20],[138,7],[160,27],[160,34],[0,34]]);rect('#edf5f8',0,34,160,110);
 for(let y=Math.ceil((s.y+370)/10)*10;y>=s.y-40;y-=10){const a=rear(13,y),b=rear(147,y),c=rear(147,y-10),d=rear(13,y-10);poly(Math.floor(y/10)%2?'#d4e6ed':'#e6f0f4',[[a.x,a.y],[b.x,b.y],[c.x,c.y],[d.x,d.y]])}
 for(let y=Math.ceil((s.y+330)/40)*40;y>=s.y-20;y-=40)for(const x of [7,153]){const p=rear(x,y);img('pine-medium',p.x-12*p.k,p.y-27*p.k,24*p.k,29*p.k)}
 const p=rear(80,104);if(104-s.y>-24)img('rear-kicker',p.x-27*p.k,p.y-24*p.k,54*p.k,24*p.k);
}

// Render-only Tame Dog roll. Each approved key pose already contains a heading,
// so subtract its baked-in heading before applying the shared continuous rotation.
// Both rider AND equipped board rotate about the same body center.
function tameDogSpin(progress,ready){
 const t=Math.max(0,Math.min(1,progress/Math.max(.001,ready)));
 const roll=360*(t*t*(3-2*t)); // smooth acceleration and opening
 const pose=roll<25?'downhill':roll<105?'pop':roll<248?'invert':'land';
 const baked={downhill:0,pop:50,invert:180,land:360}[pose];
 return{pose,roll,angle:(roll-baked)*Math.PI/180,t};
}
function drawTameDogSpin(im,x,y,w,h,spin,rear){
 if(!im||!(im.complete&&im.naturalWidth||im.getContext&&im.width))return;
 const native=rear?[112,120]:[80,80],anchor=rear?[56,110]:[40,64],pivot=rear?[56,56]:[40,38];
 const dx=w*(pivot[0]-anchor[0])/native[0],dy=h*(pivot[1]-anchor[1])/native[1];
 g.save();g.translate(x+dx,y+dy);g.rotate(spin.angle);g.imageSmoothingEnabled=false;
 g.drawImage(im,-w*pivot[0]/native[0],-h*pivot[1]/native[1],w,h);g.restore();
}

function draw(){s.view==='park'?drawRear():drawNormal();if(s.phase==='setup')return;const rearview=s.view==='park',p=rearview?rear(s.x,s.y):project(s.x,s.y),n=P.frameName(s),h=P.jumpHeight(s);rect('#9db6c0',p.x-8,p.y+1,16,2);if(s.phase==='air'&&s.move==='tamedog'){const spin=tameDogSpin(P.airProgress(s),P.landingWindow(s).from),key=spin.pose==='downhill'?(rearview?'rear-downhill':'downhill'):(rearview?'rear-':'normal-')+spin.pose;drawTameDogSpin(art[key],p.x,p.y-h,rearview?54:40,rearview?58:40,spin,rearview)}else if(rearview)img(n,p.x-27,p.y-54-h,54,58);else img(n,p.x-20,p.y-32-h,40,40)}
let markup='',last=performance.now(),labAudioPhase='setup';
function labAudioChanges(){const old=labAudioPhase;labAudioPhase=s.phase;if(old===s.phase)return;if(s.phase==='air')labAudio('jump');else if(s.phase==='result'){labAudio(s.result?.clean?'land':'crash');labAudio('run-complete')}else if(s.phase==='ride')labAudio('menu-confirm');else if(s.phase==='setup')labAudio('menu-back')}
function renderUI(){labAudioChanges();let html='',h='';if(s.phase==='setup'){html='<div class="panel full"><h1>TAME DOG LAB</h1><div class="label">CAMERA</div><div class="lab-grid">'+P.MODES.map(v=>'<button data-view="'+v+'" class="'+(s.view===v?'sel':'')+'">'+views[v]+'</button>').join('')+'</div><div class="label">TRICK</div><div class="lab-grid moves">'+P.MOVES.map(v=>'<button data-move="'+v+'" class="'+(s.move===v?'sel':'')+'">'+moves[v]+'</button>').join('')+'</div><p class="labsmall">Nollie: one pose. Tame Dog: pop, invert, land. No game rewards.</p><button class="lab-start" data-start>A · Ride</button></div>';h='Pick camera & trick · A Ride'}
 else if(s.phase==='ride'){html='<div class="hud"><span>'+views[s.view]+'</span><span>'+moves[s.move]+'</span><span>'+Math.floor(s.speed)+' SPD</span></div>';if(P.featureDistance(s)<=52)html+='<div class="banner">'+(s.view==='park'?(s.armed?'JUMP READY':'A · Jump at ramp'):s.view==='pipeline'?'RIDE UP THE WALL':'RIDE OVER THE RAMP')+'</div>';h=s.feedbackTime>0?s.feedback:s.view==='pipeline'?'← → Reach either wall · B land':s.view==='park'?'← → Line up ramp · A jump':'← → Line up ramp · B land'}
 else if(s.phase==='air'){const w=P.landingWindow(s),p=P.airProgress(s);html='<div class="hud"><span>'+views[s.view]+'</span><span>'+moves[s.move]+'</span><span>'+P.frameName(s).split('-').at(-1).toUpperCase()+'</span></div><div class="air-meter">'+(s.air.landed?'LANDING SET ✓':p>=w.from&&p<=w.to?'B · LAND NOW':'B in green')+'<div class="bar"><div class="zone" style="left:'+(w.from*100)+'%;width:'+((w.to-w.from)*100)+'%"></div><div class="cursor" style="left:'+(p*100)+'%"></div></div></div>';h=s.feedbackTime>0?s.feedback:'Time B in the green zone'}
 else{html='<div class="hud"><span>'+views[s.view]+'</span><span>'+moves[s.move]+'</span><span>'+s.result.score+' PTS</span></div><div class="panel result"><strong>'+s.result.reason+'</strong><span class="labsmall">Practice only · no save changes</span><div class="lab-grid"><button data-retry>A Retry</button><button data-back>B Compare</button></div></div>';h='A Retry · B Compare'}
 if(html!==markup){ui.innerHTML=html;markup=html;for(const b of ui.querySelectorAll('[data-view]'))b.onclick=()=>{P.choose(s,b.dataset.view);renderUI()};for(const b of ui.querySelectorAll('[data-move]'))b.onclick=()=>{P.choose(s,null,b.dataset.move);renderUI()};if(ui.querySelector('[data-start]'))ui.querySelector('[data-start]').onclick=()=>{P.start(s);renderUI()};if(ui.querySelector('[data-retry]'))ui.querySelector('[data-retry]').onclick=()=>{P.start(s);renderUI()};if(ui.querySelector('[data-back]'))ui.querySelector('[data-back]').onclick=()=>{P.press(s,'b');renderUI()}}
 hint.textContent=h}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');P.input(s,k,true)};const end=()=>{b.classList.remove('on');P.input(s,k,false)};b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end}
window.addEventListener('keydown',e=>{const k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)P.input(s,k,true)}});window.addEventListener('keyup',e=>{const k=keys[e.key];if(k){e.preventDefault();P.input(s,k,false)}});window.addEventListener('blur',()=>{s.held.clear();document.querySelectorAll('.on').forEach(el=>el.classList.remove('on'))});$('menu').onclick=()=>{s.phase='setup';s.held.clear();s.air=null;s.result=null;renderUI()};
function loop(t){P.tick(s,(t-last)/1000);last=t;draw();renderUI();requestAnimationFrame(loop)}draw();renderUI();labAudioScene();requestAnimationFrame(loop);
