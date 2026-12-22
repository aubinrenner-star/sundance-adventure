'use strict';
const P=ParkEngine,$=id=>document.getElementById(id),g=$('park').getContext('2d'),ui=$('ui'),hint=$('hint');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const s=P.create(),load=name=>{let im=new Image();im.src='assets/'+name+'.png';return im};
const arts=Object.fromEntries(['downhill','ollie','nollie','nosepress','tailpress','wipeout','pine','coin','red-rail','a-frame','rainbow-rail','zigzag-rail','wide-box','raised-box','quarter-pipe','kicker'].map(n=>[n,load(n)]));
try{const best=JSON.parse(localStorage.getItem('sundance-terrain-park-prototype-best-v1')||'{}');for(const line of P.LINES)if(Number.isFinite(best[line.id]))s.best[line.id]=best[line.id]}catch{}
let last=performance.now(),markup='',lastPhase='',previousHint='';
const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function image(im,x,y,w,h){if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function project(x,y,sy){return{x:Math.round(x+(y-sy)*.13),y:Math.round(60+(y-sy)*.88)}}
function feature(f,sy){const p=project(f.x,f.y,sy),x=p.x,y=p.y,w=f.width;
 if(y<-20||y>165)return;
 // Long, shallow approach guides; the rail/box remains individually visible.
 rect('#adcbd8',x-w,y-12,w*2,24);rect('#f4f8fa',x-w+2,y-11,w*2-4,22);
 const art=arts[f.variant];if(art?.complete&&art.naturalWidth){let aw=f.type==='jump'?w*2:36,ah=f.type==='jump'?30:50;image(art,x-aw/2,y-ah/2,aw,ah)}else{rect('#9b4b43',x-2,y-23,4,45)}
 rect('#435b6b',x-w-3,y-18,2,16);rect('#435b6b',x+w+1,y-18,2,16);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x-w-2,y-18,5,5);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x+w-2,y-18,5,5);
}
function draw(){
 const r=s.run,l=P.LINES[s.line],sy=r?.y||0;rect('#edf4f7',0,0,160,144);
 for(let y=Math.floor((sy-80)/9)*9;y<sy+110;y+=9){const a=project(12,y,sy),b=project(148,y,sy);rect('#d2e4eb',a.x,a.y,b.x-a.x,9);rect('#e5eff3',a.x+4,a.y,b.x-a.x-8,9);for(const xx of [32,80,128]){const p=project(xx,y,sy);if(y%27===0)rect('#d0e0e5',p.x,p.y,4,1)}}
 for(let y=Math.floor((sy-75)/34)*34;y<sy+108;y+=34)for(const x of [5,155]){const p=project(x,y,sy);image(arts.pine,p.x-7,p.y-16,14,21)}
 for(const f of l.features)feature(f,sy);for(const c of l.coins)if(!r?.coinPassed.has(c.id)){const p=project(c.x,c.y,sy);if(p.y>0&&p.y<144)image(arts.coin,p.x-4,p.y-6,9,9)}
 if(r){const p=project(r.x,r.y,sy);let pose=r.flash>0?'wipeout':r.hop?'ollie':s.mode==='balance'?(r.move?.id||'nosepress'):s.mode==='land'||s.mode==='trick'?(r.move?.pose||r.move?.id||'ollie'):'downhill',lift=r.hop?Math.sin(Math.min(1,r.hop.elapsed/r.hop.duration)*Math.PI)*7:s.mode==='land'?Math.sin(Math.min(1,r.stage/1.25)*Math.PI)*9:s.mode==='trick'?8:0;
 rect('#9db6c0',p.x-7,p.y,14,2);image(arts[pose]||arts.downhill,p.x-20+(s.mode==='balance'?r.balance*3:0),p.y-32-lift,40,40);
 if(r.flash>0){rect('#fffdf1',p.x-12,p.y-39,24,8);g.fillStyle='#81283f';g.font='8px Snow';g.textAlign='center';g.fillText('OOF!',p.x,p.y-33);g.textAlign='left'}
 }
}
function meter(value,lo,hi){return '<div class="meter"><div class="zone" style="left:'+(lo*100)+'%;width:'+((hi-lo)*100)+'%"></div><div class="needle" style="left:50%"></div></div>'}
function row(text,sub,pts){return '<div class="result-row"><span>'+text+'</span><span>'+sub+(pts?' pts':'')+'</span></div>'}
function renderUI(){const r=s.run,l=P.LINES[s.line];let html='',h='';const hud=r?'<div class="hud"><span>'+l.name+'</span><span>'+r.score+' PTS</span><span>x'+r.combo+'</span><span>'+Math.floor(r.speed)+' SPD</span><span>'+r.coins.size+'/3</span></div>':'';
 if(s.mode==='select'){html='<div class="panel full"><h1>TERRAIN PARK</h1><p>Choose your line.</p>'+P.LINES.map((x,i)=>'<button class="choice '+(i===s.line?'current':'')+'" data-line="'+i+'"><img src="assets/difficulty-'+x.id+'.png" alt=""><span>'+x.name+'<span class="sub">'+x.desc+'</span></span></button>').join('')+'<p class="subtle">Tap ↑ to hop uphill. Hold ↑ to brake. B lands.</p></div>';h='↑ ↓ Select · A Prepare'}
 else if(s.mode==='prepare'){const t=P.TRICKS[s.index];html='<div class="panel full prep"><h1>PREPARE TRICKS · '+s.slots.length+'/4</h1><div class="pose-preview"><img src="assets/'+t.id+'.png" alt="Blake '+t.name+'"><span>'+t.name+'<br>'+t.type.toUpperCase()+'</span></div>'+P.TRICKS.map((v,i)=>'<div class="choice '+(i===s.index?'current':'')+'">'+(i===s.index?'▶ ':'　 ')+v.name+'<span class="pts">'+(s.slots.includes(v.id)?'SET':'')+'</span></div>').join('')+'<p class="subtle">'+(s.slots.length===4?'A Ride · B Undo':'↑ ↓ Choose · A Set · B Undo')+'</p></div>';h=s.slots.length===4?'A Ride · B Undo':'↑ ↓ Select · A Set'}
 else if(s.mode==='menu'){html='<div class="panel full"><h1>PAUSED</h1><p>A Resume</p><p>B Leave park</p><p class="subtle">Unfinished score is not saved.</p></div>';h='A Resume · B Leave'}
 else if(s.mode==='ride'){html=hud;h=r.messageTime>0?r.message:'Tap ↑ Hop · Hold ↑ Brake · ↓ Fast'}
 else if(s.mode==='trick'){html=hud+'<div class="clock"></div><div class="panel trick"><h1>CHOOSE TRICK</h1>'+P.choices(s).map((m,i)=>'<button class="choice '+(s.index===i?'current':'')+'" data-trick="'+i+'">'+(s.index===i?'▶ ':'　 ')+m.name+'<span class="pts">'+m.score+'</span></button>').join('')+'</div>';h='↑ ↓ Pick · A Confirm'}
 else if(s.mode==='balance'){html=hud+'<div class="panel small-panel"><h1>BALANCE · '+r.feature.variant.replace(/-/g,' ').toUpperCase()+'</h1>'+meter((r.balance+1)/2,.25,.75)+'<p>Keep the needle centered!</p></div>';h='← → Balance'}
 else if(s.mode==='land'){html=hud+'<div class="panel small-panel"><h1>TIME YOUR LANDING</h1>'+meter(r.stage/P.landingWindow(s).duration,P.landingWindow(s).from,P.landingWindow(s).to)+'<p>Press B in the green zone.</p></div>';h='B Land in green'}
 else if(s.mode==='results'){const q=r.result;html='<div class="panel full"><h1>LINE COMPLETE!</h1>'+row('Features',q.featureScore,true)+row('Speed bonus',q.speedBonus,true)+row('Landed / missed',q.passes+' / '+q.missed)+row('Falls',q.falls)+row('Variety / combo',q.variety+' / '+q.combo)+row('Time / top speed',q.time.toFixed(1)+'s / '+q.top)+row('Practice coins',q.coins+'/3')+'<div class="result-total">'+row('SCORE / BEST',q.total+' / '+q.best)+'</div><p>A Ride again · B Choose line</p><p class="subtle">Demo only · no main-game rewards.</p></div>';h='A Retry · B Choose line'}
 if(html!==markup){ui.innerHTML=html;markup=html;for(const b of ui.querySelectorAll('[data-line]'))b.onclick=()=>{P.chooseLine(s,+b.dataset.line);P.prepare(s);renderUI()};for(const b of ui.querySelectorAll('[data-trick]'))b.onclick=()=>{P.select(s,+b.dataset.trick);renderUI()};const retry=ui.querySelector('[data-retry]'),menu=ui.querySelector('[data-menu]');if(retry)retry.onclick=()=>P.start(s);if(menu)menu.onclick=()=>{s.mode='select';s.held.clear()}}
 const clock=ui.querySelector('.clock'),needle=ui.querySelector('.needle');
 if(clock)clock.textContent=Math.max(0,l.window-r.stage).toFixed(1)+'s';
 if(needle)needle.style.left=(P.clamp(s.mode==='balance'?(r.balance+1)/2:r.stage/P.landingWindow(s).duration,0,1)*100)+'%';
 if(h!==previousHint){hint.textContent=h;previousHint=h}
 if(s.mode==='results'&&lastPhase!=='results')try{localStorage.setItem('sundance-terrain-park-prototype-best-v1',JSON.stringify(s.best))}catch{}
 lastPhase=s.mode;
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');P.input(s,k,true)});const release=()=>{b.classList.remove('on');P.input(s,k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{const k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)P.input(s,k,true)}});window.addEventListener('keyup',e=>{const k=keys[e.key];if(k){e.preventDefault();P.input(s,k,false)}});window.addEventListener('blur',()=>{s.held.clear();document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))});
$('menu').onclick=()=>{P.openMenu(s);renderUI()};
function loop(t){P.tick(s,(t-last)/1000);last=t;draw();renderUI();requestAnimationFrame(loop)}draw();renderUI();requestAnimationFrame(loop);
