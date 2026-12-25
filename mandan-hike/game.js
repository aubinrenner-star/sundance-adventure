globalThis.SundanceAudio?.scene('mandan');
(() =>{
 const {W,H,T,paths,open,valid,start,goal,advance,finished}=MandanMaze;
 const canvas=document.getElementById('screen'),ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
 const hud=document.getElementById('hud'),overlay=document.getElementById('overlay'),hint=document.getElementById('hint');
 const art={};for(const mode of ['carry','tour'])for(const pose of ['idle','step-a','step-b']){const k=mode+'-'+pose;art[k]=new Image();art[k].src='assets/preview-'+k+'.png'}
 let pauseFrom='play',pauseChoice=0,state='choose',p={...start},mode='carry',seconds=0,walk=0,started=false,last=performance.now(),choice=0,held=new Map();
 const controls=['up','down','left','right'];
 const labels={carry:'Carry snowboard',tour:'Splitboard touring'};
 const f=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function tree(x,y){f(x+5,y+10,3,5,'#67574b');for(let k=0;k<3;k++){const a=2-k,b=7+k*2;f(x+a,y+2+k*4,b,5,'#3c6463');f(x+a+1,y+2+k*4,b-2,2,'#eaf5fa');f(x+a+1,y+4+k*4,2,1,'#a7c7d6')}}
 function drawWorld(ox,oy){
  ctx.save();ctx.translate(-ox,-oy);f(0,0,W,H,'#eaf3f9');
  for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){
   if(open(x+8,y+8)){f(x,y,T,T,'#deedf8');f(x+4,y+4,2,1,'#c7dfee');if(!open(x-1,y+8))f(x,y,2,T,'#c1dbee');if(!open(x+16,y+8))f(x+14,y,2,T,'#c1dbee')}
   else {f(x,y,T,T,'#d4e3ec');if((x+y)%32===0)tree(x+1,y);else{f(x+4,y+8,9,5,'#97a8b2');f(x+5,y+6,7,3,'#f4fbff');f(x+11,y+9,2,4,'#708893')}}
  }
  // Small, realistic trail marker at the ridge. No route prizes; standalone prototype.
  f(118,21,3,18,'#73584a');f(106,18,29,10,'#394b4f');f(107,19,27,8,'#fff0bf');
  ctx.fillStyle='#344651';ctx.font='8px MonogramExtended';ctx.textAlign='center';ctx.fillText('RIDGE',120,25);
  const frame=walk?Math.floor(walk*6)%2?'step-a':'step-b':'idle',im=art[mode+'-'+frame];f(Math.round(p.x)-7,Math.round(p.y),14,2,'#bdcfda');if(im.complete&&im.naturalWidth){ctx.drawImage(im,Math.round(p.x-16),Math.round(p.y-28),32,32)}
  ctx.restore();
 }
 function draw(){let ox=Math.max(0,Math.min(W-160,Math.round(p.x-80))),oy=Math.max(0,Math.min(H-144,Math.round(p.y-79)));drawWorld(ox,oy);const pct=Math.max(0,Math.min(100,Math.round((start.y-p.y)/(start.y-goal.y)*100)));hud.textContent=(mode==='tour'?'SPLITBOARD':'HIKING')+'  ·  '+Math.floor(seconds)+'s  ·  '+pct+'%';}
 function showChoose(){state='choose';held.clear();overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>MANDAN HIKE</h1><p class="secondary">Climb to Boot Hill. Follow the snowy switchbacks.</p><button id="carry">▶ Carry board</button><button id="tour">Splitboard touring</button><p class="secondary">Splitboard = faster uphill.</p></div>';hint.textContent='Choose gear · A Start';choice=0;overlay.querySelector('#carry').onclick=()=>startRun('carry');overlay.querySelector('#tour').onclick=()=>startRun('tour');}
 function startRun(which){mode=which;p={...start};seconds=walk=0;started=false;state='play';overlay.hidden=true;held.clear();hint.textContent='D-pad: climb · MENU Leave';}
 function finish(){globalThis.SundanceAudio?.effect('game-success');state='done';held.clear();overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>RIDGE REACHED!</h1><p>'+labels[mode]+' · '+seconds.toFixed(1)+'s</p><p class="secondary">Boot Hill is ahead.</p><button id="again">Try again</button><button id="swap">Switch gear</button></div>';overlay.querySelector('#again').onclick=()=>startRun(mode);overlay.querySelector('#swap').onclick=showChoose;hint.textContent='A Retry · B Leave';}
 function drawPause(){overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>MENU</h1>'+['Resume','Retry','Leave hike'].map((l,i)=>'<div>'+(i===pauseChoice?'▶ ':'　')+l+'</div>').join('')+'<p>A select · B back</p></div>';hint.textContent='Choose an option'}
 function resume(){state=pauseFrom;held.clear();if(state==='done')finish();else{overlay.hidden=true;hint.textContent='D-pad: climb · MENU Leave'}}
 function press(k,id){
  if(state==='pause'){if(k==='up'||k==='down'){pauseChoice=(pauseChoice+(k==='up'?2:1))%3;drawPause()}else if(k==='b'||k==='menu')resume();else if(k==='a'){if(pauseChoice===0)resume();else if(pauseChoice===1)startRun(mode);else showChoose()}return}
  if(k==='menu'||k==='b'&&state==='play'){if(state==='play'||state==='done'){pauseFrom=state;state='pause';pauseChoice=0;held.clear();drawPause()}return}
  if(state==='choose'){if(k==='a')startRun(choice?'tour':'carry');else if(k==='down'||k==='up'){choice=1-choice;overlay.querySelector('#carry').textContent=(choice?'':'▶ ')+'Carry board';overlay.querySelector('#tour').textContent=(choice?'▶ ':'')+'Splitboard touring';}return}
  if(k==='b'&&state==='done'){showChoose();return}if(k==='a'&&state==='done'){startRun(mode);return}if(state==='play'&&controls.includes(k))held.set(id,k)
 }
 function release(id){held.delete(id)}
 const keymap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',z:'a',Escape:'b',x:'b',m:'menu'};
 for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key,e.pointerId)});for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,x=>release(x.pointerId))}
 document.addEventListener('keydown',e=>{if(keymap[e.key]){e.preventDefault();if(!e.repeat)press(keymap[e.key],e.key)}});document.addEventListener('keyup',e=>release(e.key));window.addEventListener('blur',()=>held.clear());document.addEventListener('visibilitychange',()=>held.clear());
 function tick(t){globalThis.SundanceAudio?.state?.(state);const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(state==='play'){let a=[...held.values()],dx=Number(a.includes('right'))-Number(a.includes('left')),dy=Number(a.includes('down'))-Number(a.includes('up'));if(dx||dy)started=true;if(started)seconds+=dt;if(advance(p,dx,dy,dt,mode))walk+=dt;else walk=0;if(finished(p))finish()}draw();requestAnimationFrame(tick)}
 showChoose();requestAnimationFrame(tick);
})();
