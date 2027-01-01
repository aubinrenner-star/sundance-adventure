'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const pipeAudio=(id)=>{try{window.SundanceAudio?.effect?.(id)}catch{}};
const pipeAudioScene=()=>{try{window.SundanceAudio?.scene?.('pipeline')}catch{}};
const P=Pipeline,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
const embedded=!!window.parent&&window.parent!==window&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('embedded')==='1';
let parentReady=!embedded,parentPaused=false,parentDone=false,entryOffset=0,available=P.TRICKS.filter(t=>!['tamedog','penguinslide','tripod','back360','spin2160','helicopter','indy','cattrackflap','quadcork1800grab','laidoutwildcat','fullmoon'].includes(t.id)),allowedSlots=4,coinAllowance=3,packSent=false,lastHealth=5,companionRJ=false,companionOllie=false,companionCam=false;
const replayPipe=typeof location!=='undefined'&&new URLSearchParams(location.search).has('replay');let replayProgress=null;try{if(replayPipe){replayProgress=JSON.parse(localStorage.getItem('sundance-v10-progress')||'{}').downhillProgress||{};available=[...P.TRICKS,...P.SKI].filter(t=>(replayProgress.learned||[]).includes(t.id))}}catch{if(replayPipe)available=[]}
const send=(type,data={})=>{if(embedded)window.parent.postMessage({type,...data},location.origin)};
const initialBest=()=>0;
let rescueElapsed=0,lastHUD='',state=P.create(),last=performance.now(),shown='',best=0,lastMeter='',lastHint='',menuOpen=false,menuCursor=0,setupCursor=0,libraryCursor=0,editingSlot=0,setupHeld=null,setupRepeatAt=0,preparedSlots=replayPipe?(Array.isArray(replayProgress?.slots)?replayProgress.slots.slice(0,4):[]):[],loadoutChanged=false,learnedLandings={},scoreConfig={},legacyBest=0,records={time:null,height:0,coins:0,combo:0};try{if(!embedded){legacyBest=Math.max(0,Number(localStorage.getItem('pipeline-demo-best-v3'))||0);best=Math.max(0,Number(localStorage.getItem('pipeline-demo-best-v4'))||0);Object.assign(records,JSON.parse(localStorage.getItem('pipeline-demo-records-v3')||'{}'))}}catch{}
// Tom's iPod waits on the flat of the pipe halfway down; the main game decides when it is out.
const IPOD_AT=P.LENGTH/2,ipodArt=new Image();ipodArt.src='../assets/items/lost-found/ipod-classic.png';let ipodOut=false;
function takeIpod(before){if(!ipodOut||state.air||state.crash>0||before>=IPOD_AT||state.distance<IPOD_AT||Math.abs(state.x)>.75)return;ipodOut=false;state.message='Found: iPod Classic';state.messageTime=2.5;pipeAudio('coin');send('sundance-pipeline-ipod')}
const art=Object.fromEntries(['downhill','ollie','nollie','nosepress','tailpress','wipeout','tamedog-pop','tamedog-invert','tamedog-land','penguinslide','tripod','back360','spin2160','front180','helicopter','pipeline-left','pipeline-right','pine-small','pine-medium','snow-boulder','coin'].map(n=>{const im=new Image();im.src=['tripod','back360','spin2160','front180','helicopter'].includes(n)?'../downhill/assets/'+n+'.png':'assets/'+n+'.png';return[n,im]}));
// The downhill parent provides lossless PNGs of the SAME equipped rider in
// every pose. Use a fresh image per frame: replacing the src on an existing
// default Image could briefly draw the stale default while decode is pending.
// Wait for the complete outfit batch, but tolerate a missing/invalid individual
// frame from legacy builds. Standalone Pipeline intentionally retains lab art.
const pipeFlapGear=()=>pipeEquipment||globalThis.SundanceCatTrackFlap?.readEquipment?.()||null;let pipeEquipment=null;
const indyOriginal=new Image();indyOriginal.src='../downhill/assets/spin-outfits/front-suitcase/base.png';
const outfitKeys=['indy','downhill','ollie','nollie','nosepress','tailpress','wipeout','tamedog-pop','tamedog-invert','tamedog-land','penguinslide','tripod','back360','spin2160','front180','helicopter'];
let outfitPending=false,outfitFailures=[];
function installOutfitFrames(frames){
 const loading=[],incoming={},failures=[];
 for(const key of outfitKeys){
  const src=frames?.[key];
  if(typeof src!=='string'||!src.startsWith('data:image/png')){failures.push(key);continue}
  const im=new Image();incoming[key]=im;loading.push({key,im,src})
 }
 if(!loading.length){outfitFailures=failures;return}
 outfitPending=true;let remaining=loading.length;
 const settle=(key,ok)=>{if(!ok){delete incoming[key];failures.push(key)}if(--remaining)return;
  Object.assign(art,incoming);outfitFailures=failures;outfitPending=false;shown='';last=performance.now();updatePanel()
 };
 for(const {key,im,src} of loading){let done=false;const finish=ok=>{if(done)return;done=true;settle(key,ok)};
  im.onload=()=>finish(!!im.naturalWidth);im.onerror=()=>finish(false);im.src=src;
  if(im.complete&&im.naturalWidth)finish(true)
 }
}
const patrolArt=Object.fromEntries(['patrol-ski-left','patrol-ski-right','patrol-sled-empty','patrol-sled-loaded'].map(n=>{const im=new Image();im.src='../downhill/assets/'+n+'.png';return[n,im]}));
const rjSkier=new Image();rjSkier.src='../downhill/assets/rj-standing.png';
let companionCaleb=false;const calebPipeArt=new Image();calebPipeArt.src='../assets/characters/finale/caleb-ride.png';const camRider=new Image();camRider.src='../assets/world/cam.png';let brettRiding=false,kelsieRiding=false;const kelsieRider=new Image();kelsieRider.src='../assets/characters/finale/kelsie-ride.png';const kelsieRiderFallback=new Image();kelsieRiderFallback.src='../assets/characters/standing/kelsie-original-smile.png';const brettRider=new Image();brettRider.src='../assets/characters/student-motion/brett-glide.png';
const ollieSkier=new Image();ollieSkier.src='../assets/characters/Ollie-Standing-on-Skis.png';
const ollieGlide=new Image();ollieGlide.src='../assets/characters/Ollie-Ski-Glide.png';
const baseArt=new Image();baseArt.src='../assets/world/winter/rays-lift-base.png';
function pipeAudioSnapshot(){return {state,phase:state.phase,air:state.air,landed:state.landed,falls:state.falls,coins:state.coins.size}}
function pipeAudioChanges(old){if(old.state!==state)return;if(!old.air&&state.air)pipeAudio('jump');if(state.landed>old.landed)pipeAudio('land');if(state.falls>old.falls)pipeAudio('crash');if(state.coins.size>old.coins)pipeAudio('coin');if(old.phase!=='finish'&&state.phase==='finish')pipeAudio('run-complete');if(old.phase!=='rescue'&&state.phase==='rescue')pipeAudio('rescue')}
const pipeMove=id=>P.find(id)||{id:null,name:'Locked slot',points:0};
const pipeBase=t=>t.id?(state.basePoints?.[t.id]??t.points):0;
const canEquipPipe=id=>available.some(t=>t.id===id)&&!(id==='tamedog'&&state.tamedogLocked);
// Each slot is one arrow (↑ ← → ↓) and stays put; a learned trick with no arrow yet takes a free one.
function normalizePipeSlots(ids=preparedSlots){const out=[null,null,null,null];(ids||[]).slice(0,4).forEach((id,i)=>{if(canEquipPipe(id)&&!out.includes(id))out[i]=id});for(const {id} of available)if(canEquipPipe(id)&&!out.includes(id)&&out.includes(null))out[out.indexOf(null)]=id;return out}
const pipeType=t=>!t.id?'—':['tamedog','laidoutwildcat'].includes(t.id)?'FLIP':t.id==='penguinslide'?'SLIDE':['back360','spin2160','front180','helicopter','quadcork1800grab'].includes(t.id)?'SPIN':t.id==='tripod'||t.id.includes('press')?'PRESS':'AIR';
let skiing=false;let skiLook={};const skiArt={};
function skiPreview(id){const c=document.createElement('canvas');c.width=64;c.height=64;const g2=c.getContext('2d'),im=skiArt.glide;if(id==='cattrackflap'&&SundanceSkiTricks.drawFrontSkiFlap?.(g2,im,'glide',.18,32,57,64))return c.toDataURL('image/png');if(SundanceSkiTricks.is(id)||id==='back360')SundanceSkiTricks.draw(g2,id==='back360'?'ski360':id,im,32,58,64,.45,{eq:skiLook,cells:skiArt});else if(im?.complete&&im.naturalWidth)g2.drawImage(im,0,0,64,64);else SundanceSkiTricks.drawPose(g2,'front-neutral',32,58,64,{eq:skiLook,cells:skiArt});return c.toDataURL('image/png')}
function drawPipeSkier(x,y){const q=state.air;if(globalThis.SundanceCatTrackFlap?.active(state.flapUntil,state.time,state.phase==='ride'&&!q,state.crash)){const motion=state.v<-.4?'turn-left':state.v>.4?'turn-right':'glide';if(SundanceSkiTricks.drawFrontSkiFlap?.(g,skiArt[motion]||skiArt.glide,motion,SundanceCatTrackFlap.elapsed(state.flapUntil,state.time),x,y+28,64))return}if(q?.trick&&SundanceSkiTricks.draw(g,q.trick==='back360'?'ski360':q.trick,skiArt.glide,x,y+28,64,Math.min(1,(q.t-q.chosenAt)/Math.max(.001,q.trick==='ski360'?.6:q.duration*q.landFrom-q.chosenAt)),{eq:skiLook,cells:skiArt}))return;const im=skiArt[state.crash>0?'brake':state.v<-.4?'turn-left':state.v>.4?'turn-right':'glide']||skiArt.glide;if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x-32),Math.round(y+28-57),64,64);else SundanceSkiTricks.drawPose(g,'front-neutral',x,y+28,64,{eq:skiLook})}
function pipePreview(id){if(skiing)return skiPreview(id);if(globalThis.BabyTrickArt?.moveIds.includes(id))return BabyTrickArt.preview('blake',id,pipeFlapGear(),'profile');if(id==='cattrackflap'){try{return globalThis.SundanceCatTrackFlap?.image?.('front',0,pipeFlapGear())?.toDataURL('image/png')||art.ollie.src}catch{return art.ollie.src}}return art[id==='tamedog'?'tamedog-invert':id==='ski360'?'back360':id||'downhill']?.src||art.downhill.src}
function pipeTiles(){return preparedSlots.map((id,i)=>'<button type="button" data-slot="'+i+'" class="dir-tile dir-'+pipeDirections[i]+'"><b>'+pipeTrickArrows[i]+'</b><span'+(id==='quadcork1800grab'?' class="cork-name"':'')+'>'+pipeMove(id).name+'</span></button>').join('')}
// A secret trick is listed only once it is learned.
function pipeLibrary(){
 // Use the same saved base points as the run, including after a reset before scoring is configured.
 const value=t=>Number.isFinite(scoreConfig.basePoints?.[t.id])?scoreConfig.basePoints[t.id]:t.points+15*Math.min(2,Math.floor((Number(scoreConfig.landings?.[t.id])||0)/3));
 return [...P.TRICKS,...P.SKI].filter(t=>!t.secret||canEquipPipe(t.id))
  .sort((a,b)=>Number(canEquipPipe(b.id))-Number(canEquipPipe(a.id))||(canEquipPipe(a.id)&&canEquipPipe(b.id)?value(b)-value(a)||a.name.localeCompare(b.name):0));
}
function pipeLibraryRows(){return pipeLibrary().map((m,i)=>'<button type="button" data-library="'+i+'" class="move '+(i===libraryCursor?'current':'')+(!canEquipPipe(m.id)?' locked':'')+'"><span>▶</span><span>'+m.name+(!canEquipPipe(m.id)?' · LOCKED':preparedSlots.includes(m.id)?' '+pipeTrickArrows[preparedSlots.indexOf(m.id)]:'')+'</span></button>').join('')}
function openPipeLibrary(){setupHeld=null;const id=preparedSlots[setupCursor];editingSlot=setupCursor;libraryCursor=Math.max(0,id?pipeLibrary().findIndex(t=>t.id===id):pipeLibrary().findIndex(t=>canEquipPipe(t.id)));state.phase='library';shown='';updatePanel()}
function equipPipe(){setupHeld=null;const id=pipeLibrary()[libraryCursor]?.id;if(!canEquipPipe(id))return false;const other=preparedSlots.indexOf(id);if(other!==editingSlot){if(other>=0)[preparedSlots[other],preparedSlots[editingSlot]]=[preparedSlots[editingSlot],preparedSlots[other]];else preparedSlots[editingSlot]=id;loadoutChanged=true}state.phase='prepare';setupCursor=editingSlot;shown='';updatePanel();return true}
function ridePipe(){setupHeld=null;state.learned=available.map(t=>t.id);state.slots=preparedSlots.map(id=>canEquipPipe(id)?id:null);state.slotCount=state.slots.filter(Boolean).length;P.configureScoring(state,scoreConfig);P.start(state);shown='';updatePanel()}
function reset(){rescueElapsed=0;lastHUD='';menuOpen=false;state=P.create();setupCursor=0;libraryCursor=0;shown='';lastMeter='';updatePanel()}
function prepare(){preparedSlots=normalizePipeSlots();state.phase='prepare';setupCursor=0;shown='';updatePanel()}
const pipeTrickArrows=['↑','←','→','↓'],pipeDirections=['up','left','right','down'];
function airRows(q){return q.order.map((id,i)=>{const t=pipeMove(id),ok=q.usable[i];return '<div class="move priced '+(ok?'':'dir-unavailable')+'"><span>'+pipeTrickArrows[i]+'</span><span'+(id==='quadcork1800grab'?' class="cork-name"':'')+'>'+t.name+'</span><span class="move-points">'+(ok?pipeBase(t):'–')+'</span></div>'}).join('')}
function info(t,tail=''){return '<div class="info"><strong>'+t.name+'</strong><span>'+pipeBase(t)+' PTS</span><span class="trick-type">'+tail.replace('TYPE/','')+'</span></div>'}
function rememberBest(){if(state.score>best)pipeAudio('record');best=Math.max(best,state.score);records.time=state.time>0?(records.time?Math.min(records.time,state.time):state.time):records.time;records.height=Math.max(records.height,state.peak);records.coins=Math.max(records.coins,state.coins.size);records.combo=Math.max(records.combo,state.bestCombo);if(embedded)return;try{localStorage.setItem('pipeline-demo-best-v4',String(best));localStorage.setItem('pipeline-demo-records-v3',JSON.stringify(records))}catch{}}
function updatePanel(){
 if(menuOpen)return;
 if(outfitPending){const o=$('overlay');if(shown!=='outfit-loading'){shown='outfit-loading';o.hidden=false;o.innerHTML='<div class="panel"><h1>PIPELINE</h1><p>Getting your gear ready…</p></div>'}return}
 let o=$('overlay'),sig=state.phase+'|'+(state.phase==='prepare'?setupCursor+'|'+preparedSlots.join(','):state.phase==='library'?libraryCursor+'|'+preparedSlots.join(','):state.air?.pick?state.air.order.join(',')+'|'+state.air.cursor:state.phase==='finish'?(state.finishPage||0):'');
 if(shown===sig)return;shown=sig;o.classList.toggle?.('full-screen',['prepare','library','finish'].includes(state.phase));o.hidden=state.phase==='rescue'||(state.phase==='ride'&&!state.air?.pick);o.classList.toggle?.('air-pick',state.phase==='ride'&&!!state.air?.pick);
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>PIPELINE</h1><p>Alternate walls for combos.</p><p class="secondary">Tap B in the green landing zone.</p><div>▶ Prepare tricks</div></div>';
 if(state.phase==='prepare'){o.innerHTML='<section class="panel full direction-setup"><div class="topline"><span class="title">TRICK PICKER</span><span class="mini">'+preparedSlots.filter(Boolean).length+'/4 SET</span></div><div class="mini setup-sub">'+'Pick a direction to assign a trick.'+'</div><div class="dir-cross">'+pipeTiles()+'<div class="dir-center"><img src="'+pipePreview(null)+'" alt="Blake"><span>D-PAD</span></div></div><div class="textbar mini"><span>'+'Arrows: Change'+'</span><button class="action ride-now" id="rideNow" type="button">B · RIDE</button></div></section>';const go=o.querySelector?.('#rideNow');if(go)go.onclick=()=>ridePipe();o.querySelectorAll?.('[data-slot]').forEach(btn=>btn.onclick=()=>{setupCursor=+btn.dataset.slot;openPipeLibrary()})}
 if(state.phase==='library'){const t=pipeLibrary()[libraryCursor];o.innerHTML='<section class="panel full pipeline-library"><div class="topline"><span class="title">LEARNED TRICKS</span><span class="mini">'+pipeTrickArrows[editingSlot]+' '+pipeDirections[editingSlot].toUpperCase()+'</span></div><div class="library-preview"><span>'+t.name+'</span><img src="'+pipePreview(canEquipPipe(t.id)?t.id:null)+'" alt="Blake '+t.name+'"></div><div class="library-list">'+pipeLibraryRows()+'</div><div class="textbar mini">'+(canEquipPipe(t.id)?(t.id==='spin2160'?'Big air only · A Set · B Back':t.name+' · A Set · B Back'):'Explore to unlock tricks · B Back')+'</div></section>';o.querySelector?.('.library-list .move.current')?.scrollIntoView?.({block:'nearest',inline:'nearest'});o.querySelectorAll?.('[data-library]').forEach(btn=>btn.onclick=()=>{const n=+btn.dataset.library;if(n===libraryCursor)equipPipe();else{libraryCursor=n;shown='';updatePanel()}})}
 if(state.phase==='ride'&&state.air?.pick){o.innerHTML='<div class="panel airmenu"><div class="info"><strong>D-PAD</strong><span>YOUR TRICKS</span>'+(state.air.usable.every(Boolean)?'':'<small>Gray = unavailable</small>')+'</div><div class="moves">'+airRows(state.air)+'</div></div>'}
 if(state.phase==='exited')o.innerHTML='<div class="panel rescue-result"><h1>RAY’S LIFT</h1><p>Fully healed.</p><p class="secondary">Ride back up to Pipeline to try again.</p></div>';
 if(state.phase==='rescued')o.innerHTML='<div class="panel rescue-result"><h1>RAY’S LIFT</h1><p>All better, Blake.</p><p class="secondary">Ski patrol brought you safely to base.</p>'+heartHUD(5)+'<div>▶ Leave</div></div>';
 if(state.phase==='finish'){rememberBest();const more=!state.finishPage;o.innerHTML='<section class="panel full finish-panel"><div class="topline"><span class="title">RUN COMPLETE</span><span>'+(more?'1/2':'2/2')+'</span></div><div class="scorecard">'+(more?'<div><span>Clean tricks</span><span>'+state.landed+'</span></div><div><span>Missed tricks</span><span>'+state.missed+'</span></div><div><span>Route trick pts</span><span>'+state.coreScore+'</span></div><div><span>Style bonus</span><span>'+state.styleScore+'</span></div><div><span>Best combo</span><span>×'+state.bestCombo+'</span></div>'+(legacyBest?'<div><span>Legacy best</span><span>'+legacyBest+'</span></div>':'')+'<div class="score-total"><span>TOTAL / BEST</span><span>'+state.score+' / '+best+'</span></div><div class="score-reward"><span></span><span>A · More ▼</span></div>':'<div class="run-stats"><span>TIME <b>'+state.time.toFixed(1)+'s</b></span><span>PEAK AIR <b>'+state.peak.toFixed(1)+'m</b></span><span>TRICKS <b>'+state.landed+'</b></span><span>VARIETY <b>'+state.variety.size+'/'+Math.max(4,available.length)+'</b></span><span>WIPEOUTS <b>'+state.falls+'</b></span><span>COINS <b>'+state.coins.size+'/'+P.COINS.length+'</b></span></div><div class="score-reward"><span style="white-space:nowrap">'+((embedded?Math.min(coinAllowance,state.coins.size):state.coins.size)>0?'<img src="assets/coin.png" alt="Coins"> +'+(embedded?Math.min(coinAllowance,state.coins.size):state.coins.size):'')+'</span><span>'+(embedded?'A · Continue Long Hollow':'A · Ride again')+'</span></div>')+'</div>'+(more?'':'<div class="mini">Records: '+(records.time?.toFixed(1)||'–')+'s / '+records.height.toFixed(1)+'m / '+records.coins+' coins.</div>')+'</section>'}

}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function image(n,x,y,w,h){let im=art[n]||art.ollie||art.downhill;if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function poly(c,pts){g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(let p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()}
function heartHUD(health){return '<span class="run-hearts" role="img" aria-label="Health '+health+' of 5">'+Array.from({length:5},(_,i)=>'<i class="run-heart '+(i<health?'filled':'empty')+'"></i>').join('')+'</span>'}
function updateHUD(markup){if(markup!==lastHUD){lastHUD=markup;$('hud').innerHTML=markup}}
function patrolSprite(n,x,y,h,mirror=false){const im=patrolArt[n];if(!im.complete||!im.naturalWidth)return;const w=Math.round(h*im.naturalWidth/(im.naturalHeight||h));if(mirror){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(im,-w/2,Math.round(y-h),w,h);g.restore()}else g.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h)}
function renderRescue(x,y){
 const e=rescueElapsed,p={x,y},loaded=e>=3.2;let skierX,skierY,sledX,sledY,angle=1;
 if(e<2.4){const f=e/2.4;angle=Math.cos(f*Math.PI*4);skierY=p.y-125+f*140;skierX=p.x+30*f+Math.sin(f*Math.PI*4)*(1-f)*48;sledY=skierY-24;sledX=skierX-30*angle}
 else if(e<3.2){skierX=p.x+30;skierY=p.y+15;sledX=p.x;sledY=p.y}
 else{const f=Math.min(1,(e-3.2)/3);angle=Math.cos(f*Math.PI*5);skierX=p.x+30*Math.cos(f*Math.PI)+Math.sin(f*Math.PI*5)*42;skierY=p.y+15+f*180;sledX=skierX-30*angle;sledY=skierY-24}
 skierX=Math.max(20,Math.min(300,skierX));sledX=Math.max(30,Math.min(290,sledX));const right=angle>=0,sign=right?1:-1;if(!loaded)image('wipeout',x-40,y-40,80,80);
 g.strokeStyle='#52697b';g.lineWidth=2;g.beginPath();g.moveTo(Math.round(skierX-sign*8),Math.round(skierY)-19);g.lineTo(Math.round(sledX+sign*23),Math.round(sledY)-12);g.stroke();patrolSprite(loaded?'patrol-sled-loaded':'patrol-sled-empty',sledX,sledY,39,right);patrolSprite(right?'patrol-ski-right':'patrol-ski-left',skierX,skierY,56);
 updateHUD('<span>SKI PATROL RESCUE</span>'+heartHUD(0));$('hint').textContent=e<2.4?'Ski patrol is on the way…':e<3.2?'Easy, Blake. Let’s get you loaded.':'Taking you down the mountain…';$('meter').hidden=true;
}
function renderBase(){rect('#e5f0f6',0,0,320,288);rect('#d1e4ec',0,208,320,80);for(let i=0;i<3;i++){image('pine-medium',12+i*25,10+i*5,36,52);image('pine-medium',236+i*25,16+i*6,36,52)}if(baseArt.complete&&baseArt.naturalWidth)g.drawImage(baseArt,125,8,70,105);updateHUD('<span>RAY’S LIFT BASE</span>'+heartHUD(5));$('meter').hidden=true;$('hint').textContent='Fully healed · Ski patrol';}
function rjCarveX(time){return .86*Math.sin(time*1.7-.45)}
function drawRJPipeline(){
 // A cosmetic child skier carves across the banks, without tricks or player physics.
 if(!companionRJ||state.phase!=='ride')return false;
 const [x,y]=surface(rjCarveX(state.time),96);
 rect('#aec7d4',x-8,y+1,16,2);
 if(rjSkier.complete&&rjSkier.naturalWidth){const h=54,w=Math.max(1,Math.round(h*rjSkier.naturalWidth/(rjSkier.naturalHeight||h)));g.drawImage(rjSkier,Math.round(x-w/2),Math.round(y-h),w,h)}
 return true
}
function ollieCarveX(time){return -.30+.24*Math.sin(time*1.05+.7)}
function camCarveX(time){return .40+.22*Math.sin(time*.9+.3)}
const crewRiderPaths={ollie:'assets/characters/finale/ollie-ride.png',rj:'assets/characters/finale/rj-ride.png',aubin:'assets/characters/finale/aubin-ride.png',cam:'assets/world/cam.png',brett:'assets/characters/student-motion/brett-glide.png',rob:'assets/characters/finale/rob-ride.png',caleb:'assets/characters/finale/caleb-ride.png',kelsie:'assets/characters/finale/kelsie-ride.png',tom:'assets/characters/finale/tom-ride.png',kasey:'assets/characters/finale/kasey-ride.png',kenzie:'assets/characters/finale/kenzie-ride.png'};
const crewRiderArt={};let crewRiders=[];const aubinRearFollower=new Image();aubinRearFollower.src='../assets/characters/family-v2/aubin-rear-glide.png';
function initCrewRiders(ids){crewRiders=[...new Set((Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&Object.hasOwn(crewRiderPaths,id)))];for(const id of crewRiders)if(!crewRiderArt[id]){const im=new Image();im.src='../'+crewRiderPaths[id];crewRiderArt[id]=im}}
function drawCrewSprite(id,x,y,h,rear=false){if(id==='aubin'&&rear&&aubinRearFollower.complete&&aubinRearFollower.naturalWidth){const k=h/104;g.imageSmoothingEnabled=false;g.drawImage(aubinRearFollower,Math.round(x-56*k),Math.round(y-110*k),112*k,120*k);return;}if(id==='ollie')h=Math.max(10,Math.round(h*.7));else if(id==='rj')h=Math.max(11,Math.round(h*.85));const im=crewRiderArt[id];if(!im?.complete||!im.naturalWidth)return;const w=Math.max(6,Math.round(h*im.naturalWidth/(im.naturalHeight||h)));g.fillStyle='#bbd6e4';g.fillRect(Math.round(x-w*.45),Math.round(y+1),Math.round(w*.9),2);g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h)}
function drawCrewPipeline(){if(parentDone||state.phase!=='ride')return;for(let i=crewRiders.length-1;i>=0;i--){const [x,y]=surface([-.72,.72,0][i%3]+.08*Math.sin(state.time*1.7+i),42+Math.floor(i/3)*18);drawCrewSprite(crewRiders[i],x,y,32-Math.floor(i/3)*4,true)}}
function drawCamPipeline(){
 drawCrewPipeline();
 // Cam's outing is cosmetic, never a second player's wall launch or prize.
 const rider=kelsieRiding?(kelsieRider.complete&&kelsieRider.naturalWidth?kelsieRider:kelsieRiderFallback):brettRiding?brettRider:camRider;if(!companionCam||parentDone||state.phase!=='ride'||!rider.complete||!rider.naturalWidth)return false;
 const [x,y]=surface(camCarveX(state.time),companionRJ?56:94),h=62,w=Math.max(1,Math.round(h*rider.naturalWidth/(rider.naturalHeight||h)));
 rect('#aec7d4',x-9,y+1,18,2);g.drawImage(rider,Math.round(x-w/2),Math.round(y-h),w,h);return true
}
function drawOlliePipeline(){
 // A gentle cosmetic skier line, never part of wall launches or player scoring.
 if(!companionOllie||parentDone||state.phase!=='ride')return false;const im=ollieGlide.complete&&ollieGlide.naturalWidth?ollieGlide:ollieSkier;if(!im.complete||!im.naturalWidth)return false;
 const [x,y]=surface(ollieCarveX(state.time),companionRJ?58:94),h=46,w=Math.max(1,Math.round(h*im.naturalWidth/(im.naturalHeight||h)));
 rect('#aec7d4',x-7,y+1,14,2);
 if(Math.cos(state.time*1.05+.7)>0){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(im,-w/2,Math.round(y-h),w,h);g.restore()}
 else g.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h);
 return true
}
function drawTameDog(x,y,q){const spin=P.tameDogSpin(q),key=spin.pose==='downhill'?'downhill':'tamedog-'+spin.pose,im=art[key];if(!im?.complete||!im.naturalWidth)return;
 // Preserve the old 78px frame center and use the identical cartwheel pivot as the approved lab.
 g.save();g.translate(Math.max(47,Math.min(273,x)),Math.max(46,Math.min(242,y-2)));g.rotate(spin.angle);g.imageSmoothingEnabled=false;g.drawImage(im,-39,-37,78,78);g.restore();
}
function render(){
 if(['rescued','exited'].includes(state.phase)){renderBase();return}
 rect('#d8e8ef',0,0,320,288);
 // A projected U-section: the vertical cross-section curves upward at both walls.
 // World-depth controls both perspective width and visible bank rise; all riders and coins use the same projection.
 const distance=state.distance;
 const stops=[-1.46,-1.18,-1.06,-1,-.88,-.78,-.66,-.50,-.30,0,.30,.50,.66,.78,.88,1,1.06,1.18,1.46];
 const shades=['#e8f3f7','#dcecf4','#faffff','#8bafc4','#9cbcd0','#b0cddd','#c9e0e9','#dfedf2','#f3f8fa','#f7fbfc','#ecf5f8','#dbeaf1','#c6dce8','#b5d0dd','#a0c0d1','#f8fcfd','#dbe9ef','#e7f0f5'];
 let prev=stops.map(x=>surface(x,-78));
 for(let y=-66;y<=366;y+=12){
  let next=stops.map(x=>surface(x,y));for(let i=0;i<stops.length-1;i++)poly(shades[i],[prev[i],prev[i+1],next[i+1],next[i]]);
  prev=next
 }
 // Fine, curved grooming lines exaggerate the bowl cross-section, rather than fence-like blocks.
 for(let row=-1;row<7;row++){let y=row*68-distance%68;g.beginPath();g.strokeStyle='#a9cad9';g.lineWidth=.75;for(let i=0;i<=32;i++){let p=surface(-1+i/16,y);i===0?g.moveTo(...p):g.lineTo(...p)}g.stroke();
  let [lx,ly]=surface(-1.28,y),[rx,ry]=surface(1.28,y+28);image(row%2?'pine-small':'pine-medium',lx-12,ly-30,24,34);if(row%2===0)image('pine-small',rx-10,ry-30,24,34);
 }
 let [x,y]=surface(state.x,142);
 for(let c of P.COINS){if(state.coins.has(c.id))continue;let [cx,cy]=surface(c.x,142+c.d-state.distance);cy-=c.h*30;if(cy<-16||cy>304)continue;image('coin',cx-7,cy-7,14,14)}
 if(ipodOut){const [ix,iy]=surface(0,142+IPOD_AT-state.distance);if(iy>-24&&iy<304&&ipodArt.complete&&ipodArt.naturalWidth)g.drawImage(ipodArt,Math.round(ix-12),Math.round(iy-12),24,24)}
 if(state.phase==='rescue'){renderRescue(x,y);return}
 drawCamPipeline();drawOlliePipeline();drawRJPipeline();if(companionCaleb&&calebPipeArt.complete&&calebPipeArt.naturalWidth){const cx=Math.max(23,Math.min(135,80-(state.x||0)*30)),cy=103+Math.sin(state.time*2)*3;g.drawImage(calebPipeArt,Math.round(cx-15),Math.round(cy-37),30,37)}
 if(skiing){heightShadow(x,y);if(state.air)y-=P.currentHeight(state)*30;drawPipeSkier(x,y)}
 else if(state.air){let q=state.air,f=q.t/q.duration;heightShadow(x,y);y-=P.currentHeight(state)*30;if(globalThis.BabyTrickArt?.moveIds.includes(q.trick)){const p=q.trick==='fullmoon'&&Number.isFinite(q.chosenProgress)?q.chosenProgress+(1-q.chosenProgress)*Math.max(0,Math.min(1,(q.t-q.chosenAt)/Math.max(.001,q.duration-q.chosenAt))):Math.min(1,(q.t-q.chosenAt)/Math.max(.001,(q.legendaryVisualEnd||q.spinEnd)-q.chosenAt));if(!BabyTrickArt.drawAir(g,q.trick,p,x,y+5,88,pipeFlapGear(),'profile',BabyTrickArt.moonEquipped?.(state.learned,state.slots)))image('ollie',x-39,y-39,78,78)}else if(q.trick==='tamedog')drawTameDog(x,y,q);else if(q.trick==='front180'&&globalThis.SundanceFrontside180?.draw?.(g,{view:'profile',equipment:pipeFlapGear(),x,y:y+24,w:80,progress:Math.min(1,(q.t-q.chosenAt)/Math.max(.001,q.spinEnd-q.chosenAt))})){}else if(['back360','spin2160','front180','helicopter','ski360'].includes(q.trick)&&typeof SundanceTrickMotion!=='undefined'){const pose=q.trick==='ski360'?'back360':q.trick;SundanceTrickMotion.draw(g,art[pose],x,y+24,80,pose,Math.min(1,(q.t-q.chosenAt)/Math.max(.001,q.spinEnd-q.chosenAt)))}else if(q.trick==='tripod'){const p=(q.t-q.chosenAt)/Math.max(.001,q.duration-q.chosenAt),pose=typeof SundanceTrickMotion!=='undefined'?SundanceTrickMotion.tripodPhase(p):p>.15?'tripod':'downhill';image(pose,x-40,y-45,80,80)}else if(q.trick==='indy'&&f>=.18&&f<=.82){const im=art.indy;if(im?.complete&&im.naturalWidth)g.drawImage(im,x-39,y-39,78,78);else if(indyOriginal.complete&&indyOriginal.naturalWidth)g.drawImage(indyOriginal,x-39,y-39,78,78);else image('ollie',x-39,y-39,78,78)}else image(q.trick==='cattrackflap'?'ollie':q.trick==='penguinslide'?'downhill':q.trick==='indy'?'ollie':q.trick||'downhill',x-39,y-39,78,78)}
 else if(state.crash>0)image('wipeout',x-40,y-40,80,80);
 else if(globalThis.SundanceCatTrackFlap?.active(state.flapUntil,state.time,state.phase==='ride'&&!state.air,state.crash)){heightShadow(x,y);if(!SundanceCatTrackFlap.draw(g,'front',x,y+24,1,SundanceCatTrackFlap.elapsed(state.flapUntil,state.time),pipeFlapGear()))image('downhill',x-40,y-40,80,80)}
 else if(state.time<state.slideUntil){heightShadow(x,y);image('penguinslide',x-40,y-65,80,80);for(let i=0;i<5;i++){const q=(Math.floor(state.time*24)+i*6)%28;rect(q>20?'#dceff8':'#fff',x+16+q,y-16-q*.35+(i%3)*4,3+q/10,3)}}
 else{heightShadow(x,y);image('downhill',x-40,y-40,80,80);}
 if(state.distance>P.LENGTH-180){let y=142+(P.LENGTH-state.distance);for(let i=0;i<16;i++){let l=-1+i/8,r=l+1/8;poly(i%2?'#fff9e1':'#46565b',[surface(l,y),surface(r,y),surface(r,y+7),surface(l,y+7)])}}
 if(state.feedbackTime>0&&!state.air?.pick&&!menuOpen&&state.phase==='ride'){
  g.save();g.font='36px MonogramExtended, monospace';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#fffdf1';
  let fx=Math.round(Math.max(90,Math.min(230,x))),fy=Math.round(Math.max(47,y-51-(.8-state.feedbackTime)*12));
  g.strokeText(state.feedback,fx,fy);g.fillStyle=state.feedback==='NICE!'?'#2c774e':state.feedback==='OOF!'?'#a33142':'#8f612d';g.fillText(state.feedback,fx,fy);g.restore()
 }
 updateHUD('<span>'+state.score+' PTS · '+state.coins.size+' COINS · ×'+state.combo+'</span><span>'+Math.max(0,Math.ceil((1-state.distance/P.LENGTH)*100))+'%</span>'+(state.phase==='ride'?heartHUD(state.health??5):''));
 let hint=state.messageTime>0?state.message:state.phase==='ride'?'Momentum '+Math.round(state.speed)+' · '+(state.air?'Air time!':'Keep your flow'):state.phase==='prepare'?'↑ ↓ Select · A Change · B Ride':state.phase==='library'?'↑ ↓ Select · A Set · B Back':state.phase==='finish'?(!state.finishPage?'A · More':embedded?'A · Continue Long Hollow':'A · Ride again · B Leave'):'Pipeline';if(hint!==lastHint){lastHint=hint;$('hint').textContent=hint;send('sundance-pipeline-hint',{text:hint})}
 const meter=$('meter');meter.hidden=menuOpen||state.phase!=='ride'||!state.air;
 if(state.air){const q=state.air,p=Math.min(1,q.t/q.duration),landing=!q.pick,from=landing?(q.landFrom??.66):0,to=landing?(q.landTo??.99):(q.pickUntil??.57),label=q.land==='perfect'?'SET ✓':(q.trick||q.noTrick)&&landing?(p>=from&&p<=to?'B • LAND NOW!':'B • LAND'):q.pick?'D-PAD • PICK':'MISSED';
 let markup='<b class="'+(landing&&(q.trick||q.noTrick)&&p>=from&&p<=to?'land-now':'')+'">'+label+' '+(q.pick?Math.max(0,q.duration*(q.pickUntil??.57)-q.t).toFixed(1)+'s':'')+'</b><div class="bar"><span class="zone" style="left:'+from*100+'%;width:'+(to-from)*100+'%"></span><span class="needle" style="left:'+p*100+'%"></span></div>';if(markup!==lastMeter){lastMeter=markup;meter.innerHTML=markup}}
}
function surface(x,y){
 let depth=Math.max(0,Math.min(1,y/288)),width=78+44*depth,bend=Math.round(8*Math.sin((state.distance+y)/260));
 // The inner wall rises quadratically, then curls onto a flat snowbank shoulder.
 let z=Math.min(1,Math.abs(x)),rise=(20+25*depth)*Math.pow(z,2.7);
 return [160+bend+x*width,y-rise]
}
function heightShadow(x,y){rect('#aec7d4',x-12,y+19,24,3)}
function drawMenu(){
 const options=['Resume','Start over','Instructions','Leave'];const o=$('overlay');o.hidden=false;
 o.innerHTML='<div class="panel"><h1>MENU</h1>'+options.map((label,i)=>'<div class="pick-row '+(menuCursor===i?'current':'')+'">'+(menuCursor===i?'▶ ':'　')+label+'</div>').join('')+'<p class="secondary">A select · B back</p></div>';

}
function menuAction(i){if(i===0){closeMenu();return}if(i===3&&leaveReplayGame())return;reset();if(i===1)prepare()}
function closeMenu(){menuOpen=false;shown='';state.held.clear();last=performance.now();updatePanel()}
function toggleMenu(){if(embedded)return;if(['rescue','rescued','exited'].includes(state.phase))return;if(menuOpen){closeMenu();return}if(state.phase==='intro'){updatePanel();return}menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function controlRaw(k,down){
 if(!parentReady||parentPaused||parentDone||outfitPending)return;if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='a')menuAction(menuCursor);else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?3:1))%4;drawMenu()}return}
 if(!down){if(setupHeld===k)setupHeld=null;P.input(state,k,false);return}
 if(state.phase==='intro'){if(k==='a')prepare();else if(k==='b'&&embedded){parentDone=true;send('sundance-pipeline-quit')}else if(k==='b')leaveReplayGame();return}
 if(state.phase==='prepare'){
  if(pipeDirections.includes(k)){setupCursor=pipeDirections.indexOf(k);openPipeLibrary()}
  else if(k==='a')openPipeLibrary();
  else if(k==='b')ridePipe();
  updatePanel();return
 }
 if(state.phase==='library'){
  if(['up','down','left','right'].includes(k)){setupHeld=k;setupRepeatAt=performance.now()+280;libraryCursor=(libraryCursor+(['up','left'].includes(k)?pipeLibrary().length-1:1))%pipeLibrary().length;shown=''}
  else if(k==='a')equipPipe();else if(k==='b'){setupHeld=null;state.phase='prepare';setupCursor=editingSlot;shown=''}
  updatePanel();return
 }
 if(state.phase==='rescued'&&(k==='a'||k==='b')){state.phase='exited';shown='';updatePanel();return}
 if(state.phase==='exited')return;
 // Results run over two pages: score first, then run stats and coins.
 if(state.phase==='finish'&&!state.finishPage&&(k==='a'||k==='b')){state.finishPage=1;updatePanel();return}
 if(state.phase==='finish'&&embedded&&(k==='a'||k==='b')){parentDone=true;send('sundance-pipeline-complete',{health:state.health,score:state.score,coins:Math.min(coinAllowance,state.coins.size),time:state.time,landCounts:state.landCounts,falls:state.falls,peak:state.peak,combo:state.bestCombo,...(loadoutChanged?{slots:[...state.slots]}:{})});return}
 if(state.phase==='finish'&&k==='b'){reset();return}
 if(state.phase==='finish'&&k==='a'){reset();prepare();return}
 P.input(state,k,true);updatePanel()
}
function control(k,down){const old=pipeAudioSnapshot(),oldMenu=menuOpen,slots=state.slots.length,wasPick=!!state.air?.pick;controlRaw(k,down);pipeAudioChanges(old);if(down&&((k==='a'&&(oldMenu||old.phase!==state.phase||slots!==state.slots.length))||wasPick&&!state.air?.pick)&&!['rescue','rescued'].includes(old.phase))pipeAudio('menu-confirm');if(down&&k==='b'&&(oldMenu||old.phase!==state.phase||slots!==state.slots.length)&&!['ride','rescue'].includes(old.phase))pipeAudio('menu-back')}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
const held=new Map();
const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{let already=[...held.values()].some(q=>q.k===k);held.set(id,{b,k});if(!already)control(k,true)},(id,b,k)=>{if(!held.has(id))return;held.delete(id);if(![...held.values()].some(q=>q.k===k))control(k,false)});
for(let b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!held.has(e.pointerId))return;held.delete(e.pointerId);b.classList.remove('on');if(![...held.values()].some(q=>q.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',clearPipeControls);
function clearPipeControls(){setupHeld=null;setupRepeatAt=0;state.held.clear();for(let {b} of held.values())b.classList.remove('on');held.clear()}
window.addEventListener('pagehide',clearPipeControls);
window.addEventListener('pageshow',e=>{if(e.persisted)clearPipeControls()});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)clearPipeControls()});
$('m').onclick=toggleMenu;
function frame(t){globalThis.SundanceAudio?.state?.(state.phase);if(frame.source===state&&state.combo>(frame.combo||0)&&state.combo%3===0)globalThis.SundanceAudio?.effect?.('woo');frame.source=state;frame.combo=state.combo;if(setupHeld&&parentReady&&!parentPaused&&!parentDone&&!menuOpen&&state.phase==='library'&&t>=setupRepeatAt){libraryCursor=(libraryCursor+(['up','left'].includes(setupHeld)?pipeLibrary().length-1:1))%pipeLibrary().length;setupRepeatAt=t+135;shown='';updatePanel()}const dt=Math.min(.06,Math.max(0,(t-last)/1000));if(parentReady&&!parentPaused&&!parentDone&&!menuOpen&&!outfitPending){if(state.phase==='rescue'){rescueElapsed+=dt;if(rescueElapsed>=6.2){if(embedded){parentDone=true;send('sundance-pipeline-rescue',{previousHealth:0,health:5})}else{state.health=5;state.phase='rescued';state.held.clear();shown=''}}}else{const old=pipeAudioSnapshot(),before=state.distance;P.tick(state,dt);takeIpod(before);pipeAudioChanges(old)}const brettOutcome=P.takeBrettOutcome(state);if(brettOutcome)send('sundance-pipeline-brett-tamedog',{outcome:brettOutcome,move:'tamedog'});if(embedded&&state.packUsed&&!packSent){packSent=true;send('sundance-pipeline-pack',{})}if(embedded&&state.health!==lastHealth){lastHealth=state.health;send('sundance-pipeline-health',{health:state.health})}}last=t;updatePanel();if(parentReady&&!outfitPending)render();requestAnimationFrame(frame)}updatePanel();requestAnimationFrame(frame);
if(!embedded)pipeAudioScene();
if(embedded){
 window.addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin||!e.data||typeof e.data!=='object')return;const m=e.data;
 if(m.type==='sundance-pipeline-init'&&!parentReady){initCrewRiders(m.crew);pipeEquipment=m.equipment&&typeof m.equipment==='object'?m.equipment:null;globalThis.BabyTrickArt?.preloadBlake(pipeEquipment,'profile');ipodOut=m.ipod===true;P.configureBrett(state,m.brettChallengeActive===true,m.tamedogLocked===true);skiing=m.sport==='ski';if(skiing){skiLook=m.equipment||{};Object.assign(skiArt,SundanceSkiTricks.load(m.skiFrames));}available=[...P.TRICKS,...P.SKI].filter(t=>(Array.isArray(m.learned)&&m.learned.includes(t.id))&&!(t.id==='tamedog'&&state.tamedogLocked));allowedSlots=Math.min(4,available.length);state.slotCount=allowedSlots;preparedSlots=normalizePipeSlots(Array.isArray(m.slots)?m.slots:[]);learnedLandings=m.landings&&typeof m.landings==='object'?m.landings:{};scoreConfig={landings:learnedLandings,basePoints:m.basePoints,landCounts:m.landCounts,gear:m.gear};P.configureScoring(state,scoreConfig);legacyBest=Math.max(0,Number(m.legacyBest)||0);state.health=Math.max(1,Math.min(5,Math.round(Number(m.health)||5)));lastHealth=state.health;companionCaleb=m.companionCaleb===true;companionRJ=m.companionRJ===true;companionOllie=m.companionOllie===true;brettRiding=m.companionBrett===true;kelsieRiding=m.companionKelsie===true&&!m.companionCam&&!brettRiding;companionCam=m.companionCam===true||brettRiding||kelsieRiding;entryOffset=Math.max(0,Math.min(P.LENGTH-100,Math.round(Number(m.offset)||0)));state.distance=entryOffset;coinAllowance=Math.max(0,Math.min(3,Math.floor(Number(m.coinAllowance)||0)));best=Math.max(0,Math.floor(Number(m.best)||0));installOutfitFrames(m.frames);parentReady=true;pipeAudioScene();shown='';updatePanel()}
 else if(m.type==='sundance-pipeline-key'&&parentReady&&['up','down','left','right','a','b'].includes(m.key))control(m.key,m.down===true);
 else if(m.type==='sundance-pipeline-release')clearPipeControls();
 else if(m.type==='sundance-pipeline-pause'){parentPaused=m.paused===true;clearPipeControls();last=performance.now()}
 });
 send('sundance-pipeline-ready');
}
