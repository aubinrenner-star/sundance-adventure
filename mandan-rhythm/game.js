const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};globalThis.SundanceAudio?.scene('mandan');
(()=>{
 const {config,expected,start,advanceLeg,update,tap,rest}=MandanRhythm,canvas=document.getElementById('screen'),g=canvas.getContext('2d');
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 const hud=document.getElementById('hud'),overlay=document.getElementById('overlay'),hint=document.getElementById('hint');
 const embedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
 const send=(type,data={})=>{if(embedded)window.parent.postMessage({type,...data},location.origin)};
 const setHint=x=>{hint.textContent=x;send('sundance-hike-hint',{text:x})};
 let avatarFrames={},boardArt='yard-sale-special',mainBest=0,mainCoins=0,companionCam=false,camFrames={};
 const routes={
  roundup:[{label:'Boot Hill',sign:'Boot-Hill',kind:'trail'},{label:'Marmot Gulch',sign:'Marmot-Gulch',kind:'trail'},{label:'Ray’s Summit',sign:'Ray-Summit',kind:'terminal'}],
  summit:[{label:'Marmot Gulch',sign:'Marmot-Gulch',kind:'trail'},{label:'Boot Hill',sign:'Boot-Hill',kind:'trail'},{label:'Roundup',sign:'Roundup',kind:'terminal'}]
 };
 const scales=[2.55,1.75,2.8];
 let approach=new URLSearchParams(location.search).get('approach')==='summit'?'summit':'roundup',startLeg=0,leg=0,arrival=routes[approach][0],celebration=0,legStart=null,exitChoice='',lastReached=-1;
 const ridgeSigns={};for(const name of ['Boot-Hill','Marmot-Gulch','Roundup','Ray-Summit']){const im=new Image();im.src=name==='Ray-Summit'?'../assets/world/lift-v35/rays-summit-sign.png':'../assets/world/mountain-v50/Draft-'+name+'-56x28.png';ridgeSigns[name]=im}
 const boardLayers={};
 for(const k of ['carry-yard-sale-special','carry-all-mountain-snowboard','carry-splitboard','carry-skis','tour-splitboard'])for(const p of ['idle','step-a','step-b']){let im=new Image();im.src='../mandan-hike/assets/'+k+'-'+p+'.png';boardLayers[k+'-'+p]=im;}
 const warningSign=new Image();warningSign.src='assets/mandan-warning-sign.png';
 const imgs={};for(const m of ['carry','tour'])for(const p of ['idle','step-a','step-b']){let i=new Image();i.src='assets/preview-'+m+'-'+p+'.png';imgs[m+'-'+p]=i}
 let pausedFrom='play',pausedChoice=0,state='choose',s=start(),choice=0,owned=new URLSearchParams(location.search).get('splitboard')!=='0',menuMessage='',last=performance.now(),scroll=0,visualProgress=0;
 const recordKey='sundance-rhythm-records-v2';
 function loadRecords(){try{const r=JSON.parse(localStorage.getItem(recordKey)||'null');if(r)return r;const old={coins:0,carry:null,tour:null};for(const mode of ['carry','tour'])old[mode]=JSON.parse(localStorage.getItem('sundance-rhythm-best-'+mode)||'null');return old}catch{return {coins:0,carry:null,tour:null}}}
 let demoRecords=embedded?{coins:0}:loadRecords();
 const bestScore=()=>embedded?mainBest:demoRecords[s.mode]?.score||0;
 const coinCount=()=>embedded?mainCoins:demoRecords.coins||0;
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function text(str,x,y,size=10,c='#233749',align='center'){g.font=size+'px MonogramExtended,monospace';g.textAlign=align;g.fillStyle=c;g.fillText(str,x,y)}
 function tree(x,y){box(x+5,y+12,3,7,'#755a4e');for(let j=0;j<4;j++){box(x+5-j*1.6,y+3+j*4,3+j*3.2,5,'#365e60');box(x+5-j*1.6,y+j*4,3+j*3.2,2,'#eef7fb')}}
 const lanes=['left','down','up','right','b','a'];
 const glyphs={left:'←',down:'↓',up:'↑',right:'→',b:'B',a:'A'};
 function symbol(dir,x,y,c){
  if(dir==='a'||dir==='b'){text(dir.toUpperCase(),x,y+4,12,c);return}
  const vectors={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const [dx,dy]=vectors[dir];
  for(let j=0;j<5;j++){let k=-j;for(let h=-j;h<=j;h++)box(x+dx*(5+k)+dy*h,y+dy*(5+k)-dx*h,1,1,c)}
  for(let j=-4;j<=1;j++)for(let h=-1;h<=1;h++)box(x+dx*j+dy*h,y+dy*j-dx*h,1,1,c)
 }
 function render(){
  box(0,0,160,144,'#edf5fa');
  // Smooth scrolling snow and firs respond only to successful strides.
  visualProgress+=(s.progress-visualProgress)*.14;scroll=visualProgress*3.7;
  box(48,0,64,92,'#dcecf6');box(47,0,2,92,'#c4dcea');box(112,0,2,92,'#c4dcea');
  for(let i=0;i<9;i++){let y=(i*23+scroll)%112-20;if(visualProgress<79||y>37){tree(15+(i%2)*11,y);tree(127-(i%3)*7,y+7)}box(55+(i*17)%47,y+8,3,1,'#c2dbeb')}
  // A real landmark arrives with the terrain, not a stationary UI marker.
  if(visualProgress>=70){const sign=ridgeSigns[arrival.sign],y=Math.round(-26+(visualProgress-70)*1.7);if(sign?.complete&&sign.naturalWidth)g.drawImage(sign,99,y,56,28);}
  const signY=Math.round(-55+scroll);if(warningSign.complete&&warningSign.naturalWidth&&signY>=-18&&signY<=90)g.drawImage(warningSign,119,signY,14,18);
  const p=s.t<s.poseUntil?(s.pose?'step-b':'step-a'):'idle';const im=imgs[s.mode+'-'+p];
  // Cam's touring poses share Blake's stride cadence: decoration only, never a
  // rhythm input or a second participant. Keep him below the landmark/HUD and
  // clear of the approach feedback line.
  const hiking=['play','celebrate','junction'].includes(state)||state==='pause'&&['play','celebrate','junction'].includes(pausedFrom);
  if(companionCam&&hiking){
   const cam=camFrames[p];if(cam?.complete&&cam.naturalWidth){box(100,77,14,2,'#bbd0dd');g.drawImage(cam,91,48,32,32)}
  }
  box(73,69,14,2,'#bbd0dd');
  if(embedded){const body=avatarFrames[p],under=boardLayers[(s.mode==='tour'?'tour-splitboard':'carry-'+boardArt)+'-'+p];if(body?.complete&&body.naturalWidth){if(under?.complete&&under.naturalWidth)g.drawImage(under,64,40,32,32);g.drawImage(body,64,40,32,32)}}
  else if(im.complete&&im.naturalWidth)g.drawImage(im,64,40,32,32);
  if(state==='play'&&s.t<s.restUntil){const age=(s.t%630)/630;if(age<.82){const x=86+Math.round(age*13),y=47-Math.round(age*5),w=3+Math.floor(age*6);box(x,y,w,2,'#b6d4e3');box(x-1,y+1,w+2,3,'#e9f6fb');box(x+1,y-1,w-1,2,'#f8fcff');}}
  // Stamina + combo feedback integrated into upper half, timing notes below.
  box(6,19,55,7,'#526d7c');box(7,20,53,5,'#b7c5cb');box(7,20,Math.round(53*s.stamina/100),5,s.stamina<25?'#c45c50':'#3a9178');text('ENERGY',6,18,8,'#304b5d','left');text('x'+s.streak,152,26,12,'#30566a','right');
  if(state==='play'&&s.progress>=75){box(39,28,82,12,'#fffdf1');text('ALMOST THERE!',80,37,10,'#315c7e')}
  if(state==='play'&&s.t<s.feedbackUntil)text(s.last,80,84,12,s.last==='PERFECT!'?'#227b52':s.last==='GOOD!'?'#315c7e':'#9a4b47');
  box(0,92,160,52,'#243b4b');
  // A single vertical sequence, not six parallel lanes. All six physical
  // buttons still correspond to their own cue.
  box(59,94,42,42,'#344f61');
  box(55,122,50,2,'#bde3d7');
  const c=config[s.mode];
  if(s.t>=s.restUntil){for(let i=3;i>=0;i--){let dt=s.target+i*c.beat-s.t;let y=123-(dt/1400)*30;if(y<98||y>131)continue;let dir=expected(s,i);const active=i===0&&Math.abs(dt)<=c.window;box(68,y-6,24,12,active?'#f1cf77':'#698a9d');symbol(dir,80,y,active?'#543f33':'#e9f1f5')}}
  else text('RESTING...',80,113,13,'#fff3cf');
  text('HIT ON LINE',80,142,9,'#d5e6ef');
  if(state==='celebrate'){
   box(0,92,160,52,'#243b4b');text('YOU MADE IT!',80,105,15,'#fff3cf');text('JUNCTION '+(leg+1)+'/3',80,117,10,'#dbf3ea');text(arrival.label,80,129,9,'#d5e6ef');if(celebration>=900)text('A  CONTINUE',80,141,9,'#fff3cf');
   const colors=['#e7bb59','#b44972','#388c90','#6b80c1','#ea8866'];for(let i=0;celebration<2600&&i<44;i++){const age=celebration/1000,x=(i*43+7+Math.sin(i+age*3)*9+160)%160,y=(i*19%73-40)+age*(42+i%5*9);if(y>13&&y<92)box(x,y,2+i%2,2,colors[i%colors.length]);}
  }
  hud.textContent='LEG '+(leg+1)+'/3 · '+Math.round(s.progress)+'% · '+s.score+' PTS';
 }
 function rows(items){
  return items.map((x,i)=>'<div class="row'+(i===choice?' selected':'')+'"><span class="cursor">'+(i===choice?'▶':'')+'</span>'+x+'</div>').join('')
 }
 const diamond='<img class="junction-difficulty" src="../downhill/assets/difficulty-black.png" alt="Black diamond">';
 function menu(){
  overlay.hidden=false;
  if(state==='choose'){
    let items=['Carry board','Equip splitboard'+(!owned?' (locked)':'')];
    overlay.innerHTML='<div class="panel"><h1>RHYTHM CLIMB</h1><p class="secondary">'+'How do you want to climb?'+'</p>'+rows(items)+(menuMessage?'<p class="secondary">'+menuMessage+'</p>':'')+'</div>';
    setHint('Choose your gear');
  }else if(state==='pause'){
    overlay.innerHTML='<div class="panel"><h1>PAUSED</h1>'+rows(pausedFrom==='play'?['Resume','Rest (+32 energy)','Restart this leg','Leave hike']:['Resume','Leave hike'])+'</div>';setHint('↑ ↓ Select · A Confirm');
  }else if(state==='junction'){
    overlay.innerHTML='<div class="panel junction-panel"><h1>'+diamond+' '+arrival.label+'</h1>'+rows(['Ride '+arrival.label+' '+diamond,'Keep hiking toward '+routes[approach][leg+1].label])+'</div>';setHint('Choose your route');
  }else if(state==='exited'){
    overlay.innerHTML='<div class="panel"><h1>MANDAN HIKE</h1><p>'+arrival.label+'</p><p class="secondary">Connector demo complete.</p></div>';setHint('A · Gear menu');
  }else if(state==='done'){
    const best=bestScore(),action=exitChoice==='ride'?'Ride '+arrival.label:exitChoice==='terminal'?(approach==='summit'?'Continue Roundup':'Exit at Ray’s Summit'):'Return to '+arrival.label;
    const actions=exitChoice==='terminal'?[action,'Turn back toward '+(approach==='roundup'?'Marmot Gulch':'Boot Hill')]:[action];
    overlay.innerHTML='<div class="panel hike-results"><h1>HIKE COMPLETE!</h1><p class="secondary">'+arrival.label+' · '+(leg+1)+'/3 legs</p><p>'+s.score+' pts · '+(s.t/1000).toFixed(1)+'s</p><p class="secondary">Perfect '+s.perfect+' · Streak '+s.bestStreak+' · Rests '+s.restCount+'</p>'+(s.record?'<div class="record"><strong>NEW HIGH SCORE!</strong><span><img src="../assets/items/coin.png" alt="Coin"> +1</span></div>':'<p class="secondary">Best: '+best+' pts</p>')+rows(actions)+'</div>';setHint('A · Continue');
  }
 }
 function showChoose(){if(embedded){state='leaving';send('sundance-hike-quit');return}state='choose';choice=0;s=start();visualProgress=0;menuMessage='';menu()}
 function begin(mode){globalThis.SundanceAudio?.effect?.('game-start');globalThis.SundanceAudio?.scene?.(mode==='tour'?'mandan-tour':'mandan');state='play';leg=startLeg;lastReached=startLeg-1;arrival=routes[approach][leg];s=start(mode,scales[leg]);legStart={...s};visualProgress=0;celebration=0;last=performance.now();overlay.hidden=true;setHint('Match ↑ ↓ ← → A B · MENU Rest')}
 function nextLeg(){leg++;arrival=routes[approach][leg];advanceLeg(s,scales[leg]);legStart={...s};state='play';visualProgress=0;celebration=0;overlay.hidden=true;setHint('Keep hiking · '+arrival.label+' ahead')}
 function finishClimb(){globalThis.SundanceAudio?.effect('game-success');state='celebrate';lastReached=leg;celebration=0;choice=0;overlay.hidden=true;setHint(arrival.label+' reached · A Continue');send('sundance-hike-reached',{leg,progress:100})}
 function showResult(exit){
  exitChoice=exit;state='done';choice=0;s.record=false;
  if(embedded){send('sundance-hike-score',{score:s.score,progress:100,leg:lastReached,exit})}
  else if(s.score>bestScore()){s.record=true;demoRecords={...demoRecords,[s.mode]:{score:s.score,time:s.t},coins:coinCount()+1};try{localStorage.setItem(recordKey,JSON.stringify(demoRecords))}catch{}}
  menu()
 }
 function stopHike(){if(pausedFrom==='done'&&embedded){state='leaving';send('sundance-hike-complete',{stop:true,turnback:false})}else if(!leaveReplayGame())showChoose()}
 function resumePause(){state=pausedFrom;choice=pausedChoice;if(state==='play'||state==='celebrate'){overlay.hidden=true;setHint(state==='celebrate'?arrival.label+' reached · A Continue':'Match ↑ ↓ ← → A B · MENU Rest')}else menu()}
 function press(k){
  if(state==='loading'||state==='leaving')return;
  if(k==='menu'&&['play','celebrate','junction','done'].includes(state)){pausedFrom=state;pausedChoice=choice;state='pause';choice=0;menu();return}
  if(state==='celebrate'){if(k==='a'&&celebration>=900){if(leg===2)showResult('terminal');else{state='junction';choice=0;menu()}}return}
  if(state==='junction'){
   if(k==='up'||k==='down'){choice=1-choice;menu()}
   else if(k==='a'){if(choice===0)showResult('ride');else nextLeg()}return
  }
  if(state==='done'){
   if(k==='b'){if(embedded){state='leaving';send('sundance-hike-complete',{stop:true,turnback:false})}else if(!leaveReplayGame()){state='exited';menu()}return}
   if(exitChoice==='terminal'&&(k==='up'||k==='down')){choice=1-choice;menu();return}
   if(k==='a'){const turnback=exitChoice==='terminal'&&choice===1;if(embedded)send('sundance-hike-complete',{stop:exitChoice==='stop',turnback});
    else if(turnback){approach=approach==='roundup'?'summit':'roundup';startLeg=0;begin(s.mode)}
    else if(!leaveReplayGame()){state='exited';menu()}}return}
  if(state==='exited'){if(k==='a'||k==='menu')showChoose();return}
  if(k==='menu'){
   if(state==='play'){state='pause';choice=0;menu()}
   else if(state==='pause'){resumePause()}
   else showChoose();
   return
  }
  if(state==='choose'){
   if(k==='b'&&!embedded&&leaveReplayGame()){state='leaving';return}
   if(k==='up'||k==='down'){choice=1-choice;menuMessage='';menu()}
   else if(k==='a'){if(choice===0)begin('carry');else if(owned)begin('tour');else{menuMessage="You don't have a splitboard.";menu()}}
   return
  }
  if(state==='pause'){
   if(k==='up'||k==='down'){let n=pausedFrom==='play'?4:2;choice=(choice+(k==='down'?1:n-1))%n;menu()}
   else if(k==='b'||k==='a'){if(k==='b'||choice===0){resumePause();return}else if(pausedFrom!=='play'){stopHike();return}else if(choice===1){rest(s);state='play';overlay.hidden=true}else if(choice===2){s={...legStart};state='play';visualProgress=0;overlay.hidden=true}else stopHike();if(state==='play')setHint('Match ↑ ↓ ← → A B · MENU Rest')}
   return
  }
  if(lanes.includes(k)){tap(s,k);if(s.done)finishClimb()}
 }

 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',z:'a',x:'b',Escape:'b',m:'menu'};
 document.addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)press(keys[e.key])}});
 for(const b of document.querySelectorAll('[data-key]'))b.addEventListener('pointerdown',e=>{e.preventDefault();press(b.dataset.key)});
 function tick(t){globalThis.SundanceAudio?.state?.(state);if(s){const hit=s.perfect+s.good;if(tick.source===s&&state==='play'){if(hit>tick.hit){globalThis.SundanceAudio?.effect?.(s.mode==='tour'?'split-stride':'boot-step');if(s.streak&&s.streak%10===0&&s.last==='PERFECT!')globalThis.SundanceAudio?.effect?.('woo')}if(s.miss>tick.miss)globalThis.SundanceAudio?.effect?.('stumble')}tick.source=s;tick.hit=hit;tick.miss=s.miss}let dt=Math.min(50,Math.max(0,t-last));last=t;if(state==='play')update(s,dt);else if(state==='celebrate'){celebration=Math.min(2600,celebration+dt)}render();requestAnimationFrame(tick)}
 if(embedded){
  state='loading';overlay.hidden=false;overlay.innerHTML='<div class="panel"><h1>MANDAN HIKE</h1><p>Getting your gear ready…</p></div>';setHint('Mandan Hike · Loading gear');
  window.addEventListener('message',e=>{const m=e.data;if(e.source!==window.parent||e.origin!==location.origin||!m)return;
   if(m.type==='sundance-hike-start'&&state==='loading'){
    if(!['carry','tour'].includes(m.mode))return;
    companionCam=m.companionCam===true;
    if(companionCam)for(const pose of ['idle','step-a','step-b']){const im=new Image();im.src='assets/cam-tour-'+pose+'.png';camFrames[pose]=im}
    approach=m.approach==='summit'?'summit':'roundup';startLeg=m.startLeg===2?2:0;
    mainBest=Number.isInteger(m.best)?m.best:0;mainCoins=Number.isInteger(m.coins)?m.coins:0;
    boardArt=['yard-sale-special','all-mountain-snowboard','splitboard','skis'].includes(m.board)?m.board:'yard-sale-special';
    for(const pose of ['idle','step-a','step-b']){const url=m.frames?.[pose];if(typeof url==='string'&&url.startsWith('data:image/png')){const im=new Image();im.src=url;avatarFrames[pose]=im}}
    begin(m.mode);
   }else if(m.type==='sundance-hike-record'&&(['celebrate','done'].includes(state)||state==='pause'&&pausedFrom==='done')){if(Number.isInteger(m.best))mainBest=m.best;if(Number.isInteger(m.coins))mainCoins=m.coins;s.record=m.coin===1;if(state==='done')menu()}else if(m.type==='sundance-hike-key'&&m.down===true)press(m.key);
  });
  send('sundance-hike-ready');
 }else showChoose();requestAnimationFrame(tick);
})();
