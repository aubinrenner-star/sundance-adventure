(()=>{
 const {config,start,update,tap,rest}=MandanRhythm,canvas=document.getElementById('screen'),g=canvas.getContext('2d');
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 const hud=document.getElementById('hud'),overlay=document.getElementById('overlay'),hint=document.getElementById('hint');
 const imgs={};for(const m of ['carry','tour'])for(const p of ['idle','step-a','step-b']){let i=new Image();i.src='assets/preview-'+m+'-'+p+'.png';imgs[m+'-'+p]=i}
 let state='choose',s=start(),choice=0,last=performance.now(),scroll=0,visualProgress=0;
 const getBest=mode=>{try{return JSON.parse(localStorage.getItem('sundance-rhythm-best-'+mode)||'null')}catch{return null}};
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function text(str,x,y,size=10,c='#233749',align='center'){g.font=size+'px MonogramExtended,monospace';g.textAlign=align;g.fillStyle=c;g.fillText(str,x,y)}
 function tree(x,y){box(x+5,y+12,3,7,'#755a4e');for(let j=0;j<4;j++){box(x+5-j*1.6,y+3+j*4,3+j*3.2,5,'#365e60');box(x+5-j*1.6,y+j*4,3+j*3.2,2,'#eef7fb')}}
 function arrow(dir,x,y,c){box(x-4,y-1,9,3,c);for(let j=0;j<5;j++)box(x+(dir===0?-6+j:6-j),y-j,1,2*j+1,c)}
 function render(){
  box(0,0,160,144,'#edf5fa');
  // Smooth scrolling snow and firs respond only to successful strides.
  visualProgress+=(s.progress-visualProgress)*.14;scroll=visualProgress*3.7;
  box(48,0,64,92,'#dcecf6');box(47,0,2,92,'#c4dcea');box(112,0,2,92,'#c4dcea');
  for(let i=0;i<9;i++){let y=(i*23+scroll)%112-20;tree(15+(i%2)*11,y);tree(127-(i%3)*7,y+7);box(55+(i*17)%47,y+8,3,1,'#c2dbeb')}
  const p=s.t<s.poseUntil?(s.pose?'step-b':'step-a'):'idle';const im=imgs[s.mode+'-'+p];if(im.complete&&im.naturalWidth){box(73,69,14,2,'#bbd0dd');g.drawImage(im,64,40,32,32)}
  // Stamina + combo feedback integrated into upper half, timing notes below.
  box(6,19,55,7,'#526d7c');box(7,20,53,5,'#b7c5cb');box(7,20,Math.round(53*s.stamina/100),5,s.stamina<25?'#c45c50':'#3a9178');text('ENERGY',6,18,8,'#304b5d','left');text('x'+s.streak,152,26,12,'#30566a','right');
  if(s.t<s.feedbackUntil)text(s.last,80,84,12,s.last==='PERFECT!'?'#227b52':s.last==='GOOD!'?'#315c7e':'#9a4b47');
  box(0,92,160,52,'#243b4b');box(12,95,63,38,'#344f61');box(85,95,63,38,'#344f61');
  box(16,122,55,2,'#bde3d7');box(89,122,55,2,'#bde3d7');
  const c=config[s.mode];
  if(s.t>=s.restUntil){for(let i=3;i>=0;i--){let dt=s.target+i*c.beat-s.t;let y=123-(dt/1400)*30;if(y<98||y>131)continue;let dir=(s.note+i)%2,x=dir?116:43;const active=Math.abs(dt)<=c.window;box(x-10,y-6,20,12,active?'#f1cf77':'#698a9d');arrow(dir,x,y,active?'#543f33':'#e9f1f5')}}
  else text('RESTING...',80,113,13,'#fff3cf');
  text('LEFT',43,140,10,'#d5e6ef');text('RIGHT',116,140,10,'#d5e6ef');
  hud.textContent=Math.round(s.progress)+'% · '+Math.floor(s.t/1000)+'s · '+s.score+' PTS';
 }
 function showChoose(){state='choose';choice=0;s=start();visualProgress=0;overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>RHYTHM CLIMB</h1><p class="secondary">Tap left and right as arrows reach the line. Build a streak!</p><button id="carry">▶ Carry board</button><button id="tour">Splitboard touring</button><p class="secondary">B rests. Splitboard is easier.</p></div>';overlay.querySelector('#carry').onclick=()=>begin('carry');overlay.querySelector('#tour').onclick=()=>begin('tour');hint.textContent='Choose how to climb · A Start'}
 function begin(mode){state='play';s=start(mode);visualProgress=0;last=performance.now();overlay.hidden=true;hint.textContent='← → Timed steps · B Rest'}
 function showResult(){state='done';const previous=getBest(s.mode);let best=!previous||s.score>previous.score||s.score===previous.score&&s.t<previous.time;if(best){try{localStorage.setItem('sundance-rhythm-best-'+s.mode,JSON.stringify({score:s.score,time:s.t}))}catch{}}
 overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>RIDGE REACHED!</h1><p>'+s.score+' pts · '+(s.t/1000).toFixed(1)+'s</p><p class="secondary">Perfect '+s.perfect+' · Best streak '+s.bestStreak+' · Rests '+s.restCount+'</p><p class="secondary">'+(best?'New personal best!':'Best: '+previous.score+' pts')+'</p><button id="retry">Try again</button><button id="gear">Switch gear</button></div>';overlay.querySelector('#retry').onclick=()=>begin(s.mode);overlay.querySelector('#gear').onclick=showChoose;hint.textContent='A Retry · MENU Gear'}
 function press(k){if(k==='menu'){showChoose();return}if(state==='choose'){if(k==='a')begin(choice?'tour':'carry');else if(k==='up'||k==='down'){choice=1-choice;overlay.querySelector('#carry').textContent=(choice?'':'▶ ')+'Carry board';overlay.querySelector('#tour').textContent=(choice?'▶ ':'')+'Splitboard touring'}return}if(state==='done'){if(k==='a'||k==='b')begin(s.mode);return}if(k==='left'||k==='right'){tap(s,k);if(s.done)showResult()}else if(k==='b')rest(s)}
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',z:'a',x:'b',Escape:'b',m:'menu'};
 document.addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)press(keys[e.key])}});
 for(const b of document.querySelectorAll('[data-key]'))b.addEventListener('pointerdown',e=>{e.preventDefault();press(b.dataset.key)});
 function tick(t){let dt=Math.min(50,Math.max(0,t-last));last=t;if(state==='play')update(s,dt);render();requestAnimationFrame(tick)}
 showChoose();requestAnimationFrame(tick);
})();
