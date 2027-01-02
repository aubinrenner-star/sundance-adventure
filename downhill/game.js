'use strict';
const downhillAudio=(id)=>{try{window.SundanceAudio?.effect?.(id)}catch{}};
const downhillAudioScene=()=>{try{window.SundanceAudio?.scene?.('run-'+course.id)||/black/.test(course.difficulty)&&window.SundanceAudio?.scene?.('downhill-black')||course.difficulty==='blue'&&window.SundanceAudio?.scene?.('downhill-blue')||window.SundanceAudio?.scene?.('downhill')}catch{}};
const $=id=>document.getElementById(id),ui=$('ui'), hint=$('hint');
let g=$('slope').getContext('2d');
// Draw at 2x device raster, retaining the 160x144 world coordinates.
// 80px art drawn at 40 logical units now maps 1:1 to its source pixels.
g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
// Rider shadows are snow decals, never foreground paint. During a scene draw
// they stay on the snow canvas while ALL riders (including Blake and scripted
// companions) paint into a transparent, same-resolution foreground layer.
let riderLayerCanvas=null, riderGroundContext=null;
function groundShadow(color,x,y,w,h){
 const ctx=riderGroundContext||g;ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
}
function withRiderLayers(draw){
 if(riderGroundContext)return draw();
 const ground=g,base=ground.canvas;
 if(!base?.width||!base?.height||typeof ground.getTransform!=='function'||!document.createElement)return draw();
 if(!riderLayerCanvas)riderLayerCanvas=document.createElement('canvas');
 if(riderLayerCanvas===base||!riderLayerCanvas?.getContext)return draw();
 if(riderLayerCanvas.width!==base.width)riderLayerCanvas.width=base.width;
 if(riderLayerCanvas.height!==base.height)riderLayerCanvas.height=base.height;
 const layer=riderLayerCanvas.getContext('2d');
 if(!layer||layer===ground||typeof layer.setTransform!=='function'||typeof layer.clearRect!=='function')return draw();
 layer.setTransform(1,0,0,1,0,0);layer.clearRect(0,0,base.width,base.height);
 const m=ground.getTransform();layer.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);layer.imageSmoothingEnabled=false;
 riderGroundContext=ground;g=layer;
 try{return draw()}finally{
  g=ground;riderGroundContext=null;
  ground.save();ground.setTransform(1,0,0,1,0,0);ground.imageSmoothingEnabled=false;ground.drawImage(riderLayerCanvas,0,0);ground.restore();
 }
}

const MOVES=[
{id:'ollie',name:'Ollie',type:'AIR',points:42,window:1.85,desc:'A basic pop off the tail.',starter:true},
{id:'nosepress',name:'Nose Press',type:'PRESS',points:46,window:1.75,desc:'Balance over the nose.',starter:true},
{id:'tailpress',name:'Tail Press',type:'PRESS',points:46,window:1.75,desc:'Balance over the tail.',starter:true},
{id:'indy',name:'Suitcase Grab',type:'GRAB',points:65,window:1.45,desc:'Grab between the bindings.'},
{id:'front180',name:'Frontside 180',type:'SPIN',points:80,window:1.35,desc:'Half a spin, ride it out.'},
{id:'tripod',name:'Tripod',type:'PRESS',points:75,window:1.4,desc:'Handplant on snow. B to recover.'},
{id:'penguinslide',name:'Penguin Slide',type:'SLIDE',points:60,window:1.55,desc:'Slide on snow. B to recover.'},
{id:'tamedog',name:'Tame Dog',type:'FLIP',points:125,window:1.0,desc:'A front flip off the nose.'},
{id:'back360',name:'Backside 360',type:'SPIN',points:115,window:1.1,desc:'One full spin.'},
{id:'spin2160',name:'2160 Grab',type:'SPIN',points:180,window:.85,desc:'One big spin with a grab.'},
{id:'helicopter',name:'Helicopter',type:'SPIN',points:95,window:1.25,desc:'Arms out, one full spin.'},
{id:'cattrackflap',name:'Cat Track Flap',type:'AIR',points:50,window:1.6,desc:'Flap your arms. Go faster.',secret:true},{id:'quadcork1800grab',name:'Quadruple Cork',type:'SPIN',points:200,window:.85,desc:'Earned at Baby Park.',secret:true},{id:'laidoutwildcat',name:'Laid-out Wildcat',type:'FLIP',points:150,window:.95,desc:'Earned at Baby Park.',secret:true},{id:'fullmoon',name:'Full Moon',type:'AIR',points:90,window:1.1,desc:'Aubin’s optional Baby Park trick. Jump and moon!',secret:true}];
// A secret trick never shows as LOCKED: it appears in the list once it is learned.
const libraryMoves=()=>[...MOVES,...SKI_MOVES].filter(m=>!m.secret||unlocked(m))
 .sort((a,b)=>Number(unlocked(b))-Number(unlocked(a))||(unlocked(a)&&unlocked(b)?points(b)-points(a)||a.name.localeCompare(b.name):0));
const FLAP_SECONDS=2,flapping=()=>!!run&&!finaleRide&&run.crash<=0&&(run.flapUntil||0)>run.elapsed;
const defaultProgress={slots:[null,null,null,null],landings:{},learned:[],total:0,best:0,sunAwards:{},version:8};
// Locked tricks never say who teaches them.
const EXPLORE_HINT='Explore to unlock tricks.';
const emptyMove={id:null,name:'Locked slot',type:'—',points:0,window:0,desc:EXPLORE_HINT};
// Each slot is one arrow (↑ ← → ↓) and stays put; a learned trick with no arrow yet takes a free one.
function arrangeSlots(slots,learned){const out=[null,null,null,null];(Array.isArray(slots)?slots:[]).slice(0,4).forEach((id,i)=>{if(learned.includes(id)&&!out.includes(id))out[i]=id});for(const id of learned)if(!out.includes(id)&&out.includes(null))out[out.indexOf(null)]=id;return out}
// Nollie became Frontside 180; older progress carries over once.
function renameNollie(q){if(!q||typeof q!=='object')return q;const swap=a=>Array.isArray(a)?[...new Set(a.map(id=>id==='nollie'?'front180':id))]:a,l=q.landings;const slots=Array.isArray(q.slots)?q.slots.map((id,i,a)=>id==='nollie'?(a.includes('front180')?null:'front180'):id):q.slots;return {...q,learned:swap(q.learned),slots,...(l&&l.nollie!==undefined?{landings:{...l,front180:(Number(l.front180)||0)+(Number(l.nollie)||0),nollie:undefined}}:{})}}
function cleanProgress(q){
 q=renameNollie(q);
 const v={...defaultProgress,...(q||{}),version:8,landings:{},learned:[]};
 const skiIds=(globalThis.SundanceSkiTricks?.LIST||[]).map(t=>t.id);v.learned=Array.isArray(q?.learned)?[...new Set(q.learned)].filter(id=>MOVES.some(m=>m.id===id)||skiIds.includes(id)):[];
 for(const id of skiIds){const n=Math.floor(Number(q?.landings?.[id])||0);if(n>0)v.landings[id]=n}
 for(const m of MOVES)v.landings[m.id]=Math.max(0,Math.floor(Number(q?.landings?.[m.id])||0));
 v.total=Math.max(0,Math.floor(Number(v.total)||0));v.best=Math.max(0,Math.floor(Number(v.best)||0));
 if(q&&q.version!==8)for(const m of MOVES)if(!['quadcork1800grab','laidoutwildcat','fullmoon'].includes(m.id)&&v.landings[m.id]>0&&!v.learned.includes(m.id))v.learned.push(m.id);
 v.slots=arrangeSlots(v.slots,v.learned);
 const cleanBest=x=>Object.fromEntries(Object.entries(x||{}).filter(([k,v])=>/^pipeline-[a-z-]+$/.test(k)&&Number.isFinite(Number(v))).map(([k,v])=>[k,Math.max(0,Math.min(100000,Math.floor(Number(v))))]));
 v.scoreProfile=2;v.pipelineBest=q?.scoreProfile===2?cleanBest(q.pipelineBest):{};v.legacyPipelineBest=cleanBest(q?.scoreProfile===2?q.legacyPipelineBest:{...q?.legacyPipelineBest,...q?.pipelineBest});
 v.sunAwards=q?.sunAwards&&typeof q.sunAwards==='object'?{...q.sunAwards}:{};for(const k of ['coins','sunDollars'])delete v[k];return v;
}
let brettChallengeActive=false,tamedogLocked=false;
let calebRunTrail=null,calebRunFollowing=false,calebJoined=false,calebWaitingSent=false,calebRiderPos=null;const calebRiderArt=new Image();calebRiderArt.src='assets/characters/finale/caleb-ride.png';
let avalancheEnabled=false,avalancheSession=null;
let parkBypass=false,brettAtPark=false,pipelineEnabled=false,pipeSession=null,rjEncounterEnabled=false,rjRescuedThisRun=false,rjCompanion=null,ollieCompanionEnabled=false,ollieCompanion=null,camCompanionEnabled=false,camCompanion=null;
const rjSnowbank=new Image();rjSnowbank.src="downhill/assets/rj-snowbank.png";const rjStanding=new Image();rjStanding.src="downhill/assets/rj-standing.png";
const camRider=new Image();camRider.src="assets/world/cam.png";let brettRiding=false,kelsieRiding=false;const kelsieRider=new Image();kelsieRider.src='assets/characters/finale/kelsie-ride.png';const kelsieRiderFallback=new Image();kelsieRiderFallback.src='assets/characters/standing/kelsie-original-smile.png';const brettRider=new Image();brettRider.src='assets/characters/student-motion/brett-glide.png';
const ollieSkier=new Image();ollieSkier.src="assets/characters/Ollie-Standing-on-Skis.png";
const ollieGlide=new Image();ollieGlide.src="assets/characters/Ollie-Ski-Glide.png";const ollieWedge=new Image();ollieWedge.src="assets/characters/Ollie-Ski-Wedge.png";
let state=cleanProgress(),runId=null,initialized=false,exitSent=false,lastHint='',woozy=false,woozyUntil=0,hostCoffeeThoughts=false,paused=false,pauseAt=0,health=5,rescue=null,packReady=false; function usePack(){packReady=false;send('sundance-pack-used')}
function send(type,payload={}){if(typeof parent==='object'&&parent!==window)parent.postMessage({type,runId,...payload},location.origin)}
function save(){/* parent owns persistent progress; send only on full run or exit */}
function exitRun(){if(exitSent||!initialized||mode==='rescue')return;if(avalancheSession){avalancheSession.frame.remove();avalancheSession=null;}downhillAudio('menu-back');rjCompanion=null;ollieCompanion=null;camCompanion=null;camCompanionEnabled=false;exitSent=true;held.clear();send('sundance-run-exit',{health,progress:cleanProgress(state)});mode='exit'}
function relayHint(){let h=hint.textContent;if(h!==lastHint){lastHint=h;send('sundance-run-hint',{text:h})}}
const SKI_MOVES=(globalThis.SundanceSkiTricks?.LIST||[]).map(t=>({...t,type:'AIR'})),isSkiMove=id=>SKI_MOVES.some(m=>m.id===id),rideIds=()=>state.slots;
const get=id=>MOVES.find(m=>m.id===id)||SKI_MOVES.find(m=>m.id===id)||emptyMove, level=id=>id?Math.min(3,1+Math.floor((state.landings[id]||0)/3)):0, unlocked=m=>Boolean(state.learned.includes(m.id))&&!(m.id==='tamedog'&&tamedogLocked);
const tier=id=>['','BEGINNER','PRACTICED','MASTERED'][level(id)], points=m=>m.id?m.points+15*(level(m.id)-1):0;let mode='set',index=0,slot=0,libraryIndex=0,run=null,jump=null,status='Pick a trick slot to change.',held=new Set(),last=0;
// Repetition loses value within a run; diverse tricks remain more rewarding.
function trickValue(m){const bonus=gearStats.trick*(['PRESS','SLIDE'].includes(m.type)?1:gearStats.airScore)*(mode==='pipeline'?1.25:difficultyPoints());if(!run||!['ride','air','perform','finish','pipeline'].includes(mode))return Math.round(points(m)*bonus);const base=run.basePoints[m.id]??points(m),n=run.landCounts[m.id]||0;return Math.round(base*bonus*(n===0?1:n===1?.8:.5))}
const LEGENDARY=['quadcork1800grab','laidoutwildcat','fullmoon'],LEGENDARY_RAMPS={'bishop-bowl-feature-1':2,'vertigo-feature-1':2,'wonderboy-feature-1':2,'expedition-feature-1':1,'headwall-upper-feature-1':1,'no-excuse-feature-1':1};
function legendaryRamp(feature,speed=run?.speed||0){return feature?.kind==='jump'&&feature?.legendaryAir&&feature.art!=='snow-stump'&&bucket(segment?.difficulty||course.difficulty)==='black'&&speed>=36}
function canUseMove(id,feature){return !!id&&['jump','bump','cliff','rail','box'].includes(feature?.kind)&&state.learned.includes(id)&&get(id).id===id&&!(id==='tamedog'&&(tamedogLocked||brettChallengeActive&&!['jump','cliff'].includes(feature.kind)))}
// Only what is on Blake's arrows counts, and every arrow keeps its own trick in the air.
function featureHasMove(f){return rideIds().some(id=>canUseMove(id,f))}
function pickerSlots(){return mode==='air'&&clinicMove?[clinicMove]:[...rideIds()]}
const pickable=id=>!!id&&(clinicMove?id===clinicMove:canUseMove(id,jump?.feature));
function directionLabel(i){return trickArrows[i]+' '+['UP','LEFT','RIGHT','DOWN'][i]}
function directionTile(id,i){const m=get(id);return '<button class="dir-tile dir-'+trickDirections[i]+'" data-row="'+i+'" type="button"><b>'+trickArrows[i]+'</b><span'+(id==='quadcork1800grab'?' class="cork-name"':'')+'>'+esc(m.name)+'</span></button>'}
function airDirectionRow(id,i){const m=get(id),ok=pickable(id);return '<button class="move priced '+(ok?'':'dir-unavailable')+'" data-row="'+i+'" type="button" '+(ok?'':'disabled')+'><span>'+trickArrows[i]+'</span><span'+(id==='quadcork1800grab'?' class="cork-name"':'')+'>'+esc(m.name)+'</span><span class="move-points">'+(ok?trickValue(m):'–')+'</span></button>'}
function selectedMove(){return get(pickerSlots()[index])}
const varietyBonus=()=>Math.max(0,Math.min(18,(Object.keys(run.landCounts).length-1)*6));
function peakHeight(feature,speed){const base=feature.legendaryAir?feature.legendaryAir===2?22:18:feature.art==='snow-stump'?18:({jump:12,bump:6,cliff:18,rail:3,box:3}[feature.kind]||10);return Math.round(base*(.72+speed/128)*gearStats.air)}
let clinicMove=null,clinicNeeded=2,sport='snowboard',finaleRide=false;
// Dani has no Frontside 180 drawing yet, so her airborne pose stands in.
const daniPose=(id,finished=false)=>id==='front180'?'assets/characters/frontside180/dani-frontside180-profile-'+(finished?6:1)+'.png':'assets/world/dani-'+id+'.png';
const clinicPose=new Image(),clinicRidePose=new Image();clinicRidePose.src='assets/world/dani-downhill.png';
let eq={jacket:true,pants:true,gloves:true,helmet:false,goggles:false,board:true,boots:true,bindings:true};
const TRICK_ACTION_MS=1320,CLINIC_DEMO_MS=1450;
function ridingStats(e={},wax=false,bindingTune=false){return {speed:wax?1.1:1,accel:e.insulated_jacket?1.1:1,air:e.snowboard_boots?1.15:1,airScore:e.snowboard_boots?1.05:1,trick:e.all_mountain_snowboard?1.1:1,coinRadius:e.riding_gloves?10:8,recovery:e.ski_helmet?.8:1,penalty:e.snow_pants?.8:1,vision:e.ski_goggles?1.1:1,landing:(e.snowboard_bindings?100:0)+(bindingTune?75:0)}}
let gearStats=ridingStats();
const injurySpeed=()=>health===1?.9:1;
const flatPatch=(y=run?.y??0)=>(segment?.flatPatches||[]).find(p=>y>=p.from&&y<p.to);
const trailPace=(y=run?.y??0)=>flatPatch(y)?.factor||1;
const expertPitch=()=>!clinicMove&&sport==='snowboard'&&segment?.mark&&!segment.halfpipe&&!/^pipeline/.test(segment.id)&&bucket(segment.difficulty)==='black'&&!flatPatch()?segment.difficulty==='double-black'?1.375:1.25:1;
// Grade is segment-local: connecting to an easier or steeper named trail changes pace and scoring immediately.
const GRADE_BALANCE=Object.freeze({green:{pace:1,points:1},blue:{pace:1.12,points:1.12},black:{pace:1.25,points:1.25},'double-black':{pace:1.375,points:1.4}});
const regularGrade=()=>!clinicMove&&!segment?.halfpipe&&!/^pipeline/.test(segment?.id||'')&&mode!=='pipeline';
const difficultyPace=()=>regularGrade()&&!flatPatch()?GRADE_BALANCE[segment?.difficulty||course.difficulty].pace:1;
const difficultyPoints=()=>regularGrade()?GRADE_BALANCE[segment?.difficulty||course.difficulty].points:1;
const powderDrag=()=>expertPitch()>1&&Math.abs(run.x-center(run.y))>segment.trailHalfWidth+3?(gearStats.drag||.58):1;
// DOWN reaches a higher cap on open slopes, with existing caps on training, park and traverse lanes.
// Coasting, braking and B landing/coast behavior are unchanged.
const downBoostBase=()=>regularGrade()&&!flatPatch()&&!/cat[- ]?track/i.test(segment?.id+" "+segment?.name)?73:64;
const boostTarget=()=>downBoostBase()*difficultyPace()*powderDrag()*gearStats.speed*(woozy?.72:1)*injurySpeed()*trailPace();
// Both downhill boost buttons share the same speed target; directional menus still use Down.
const boosting=()=>held.has('b')||held.has('down');
const boostAcceleration=()=>155*gearStats.accel;
const CRASH_PENALTIES=Object.freeze({tree:15,rock:15,mogul:7,miss:10,gate:10});
const DIFFICULTY_TIME={green:1,blue:.79,black:.62};
const timingLimit=(m,difficulty=bucket(segment?.difficulty||course.difficulty))=>Math.round((m.window*1000+100*(level(m.id)-1))*DIFFICULTY_TIME[difficulty]*(expertPitch()>1&&difficulty==='black'?(segment.difficulty==='double-black'?.81:.90):1)*gearStats.vision+gearStats.landing);
const choiceLimit=()=>Math.max(700,...pickerSlots().filter(pickable).map(id=>timingLimit(get(id))));
const asset=name=>{let im=new Image();im.src='assets/world/winter/'+name+'.png';return im},pine=asset('pine-medium'),rock=asset('snow-boulder');
const coinArt=new Image();coinArt.src='assets/items/coin.png';
const coinIcon='<img src="assets/items/coin.png" class="money-icon" alt="Coins">';
const sunIcon='<img src="assets/items/sundollar.png" class="money-icon" alt="Sun Dollars">';
const ECONOMY=Object.freeze({green:{coinCap:3,target:250},blue:{coinCap:4,target:450},black:{coinCap:5,target:650}});
let course={id:'practice-angled',name:'Practice',difficulty:'green',preview:true},reward=ECONOMY.green,segment=null,segments=[],forkChoice=null;
const SPEED_BONUS_CAP=60;
function speedBonus(seconds){seconds/=course.speedScale||1;return Math.round(Math.max(0,Math.min(SPEED_BONUS_CAP,(45-seconds)*SPEED_BONUS_CAP/25)))}
const LAB_COINS=[{id:'c1',y:85,x:87},{id:'c2',y:465,x:48},{id:'c3',y:1000,x:111}];
const LAB_HAZARDS=[{id:'h1',y:235,x:66,kind:'tree',r:7},{id:'h2',y:270,x:105,kind:'rock',r:6},{id:'h3',y:405,x:94,kind:'mogul',r:7},{id:'h4',y:610,x:43,kind:'tree',r:7},{id:'h5',y:665,x:103,kind:'rock',r:6},{id:'h6',y:810,x:66,kind:'mogul',r:7},{id:'h7',y:890,x:101,kind:'tree',r:7},{id:'h8',y:1170,x:55,kind:'rock',r:6}];
function esc(x){return String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function heartHUD(){if(clinicMove)return '';return '<span class="run-hearts" role="img" aria-label="Health '+health+' of 5">'+Array.from({length:5},(_,i)=>'<i class="run-heart '+(i<health?'filled':'empty')+'"></i>').join('')+'</span>'}
function runCoinDisplay(){return clinicMove?String(run.coins):run.coins+'/'+reward.coinCap}
function rideHUD(){if(finaleRide)return '<span>ONE MORE RUN</span><span>'+esc(segment?.name||course.name)+'</span>';return '<span class="trail" data-run-trail>'+esc(segment?.name||course.name)+'</span><span data-run-score>SCORE '+run.score+'</span><span data-run-speed>'+Math.floor(run.speed)+' SPD</span><span>'+coinIcon+' <span data-run-coin-count>'+runCoinDisplay()+'</span></span>'+heartHUD()+(course.preview?'<span class="route-preview">LAYOUT PREVIEW</span>':'')}
function updateRideHUD(hud){
 if(!hud)return false;const markup=rideHUD();
 if(hud.sundanceMarkup===markup)return false;
 const take=selector=>hud.querySelector?.(selector),count=take('[data-run-coin-count]'),trail=take('[data-run-trail]'),score=take('[data-run-score]'),speed=take('[data-run-speed]');
 if(!finaleRide&&count&&trail&&score&&speed){
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  write(count,runCoinDisplay());write(trail,segment?.name||course.name);write(score,'SCORE '+run.score);write(speed,Math.floor(run.speed)+' SPD');
  const hearts=take('.run-hearts');if(hearts){hearts.setAttribute('aria-label','Health '+health+' of 5');Array.from(hearts.children).forEach((el,i)=>{const name='run-heart '+(i<health?'filled':'empty');if(el.className!==name)el.className=name})}
 }else hud.innerHTML=markup;
 hud.sundanceMarkup=markup;return true;
}
function bankHUD(){return '<span>'+esc(course.name)+(course.preview?' · layout preview':'')+'</span>'}
const trickDirections=['up','left','right','down'],trickArrows=['↑','←','→','↓'];
const row=(m,i,sel,extra='')=>'<button class="move '+(sel?'current':'')+' '+extra+(mode==='air'||mode==='set'?' priced':'')+'" data-row="'+i+'" type="button"><span>'+(mode==='air'?trickArrows[i]:'▶')+'</span><span>'+m.name+'</span>'+((mode==='air'||mode==='set')?'<span class="move-points">'+trickValue(m)+'</span>':'')+'</button>';
const info=m=>'<div class="info"><div>TYPE/'+m.type+'</div><div>PTS '+trickValue(m)+'</div><div>LV '+level(m.id)+'/3</div></div>';
let skipOffer=null,skipSelection=0,skipWaiting=false,skipNotice='';
function dismissInitialSkip(){
 if(mode!=='skip-offer'||skipWaiting)return false;
 skipOffer=null;mode='set';skipSelection=0;send('sundance-run-skip-dismiss');show();return true;
}
function chooseInitialSkip(i){
 if(mode!=='skip-offer'||skipWaiting)return false;
 if(i===0)return dismissInitialSkip();
 if(!skipOffer?.affordable){skipNotice='You need '+skipOffer.cost+' coins.';show();return false}
 skipWaiting=true;skipNotice='Skipping…';show();send('sundance-run-skip-request');return true;
}
function initialSkipInput(k){
 if(mode!=='skip-offer')return false;
 if(skipWaiting)return true;
 if(k==='b'){dismissInitialSkip();return true}
 if(k==='up'||k==='down'){skipSelection=k==='up'?0:1;show()}
 if(k==='a')chooseInitialSkip(skipSelection);
 return true;
}
function renderInitialSkip(){
 return '<section class="panel full skip-run-panel"><div class="title">SKIP THIS RUN?</div><div class="skip-run-copy">'+esc(course.name)+'<br>Skip for '+skipOffer.cost+' coins?<br>Lose this run’s points, coins and finds.</div><div class="skip-run-options">'+['Keep riding','Skip to Bottom'].map((label,i)=>'<button type="button" class="move '+(skipSelection===i?'current':'')+'" data-skip-choice="'+i+'"'+(skipWaiting?' disabled':'')+'><span>'+(skipSelection===i?'▶':'')+'</span><span>'+label+'</span></button>').join('')+'</div><div class="textbar mini">'+esc(skipNotice||(!skipOffer.affordable?'You need '+skipOffer.cost+' coins to skip.':'↑ ↓ Choose · A Select · B Dismiss'))+'</div></section>';
}
function show(){
 updateSkiUtahReaction();
 if(mode==='avalanche'){ui.innerHTML='';relayHint();return}if(mode==='pipeline'){ui.innerHTML='';hint.textContent='Pipeline · Prepare tricks';relayHint();return}
 let m=selectedMove();let text='';
 if(mode==='skip-offer'){text=renderInitialSkip();hint.textContent='↑ ↓ Choose · A Select · B Dismiss'}
 else if(mode==='set'&&finaleRide){text='<section class="panel full"><div class="topline"><span class="title">ONE MORE RUN</span></div><div class="summary"><div class="caption"><div>Bearclaw to Ray’s Base</div><div class="mini">Ride with the whole crew.</div><div class="mini">No scores. No rush.</div></div><canvas id="avatar" width="64" height="64"></canvas></div><div class="textbar">A or B: Ride.</div></section>';hint.textContent='A / B Ride · MENU Leave'}
 else if(mode==='set'&&clinicMove){let move=get(clinicMove);text='<section class="panel full"><div class="topline"><span class="title">'+(isSkiMove(clinicMove)?'JERRY':'DANI')+'’S CLINIC</span></div><div class="summary"><div class="caption"><div>'+move.name+'</div><div class="mini">Land '+({1:'one',2:'two'}[clinicNeeded]||clinicNeeded)+'.</div><div class="mini">D-pad picks the trick.</div><div class="mini">B lands it — in the green.</div></div>'+(isSkiMove(clinicMove)?'<canvas id="avatar" width="64" height="64"></canvas>':'<img class="clinic-demo" src="'+daniPose(clinicMove)+'" alt="Dani demonstrates '+move.name+'">')+'</div><div class="textbar">'+move.desc+'</div></section>';hint.textContent='A / B Start · MENU Leave'}
 else if(mode==='set'&&sport==='ski'&&!state.learned.length){text='<section class="panel full"><div class="topline"><span class="title">SKI DESCENT</span>'+heartHUD()+'</div><div class="summary"><div class="caption"><div>'+esc(course.name)+'</div><div class="mini">'+({green:'Green · Beginner',blue:'Blue · Intermediate',black:'Black · Expert','double-black':'Double Black · Expert'}[course.difficulty]||'')+'</div><div class="mini">'+(rideIds().some(Boolean)?'Tricks ready':'No learned tricks yet')+'</div></div><canvas id="avatar" width="64" height="64"></canvas></div><div class="textbar">'+(rideIds().some(Boolean)?'Jump, pick a trick, B lands. A or B: Ride.':'Skis on! Follow the trail downhill. A or B: Ride.')+'</div></section>';hint.textContent='A / B Ride · MENU Leave'}
 else if(mode==='set'){text='<section class="panel full direction-setup"><div class="topline"><span class="title">TRICK PICKER</span><span class="mini">'+state.slots.filter(Boolean).length+'/4 SET</span></div><div class="mini setup-sub">Pick a direction to assign a trick.</div><div class="dir-cross">'+pickerSlots().map(directionTile).join('')+'<div class="dir-center"><canvas id="avatar" width="64" height="64"></canvas><span>D-PAD</span></div></div><div class="textbar mini"><span>'+(state.learned.length?'Arrows: Change':EXPLORE_HINT)+'</span><button class="action ride-now" id="rideNow" type="button">B · RIDE</button></div></section>';hint.textContent=state.learned.length?'D-pad Change a trick · B Ride':'No tricks yet · A / B Ride'}
 else if(mode==='library'){let a=libraryMoves()[libraryIndex];text='<section class="panel full direction-library"><div class="topline"><span class="title">LEARNED TRICKS</span><span class="mini">'+directionLabel(slot)+'</span></div><div class="library-preview"><span>'+a.name+'</span><canvas id="avatar" width="64" height="64"></canvas></div><div class="library-list">'+libraryMoves().map((m,i)=>row({...m,name:m.name+(unlocked(m)?state.slots.includes(m.id)?' '+trickArrows[state.slots.indexOf(m.id)]:'':' · LOCKED')},i,i===libraryIndex,unlocked(m)?'':'locked')).join('')+'</div><div class="textbar mini">'+(unlocked(a)?a.desc+' · LV '+level(a.id)+'/3':EXPLORE_HINT)+'</div></section>';hint.textContent='↑ ↓ Browse · A Assign '+trickArrows[slot]+' · B Back'}
 else if(mode==='ride'||mode==='drop'||mode==='park-approach'||mode==='park-gate'){text='<div class="hud">'+rideHUD()+'</div>';hint.textContent=mode==='park-approach'?'Turning toward Terrain Park…':mode==='park-gate'?'Terrain Park entrance':mode==='drop'?'Cliff drop · no trick':run.message||'← → Carve · A Hop · B/↓ Boost · ↑ Brake'}
 else if(mode==='fork'){const opts=forkChoice.options,arrows=forkArrows(opts.length);text='<div class="hud">'+rideHUD()+'</div><section class="panel fork-panel direct-fork"><div class="fork-title"><span>CHOOSE TRAIL</span></div>'+(forkChoice.note?'<div class="fork-note">'+esc(forkChoice.note)+'</div>':'')+opts.map((o,i)=>'<button type="button" class="fork-option direct-option" data-fork="'+i+'"><span class="hot-arrow">'+arrows[i][1]+'</span>'+(o.park?'<img alt="Terrain Park ramp" src="downhill/assets/park-kicker.png">':o.hike?'<span class="hike-icon" aria-label="Hike">↑</span>':'<img alt="'+esc(o.difficulty)+'" src="downhill/assets/difficulty-'+esc(o.difficulty)+'.png">')+'<span class="route-label">'+esc(o.label)+'</span></button>').join('')+'</section>';hint.textContent=forkChoice.note||opts.map((o,i)=>arrows[i][1]+' '+o.label).join(' · ')}
 else if(mode==='demo'){text='<div class="hud"><span>WATCH '+(isSkiMove(clinicMove)?'JERRY':'DANI')+'</span><span>'+get(clinicMove).name+'</span>'+heartHUD()+'</div>';hint.textContent='Watch '+(isSkiMove(clinicMove)?'Jerry':'Dani')+' first…'}
 else if(mode==='air'){text='<div class="hud"><span>'+(jump.feature.art==='snow-stump'?'STUMP JUMP':jump.feature.kind.toUpperCase())+'! CHOOSE TRICK</span><span>'+run.score+' PTS</span>'+heartHUD()+'</div><div class="trick-clock"><span id="clockText">TIME '+(choiceLimit()/1000).toFixed(1)+'</span><div class="clockbar"><span id="clockFill" style="width:100%"></span></div></div><div class="panel airmenu">'+'<div class="info"><div>D-PAD</div><div>YOUR TRICKS</div>'+(pickerSlots().every(pickable)?'':'<small>Gray = unavailable</small>')+'</div><div class="moves">'+pickerSlots().map(airDirectionRow).join('')+'</div></div>';hint.textContent='Direction picks · B Skip'}
 else if(mode==='perform'){text='<div class="hud"><span>'+jump.move.name+'</span><span>'+run.score+' PTS</span>'+heartHUD()+'</div>';if(jump.selectionClean){const [from,to]=landingBounds();text+='<div class="trick-clock" style="top:auto;bottom:3%;left:18%;right:18%;width:auto;text-align:center"><span id="tameDogLabel">B in green</span><div class="clockbar" style="position:relative"><i style="position:absolute;height:100%;left:'+(from*100)+'%;width:'+((to-from)*100)+'%;background:#6b9f7c"></i><i id="tameDogNeedle" style="position:absolute;height:100%;width:2px;background:#8a273e;left:0"></i></div></div>';hint.textContent='Time B in the green zone'}else hint.textContent='Too late to select!'}
 else if(mode==='rescue'){text='<div class="hud"><span>SKI PATROL RESCUE</span>'+heartHUD()+'</div>';hint.textContent=rescue?.elapsed<2.4?'Ski patrol is on the way…':rescue?.elapsed<3.2?'Easy, Blake. Let’s get you loaded.':'Taking you down the mountain…'}
 else if(mode==='finish'&&clinicMove){let n=run.landCounts[clinicMove]||0;const passed=n>=clinicNeeded;text='<section class="panel full clinic-card"><div class="title">CLINIC COMPLETE</div><div class="clinic-result">'+(isSkiMove(clinicMove)?'<canvas id="avatar" width="64" height="64"></canvas>':'<img class="clinic-demo" src="'+daniPose(clinicMove,true)+'" alt="">')+'<div><div>'+get(clinicMove).name+'</div><div class="mini">'+n+' landed</div><div class="clinic-outcome'+(passed?' good':'')+'">'+(passed?'Trick learned!':'Practice again')+'</div></div></div></section>';hint.textContent='A / B Return to '+(isSkiMove(clinicMove)?'Jerry':'Dani');if(n>=clinicNeeded)text+='<div class="clinic-confetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--x:'+(i*37%100)+'%;--delay:'+(i%6)*65+'ms;--spin:'+((i%2?1:-1)*(90+i*17))+'deg;--color:'+['#ecad42','#e56a66','#397a79','#8467ae','#f8df92'][i%5]+'"></i>').join('')+'</div>'}
 else if(mode==='finish'&&finaleRide){text='<section class="panel full"><div class="topline"><span class="title">ONE MORE RUN</span><span class="good">✓</span></div><div class="summary"><div class="caption">What a day.</div></div><div class="textbar">A / B · Meet the crew at the base</div></section>';hint.textContent='A / B Arrive at Ray’s Base'}
 else if(mode==='finish'){const unique=Object.keys(run.landCounts).length;text='<section class="panel full finish-panel"><div class="topline"><span class="title">RUN COMPLETE</span><span class="good">✓</span></div><div class="scorecard"><div><span>Trick points</span><span>+'+run.trickScore+'</span></div>'+(run.gateScore?'<div><span>Village gates</span><span>+'+run.gateScore+'</span></div>':'')+'<div><span>Speed bonus</span><span>+'+run.speedScore+'</span></div><div><span>Variety bonus</span><span>+'+run.varietyScore+'</span></div><div><span>Wipeouts</span><span>-'+run.penalties+'</span></div><div class="score-total"><span>TOTAL / BEST</span><span>'+run.score+' / '+state.best+'</span></div><div class="run-stats"><span>TIME <b>'+run.elapsed.toFixed(1)+'s</b></span><span>TOP SPEED <b>'+Math.round(run.topSpeed)+'</b></span><span>TRICKS <b>'+run.clean+'/'+run.attempts+'</b></span><span>VARIETY <b>'+unique+'/'+state.slots.length+'</b></span><span>AVOIDED <b>'+(run.seenHazards.size-run.hitHazards.size)+'/'+run.seenHazards.size+'</b></span><span>FALLS <b>'+run.falls+'</b></span><span>PEAK AIR <b>'+run.peakAir+' ft</b></span><span>HITS <b>'+run.hitHazards.size+'</b></span></div><div class="score-reward"><span>'+(run.coins?'<span style="white-space:nowrap">'+coinIcon+' +'+run.coins+'</span> ':'')+(run.sunEarned?'<span style="white-space:nowrap">'+sunIcon+' +'+run.sunEarned+'</span>':'')+'</span><span>Goal '+reward.target+'</span></div></div></section>';hint.textContent='A / B Arrive at '+({schoolApproach:'Ray’s Lift Base',midway:'Midway',jakesLower:'Jake’s Lift Base',jakesUpper:'Jake’s Upper Station',redsBase:'Red’s Lift Base',flatheadLower:'Flathead Lift Base',flatheadUpper:'Flathead Upper Station',mandanHikeBase:'Mandan Hike'}[segment?.destination?.area]||'Ray’s Lift Base')}


 if(mode==='finish'&&run?.bankPending){hint.textContent='Save pending · A / B retry';if(finaleRide)text='<section class="panel full"><div class="topline"><span class="title">SAVE PENDING</span><span class="mini">NOT SAVED</span></div><div class="summary"><div class="caption">Final ride complete.</div></div><div class="textbar">A / B · Try saving again</div></section>';else text=text.replace('RUN COMPLETE','SAVE PENDING').replace('CLINIC COMPLETE','SAVE PENDING').replace('<span class="good">✓</span>','<span class="mini">NOT SAVED</span>').replace('Trick learned!','Save to learn trick')}
 ui.innerHTML=text;
 if(mode==='library')ui.querySelector('.library-list .move.current')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 const av=$('avatar');if(av)drawSetupAvatar(av);
 ui.querySelectorAll('[data-skip-choice]').forEach(btn=>btn.onclick=()=>chooseInitialSkip(+btn.dataset.skipChoice));
 if(mode==='set'&&$('rideNow'))$('rideNow').onclick=()=>start();
 ui.querySelectorAll('[data-fork]').forEach(btn=>btn.onclick=()=>{if(!paused&&forkChoice&&performance.now()-forkChoice.opened>=FORK_GUARD_MS)chooseFork(+btn.dataset.fork)});
 ui.querySelectorAll('[data-row]').forEach(btn=>btn.onclick=()=>{let n=+btn.dataset.row;if(mode==='library'){if(libraryIndex===n)equip();else{libraryIndex=n;show()}}else if(mode==='air'){index=n;commit()}else if(mode==='set'){index=n;openLibrary()}});

}
function openLibrary(){downhillAudio('menu-confirm');slot=index;libraryIndex=Math.max(0,libraryMoves().findIndex(m=>m.id===state.slots[slot]));mode='library';show()}
function equip(){let m=libraryMoves()[libraryIndex];if(!unlocked(m))return false;downhillAudio('menu-confirm');let other=state.slots.indexOf(m.id);if(other>=0){[state.slots[other],state.slots[slot]]=[state.slots[slot],state.slots[other]]}else state.slots[slot]=m.id;save();mode='set';index=slot;show();return true}
const LAB_FEATURES=[
{y:155,kind:'jump',offset:0,width:32},{y:340,kind:'bump',offset:-12,width:29},
{y:540,kind:'cliff',offset:13,width:27},{y:735,kind:'jump',offset:0,width:34},
{y:930,kind:'bump',offset:10,width:30},{y:1115,kind:'cliff',offset:-10,width:30}];
const LAB_END=1270;
let COINS=LAB_COINS,HAZARDS=LAB_HAZARDS,FEATURES=LAB_FEATURES,END=LAB_END;
const num=(v,f,lo,hi)=>Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):f;
const grade=v=>['green','blue','black','double-black'].includes(v)?v:'green';
const bucket=v=>v==='double-black'?'black':v;
// Safety net for older/static/custom ordinary routes. A hazard's real swept
// collision radius must stay clear of the approach and full post-animation landing corridor.
function clearLandingHazards(s){
 if(s.halfpipe||/^pipeline/.test(s.id))return s;
 s.hazards=s.hazards.filter(h=>s.features.every(f=>{
  const extra=({green:0,blue:1,black:2,'double-black':3}[s.difficulty]||0),pad=h.r+3,approach=(f.art==='snow-stump'?34:f.kind==='cliff'?34:f.kind==='jump'?30:20)+extra,
   recovery=(f.art==='snow-stump'?64:f.kind==='cliff'?48:f.kind==='jump'?42:30)+extra;
  return h.y+pad<f.y-approach||h.y-pad>f.y+recovery;
 }));
 return s;
}
function markLegendaryRamps(s){if(bucket(s.difficulty)!=='black'||s.halfpipe)return s;for(const f of s.features){const level=LEGENDARY_RAMPS[f.id];if(level&&f.kind==='jump'&&f.art!=='snow-stump'&&f.y>90&&f.y<s.length-55){f.legendaryAir=level;f.width=Math.max(f.width,level===2?21:18)}}return s}
function normalizeRoute(raw){
 raw=raw||{};let id=String(raw.id||'practice-angled'),name=String(raw.name||'Practice'),difficulty=grade(raw.difficulty);
 let defs=Array.isArray(raw.segments)&&raw.segments.length?raw.segments:null;
 if(!defs)return {id,name,difficulty,preview:true,segments:[clearLandingHazards({id:'intro',name,difficulty,length:LAB_END,centerline:null,features:LAB_FEATURES,hazards:LAB_HAZARDS,coins:LAB_COINS,fork:null})],startSegment:'intro'};
 let segs=defs.map((s,i)=>{
  let len=num(s.length,LAB_END,30,100000),list=(src,fn)=>Array.isArray(src)?src.map(fn):[];
  return {id:String(s.id||'seg'+i),name:String(s.name||name),difficulty:grade(s.difficulty||difficulty),length:len,wooded:!!s.wooded,trailHalfWidth:num(s.trailHalfWidth,s.wooded?39:48,30,62),flatPatches:list(s.flatPatches,p=>({from:num(p.from,0,0,len),to:num(p.to,0,0,len),factor:num(p.factor,1,.65,1),scoot:!!p.scoot})).filter(p=>p.to>p.from),next:s.next==null?null:String(s.next),
   bend:Array.isArray(s.bend)?s.bend.filter(p=>Number.isFinite(Number(p.y))&&Number.isFinite(Number(p.x))).map(p=>({y:num(p.y,0,0,len),x:num(p.x,0,-600,600)})):null,centerline:Array.isArray(s.centerline)?s.centerline.filter(p=>Number.isFinite(Number(p.y))&&Number.isFinite(Number(p.x))).map(p=>({y:num(p.y,0,0,len),x:num(p.x,80,20,140)})).sort((a,b)=>a.y-b.y):null,
   features:list(s.features,(p,i)=>({id:String(p.id||'f'+i),y:num(p.y,0,0,len),kind:['jump','bump','cliff','rail','box'].includes(p.kind)?p.kind:'bump',offset:num(p.offset,0,-48,48),width:num(p.width,28,4,60),...(String(s.id)==='snow-stake'&&p.id==='snow-stake-stump'&&p.art==='snow-stump'&&p.kind==='jump'?{art:'snow-stump'}:{})})),
   hazards:list(s.hazards,(p,i)=>({id:String(p.id||'h'+i),y:num(p.y,0,0,len),x:num(p.x,80,18,142),kind:['tree','rock','mogul'].includes(p.kind)?p.kind:'rock',r:num(p.r,6,3,20)})),
   coins:list(s.coins,(p,i)=>({id:String(p.id||'c'+i),y:num(p.y,0,0,len),x:num(p.x,80,18,142)})),
   gates:list(s.gates,(p,i)=>({id:String(p.id||'gate'+i),art:['outlaw-saloon','outlaw-wheel','outlaw-sheriff'].includes(p.art)?p.art:null,y:num(p.y,0,0,len),offset:num(p.offset,0,-36,36)})).filter(p=>p.art),
   parkEntry:['maverick-upper','maverick-middle'].includes(String(s.id))?num(s.parkEntry??(s.id==='maverick-upper'?215:120),s.id==='maverick-upper'?215:120,30,len-30):null,halfpipe:!!s.halfpipe,mark:typeof s.mark==='string'?s.mark:null,physicalFork:s.physicalFork||null,destination:s.destination||null,arrivalOnly:!!s.arrivalOnly,scenery:list(s.scenery,p=>({art:['outlaw-grave-tall','outlaw-grave-small'].includes(p.art)?p.art:null,y:num(p.y,0,0,len),offset:num(p.offset,0,-70,70)})).filter(p=>p.art),fork:s.fork||null};
 });
 for(const s of segs){markLegendaryRamps(s);
  clearLandingHazards(s);
  if(s.physicalFork&&!(segs.some(d=>d.id===s.physicalFork.left)&&segs.some(d=>d.id===s.physicalFork.right)))s.physicalFork=null;
  // A different named trail is a signed continuation everywhere, not an invisible seam.
  // Same-name split/rejoin sections remain uninterrupted; the authored graph is unchanged.
  const next=segs.find(d=>d.id===s.next);
  const rawFork=s.fork||(!s.physicalFork&&next&&next.name!==s.name?{at:s.length,confirm:true,options:[{label:next.name,difficulty:next.difficulty,direction:'straight',target:next.id}],defaultTarget:next.id}:null);let opts=(Array.isArray(rawFork?.options)?rawFork.options:[]).filter(o=>o&&segs.some(d=>d.id===String(o.target))&&String(o.target)!==s.id).slice(0,4).map(o=>{let target=segs.find(d=>d.id===String(o.target));return {label:String(o.label||target.name),difficulty:grade(o.difficulty||target.difficulty),direction:['left','right','straight'].includes(o.direction)?o.direction:'straight',target:target.id,...(o.hike?{hike:true}:{})}});
  s.fork=opts.length?{confirm:!!rawFork.confirm,wait:!!rawFork.wait,at:num(rawFork.at,s.length,10,s.length),options:opts,defaultTarget:opts.some(o=>o.target===String(rawFork.defaultTarget))?String(rawFork.defaultTarget):(opts.find(o=>o.direction==='straight')||opts[0]).target}:null;
 }
 return {id,name,difficulty,speedScale:num(raw.speedScale,1,1,2),coinCap:num(raw.coinCap,ECONOMY[bucket(difficulty)].coinCap,0,5),goal:num(raw.goal,ECONOMY[bucket(difficulty)].target,1,10000),preview:!!raw.preview,segments:segs,startSegment:segs.some(s=>s.id===String(raw.startSegment))?String(raw.startSegment):segs[0].id};
}
/* Route-specific scripted moments. Give another trail one by adding its segment id.
   at = distance along the segment where the rider leaves the edge, fall = distance covered in the air. */
const ROUTE_EVENTS={'ridge-shaunas':{kind:'cliff-drop',at:160,fall:90}};
const routeEvent=()=>clinicMove||!segment?null:ROUTE_EVENTS[segment.id]||null;
const inCliff=y=>{const e=routeEvent();return !!e&&y>e.at+4&&y<e.at+64};
// Friends riding along jump the edge too instead of sliding down the rock.
const hopCliff=(p,y)=>{const e=routeEvent();if(e&&y>e.at&&y<e.at+68)p.y-=Math.round(Math.sin(Math.PI*(y-e.at)/68)*22);return p};
// Nothing to hit or trick off while approaching, falling or landing.
function clearEventZone(){const e=routeEvent();if(!e)return;const keep=o=>o.y<e.at-55||o.y>e.at+e.fall+20;for(const k of ['features','hazards','gates','scenery'])if(segment[k])segment[k]=segment[k].filter(keep);if(segment.coins)segment.coins=segment.coins.map(o=>o.y>=e.at-12&&o.y<=e.at+e.fall+12?{...o,y:Math.min(segment.length-20,e.at+e.fall+24)}:o)}
const DROP={air:1.5,buried:.45,pop:.45};
function maybeRouteEvent(){
 const e=routeEvent();if(!e||mode!=='ride'||!run||health<=0||run.y<e.at||run.events?.has(segment.id))return false;
 (run.events??=new Set()).add(segment.id);
 run.drop={t:0,from:run.y,to:e.at+e.fall,lane:run.x-center(run.y),speed:run.speed,landed:false};
 mode='cliff-fall';run.vx=0;run.crash=0;run.hop=null;run.forwardHop=null;run.mogulRebound=null;run.upHeldAt=null;run.message='';run.msgUntil=0;padKey=null;hint.textContent='';
 downhillAudio('far-east-scream');return true
}
function advanceRouteEvent(dt){
 const d=run.drop;if(!d)return;d.t+=dt;const f=Math.min(1,d.t/DROP.air);
 run.y=d.from+(d.to-d.from)*f;run.x=Math.max(18,Math.min(142,center(run.y)+d.lane*(1-f*.5)));
 if(!d.landed&&f>=1){d.landed=true;downhillAudio('powder-landing')}
 if(d.t>=DROP.air+DROP.buried+DROP.pop){run.drop=null;mode='ride';run.speed=Math.max(28,Math.min(d.speed,40));hint.textContent='← → Carve · A Hop · B/↓ Boost · ↑ Brake'}
}
// The rider keeps every piece of equipped gear: these are the same composed frames used for tricks.
const TUMBLE=[['ollie',1],['tailpress',2],['wipeout',3],['nollie',0],['nosepress',1],['wipeout',2],['ollie',3],['tailpress',0]];
// Soft round snow clumps (stepped pixel circles), with a blue underside so they read against snow.
function clump(x,y,r){
 const disc=(cy,color)=>{g.fillStyle=color;for(let dy=-r;dy<=r;dy++){const w=Math.round(Math.sqrt(r*r-dy*dy+r*.6));g.fillRect(x-w,cy+dy,w*2+1,1)}};
 disc(y+1,'#a9c6da');disc(y,'#ffffff')
}
function drawPuff(x,y,q){
 const fade=Math.max(0,1-q);
 for(let i=0;i<40;i++){if(i%6>fade*7)continue;const a=i*2.39996,v=.35+(i*37%11)/16,d=Math.sqrt(q)*34*v;
  clump(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d*.45-Math.sin(Math.PI*q)*24*(i%5)/5),Math.max(0,Math.round((i%4+1)*fade)))}
}
function drawMound(x,y){for(const [dx,dy,r] of [[-13,1,4],[13,1,4],[-7,-2,6],[8,-2,5],[0,-4,7],[0,2,6]])clump(x+dx,y+dy,r)}
function drawCliffRider(p){
 const t=run.drop.t;
 if(t<DROP.air){
  const f=t/DROP.air,rise=Math.round(Math.sin(Math.PI*Math.min(1,f*1.08))*9);
  const w=Math.round(12-rise/3);groundShadow('rgba(40,62,84,.22)',p.x-w/2,p.y+1,w,2);
  const [pose,turn]=t<.16?['ollie',0]:TUMBLE[Math.floor((t-.16)*11)%TUMBLE.length];
  g.save();g.translate(p.x,p.y-14-rise);g.rotate(turn*Math.PI/2);drawRider(pose,0,14);g.restore();return
 }
 const after=t-DROP.air,whole=DROP.buried+DROP.pop;
 if(after<DROP.buried){drawMound(p.x,p.y);drawPuff(p.x,p.y,after/whole);return}
 const q=Math.min(1,(after-DROP.buried)/DROP.pop),lift=Math.round(q<.65?26-q/.65*34:-8*(1-(q-.65)/.35));
 g.save();g.beginPath();g.rect(0,0,160,lift>0?p.y+1:144);g.clip();drawRider(q<.65?'ollie':'downhill',p.x,p.y+lift);g.restore();
 if(q<.7)drawMound(p.x,p.y+Math.round(q*6));drawPuff(p.x,p.y,after/whole)
}
// Snow lip, rock face and deep powder, spanning the slope so it reads as the edge of the mountain.
function drawCliff(sceneY){
 const e=routeEvent();if(!e)return;const sy=y=>Math.round(58+(y-sceneY)*.91),top=sy(e.at+10),base=sy(e.at+60);
 if(base<-24||top>160)return;
 const rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 const edge=x=>Math.round(top+Math.sin(x/29)*3+Math.sin(x/11+1)*1.5),foot=x=>Math.round(base+Math.sin(x/37+2)*4+Math.sin(x/13)*2);
 const shape=(color,points)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
 const xs=Array.from({length:21},(_,i)=>i*8);
 shape('#566b80',[...xs.map(x=>[x,edge(x)]),...xs.slice().reverse().map(x=>[x,foot(x)])]);
 // Broken rock: uneven blocks, lit from the left.
 for(let i=0,x=-6;x<166;i++){const w=9+rnd(i)*17,a=edge(x+w/2)+3+rnd(i+40)*9,b=foot(x+w/2)-rnd(i+80)*9,mid=a+(b-a)*(.35+rnd(i+120)*.3);
  shape(['#71869a','#647a8f','#7d92a5'][i%3],[[x,mid],[x+w*.3,a],[x+w*.75,a+3],[x+w*.6,b],[x+w*.1,b-4]]);
  shape('#40546a',[[x+w*.75,a+3],[x+w,mid+4],[x+w*.85,b],[x+w*.6,b]]);
  if(rnd(i+160)>.45){const ly=mid+rnd(i+200)*5;shape('#eef6fa',[[x+1,ly+2],[x+w*.3,ly-1],[x+w*.8,ly],[x+w*.7,ly+3]]);shape('#b4cfe0',[[x+1,ly+2],[x+w*.7,ly+3],[x+w*.5,ly+5]])}
  x+=w*(.7+rnd(i+240)*.3)}
 // Overhanging snow lip with a few icicles, then the powder drifted against the foot.
 for(let x=0;x<160;x+=2){const a=edge(x),hang=Math.round(3+Math.sin(x/7)*1.5+rnd(x)*1.5);
  g.fillStyle='#ffffff';g.fillRect(x,a-5,2,5+hang);g.fillStyle='#b9d4e4';g.fillRect(x,a+hang,2,2);
  if(rnd(x+9)>.88){g.fillStyle='#dcecf6';g.fillRect(x,a+hang+2,1,2+Math.round(rnd(x+3)*5))}}
 for(let i=0;i<19;i++)clump(Math.round(i*9+rnd(i+300)*5-4),foot(i*9)+1,3+Math.round(rnd(i+340)*3));
 g.fillStyle='#ffffff';for(let x=0;x<160;x+=2)g.fillRect(x,foot(x)+1,2,8);
 g.fillStyle='#d9e8ef';for(let i=0;i<22;i++){const x=(i*47)%160;g.fillRect(x,foot(x)+12+(i*13)%20,5,1)}
}
// Halfway point of a run with Ollie: distance ridden so far against what is left on the default line.
let ollieTag=false;
function ollieRunAhead(s,seen=new Set()){if(!s||seen.has(s.id))return 0;seen.add(s.id);const id=s.next||s.fork?.defaultTarget||s.fork?.options?.[0]?.target||s.physicalFork?.left;return (s.length||0)+ollieRunAhead(segments.find(q=>q.id===id),seen)}
function maybeOllieHalfway(){if(!ollieTag||!run||!segment||mode!=='ride'||run.paid)return false;const done=(run.ollieRidden||0)+run.y,left=ollieRunAhead(segment)-run.y;if(done<left)return false;ollieTag=false;send('sundance-ollie-halfway');return true}
function setSegment(id){
 if(run&&segment)run.ollieRidden=(run.ollieRidden||0)+Math.max(0,Math.min(run.y,segment.length));segment=segments.find(s=>s.id===id);if(!segment)return false;
 clearEventZone();
 END=segment.length;FEATURES=segment.features;COINS=segment.coins;HAZARDS=segment.hazards;
 if(run){run.forwardHop=null;run.mogulRebound=null;run.routeNames.push(segment.name);run.visited.add(segment.id);syncCalebSegment();send('sundance-run-segment',{segmentId:segment.id})}return true
}
function calebCanReach(id){const seen=new Set();const walk=k=>{if(!k||seen.has(k))return false;seen.add(k);const s=segments.find(q=>q.id===k);if(!s)return false;if(k===calebRunTrail)return true;return [s.next,...(s.fork?.options||[]).map(o=>o.target),s.physicalFork?.left,s.physicalFork?.right].some(walk)};return walk(id)}
function syncCalebSegment(){if(!calebRunTrail||!run||!segment)return;if(segment.id===calebRunTrail){if(!calebJoined)send('sundance-caleb-joined',{segmentId:segment.id});calebJoined=true;calebRunFollowing=true;calebRiderPos=null}else if(!calebJoined&&!calebCanReach(segment.id)){calebRunFollowing=false;calebRiderPos=null;if(!calebWaitingSent){calebWaitingSent=true;send('sundance-caleb-waiting',{segmentId:segment.id})}}}
function drawCalebRider(sceneY){if(!calebRunTrail||!run||!segment||!['ride','air','perform','fork','drop','cliff-fall'].includes(mode)||!(calebJoined||calebRunFollowing)||!calebRiderArt.complete||!calebRiderArt.naturalWidth)return;const expert=calebJoined&&segment.id===calebRunTrail;const y=expert?Math.min(segment.length,run.y+21+Math.sin(run.elapsed*1.8)*5):run.y-20,c=center(Math.max(0,y));const side=calebRiderPos?.side&&Math.abs(run.x-c)<12?calebRiderPos.side:run.x<c?1:-1;const x=expert?Math.max(20,Math.min(140,c+(segment.id==='jamies'?17:19)*Math.cos(Math.PI*(y-30)/(segment.id==='jamies'?24:25)))):Math.min(140,Math.max(20,c+side*28+Math.sin(run.elapsed*1.9)*4));if(!calebRiderPos||calebRiderPos.segment!==segment.id||expert)calebRiderPos={segment:segment.id,x,y,side};else{calebRiderPos.side=side;calebRiderPos.x+=Math.max(-2,Math.min(2,(x-calebRiderPos.x)*.14));calebRiderPos.y+=(y-calebRiderPos.y)*.20}const p=hopCliff(project(calebRiderPos.x,calebRiderPos.y,sceneY),calebRiderPos.y),h=29,w=Math.round(h*calebRiderArt.naturalWidth/calebRiderArt.naturalHeight);groundShadow('#91afc0',p.x-9,p.y+1,18,2);g.save();g.translate(p.x,p.y);g.rotate(Math.sin(run.elapsed*1.9)*.09);sprite(calebRiderArt,-w/2,-h,w,h);g.restore()}
function keyFor(id){return segment.id+':'+id}
function travelTo(id){const target=segments.find(s=>s.id===id);if(!target||run.visited.has(id))return false;if(pipelineEnabled&&!clinicMove&&(sport==='snowboard'||rideIds().some(Boolean))&&!run.pipeDone&&target.name==='Pipeline'){if(beginPipe(target))return true}
 // Everyone keeps their line through the join: Blake stays as far off center as before, and riders keep their place beside Blake.
 const from={y:run.y,off:run.x-center(run.y)},beside=q=>project(q.x,q.y,run.y).x-project(run.x,run.y,run.y).x,riders=[...new Set([rjCompanion,ollieCompanion,camCompanion,calebRiderPos])].filter(Boolean).map(q=>({q,side:beside(q)}));setSegment(id);const reach=segment.trailHalfWidth-12;
 run.x=center(0)+Math.max(-reach,Math.min(reach,from.off));run.y=0;
 for(const {q,side} of riders){q.y+=run.y-from.y;q.x+=side-beside(q);q.segment=segment.id}
 return true}
// Avalanche is an authored automatic encounter in the existing downhill
// screen, no quest popup and no separate payout. Repeat every new run.
const AVALANCHE_TRAILS=new Set(['wonderboy','shaunas','freddies']);
function avalanchePost(type,data={}){const p=avalancheSession;p?.frame?.contentWindow?.postMessage({type,session:p.id,...data},location.origin)}
function maybeAvalanche(){
 if(!avalancheEnabled||clinicMove||!run||mode!=='ride'||health<=0||run.paid||!AVALANCHE_TRAILS.has(segment?.id)||run.y<END-20||run.avalancheSeen?.has(segment.id))return false;
 run.avalancheSeen??=new Set();run.avalancheSeen.add(segment.id);run.forwardHop=null;run.upHeldAt=null;run.vx=0;
 const frame=document.createElement('iframe');frame.className='pipeline-frame avalanche-frame';frame.title='Avalanche Escape';frame.style&&(frame.style.visibility='hidden');frame.src='avalanche-lab/?embedded=1&v=346';
 const id=runId+'-avalanche-'+segment.id;avalancheSession={frame,id,segment:segment.id,ready:false,done:false,wait:0};
 mode='avalanche';send('sundance-run-activity',{activity:'avalanche'});window.SundanceAudio?.scene?.('avalanche');held.clear();padKey=null;forkChoice=null;ui.innerHTML='';hint.textContent='The slope begins to shake…';relayHint();
 // Set mode and session before appending; the child handshake may arrive fast.
 document.getElementById('screen').append(frame);return true;
}
function handleAvalancheEvent(e){
 const p=avalancheSession,m=e.data;if(!p||p.done||mode!=='avalanche'||e.source!==p.frame.contentWindow||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-avalanche-ready'&&!p.ready){p.ready=true;if(p.frame.style)p.frame.style.visibility='visible';avalanchePost('sundance-avalanche-init',{equipment:{...eq},sport,segment:p.segment,paused});return}
 if(!p.ready||m.session!==p.id)return;
 if(m.type==='sundance-avalanche-hint'&&typeof m.text==='string'){hint.textContent=m.text.slice(0,120);relayHint();return}
 if(m.type!=='sundance-avalanche-complete'||m.won!==true||m.progress!==1080||!Number.isFinite(m.time)||m.time<=0||m.time>1800||!Number.isInteger(m.hearts)||m.hearts<1||m.hearts>3||segment?.id!==p.segment||!run.avalancheSeen.has(p.segment))return;
 p.done=true;p.frame.remove();avalancheSession=null;run.elapsed+=m.time;run.forwardHop=null;run.vx=0;run.speed=Math.max(22,Math.min(run.speed,42));held.clear();padKey=null;mode='ride';send('sundance-run-activity',{activity:''});last=performance.now();downhillAudioScene();show();tell('Phew! You survived!');relayHint();
}
const pipeOrder=['pipeline-upper','pipeline-jamies-merge','pipeline-sting-merge','pipeline-jango-merge','pipeline-wonderboy-merge','pipeline-vertigo-merge','pipeline-approach'];
function pipePost(type,data={}){pipeSession?.frame?.contentWindow?.postMessage({type,...data},location.origin)}
function beginPipe(target){
 let chain=[],cur=target;while(cur&&cur.name==='Pipeline'&&!chain.includes(cur.id)){chain.push(cur.id);cur=segments.find(s=>s.id===cur.next)}
 if(!cur||!chain.length)return false;
 const frame=document.createElement('iframe');frame.className='pipeline-frame';frame.title='Pipeline';frame.src='pipeline/?embedded=1&v=346';document.getElementById('screen').append(frame);
 pipeSession={frame,entry:target.id,chain,resume:cur.id,ready:false,finished:false,healthAtEntry:health};mode='pipeline';send('sundance-run-activity',{activity:'pipeline'});held.clear();padKey=null;forkChoice=null;ui.innerHTML='';hint.textContent='Pipeline · Prepare tricks';relayHint();return true
}
function pipeArt(){let frames={};for(let pose of [...ACTIONS,'tamedog-pop','tamedog-invert','tamedog-land','penguinslide','tripod','back360','spin2160','indy','front180','helicopter','indy']){try{const im=pose==='tripod'?dressedTripod(true):pose==='penguinslide'?dressedTameDog('penguin'):pose.startsWith('tamedog-')?dressedTameDog(pose.slice(8)):dressedSpin(pose)||dressedAction(pose);if(!im||!(im.naturalWidth||im.width))continue;const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;c.getContext('2d').drawImage(im,0,0);frames[pose]=c.toDataURL()}catch{}}return frames}
function handlePipeEvent(e){
 const p=pipeSession,m=e.data;if(!p||e.source!==p.frame.contentWindow||e.origin!==location.origin||!m||typeof m!=='object')return;
 if(m.type==='sundance-pipeline-ready'&&!p.ready){p.ready=true;const idx=Math.max(0,pipeOrder.indexOf(p.entry));pipePost('sundance-pipeline-init',{sport,equipment:eq,skiFrames:sport==='ski'?globalThis.SundanceSkiTricks?.frames(eq):null,crew:crewRiders,ipod:tomIpod,slots:[...state.slots],landings:{...state.landings},basePoints:{...run.basePoints},landCounts:{...run.landCounts},gear:{pack:packReady,trick:gearStats.trick,airScore:gearStats.airScore,landing:gearStats.landing},learned:state.learned.filter(id=>id!=='tamedog'||!tamedogLocked),brettChallengeActive,tamedogLocked,health,offset:Math.round(idx/pipeOrder.length*4660),coinAllowance:Math.max(0,reward.coinCap-run.coins),best:state.pipelineBest[p.entry]||0,legacyBest:state.legacyPipelineBest?.[p.entry]||0,companionCaleb:calebJoined,companionRJ:!!rjCompanion,companionOllie:!!ollieCompanion,companionCam:!!camCompanion&&!brettRiding&&!kelsieRiding,companionBrett:!!camCompanion&&brettRiding,companionKelsie:!!camCompanion&&kelsieRiding,frames:pipeArt()});if(paused)pipePost('sundance-pipeline-pause',{paused:true});return}
 if(!p.ready||p.finished)return;
 if(m.type==='sundance-pipeline-ipod'){if(tomIpod){tomIpod=false;send('sundance-run-ipod')}return}
 if(m.type==='sundance-pipeline-brett-tamedog'){
  if(!brettChallengeActive||tamedogLocked||clinicMove||!run||run.paid||!state.learned.includes('tamedog')||m.move!=='tamedog'||!['landed','failed'].includes(m.outcome)||!pipeOrder.includes(p.entry)||!p.chain.includes(p.entry)||!segments.some(s=>s.id===p.entry&&s.name==='Pipeline'))return;
  brettChallengeActive=false;if(m.outcome==='failed')tamedogLocked=true;
  send('sundance-brett-tamedog',{source:'pipeline',move:'tamedog',outcome:m.outcome,segmentId:p.entry,kind:'jump'});return;
 }

 if(m.type==='sundance-pipeline-hint'&&typeof m.text==='string'){hint.textContent=m.text.slice(0,140);relayHint();return}
 if(m.type==='sundance-pipeline-pack'){if(packReady)usePack();return}  if(m.type==='sundance-pipeline-health'&&Number.isInteger(m.health)&&m.health>=0&&m.health<=health){health=m.health;send('sundance:health',{health});return}
 if(m.type==='sundance-pipeline-quit'&&health>0){p.finished=true;p.frame.remove();pipeSession=null;exitRun();return}
 if(m.type==='sundance-pipeline-rescue'&&health===0&&m.previousHealth===0&&m.health===5){p.finished=true;p.frame.remove();pipeSession=null;rjCompanion=null;ollieCompanion=null;camCompanion=null;camCompanionEnabled=false;health=5;exitSent=true;mode='exit';send('sundance:patrol-rescue',{health:5,previousHealth:0,routeId:course.id,clinicMove});return}
 if(m.type!=='sundance-pipeline-complete'||health<=0||m.health!==health||!Number.isInteger(m.coins)||m.coins<0||m.coins>Math.min(3,reward.coinCap-run.coins)||!Number.isFinite(m.score)||m.score<0||m.score>100000||!Number.isFinite(m.time)||m.time<=0||m.time>3600)return;
 p.finished=true;run.pipeDone=true;if(Array.isArray(m.slots)&&m.slots.length===4&&new Set(m.slots.filter(Boolean)).size===m.slots.filter(Boolean).length&&m.slots.every(id=>id===null||state.learned.includes(id)&&!(id==='tamedog'&&tamedogLocked)))state.slots=cleanProgress({...state,slots:m.slots}).slots;run.coins+=m.coins;run.elapsed+=m.time;const pipeBefore=run.trickScore,limit=Math.min(64,Math.floor(m.time/1.0)+1);let pipeLanded=0;
 for(const id of ['ollie','nosepress','tailpress','tamedog','penguinslide','tripod','back360','spin2160','indy','front180','helicopter','cattrackflap','quadcork1800grab','laidoutwildcat','fullmoon','spreadeagle','mutegrab','ski360']){if(!state.learned.includes(id)||id==='tamedog'&&tamedogLocked)continue;const n=Math.max(0,Math.min(limit-pipeLanded,Math.floor(Number(m.landCounts?.[id])||0)));for(let i=0;i<n;i++){pipeLanded++;run.trickScore+=trickValue(get(id));run.landCounts[id]=(run.landCounts[id]||0)+1;run.clean++;run.attempts++;state.landings[id]=(state.landings[id]||0)+1;state.total++}}
 const pipeCore=run.trickScore-pipeBefore;state.pipelineBest[p.entry]=Math.max(state.pipelineBest[p.entry]||0,Math.min(Math.floor(m.score),pipeCore+pipeLanded*44));
  const falls=Math.max(0,Math.min(4,Math.floor(Number(m.falls)||0)));run.falls+=falls;run.attempts+=falls;run.penalties+=falls*10;
 for(const id of p.chain){run.visited.add(id)}run.routeNames.push('Pipeline');updateScore();
 p.frame.remove();pipeSession=null;mode='ride';downhillAudioScene();setSegment(p.resume);run.x=center(0);run.y=0;run.vx=0;run.speed=26;held.clear();padKey=null;show();tell('Continuing on '+segment.name);
}
// A real Maverick segment can offer this stop regardless of the originating trail. The ordinary slope
// never takes a park branch or forces rails onto Blake.
// The Baby Park exit is a distinct optional fork, after Rollers' last hazard.
let babyParkEnabled=false;
function maybeBabyPark(oldY,newY,now){
 if(!babyParkEnabled||mode!=='ride'||clinicMove||finaleRide||segment?.id!=='rollers'||run.babyOffered||newY<250)return false;
 run.babyOffered=true;run.y=250;run.forwardHop=null;
 return openFork({babyJunction:true,note:'Beginner terrain for new snowboarders practicing their bunny hops.',options:[{label:'Rollers',difficulty:segment.difficulty,direction:'straight',target:'baby-continue'},{label:'Baby Park',difficulty:'green',direction:'right',target:'baby-enter',park:true}]},now);
}
function chooseBabyFork(opt){
 if(!run?.babyOffered||segment?.id!=='rollers')return false;
 forkChoice=null;index=0;held.clear();padKey=null;run.upHeldAt=null;mode='ride';show();
 if(opt.target==='baby-enter'){run.babyGateWaiting=true;pauseRun(true);send('sundance-baby-park',{segmentId:'rollers',gate:true});return true}
 run.y=250.1;tell('Continuing on Rollers');return true
}
function maybeParkEntry(oldY,newY,now){
 if(mode!=='ride'||clinicMove||(sport!=='snowboard'&&!rideIds().some(Boolean))||parkBypass||!Number.isFinite(segment.parkEntry)||newY<segment.parkEntry||run.parkOffered)return false;
 run.y=segment.parkEntry;run.forwardHop=null;run.parkOffered=true;run.parkSegment=segment.id;
 run.parkJunction={y:run.y,x:run.x,speed:run.speed,gate:run.y+126,duration:2.8,gateCenter:Math.max(78,Math.min(96,center(run.y)+18))};
 return openFork({parkJunction:true,options:[{label:'Maverick',difficulty:'blue',direction:'straight',target:'park-continue'},{label:'Terrain Park',difficulty:'blue',direction:'right',target:'park-enter',park:true}]},now);
}
function chooseParkFork(opt){
 const p=run.parkJunction;if(!p)return false;
 forkChoice=null;index=0;held.clear();padKey=null;run.upHeldAt=null;
 if(opt.target==='park-enter'){
  run.parkApproach={...p,elapsed:0,sideOffset:0};mode='park-approach';run.speed=30;run.vx=0;show();return true;
 }
 run.y=p.y+.1;run.x=p.x;run.speed=p.speed;run.parkJunction=null;mode='ride';show();tell('Continuing on Maverick');return true;
}
function advanceParkApproach(dt,t){
 const p=run.parkApproach;if(!p)return;
 p.elapsed=Math.min(p.duration,p.elapsed+dt);const f=p.elapsed/p.duration,curve=f*f*(3-2*f),old=run.x;
 const steer=Number(held.has('right'))-Number(held.has('left'));
 p.sideOffset=Math.max(-5,Math.min(5,p.sideOffset+steer*dt*26));
 run.y=p.y+(p.gate-p.y)*f;run.x=Math.max(18,Math.min(142,p.x+(p.gateCenter-6-p.x)*curve+p.sideOffset*Math.sin(Math.PI*f)));run.vx=(run.x-old)/Math.max(dt,.01);run.speed=(p.gate-p.y)/p.duration;
 if(f>=1){run.x=p.gateCenter-6;run.y=p.gate;run.speed=0;run.vx=0;run.parkGateWaiting=true;mode='park-gate';held.clear();show();
  snow(run.y);const q=project(run.x,run.y,run.y);drawRider('brake',q.x,q.y);pauseRun(true,t);send('sundance-maverick-park',{segmentId:segment.id,gate:true});
 }
}
function resumeParkEntry(m){
 if(!run?.parkOffered||!run.parkGateWaiting||run.parkResumed||!paused||segment.id!==run.parkSegment)return false;
 run.parkResumed=true;const approach=run.parkApproach;run.y=approach.y+.1;run.x=Math.max(18,Math.min(142,center(run.y)-9));run.parkGateWaiting=false;run.parkApproach=null;run.parkJunction=null;mode='ride';health=Math.max(0,Math.min(5,Number(m.health)||0));
 // Park line rewards are banked by the parent; fold mastery into this running
 // progress snapshot without paying the park's coins or points twice.
 if(m.tamedogEarned===true){tamedogLocked=false;if(!state.learned.includes('tamedog')){state.learned.push('tamedog');const free=state.slots.indexOf(null);if(free>=0)state.slots[free]='tamedog'}}
 if(Array.isArray(m.slots)&&m.slots.length===4&&new Set(m.slots.filter(Boolean)).size===m.slots.filter(Boolean).length&&m.slots.every(id=>id===null||state.learned.includes(id)&&!(id==='tamedog'&&tamedogLocked)))state.slots=arrangeSlots(m.slots,state.learned);
 for(const mv of [...MOVES,...SKI_MOVES]){const n=Math.max(0,Math.min(200,Math.floor(Number(m.landings?.[mv.id])||0)));if(n&&(state.learned.includes(mv.id)||mv.id==='tamedog')){state.landings[mv.id]=(state.landings[mv.id]||0)+n;state.total+=n}}
 brettRiding=!!m.companionBrett;kelsieRiding=!!m.companionKelsie&&!brettRiding;
 if(brettRiding||kelsieRiding){camCompanionEnabled=true;camCompanion={segment:segment.id,x:Math.min(137,run.x+17),y:run.y-15,side:1};}
 else if(!m.companionCam){camCompanionEnabled=false;camCompanion=null}
 if(m.visited){run.vx=0;run.speed=22;downhillAudioScene()}pauseRun(false);show();tell('Continuing down Maverick');return true;
}
// Set from the parent only while Ollie is riding along: black and double black are refused.
let ollieLines=null,ollieSaid=0,ollieRefusalPending=null,ollieRefusalSeq=0,aubinRefusesBlack=false;
const tooHard=d=>(!!ollieLines||aubinRefusesBlack)&&/black/.test(d||'');
function ollieSays(grade){return grade==='double-black'?ollieLines[ollieLines.length-1]:ollieLines[ollieSaid++%(ollieLines.length-1)]}
// Top to bottom runs left to right down the mountain: ← is always the top trail and → the bottom one. ↓ takes the middle of three. Sole continuations ride through automatically.
const FORK_SIDE={left:0,straight:1,right:2},forkArrows=n=>n===1?[['down','↓']]:n>2?[['left','←'],['down','↓'],['right','→']]:[['left','←'],['right','→']];
const inForkOrder=opts=>[...opts].sort((a,b)=>FORK_SIDE[a.direction]-FORK_SIDE[b.direction]).slice(0,3);
// A press right as the sign appears is still steering, so it never picks a trail.
const FORK_GUARD_MS=250;
// Do not reinterpret a held steering/trick input as a fresh fork selection.
const forkBlocked=new Set();
function requestOllieRefusal(opt,options){if(!tooHard(opt?.difficulty)||ollieRefusalPending)return false;
 const safe=options.filter(o=>!tooHard(o.difficulty));if(typeof parent!=='object'||parent===window){if(safe.length){forkChoice.note=ollieLines?ollieSays(opt.difficulty):'Aubin: That’s above my level.';show();return false}exitRun();return false}
 const request=++ollieRefusalSeq;const who=ollieLines?'ollie':'aubin';ollieRefusalPending={request,segment:segment.id,target:opt.target,who};held.clear();padKey=null;pauseRun(true);send(who==='ollie'?'sundance-ollie-refusal':'sundance-aubin-refusal',{request,segmentId:segment.id,target:opt.target,grade:opt.difficulty,hasSafe:safe.length>0});return true;
}
function resolveOllieRefusal(m){const p=ollieRefusalPending;if(!p||m.request!==p.request||m.target!==p.target||segment.id!==p.segment||mode!=='fork'||m.type!==(p.who==='aubin'?'sundance-aubin-refusal-result':'sundance-ollie-refusal-result'))return false;ollieRefusalPending=null;if(m.leave===true){if(p.who==='aubin'){aubinRefusesBlack=false;crewRiders=crewRiders.filter(x=>x!=='aubin')}else{ollieLines=null;ollieTag=false;ollieCompanionEnabled=false;ollieCompanion=null;crewRiders=crewRiders.filter(x=>x!=='ollie')}pauseRun(false);const opt=forkChoice.options.find(o=>o.target===p.target);if(opt&&tooHard(opt.difficulty))return requestOllieRefusal(opt,forkChoice.options);return followTrail(p.target)}pauseRun(false);show();return true}
function openFork(choice,now){forkChoice={...choice,opened:now};mode='fork';index=0;for(const k of held)forkBlocked.add(k);held.clear();padKey=null;padRepeatAt=Infinity;run.vx=0;show();return true}
function followTrail(id,continuous=false){
 if(!travelTo(id))return false;
 if(mode==='pipeline'){forkChoice=null;return true}
 mode='ride';index=0;forkChoice=null;if(!continuous){held.clear();padKey=null}if(segment.arrivalOnly){finish();return true}show();tell('Continuing on '+segment.name);return true;
}
function maybeFork(oldY,newY,now){
 if(mode!=='ride')return false;
 if(segment.physicalFork&&newY>=segment.physicalFork.at&&!run.forks.has(segment.id)){
  const f=segment.physicalFork;
  const opts=[['left',f.left],['right',f.right]].filter(([,target])=>!run.visited.has(target)).map(([direction,target])=>{const s=segments.find(q=>q.id===target);return {target,direction,label:s.name,difficulty:s.difficulty}});
  if(!opts.length)return false;
  if(opts.length>1&&opts[0].label===opts[1].label)for(const opt of opts)opt.label+=' ('+opt.direction+')';
  run.y=f.at;run.forwardHop=null;run.forks.add(segment.id);
  return advanceTrailOptions(opts,now);
 }
 if(!segment.fork)return false;
 let f=segment.fork,opts=f.options.filter(o=>!run.visited.has(o.target));
 if(newY<f.at||run.forks.has(segment.id)||!opts.length)return false;
 run.y=f.at;run.forwardHop=null;run.forks.add(segment.id);
 // A sign announcing the next trail is not a decision. Continue along the
 // sole available route without dropping the rider's steering or momentum.
 return advanceTrailOptions(opts,now);
}
function advanceTrailOptions(opts,now){
 const unique=[...new Map(opts.map(o=>[o.target,o])).values()];
 if(unique.length===1){
  const opt=unique[0];
  // A companion's refusal is a meaningful decision, not a trail menu.
  if(!tooHard(opt.difficulty)||finaleRide||clinicMove)return followTrail(opt.target,true);
  openFork({options:unique},now);requestOllieRefusal(opt,unique);return true;
 }
 return openFork({options:inForkOrder(unique)},now);
}
function chooseFork(i){
 if(mode!=='fork'||!forkChoice||paused||ollieRefusalPending)return false;const opt=forkChoice.options[i];if(!opt)return false;
 if(forkChoice.parkJunction)return chooseParkFork(opt);
 if(forkChoice.babyJunction)return chooseBabyFork(opt);
 // She stays put: say so and let him pick again.
 if(tooHard(opt.difficulty)){requestOllieRefusal(opt,forkChoice.options);return false}
 return followTrail(opt.target);
}
function start(){forkBlocked.clear();if(finaleRide&&typeof FinaleRide!=='undefined')FinaleRide.reset();finishJump.streak=0;downhillAudioScene();downhillAudio('menu-confirm');send('sundance-run-start');run=null;rescue=null;rjCompanion=null;setSegment(course.startSegment);run={x:80,y:0,vx:0,speed:sport==='ski'&&eq.ski_poles?28:22,score:0,elapsed:0,trickScore:0,gateScore:0,passedGates:new Set(),gateCrossings:new Set(),speedScore:0,varietyScore:0,basePoints:Object.fromEntries(state.learned.map(id=>[id,points(get(id))])),landCounts:{},attempts:0,peakAir:0,topSpeed:sport==='ski'&&eq.ski_poles?28:22,penalties:0,falls:0,clean:0,coins:0,sunEarned:0,paid:false,collected:new Set(),coinPassed:new Set(),completedFeatures:new Set(),upHeldAt:null,hop:null,forwardHop:null,hitHazards:new Set(),seenHazards:new Set(),visited:new Set([segment.id]),forks:new Set(),routeNames:[segment.name],message:'',msgUntil:0,used:new Set(),crash:0};jump=null;mode='ride';syncCalebSegment();ollieCompanion=ollieCompanionEnabled&&!clinicMove?{segment:segment.id,x:Math.max(25,center(0)-14),y:-18,direction:-1}:null;camCompanion=camCompanionEnabled&&!clinicMove?{segment:segment.id,x:Math.min(137,center(0)+30),y:-15,side:1}:null;index=0;held.clear();padKey=null;show();if(health===0)startRescue()}
function updateScore(){run.varietyScore=varietyBonus();run.score=Math.max(0,run.trickScore+run.gateScore+run.varietyScore-run.penalties)}
function wipeout(kind){if(finaleRide)return false;if(!run||run.crash>0||mode==='rescue'||run.paid)return false;run.forwardHop=null;run.flapUntil=0;downhillAudio('crash');const soft=sport==='ski'&&kind==='mogul'?.6:1,loss=Math.round(CRASH_PENALTIES[kind]*gearStats.penalty*soft);run.penalties+=loss;run.falls++;run.speed=Math.min(12,run.speed*.25);run.vx=0;run.crash=Math.round((kind==='mogul'?650:1100)*gearStats.recovery*soft);updateScore();tell('Wipeout! -'+loss+' pts');if(!clinicMove){if(packReady&&health<=1){usePack();tell('Avalanche pack saved your last heart!')}else health=Math.max(0,health-1);send('sundance:health',{health});if(health===0)startRescue()}return true;}
function tell(s){run.message=s;run.msgUntil=performance.now()+2000;hint.textContent=s}
function enterFeature(f,now=performance.now()){if(mode!=='ride'||run.crash>0||run.used.has(keyFor(f.id||f.y))||(!clinicMove&&!featureHasMove(f)))return false;run.used.add(keyFor(f.id||f.y));run.forwardHop=null;downhillAudio('jump');run.upHeldAt=null;jump={feature:f,opened:now,peak:peakHeight(f,run.speed)};mode=clinicMove?'demo':'air';index=clinicMove?0:Math.max(0,pickerSlots().findIndex(pickable));run.vx=0;padRepeatAt=Infinity;held.clear();if(clinicMove)jump.demoStarted=now;show();return true}
const stumpEnd=f=>f.y+38;
function settleStump(f){const old=run.y;run.y=Math.max(run.y,stumpEnd(f));run.x=Math.max(18,Math.min(142,run.x+center(run.y)-center(old)));run.vx=0}
function beginStumpDrop(f){run.used.add(keyFor(f.id||f.y));run.forwardHop=null;run.stumpDrop={feature:f,from:run.y,to:stumpEnd(f),elapsed:0,duration:.72,peak:peakHeight(f,run.speed)};run.upHeldAt=null;run.vx=0;jump=null;mode='drop';held.clear();show();return true}
function advanceStumpDrop(dt){const d=run.stumpDrop;if(!d)return;d.elapsed=Math.min(d.duration,d.elapsed+dt);const old=run.y;run.y=d.from+(d.to-d.from)*d.elapsed/d.duration;run.x=Math.max(18,Math.min(142,run.x+center(run.y)-center(old)));if(d.elapsed>=d.duration){run.stumpDrop=null;mode='ride';show();tell('Back on the snow.')}}
function checkFeature(oldY,newY,now=performance.now(),oldX=run.x){
 for(const f of FEATURES){
  if(run.used.has(keyFor(f.id||f.y))||!(oldY<f.y-5&&newY>=f.y-5))continue;
  const across=Math.abs(oldX+(run.x-oldX)*Math.max(0,Math.min(1,(f.y-5-oldY)/Math.max(.001,newY-oldY)))-(center(f.y)+f.offset))<=f.width;
  if(across&&(sport!=='ski'||clinicMove||rideIds().some(Boolean))&&run.crash<=0){
   if(clinicMove||featureHasMove(f)){run.y=f.y-5;return enterFeature(f,now)}
   if(f.art==='snow-stump'){run.y=f.y-5;return beginStumpDrop(f)}
  }
  run.used.add(keyFor(f.id||f.y));
 }
 return false;
}
const TAME_DOG_MS=1580,TAME_DOG_FROM=.76,TAME_DOG_TO=.91;
function tameDogPerform(q=jump){return q?.move?.id==='tamedog'&&q.selectionClean===true}
function penguinPerform(q=jump){return q?.move?.id==='penguinslide'&&q.selectionClean===true}
const PENGUIN_MS=1350;
// All regular-run tricks use the same timed B landing (or recovery for a slide).
// Keep the pre-existing special animation durations and use the actual segment grade.
function landingBounds(q=jump){
 // A first clinic teaches a deliberate B tap, not a full-second hold.
 if(clinicMove){const ms={ollie:450,front180:370,tailpress:320}[clinicMove]||SKI_MOVES.find(m=>m.id===clinicMove)?.land||370,half=ms/(performDuration(q)*2);return [.79-half,.79+half];}
 const grade=segment?.difficulty||course.difficulty;
 const scale=grade==='double-black'?.56:bucket(grade)==='black'?.68:grade==='blue'?.82:1;
 const easy=Math.max(0,Math.min(1,(q.move.window-1)/.85));
 let center=.79,width=.16+.26*easy;
 if(tameDogPerform(q)){center=(TAME_DOG_FROM+TAME_DOG_TO)/2;width=TAME_DOG_TO-TAME_DOG_FROM}
 if(penguinPerform(q)){center=.77;width=.32}
 if(q.move.id==='spin2160'){center=.85;width=.095}if(q.move.id==='quadcork1800grab'){center=.85;width=.105}if(q.move.id==='laidoutwildcat'){center=.81;width=.16}
 // Mastery and upgraded bindings confer a modest timing advantage, not automatic success.
 width=width*scale+Math.max(0,level(q.move.id)-1)*.015+gearStats.landing/performDuration(q);
 return [Math.max(.30,center-width/2),Math.min(.98,center+width/2)];
}
function performDuration(q=jump){return !q?.selectionClean?620:clinicMove?1250:tameDogPerform(q)?TAME_DOG_MS:penguinPerform(q)?PENGUIN_MS:q?.move?.id==='quadcork1800grab'?2350:q?.move?.id==='laidoutwildcat'?1480:q?.move?.id==='fullmoon'?1100:q?.move?.id==='spin2160'?3200:TRICK_ACTION_MS}
function landingProgress(t=performance.now()){return Math.max(0,Math.min(1,(t-jump.at)/performDuration()))}
function penguinProgress(t=performance.now()){return Math.max(0,Math.min(1,(t-jump.at)/PENGUIN_MS))}
function tameDogProgress(t=performance.now()){return Math.max(0,Math.min(1,(t-jump.at)/TAME_DOG_MS))}
function landTrick(t=performance.now()){
 if(mode!=='perform'||!jump.selectionClean||jump.landed)return false;
 const p=landingProgress(t),[from,to]=landingBounds();
 if(p<from||p>to){jump.clean=false;finishJump();return false}
 jump.landed=true;jump.clean=true;hint.textContent=(penguinPerform()||jump.move.id==='tripod')?'Recovery set!':'Landing set!';return true
}
// Special-trick and animation callers share the same landing validation.
function penguinBounds(){return landingBounds()}
function landPenguin(t=performance.now()){return penguinPerform()&&landTrick(t)}
function landTameDog(t=performance.now()){return tameDogPerform()&&landTrick(t)}
function commit(now=performance.now()){if(mode!=='air')return false;let m=selectedMove();if(!pickable(m.id))return false;const clean=now-jump.opened<=choiceLimit();jump={...jump,peak:clean&&m.id==='spin2160'?Math.round(jump.peak*1.7):jump.peak,move:m,at:now,attempted:true,selectionClean:clean,landed:false,clean:false,value:trickValue(m)};downhillAudio('trick-select');run.attempts++;mode='perform';skiUtahTrickReaction(jump);show();return clean}
function finishJump(){let q=jump;if(!q)return;finishJump.streak=q.clean&&q.move?(finishJump.streak||0)+1:0;if(finishJump.streak&&finishJump.streak%3===0)downhillAudio('woo');if(q.feature.art==='snow-stump')settleStump(q.feature);
 if(q.move?.id==='tamedog'&&q.attempted&&brettChallengeActive&&!clinicMove&&canUseMove(q.move.id,q.feature)){brettChallengeActive=false;if(!q.clean)tamedogLocked=true;send('sundance-brett-tamedog',{source:'downhill',move:'tamedog',outcome:q.clean?'landed':'failed',segmentId:segment.id,featureId:q.feature.id,kind:q.feature.kind})}
 if(q.clean&&q.move){if(clinicMove&&sport==='snowboard')run.clinicLandAt=run.elapsed;downhillAudio('land');run.completedFeatures.add(keyFor(q.feature.id||q.feature.y));let earned=q.value??trickValue(q.move),oldVar=run.varietyScore;run.landCounts[q.move.id]=(run.landCounts[q.move.id]||0)+1;if(!['PRESS','SLIDE'].includes(q.move.type))run.peakAir=Math.max(run.peakAir,q.peak);if(!clinicMove){state.total++;state.landings[q.move.id]=(state.landings[q.move.id]||0)+1;}run.clean++;run.trickScore+=earned;updateScore();save();tell('Clean landing! +'+earned+(run.varietyScore>oldVar?' · Variety +'+(run.varietyScore-oldVar):''));if(q.move.id==='cattrackflap'&&!finaleRide){run.flapUntil=run.elapsed+FLAP_SECONDS;run.flapSpeed=Math.min(120,Math.max(run.speed+12,boostTarget()*1.2));run.speed=run.flapSpeed;run.upHeldAt=null;tell('Clean landing! +'+earned+' · Flap boost!')}}else{wipeout('miss');if(mode==='rescue')return}run.y=Math.max(run.y,q.feature.y+12);mode='ride';jump=null;show();hint.textContent=run.message}
function skipFeature(){if(mode!=='air')return;if(jump.feature.art==='snow-stump'){beginStumpDrop(jump.feature);return}run.y=Math.max(run.y,jump.feature.y+12);jump=null;mode='ride';show();tell('Passed the feature.')}
function updateChoice(t){if(mode==='demo'){if(t-jump.demoStarted>=CLINIC_DEMO_MS){jump.opened=t;mode='air';index=Math.max(0,pickerSlots().findIndex(pickable));held.clear();padKey=null;show();hint.textContent='Your turn! Choose '+get(clinicMove).name;}return}if(mode==='air'){const elapsed=t-jump.opened,limit=choiceLimit(),remaining=Math.max(0,limit-elapsed);let label=$('clockText'),fill=$('clockFill');if(label)label.textContent='TIME '+(remaining/1000).toFixed(1);if(fill){fill.style.width=Math.min(100,remaining/limit*100)+'%';if(fill.classList)fill.classList.toggle('late',remaining===0)}if(elapsed>=choiceLimit())skipFeature()}else if(mode==='perform'){if(jump.selectionClean){const p=landingProgress(t),[from,to]=landingBounds(),needle=$('tameDogNeedle'),label=$('tameDogLabel');if(needle)needle.style.left=(p*100)+'%';if(label)label.textContent=jump.landed?'LANDING SET ✓':p>=from&&p<=to?'B · LAND NOW':p>to?'MISSED':'B in green';}if(t-jump.at>=performDuration())finishJump()}}
function press(k){if(initialSkipInput(k))return;if(woozyUntil&&Date.now()>=woozyUntil)woozy=false;if(mode==='perform'&&k==='b'){landTrick();return}if(mode==='fork'){if(forkBlocked.has(k))return;const side=forkArrows(forkChoice.options.length).findIndex(([d])=>d===k);if(side>=0&&performance.now()-forkChoice.opened>=FORK_GUARD_MS)chooseFork(side);return}if(mode==='set'&&(finaleRide||clinicMove||!state.learned.length)){if(k==='a'||k==='b')start();return}if(mode==='air'&&trickDirections.includes(k)){const n=trickDirections.indexOf(k);if(pickable(pickerSlots()[n])){index=n;held.delete(k);padKey=null;commit()}return}if(mode==='set'&&trickDirections.includes(k)){index=trickDirections.indexOf(k);openLibrary();held.delete(k);padKey=null;return}if(mode==='set'||mode==='air'){if(k==='up'||k==='down'){const n=pickerSlots().length;if(n)index=(index+(k==='up'?n-1:1))%n;show()}else if(k==='a'){if(mode==='set')openLibrary();else commit()}else if(k==='b'){if(mode==='set')start();else skipFeature()}}
 else if(mode==='library'){if(k==='up'||k==='down'){libraryIndex=(libraryIndex+(k==='up'?libraryMoves().length-1:1))%libraryMoves().length;show()}else if(k==='a')equip();else if(k==='b'){mode='set';index=slot;show()}}
 else if(mode==='ride'&&k==='a'){beginForwardHop()}else if(mode==='ride'&&(k==='b'||k==='down')&&!held.has(k==='b'?'down':'b')&&!run.crash&&!run.hop&&!held.has('up')&&!flapping()){const cap=boostTarget();run.speed=Math.min(cap,run.speed+Math.max(5*gearStats.accel,(cap-run.speed)*Math.min(.72,.62*gearStats.accel)))}else if(mode==='ride'&&!run.crash&&(k==='left'||k==='right')){run.x=Math.max(18,Math.min(142,run.x+(k==='left'?-2:2)));run.vx=k==='left'?-20:20}else if(mode==='finish'&&(k==='a'||k==='b'))exitRun()}
function finish(){if(!run||run.paid||mode==='rescue'||health===0)return;downhillAudio('run-complete');rjCompanion=null;ollieCompanion=null;camCompanion=null;camCompanionEnabled=false;run.paid=true;run.forwardHop=null;if(finaleRide){mode='finish';held.clear();show();send('sundance-run-complete',{health,result:{health,routeId:course.id,score:0,coins:0,sunEligible:false,stats:{terminalId:segment.id,visited:[...run.visited]}}});return}if(clinicMove){mode='finish';held.clear();show();send('sundance-run-complete',{health,result:{health,routeId:course.id,clinicMove,clinicLandings:run.landCounts[clinicMove]||0,score:0,coins:0,sunEligible:false}});return}run.speedScore=speedBonus(run.elapsed);run.score=Math.max(0,run.trickScore+run.gateScore+run.varietyScore+run.speedScore-run.penalties);if(run.score>state.best)downhillAudio('record');state.best=Math.max(state.best,run.score);
 run.sunEarned=run.score>=reward.target&&!state.sunAwards[course.id]?1:0;mode='finish';held.clear();show();
 send('sundance-run-complete',{health,result:{health,score:run.score,coins:Math.min(reward.coinCap,run.coins),sunEligible:!!run.sunEarned,routeId:course.id,progress:cleanProgress(state),stats:{terminalId:segment.id,trailMarks:[...new Set([...run.visited].map(id=>{const s=segments.find(p=>p.id===id);return s?.mark??id}).filter(Boolean))],elapsed:run.elapsed,clean:run.clean,attempts:run.attempts,peakAir:run.peakAir,topSpeed:Math.round(run.topSpeed),variety:Object.keys(run.landCounts).length,falls:run.falls,obstacles:run.seenHazards.size,hits:run.hitHazards.size,routeNames:run.routeNames,visited:[...run.visited],trickScore:run.trickScore,gateScore:run.gateScore,gatesPassed:run.passedGates.size,speedScore:run.speedScore,varietyScore:run.varietyScore,penalties:run.penalties}}});
}
function contactAt(o,x1,y1,x2,y2,r){
 // Test the nearest point on the full swept movement segment, not only the
 // point with matching y. Slow diagonal carves can pass within the radius
 // sideways even when the obstacle is slightly ahead or behind.
 if(o.y<Math.min(y1,y2)-r||o.y>Math.max(y1,y2)+r||o.x<Math.min(x1,x2)-r||o.x>Math.max(x1,x2)+r)return false;
 const dx=x2-x1,dy=y2-y1,d2=dx*dx+dy*dy;
 const t=d2?Math.max(0,Math.min(1,((o.x-x1)*dx+(o.y-y1)*dy)/d2)):0;
 const ox=o.x-(x1+dx*t),oy=o.y-(y1+dy*t);return ox*ox+oy*oy<=r*r;
}
// Gate geometry uses the transparent opening at the base of each supplied PNG.
// All gates are optional: crossing outside either support has no penalty.
// Storefronts are 46 logical pixels wide (previously 64). Their native art's
// transparent base openings anchor the passable gap, not the roof/body center.
const GATE_WIDTH=46,GATE_SCALE=GATE_WIDTH/64;
const gateMetrics=Object.fromEntries(Object.entries({'outlaw-saloon':{anchor:28.5,opening:11.5,sourceH:138},'outlaw-wheel':{anchor:29.5,opening:11.5,sourceH:129},'outlaw-sheriff':{anchor:28.5,opening:11.5,sourceH:121}}).map(([id,m])=>[id,{anchor:m.anchor*GATE_SCALE,opening:m.opening*GATE_SCALE,w:GATE_WIDTH,h:Math.round(m.sourceH*GATE_WIDTH/128)}]));
const GATE_GAP_RADIUS=1; // forgiving but stays within the smaller visible opening

function checkVillageGates(x1,y1,x2,y2){
 for(const gate of segment?.gates||[]){
  if(y2<gate.y||y1>=gate.y)continue;const k=keyFor('gate-'+gate.id);if(run.gateCrossings.has(k))continue;
  run.gateCrossings.add(k);run.seenHazards.add(k);
  const m=gateMetrics[gate.art],x=x1+(x2-x1)*(gate.y-y1)/(y2-y1),dx=x-(center(gate.y)+gate.offset);
  if(run.crash>0)continue;
  if(Math.abs(dx)<=m.opening-GATE_GAP_RADIUS){run.passedGates.add(k);downhillAudio('gate-pass');run.gateScore+=10;updateScore();tell('Through the gate! +10 pts')}
  else if(dx>=-m.anchor-GATE_GAP_RADIUS&&dx<=m.w-m.anchor+GATE_GAP_RADIUS){run.hitHazards.add(k);wipeout('gate')}
 }
}
// Approximate brief under-chair corridors from the 2017–18 map, not survey coordinates.
const LOST_WINDOWS=Object.freeze({'rays-run':[.32,.49],'lower-stampede':[.33,.48],'stampede-main':[.33,.48],'stampede-from-summit':[.36,.47],'beyond-edge':[.43,.52],'maverick-middle':[.52,.65],'maverick-jakes':[.54,.60],'amys-ridge-middle':[.65,.72],'bear-claw-lower':[.64,.72],'redfinger-lower':[.45,.54],'drop-out':[.45,.54],'grizzly-bowl-after-junction':[.55,.62],'montoya-final':[.59,.68],'outlaw-shared':[.68,.70],'outlaw-trail':[.68,.70],'cassidys-lower':[.62,.70],'no-excuse':[.40,.46],'quickdraw':[.54,.61],'hawkeye':[.36,.39]});
const LOST_NAMES={'pole':'Loose Ski Pole','mitten':'Loose Mitten','found-goggles':'Goggles','found-sunglasses':'Sunglasses','found-beanie':'Beanie','found-loose-glove':'Loose Glove','found-headphones':'Headphones','found-ipod-classic':'iPod Classic','found-bra':'Bra','found-mardi-gras-beads':'Mardi Gras Beads','found-cracked-phone':'Cracked Phone','found-lip-balm':'Lip Balm','found-car-keys':'Car Keys','found-loose-single-ski':'Loose Ski','found-night-skiing-pass':'Night Skiing Pass','found-granola-snack-bar':'Granola Snack Bar','found-scarf':'Scarf'};
const LOST_ART=Object.fromEntries(Object.keys(LOST_NAMES).map(id=>{const im=new Image();im.src='assets/items/lost-found/'+(id==='pole'?'loose-ski-pole':id==='mitten'?'loose-mitten':id.slice(6))+'.png';return [id,im]}));
let lostPlan=null,lostToastUntil=0,lostReceiptHTML=null,tomIpod=false;
const headphoneFindSegment=s=>!!s&&s.length>=180&&!s.arrivalOnly&&!s.halfpipe&&!/^pipeline/.test(s.id)&&!['ridge-shaunas','jamies','juniors'].includes(s.id);
function normalizeLostPlan(p){
 if(!p||!Object.hasOwn(LOST_NAMES,p.itemId)||!Array.isArray(p.segmentIds)||!Number.isFinite(p.roll)||p.roll<0||p.roll>=1)return null;
 const ids=p.segmentIds.filter(id=>segments.some(s=>s.id===id&&(Object.hasOwn(LOST_WINDOWS,id)||p.itemId==='found-headphones'&&headphoneFindSegment(s))));
 return ids.length?{itemId:p.itemId,segmentIds:ids,roll:p.roll}:null;
}
// Headphones are an early, visible physical pickup, not an automatic finish prize.
// Prefer the normal center of the ride lane; never place on hazards, trick takeoffs,
// gates, coins or an upcoming fork. This is independent of the generic random drops.
function earlyHeadphonePosition(){
 const width=segment.trailHalfWidth||(segment.wooded?39:48),points=[];
 for(const [lo,hi] of [[.20,.48],[.10,.78]]){
  for(let y=Math.max(20,Math.ceil(segment.length*lo));y<=Math.min(segment.length-20,Math.floor(segment.length*hi));y+=2){
   if(Math.abs(y-(segment.fork?.at??-1000))<24||Math.abs(y-(segment.physicalFork?.at??-1000))<24||Math.abs(y-(segment.parkEntry??-1000))<30)continue;
   if([...FEATURES,...(segment.gates||[])].some(f=>Math.abs(f.y-y)<20))continue;
   const lane=center(y);
   for(const x of new Set([80,...[0,-5,5,-10,10,-15,15,-22,22].map(n=>Math.round(lane+n))])){
    if(x<=20||x>=140||Math.abs(x-lane)>width-10)continue;
    if(HAZARDS.some(h=>Math.hypot(x-h.x,y-h.y)<h.r+16)||COINS.some(c=>Math.hypot(x-c.x,y-c.y)<14))continue;
    points.push({x,y,itemId:lostPlan.itemId,segmentId:segment.id});
   }
  }
  // If necessary, try the wider window before accepting an off-center fallback.
  if(points.some(p=>p.x===80))break;
 }
 return points.sort((a,b)=>Math.abs(a.x-80)-Math.abs(b.x-80)||a.y-b.y)[0]||null;
}
function lostPosition(){if(!run||clinicMove||course.preview||!lostPlan||run.lostClaimed||run.lostMissed||!lostPlan.segmentIds.includes(segment.id))return null;
 if(run.lostPosition){if(run.lostPosition.segmentId===segment.id)return run.lostPosition;if(lostPlan.itemId!=='found-headphones')return null;run.lostPosition=null}
 if(lostPlan.itemId==='found-headphones'&&headphoneFindSegment(segment)){
  // A no-placement segment is remembered to avoid re-searching every animation frame.
  if(run.noHeadphonePosition===segment.id)return null;
  const p=earlyHeadphonePosition();if(!p)run.noHeadphonePosition=segment.id;
  return run.lostPosition=p;
 }
 const [lo,hi]=LOST_WINDOWS[segment.id],points=[],width=segment.trailHalfWidth||(segment.wooded?39:48);
 // Try the authored lift corridor first. Lateral obstacle clearance avoids
 // excluding an entire row just because a tree or coin occupies the other bank.
 for(const expand of [0,.07,.14]){
  for(let y=Math.max(20,Math.ceil(segment.length*(lo-expand)));y<=Math.min(segment.length-20,Math.floor(segment.length*(hi+expand)));y+=2){
   if(Math.abs(y-(segment.fork?.at??-1000))<24||Math.abs(y-(segment.physicalFork?.at??-1000))<24)continue;
   if([...FEATURES,...(segment.gates||[])].some(f=>Math.abs(f.y-y)<15))continue;
   for(const offset of [-22,-13,0,13,22]){const x=Math.round(center(y)+offset);if(x<=20||x>=140||Math.abs(offset)>width-10)continue;
    if(HAZARDS.some(h=>Math.hypot(x-h.x,y-h.y)<h.r+12)||COINS.some(h=>Math.hypot(x-h.x,y-h.y)<12))continue;
    points.push({x,y,itemId:lostPlan.itemId,segmentId:segment.id});
   }
  }
  if(points.length)break;
 }
 return run.lostPosition=points.length?points[Math.floor(lostPlan.roll*points.length)]:null;
}
function checkLost(x1,y1,x2,y2){const p=lostPosition();if(!p||y2<=y1)return;if(run.crash<=0&&contactAt(p,x1,y1,x2,y2,11)){run.lostClaimed=true;run.lostPending={itemId:p.itemId,segmentId:segment.id};send('sundance-run-found',{itemId:p.itemId,segmentId:segment.id})}else if(y2>p.y+11)run.lostMissed=true;}
// The host alone owns the inventory. A rejected save gets one bounded retry
// for the same genuine swept pickup, after a quarter second of active play.
// Never show a successful receipt before the host confirms the saved item.
function rejectLostToast(m){
 const pending=run?.lostPending;
 if(!initialized||exitSent||!pending||run.lostAccepted||run.paid||String(m.runId)!==runId||m.itemId!==pending.itemId||m.segmentId!==pending.segmentId||m.reason!=='save'||m.attempt!==(pending.attempt||0))return false;
 if(!pending.attempt){if(pending.retryAt!=null)return false;pending.retryAt=run.elapsed+.25;return true}
 run.lostPending=null;run.lostClaimed=false;run.lostMissed=true;lostReceiptHTML=null;
 const toast=$('lost-toast');if(toast){toast.classList.remove('found');toast.innerHTML='<div>Could not save this find.<small>Try again on another run.</small></div>';toast.hidden=false;lostToastUntil=performance.now()+2450}
 return true;
}
function updateLostRetry(){
 const p=run?.lostPending;
 if(!p||run.paid||run.lostAccepted||p.retryAt==null||run.elapsed<p.retryAt)return;
 p.retryAt=null;p.attempt=1;send('sundance-run-found',{itemId:p.itemId,segmentId:p.segmentId,attempt:1});
}
function updateLostToast(t){if(!lostToastUntil)return;const toast=$('lost-toast');if(lostReceiptHTML){if(t<lostToastUntil&&mode==='ride')return;if(toast){toast.classList.remove('found');toast.innerHTML=lostReceiptHTML;}lostReceiptHTML=null;lostToastUntil=t+1850;return}if(t<lostToastUntil)return;lostToastUntil=0;if(toast)toast.hidden=true;}
function acceptLostToast(m){if(!initialized||exitSent||!run?.lostPending||run.lostAccepted||String(m.runId)!==runId||m.itemId!==run.lostPending.itemId||m.segmentId!==run.lostPending.segmentId)return false;run.lostAccepted=true;run.lostPending=null;downhillAudio('pickup');const toast=$('lost-toast');if(!toast)return true;const name=typeof m.name==='string'&&m.name.length<=60?m.name:LOST_NAMES[m.itemId];const icon='<img src="'+esc(LOST_ART[m.itemId].src)+'" alt="">';lostReceiptHTML=icon+'<div>'+esc(name)+'<small>Added to Bag</small></div>';toast.classList.add('found');toast.innerHTML=icon+'<div>You found '+esc(name)+'!</div>';toast.hidden=false;lostToastUntil=performance.now()+1050;return true;}
function drawLost(sceneY){const item=lostPosition();if(!item)return;const p=project(item.x,item.y,sceneY);if(p.y<-14||p.y>150)return;const im=LOST_ART[item.itemId];if(im.complete&&im.naturalWidth){g.fillStyle='#b6cdd8';g.fillRect(p.x-5,p.y+1,10,2);sprite(im,p.x-9,p.y-16,18,18)}}
const FORWARD_HOP_SECONDS=.68,FORWARD_HOP_PEAK=13;
function beginForwardHop(){
 if(!run||mode!=='ride'||clinicMove||run.crash>0||run.hop||run.forwardHop||run.paid||health<=0)return false;
 run.upHeldAt=null;run.forwardHop={started:run.elapsed,duration:FORWARD_HOP_SECONDS,peak:FORWARD_HOP_PEAK};
 downhillAudio('jump');tell('Hop!');return true
}
function forwardHopHeight(at=run?.elapsed){
 const h=run?.forwardHop;if(!h||!Number.isFinite(at))return 0;
 const p=Math.max(0,Math.min(1,(at-h.started)/h.duration));
 return Math.sin(Math.PI*p)*h.peak
}
function forwardContact(h,x1,y1,x2,y2,dt=0){
 const dx=x2-x1,dy=y2-y1,d2=dx*dx+dy*dy;
 const t=d2?Math.max(0,Math.min(1,((h.x-x1)*dx+(h.y-y1)*dy)/d2)):0;
 const d=Math.hypot(h.x-(x1+dx*t),h.y-(y1+dy*t));
 // Clearance follows a low mound's curved footprint, not airborne immunity.
 // Tall trees, oversized rocks/moguls and gates are not hop-clearable.
 const low=(h.kind==='mogul'&&h.r<=10)||(h.kind==='rock'&&h.r<=8);
 let clear=false;if(low&&run.forwardHop){
  const top=h.kind==='mogul'?h.r*.75+3:Math.max(6,h.r+.5);
  const rounded=Math.pow(Math.max(0,1-d/(h.r+3)),.75);
  const need=2+(top-2)*rounded+1;
  clear=forwardHopHeight(run.elapsed-dt*(1-t))>=need
 }
 return {clear,grazing:!!run.forwardHop&&h.kind==='mogul'&&d>=h.r*.70}
}
function checkTerrain(x1,y1,x2,y2,dt=0){
 checkVillageGates(x1,y1,x2,y2);checkLost(x1,y1,x2,y2);
 for(const c of COINS){const k=keyFor(c.id);if(run.coinPassed.has(k)||run.collected.has(k))continue;if(contactAt(c,x1,y1,x2,y2,gearStats.coinRadius)&&run.coins<reward.coinCap){run.collected.add(k);run.coinPassed.add(k);run.coins++;downhillAudio('coin');tell('+1 coin')}else if(y1<c.y&&y2>=c.y)run.coinPassed.add(k)}
 for(const h of HAZARDS){if(y2>=h.y-h.r)run.seenHazards.add(keyFor(h.id));if(!run.hitHazards.has(keyFor(h.id))&&run.crash<=0&&contactAt(h,x1,y1,x2,y2,h.r+3)){const contact=forwardContact(h,x1,y1,x2,y2,dt);if(contact.clear)continue;const wasHopping=!!run.forwardHop;run.forwardHop=null;run.hitHazards.add(keyFor(h.id));run.seenHazards.add(keyFor(h.id));if(h.kind==='mogul'&&['jamies','juniors'].includes(segment.id)){const side=Math.sign(x2-h.x)||Math.sign(x1-h.x)||Math.sign(run.vx)||1;const headOn=held.has('down')&&run.speed>=65&&Math.abs(x2-h.x)<h.r*.30&&Math.abs(run.vx)<12&&!contact.grazing&&!wasHopping;if(headOn){wipeout(h.kind)}else{run.x=Math.max(18,Math.min(142,run.x+side*5));run.speed=Math.max(14,run.speed*(sport==='ski'?.92:.86));run.vx=side*58;run.mogulRebound={side,until:run.elapsed+.23};tell('Bump!')}}else wipeout(h.kind)}}
}

function center(y){let p=segment?.centerline;if(!p||!p.length)return 80+Math.sin(y/110)*15;if(y<=p[0].y)return p[0].x;for(let i=1;i<p.length;i++)if(y<=p[i].y){let a=p[i-1],b=p[i],d=b.y-a.y;return d?a.x+(b.x-a.x)*(y-a.y)/d:b.x}return p[p.length-1].x}
const expansionArt=Object.fromEntries(['pipeline-left','pipeline-right','park-box','park-rail','park-kicker','expert-rock'].map(n=>{const im=new Image();im.src='downhill/assets/'+n+'.png';return [n,im]}));
const worldForkMarker=new Image();worldForkMarker.src='downhill/assets/trail-fork-world-marker.png';
// A modest diagonal projection, with the boarder's body never stretched.
// Turns: shift the picture, not the physics. The offset is zero at the rider's own row.
function bendShift(y){const b=segment?.bend;if(!b||!b.length)return 0;let v=b[b.length-1].x;if(y<=b[0].y)v=b[0].x;else for(let i=1;i<b.length;i++)if(y<=b[i].y){const p=b[i-1],q=b[i];v=p.x+(q.x-p.x)*(y-p.y)/Math.max(1,q.y-p.y);break}return v-(center(y)-80)}
function project(x,y,sceneY){const d=y-sceneY,z=segment?.id==='bishop-bowl'?0.78:1;return {x:Math.round(80+(x+d*.23+(segment?.bend?bendShift(y)-bendShift(sceneY):0)-80)*z),y:Math.round(58+d*.91*z),scale:z}}
function sprite(im,x,y,w,h){if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
const stumpArt=new Image();stumpArt.src='downhill/assets/snow-stump.png';
const snowCannonArt=new Image();snowCannonArt.src='downhill/assets/snow-cannon-fan.png';
// Reuse the approved final snowcat art from the territory minigame at 2x crisp
// native footprint. The parked vehicle is scenery only, never a ride obstacle.
const groomingSnowcatArt=new Image();groomingSnowcatArt.src='snowcat-territory/assets/snowcat-right-final.png';
function kelsieGroomingProps(){
 if(!segment||!kelsieGroomProps.includes(segment.id))return [];
 const y=segment.id==='no-excuse'?END-35:segment.id==='snow-stake'?stumpEnd(FEATURES.find(f=>f.art==='snow-stump')||{y:170})+10:null;
 return y===null?[]:[{y,x:center(y)-(segment.trailHalfWidth+19),side:-1}];
}
function snowcatScreenRect(p,sceneY){const q=project(p.x,p.y,sceneY);return {x:q.x-16,y:q.y-27,w:32,h:32}}
function snowcatVisualClearance(rect,sceneY){return kelsieGroomingProps().every(p=>!rectsTouch(rect,snowcatScreenRect(p,sceneY),4))}
function drawKelsieGroomingProps(sceneY){
 for(const p of kelsieGroomingProps()){const r=snowcatScreenRect(p,sceneY);if(r.y>144||r.y+r.h<0)continue;sprite(groomingSnowcatArt,r.x,r.y,r.w,r.h)}
}

// Quest-only visual props. Facing into the run, positioned outside its rideable band.
function kelsieCannonProps(){
 if(!segment||!kelsieTasks.includes(segment.id)||!kelsieSnowTasks.includes(segment.id))return [];
 const marks=segment.id==='no-excuse'?[{y:130,side:-1},{y:END-35,side:1}]:segment.id==='snow-stake'?[{y:stumpEnd(FEATURES.find(f=>f.art==='snow-stump')||{y:170})+10,side:1}]:[];
 return marks.map(m=>({...m,x:center(m.y)+m.side*(segment.trailHalfWidth+12)}));
}
function cannonScreenRect(p,sceneY){const q=project(p.x,p.y,sceneY);return {x:q.x-10,y:q.y-20,w:20,h:20}}
function cannonVisualClearance(rect,sceneY){return kelsieCannonProps().every(p=>!rectsTouch(rect,cannonScreenRect(p,sceneY),3))}
function drawKelsieCannons(sceneY){
 for(const p of kelsieCannonProps()){
  const r=cannonScreenRect(p,sceneY);if(r.y>144||r.y+r.h<0||!snowCannonArt.complete||!snowCannonArt.naturalWidth)continue;
  if(p.side>0){g.save();g.translate(r.x+r.w,r.y);g.scale(-1,1);sprite(snowCannonArt,0,0,r.w,r.h);g.restore()}
  else sprite(snowCannonArt,r.x,r.y,r.w,r.h);
 }
}
function stumpRect(f,sceneY){const p=project(center(f.y)+f.offset,f.y,sceneY);return {x:p.x-15,y:p.y-21,w:30,h:23}}
function stumpVisualClearance(rect,sceneY){return !FEATURES.some(f=>f.art==='snow-stump'&&rectsTouch(rect,stumpRect(f,sceneY),2))}
function drawStumpCliff(sceneY){
 const f=FEATURES.find(v=>v.art==='snow-stump');if(!f)return;
 // Snow lip, dark rocky face and powder landing, all confined to the jump lane.
 // The centre follows the projected trail; the two snow lanes remain uninterrupted.
 for(let d=2;d<38;d+=2){const y=f.y+d,p=project(center(y)+f.offset,y,sceneY);if(p.y<-8||p.y>150)continue;const w=f.width-1-(d%6===0?2:0);
  g.fillStyle=d<=4?'#fcfcf4':d<=9?'#435b6b':d<=25?'#687d88':d<=31?'#485e72':d<=35?'#829fae':'#e5edf1';
  g.fillRect(p.x-w,p.y,w*2,3);
  if(d>8&&d<32){for(let k=-w+3;k<w-2;k+=9){g.fillStyle=(k+d)%3===0?'#3d5263':'#8397a0';g.fillRect(p.x+k+(d%4),p.y,2,2)}}
  if(d>=26&&d<37){g.fillStyle='#c0d6e1';g.fillRect(p.x-w+(d%5),p.y,6,2);g.fillRect(p.x+w-9,p.y,5,2)}
 }
}
const villageArt=Object.fromEntries(['outlaw-saloon','outlaw-wheel','outlaw-sheriff','outlaw-grave-tall','outlaw-grave-small'].map(n=>{const im=new Image();im.src='downhill/assets/'+n+'.png';return[n,im]}));
function gateScreenRect(gate,sceneY){
 const p=project(center(gate.y)+gate.offset,gate.y,sceneY),m=gateMetrics[gate.art];
 return {x:Math.round(p.x-m.anchor),y:p.y-m.h,w:m.w,h:m.h}
}
function rectsTouch(a,b,margin=0){return a.x<b.x+b.w+margin&&a.x+a.w+margin>b.x&&a.y<b.y+b.h+margin&&a.y+a.h+margin>b.y}
function gateVisualClearance(rect,sceneY,margin=4){return !(segment?.gates||[]).some(gate=>rectsTouch(rect,gateScreenRect(gate,sceneY),margin))}
function backgroundTreeRect(x,y,sceneY){const p=project(x,y,sceneY);return {x:p.x-7,y:p.y-17,w:14,h:21}}
function drawVillage(sceneY,inFront){
 for(const gate of segment?.gates||[]){
  if((gate.y>=sceneY)!==inFront)continue;
  const r=gateScreenRect(gate,sceneY),im=villageArt[gate.art];
  if(r.y>144||r.y+r.h<0||!im.complete||!im.naturalWidth)continue;
  sprite(im,r.x,r.y,r.w,r.h)
 }
}
function drawGraves(sceneY){for(const d of segment?.scenery||[]){const im=villageArt[d.art],p=project(center(d.y)+d.offset,d.y,sceneY);if(p.y<-12||p.y>160||!im.complete||!im.naturalWidth)continue;sprite(im,p.x-im.naturalWidth/4,p.y-im.naturalHeight/2,im.naturalWidth/2,im.naturalHeight/2)}}
// Solid, bright snow rectangle with a flag at each OUTER edge. The
// rectangle width is the authored hit width; flag poles are art, not hazards.
function snowKickerRect(f,sceneY){const p=project(center(f.y)+f.offset,f.y,sceneY),w=Math.round(f.width*p.scale),depth=f.legendaryAir?f.legendaryAir===2?16:13:f.kind==='jump'?10:8;return {x:p.x-w,y:p.y-(depth-4),w:w*2,h:depth}}
function drawSnowKicker(f,sceneY){
 const r=snowKickerRect(f,sceneY);
 g.fillStyle='#fdfcf4';g.fillRect(r.x,r.y,r.w,r.h);
 // Narrow upright poles and outward pointing flags, away from the snow face.
 for(const side of [-1,1]){
  const x=side<0?r.x-2:r.x+r.w,y=r.y-8;
  g.fillStyle='#475e75';g.fillRect(x,y,2,10);
  g.fillStyle='#e7a94f';g.fillRect(x+(side<0?-5:2),y,5,4);
 }
}
const parkWaitBrett=new Image();parkWaitBrett.src='assets/characters/standing/brett.png';
function parkBranchCenter(y,p){
 const f=Math.max(0,Math.min(1,(y-p.y)/(p.gate-p.y))),curve=f*f*(3-2*f);
 return y<p.y?center(y):center(p.y)+(p.gateCenter-center(p.y))*curve;
}
function parkGateVisual(sceneY,p){
 // A continuous standard-width groomer: once Blake chooses the right
 // entrance, camera follows the bend without drawing a second route.
 const width=segment.trailHalfWidth||(segment.wooded?39:48);
 const strip=(cy,y)=>{let a=project(cy-width,y,sceneY),b=project(cy+width,y,sceneY);g.fillStyle='#b9d4e4';g.fillRect(a.x,a.y,b.x-a.x,8);g.fillStyle='#d9e8ef';g.fillRect(a.x+3,a.y,b.x-a.x-6,8);if(Math.round(y)%3===0){g.fillStyle='#edf4f7';g.fillRect(a.x+13,a.y+3,3,1);g.fillRect(b.x-17,b.y+1,6,1)}};
 g.fillStyle='#edf4f7';g.fillRect(0,0,160,144);
 for(let y=Math.floor((sceneY-68)/7)*7;y<sceneY+105;y+=7)strip(parkBranchCenter(y,p),y);
 for(let y=Math.floor((sceneY-72)/29)*29;y<sceneY+105;y+=29){
  const c=parkBranchCenter(y,p);
  for(let x of [c-width-15,c+width+12]){
   let q=project(x,y,sceneY);if(q.x<7||q.x>153)continue;sprite(pine,q.x-7,q.y-17,14,21)
  }
 }
 const gate=project(p.gateCenter,p.gate,sceneY);
 if(gate.y>-15&&gate.y<165){
  const left=gate.x-width+3,right=gate.x+width-3;
  g.fillStyle='#7894a1';g.fillRect(left,gate.y,right-left,2);
  g.fillStyle='#fefbed';g.fillRect(left+1,gate.y-1,right-left-2,1);
  for(const side of [-1,1]){const x=side<0?left:right;g.fillStyle='#455b69';g.fillRect(x,gate.y-15,2,17);g.fillStyle='#d78a39';g.fillRect(x+(side<0?2:-7),gate.y-15,7,7);g.fillStyle='#f8cc76';g.fillRect(x+(side<0?2:-7),gate.y-15,7,1)}
  if(brettAtPark){const q=project(p.gateCenter+20,p.gate-3,sceneY),art=parkWaitBrett.complete&&parkWaitBrett.naturalWidth?parkWaitBrett:brettRider;sprite(art,q.x-9,q.y-25,18,27)}
 }
}
function drawMogul(h,p){
 const x=p.x,y=p.y,r=h.r+2,tall=h.r*.75+3;
 const shape=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(Math.round(x+a),Math.round(y+b)):g.moveTo(Math.round(x+a),Math.round(y+b)));g.closePath();g.fill()};
 shape([[-r-2,1],[-r,4],[-r*.55,6],[r*.48,6],[r+2,3],[r+2,-1],[r*.65,-3],[-r*.65,-3]],'#718fa6');
 shape([[-r,1],[-r,-2],[-r*.70,-tall*.62],[-r*.36,-tall],[-r*.05,-tall-1],[r*.42,-tall*.9],[r*.78,-tall*.55],[r,-1],[r*.7,3],[-r*.55,3]],'#a1bacd');
 shape([[-r,-1],[-r*.64,-tall*.65],[-r*.30,-tall],[-r*.05,-tall-1],[r*.42,-tall*.9],[r*.70,-tall*.6],[r*.34,-tall*.38],[-r*.18,-tall*.39],[-r*.55,-2]],'#f7fcfe');
 shape([[-r*.78,-1],[-r*.44,-tall*.43],[r*.26,-tall*.38],[r*.67,-tall*.56],[r*.86,-1],[r*.44,1],[-r*.42,2]],'#c8dfe8');
}
function choicePostPositions(){
 if(!run||finaleRide)return [];
 const positions=[];
 const f=segment.fork||segment.physicalFork;
 if(f&&(mode==='fork'&&!forkChoice?.parkJunction&&!forkChoice?.babyJunction||!run.forks.has(segment.id)&&new Set((f.options||[{target:f.left},{target:f.right}]).filter(o=>!run.visited.has(o.target)).map(o=>o.target)).size>1))positions.push(f.at);
 if(!clinicMove&&!parkBypass&&(sport==='snowboard'||rideIds().some(Boolean))&&Number.isFinite(segment.parkEntry)&&(!run.parkOffered||mode==='fork'&&forkChoice?.parkJunction))positions.push(segment.parkEntry);
 if(!clinicMove&&babyParkEnabled&&segment.id==='rollers'&&(!run.babyOffered||mode==='fork'&&forkChoice?.babyJunction))positions.push(250);
 // Show only the next unresolved decision; later signed choices get their own post after it is resolved.
 return positions.sort((a,b)=>a-b).slice(0,1);
}
let bowlRaster=null;
function bowlTerrainRaster(){
 if(bowlRaster!==null)return bowlRaster||null;
 try{const canvas=document.createElement('canvas');canvas.width=160;canvas.height=144;const ctx=canvas.getContext('2d'),pixels=ctx?.createImageData?.(160,144);if(!pixels?.data){bowlRaster=false;return null}const buf=new Uint32Array(pixels.data.buffer,pixels.data.byteOffset,160*144);bowlRaster={canvas,ctx,pixels,buf};return bowlRaster}catch{bowlRaster=false;return null}
}
function snow(sceneY){
 if(run?.parkApproach){parkGateVisual(sceneY,run.parkApproach||run.parkJunction);return}
 const dusk=finaleRide&&typeof FinaleRide!=='undefined'?FinaleRide.sky():null;g.fillStyle=dusk?dusk.bg:finaleRide?'#e5bed3':'#edf4f7';g.fillRect(0,0,160,144);
 const strip=(y,c,w)=>{let p=project(c-w,y,sceneY),q=project(c+w,y,sceneY);g.fillStyle=dusk?dusk.edge:finaleRide?'#aa94bc':'#b9d4e4';g.fillRect(p.x,p.y,q.x-p.x,8);g.fillStyle=dusk?dusk.snow:finaleRide?'#eed1db':'#d9e8ef';g.fillRect(p.x+3,p.y,q.x-p.x-6,8);if(y%3===0){g.fillStyle='#ecf4f6';g.fillRect(p.x+13,p.y+3,3,1);g.fillRect(q.x-17,p.y+1,6,1)}};
 if(segment.id==='bishop-bowl'){
 const zoom=.78,half=segment.trailHalfWidth||43;
 // Broad, rounded snowy walls. The contour field is visual only and all its
 // values are based on world position: no spikes, no flicker, no collision.
 const frost=['#f8fbfc','#eff6f8','#e6f0f4','#d9e8ef','#c7dce6','#b0cbd9','#96b5c7','#7d9eb3','#65869d'];
 const {sin,cos,exp,pow,abs,round,max,min,PI}=Math;
 const raster=bowlTerrainRaster();
 const palette=raster?frost.map(hex=>{const b=new Uint8Array(4);b[0]=parseInt(hex.slice(1,3),16);b[1]=parseInt(hex.slice(3,5),16);b[2]=parseInt(hex.slice(5,7),16);b[3]=255;return new Uint32Array(b.buffer)[0]}):null;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t));
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 for(let sy=0;sy<144;sy++){
  const wy=sceneY+(sy-58)/(.91*zoom),c=project(center(wy),wy,sceneY).x;
  const basin=sin(PI*clamp(wy/515));
  // The two shoulder profiles are constant for a whole scanline. Compute
  // them once, rather than repeating the same trigonometry per pixel.
  const bank=side=>{
    const broad=sin(wy*.041+side*1.5),soft=cos(wy*.066+side*1.9);
    const swell=11*broad+3.5*soft,toe=half-5+2*broad,crest=75+6*basin+swell;
    return {toe,crest,span:max(18,crest-toe),light:side<0?.5:1.4,broad,
      shoulder:.58+.10*sin(wy*.038+side*2),capLight:ease(.5+.5*cos(wy*.037+side*1.8)),
      facePhase:wy*.054+side*1.4,outerShade:1.15*sin(wy*.038+side)};
  };
  const left=bank(-1),right=bank(1);
  let start=0,last=-1;
  for(let sx=0;sx<=160;sx++){
   let col=-1;
   if(sx<160){
    const q=sx<c?left:right,u=abs(sx-c)/zoom,t=clamp((u-q.toe)/q.span),roll=ease(t);
    let shade;
    if(u<=q.toe){
      shade=.25+1.1*ease(u/q.toe);
      if(u>19&&abs(sin((wy-u*u*.013)*.047))<.045)shade+=.45;
    }else if(u<q.crest){
      shade=1.5+(4.2+q.light+1.1*q.broad)*pow(sin(PI*roll),.75);
      const arc=sin(PI*t);
      shade+=1.15*sin(q.facePhase+t*5.2)*arc;
      const cap=exp(-pow((t-q.shoulder)/.19,2));
      shade-=2.0*cap*q.capLight;
      shade+=.32*cos(wy*.025-t*5)*arc;
      if(t>.68)shade-=.65*ease((t-.68)/.32);
    }else{
      const outer=ease((u-q.crest)/30);
      shade=lerp(.9,3.8,outer)+q.outerShade*outer;
    }
    col=max(0,min(8,round(shade)));
   }
   if(col!==last){if(sx>start&&last>=0){if(raster)raster.buf.fill(palette[last],sy*160+start,sy*160+sx);else{g.fillStyle=frost[last];g.fillRect(start,sy,sx-start,1)}}start=sx;last=col}
  }
 }
 if(raster){raster.ctx.putImageData(raster.pixels,0,0);const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(raster.canvas,0,0,160,144);g.imageSmoothingEnabled=smooth}
 }else for(let y=Math.floor((sceneY-68)/7)*7;y<sceneY+105;y+=7){
  const physical=segment.physicalFork;
  if(physical&&y>=physical.at-45&&y<=physical.at+28){const d=Math.max(0,y-physical.at+45);let c=center(physical.at);strip(y,c-Math.min(34,d*.65),23);strip(y,c+Math.min(34,d*.65),23);continue}
  const fork=segment.fork;
  if(fork&&y>=fork.at&&y<fork.at+110){const d=y-fork.at;let start=center(fork.at);
   for(const o of fork.options){let off=o.direction==='left'?-1:o.direction==='right'?1:0;const c=start+off*Math.min(55,d*.85);strip(y,c,Math.max(19,48-Math.min(28,d*.7)))}
  }else strip(y,center(y),segment.trailHalfWidth||(segment.wooded?39:48));
 }
 drawStumpCliff(sceneY);drawCliff(sceneY);
 if(segment.halfpipe){
  const step=37;
  for(let y=Math.floor((sceneY-70)/step)*step;y<sceneY+105;y+=step){for(const side of [-1,1]){const p=project(center(y)+side*45,y,sceneY);sprite(expansionArt[side<0?'pipeline-left':'pipeline-right'],p.x-16,p.y-32,32,44)}}
 }
 const treeStep=segment.halfpipe?90:segment.wooded?(segment.bend?13:15):segment.bend?17:29;for(let y=Math.floor((sceneY-(segment.id==='bishop-bowl'?100:72))/treeStep)*treeStep;y<sceneY+(segment.id==='bishop-bowl'?140:105);y+=treeStep){if(inCliff(y))continue;for(let x of segment.id==='bishop-bowl'?((Math.round(y/treeStep)%3===0)?[center(y)-83,center(y)+84]:[]):segment.wooded?[center(y)-56,center(y)+53,center(y)-76,center(y)+73,...(segment.bend?[center(y)-108,center(y)+105]:[])]:[center(y)-64,center(y)+60,...(segment.bend?[center(y)-102,center(y)+98]:[])]){const r=backgroundTreeRect(x,y,sceneY);if(gateVisualClearance(r,sceneY)&&stumpVisualClearance(r,sceneY)&&cannonVisualClearance(r,sceneY)&&snowcatVisualClearance(r,sceneY))sprite(pine,r.x,r.y,r.w,r.h)}}
 drawKelsieCannons(sceneY);drawKelsieGroomingProps(sceneY);
 for(const at of choicePostPositions()){const p=project(center(at)+38,at,sceneY);if(p.y>-20&&p.y<160)sprite(worldForkMarker,p.x-7,p.y-18,14,22)}
 for(const f of FEATURES){let p=project(center(f.y)+f.offset,f.y,sceneY);if(p.y>160||p.y<-18)continue;let x=p.x,sy=p.y,w=Math.round(f.width*p.scale);
 if(f.art==='snow-stump'&&stumpArt.complete&&stumpArt.naturalWidth){const r=stumpRect(f,sceneY);sprite(stumpArt,r.x,r.y,r.w,r.h);g.fillStyle='#475e75';g.fillRect(x+13,sy-12,2,10);g.fillStyle='#e7a94f';g.fillRect(x+13,sy-12,5,3);continue}
 if(f.kind==='rail'||f.kind==='box'){const im=expansionArt['park-'+f.kind];sprite(im,x-14,sy-15,28,19);continue}
 if(!segment.halfpipe&&!/^pipeline/.test(segment.id)&&(f.kind==='jump'||f.kind==='bump')&&f.art!=='snow-stump'){drawSnowKicker(f,sceneY);continue}
 if(f.kind==='jump'){g.fillStyle='#6c8d9a';g.fillRect(x-w,sy-4,w*2,7);g.fillStyle='#fefbed';g.fillRect(x-w+1,sy-5,w*2-2,3)}
 else if(f.kind==='bump'){g.fillStyle='#9bbacb';g.fillRect(x-w,sy,w*2,4);g.fillRect(x-w+8,sy-3,w*2-16,3);g.fillStyle='#fefbed';g.fillRect(x-w+12,sy-5,w*2-24,3)}
 else{g.fillStyle='#657c8b';g.fillRect(x-w,sy-1,w*2,9);g.fillStyle='#edf3f6';g.fillRect(x-w,sy-5,w*2,4);for(let k=-w+4;k<w-3;k+=9)g.fillRect(x+k,sy+1,3,4)}
 g.fillStyle='#475e75';g.fillRect(x-w-2,sy-14,2,12);g.fillRect(x+w,sy-14,2,12);g.fillStyle='#e7a94f';g.fillRect(x-w,sy-14,6,4);g.fillRect(x+w-6,sy-14,6,4)}
 if(['jamies','juniors'].includes(segment.id)){for(const h of HAZARDS){let p=project(h.x,h.y,sceneY);if(p.y>160||p.y<-18)continue;if(h.kind==='tree')sprite(pine,p.x-8*p.scale,p.y-20*p.scale,16*p.scale,22*p.scale);else if(h.kind==='rock')sprite(bucket(segment.difficulty)==='black'&&expansionArt['expert-rock'].complete&&expansionArt['expert-rock'].naturalWidth?expansionArt['expert-rock']:rock,p.x-6*p.scale,p.y-6*p.scale,12*p.scale,10*p.scale);else drawMogul(h,p)}
}else for(const h of HAZARDS){let p=project(h.x,h.y,sceneY);if(p.y>160||p.y<-18)continue;if(h.kind==='tree')sprite(pine,p.x-8*p.scale,p.y-20*p.scale,16*p.scale,22*p.scale);else if(h.kind==='rock')sprite(bucket(segment.difficulty)==='black'&&expansionArt['expert-rock'].complete&&expansionArt['expert-rock'].naturalWidth?expansionArt['expert-rock']:rock,p.x-6*p.scale,p.y-6*p.scale,12*p.scale,10*p.scale);else{g.fillStyle='#a9c3d3';g.fillRect(p.x-7,p.y,14,4);g.fillStyle='#f6fafb';g.fillRect(p.x-5,p.y-4,10,4);g.fillRect(p.x-2,p.y-6,5,2)}}
 for(const c of COINS){if(run.coins>=reward.coinCap||run.collected.has(keyFor(c.id))||run.coinPassed.has(keyFor(c.id)))continue;let p=project(c.x,c.y,sceneY);if(p.y>150||p.y<-8)continue;if(coinArt.complete&&coinArt.naturalWidth)sprite(coinArt,p.x-4,p.y-7,9,9);else{g.fillStyle='#bd862a';g.fillRect(p.x-3,p.y-3,7,7);g.fillStyle='#f7d66d';g.fillRect(p.x-2,p.y-2,5,5)}}}
// Each action is its own crisp, transparent sprite, not a stretched standing pose.
const ACTIONS=['downhill','ollie','nollie','nosepress','tailpress','wipeout'];
const spinFrames=Object.fromEntries(['back360','spin2160','front180','helicopter'].map(name=>{const im=new Image();im.src='downhill/assets/'+name+'.png';return[name,im]}));
const spinComposer=typeof SundanceSpinOutfit!=='undefined'?SundanceSpinOutfit.create('downhill/assets/spin-outfits/'):null;
const indyArt=new Image();indyArt.src='downhill/assets/indy-approved.png';
const dressedSpin=id=>id==='cattrackflap'?(globalThis.SundanceCatTrackFlap?.image?.('front',0,eq)||dressedAction('ollie')):id==='indy'?(typeof SundanceSpinOutfit!=='undefined'?(spinComposer?.draw('indy',eq,SundanceSpinOutfit.indyFrame(indyArt))||SundanceSpinOutfit.indyFrame(indyArt)):null):spinFrames[id]?(spinComposer?.draw(id,eq,spinFrames[id])||spinFrames[id]):null;
const isSpin=id=>['back360','spin2160','front180','helicopter'].includes(id);
const actionFrames=Object.fromEntries(ACTIONS.map(name=>{const im=new Image();im.src='downhill/assets/'+name+'.png';return [name,im]}));
// Exact palette masks from the approved action art and existing game equipment
// atlases. Shared outline and the head/skin pixels are intentionally untouched.
const palette=(from,to)=>Object.fromEntries(from.map((rgb,i)=>[rgb.join(','),to[i]]));
const actionPalettes={
"gift-hoodie-olive":palette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[63, 74, 52], [123, 138, 101], [78, 94, 64], [78, 94, 64], [41, 49, 34], [74, 88, 56], [147, 159, 118]]),

"gift-hoodie-navy":palette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[41, 46, 63], [67, 80, 114], [64, 73, 96], [64, 73, 96], [27, 31, 45], [39, 47, 72], [92, 108, 145]]),

"gift-hoodie":palette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[58, 57, 63], [129, 53, 67], [84, 81, 88], [84, 81, 88], [37, 35, 42], [88, 32, 45], [163, 78, 92]]),

 blackpants:palette([[212,46,43],[231,60,56],[145,31,29],[183,61,80],[199,80,98],[125,41,56]],[[70,71,78],[101,102,108],[51,52,64],[70,71,78],[101,102,108],[51,52,64]]),
 snow_pants:palette([[212,46,43],[231,60,56],[145,31,29],[183,61,80],[199,80,98],[125,41,56]],[[61,75,97],[115,127,147],[39,52,73],[61,75,97],[115,127,147],[39,52,73]]),
 insulated_jacket:palette([[136,75,170],[223,108,187],[94,191,193],[156,106,194],[97,58,132],[205,114,202],[241,161,217]],[[49,92,104],[228,212,164],[215,183,134],[69,112,124],[36,60,72],[215,183,134],[244,231,192]]),
 all_mountain_snowboard:palette([[53,140,150],[97,193,195],[156,71,127]],[[206,148,63],[246,212,115],[169,77,60]]),
 splitboard:palette([[53,140,150],[97,193,195],[156,71,127]],[[69,111,112],[198,184,120],[180,92,65]]),
 riding_gloves:palette([[54,78,98],[104,131,147]],[[63,67,87],[181,117,76]]),
 snowboard_boots:palette([[60,52,89],[137,115,172],[224,216,184]],[[52,51,57],[154,152,86],[107,112,81]])
};
const actionHeadgear={
 'blackhawk-flight-helmet':'blackhawk-flight-helmet',
 snowboard_bindings:'snowboard-bindings',splitboard:'splitboard-seam',helmet:'bike-helmet',ski_helmet:'ski-helmet',goggles:'fog-machines-goggles',ski_goggles:'ski-goggles','gift-cap':'gift-cap','gift-beanie':'gift-beanie','gift-sunglasses':'gift-sunglasses','gift-knit-gloves':'gift-knit-gloves','gift-long-sleeve':'gift-long-sleeve','gift-tee-teal':'gift-tee-teal','gift-tee-pine':'gift-tee-pine'
};
const actionGearFrames=Object.fromEntries(ACTIONS.map(pose=>[pose,Object.fromEntries(Object.entries(actionHeadgear).map(([id,name])=>{const im=new Image();im.src='downhill/assets/'+pose+'-'+name+'.png';return [id,im]}))]));
const normalRidingArt=Object.fromEntries(['jacket','shirtless'].map(k=>{const im=new Image();im.src='assets/normal-riding/front-'+k+'.png';return [k,im]}));
const actionCache=new Map();
function actionEquipment(e){
 return [e.snow_pants?'snow_pants':e.blackpants?'blackpants':null,(['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated_jacket':e.jacket?null:['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>e[k]))),e.splitboard?'splitboard':e.all_mountain_snowboard?'all_mountain_snowboard':null,e.riding_gloves?'riding_gloves':e.gloves?null:e['gift-knit-gloves']?'gift-knit-gloves':null,e.snowboard_boots?'snowboard_boots':null,e.snowboard_bindings?'snowboard_bindings':null,e['blackhawk-flight-helmet']?'blackhawk-flight-helmet':e.ski_helmet?'ski_helmet':e.helmet?'helmet':e['gift-cap']?'gift-cap':e['gift-beanie']?'gift-beanie':null,e['blackhawk-flight-helmet']?null:e.ski_goggles?'ski_goggles':e.goggles?'goggles':e['gift-sunglasses']?'gift-sunglasses':null].filter(Boolean);
}
function dressedAction(pose){
 const base=actionFrames[pose],ids=actionEquipment(eq),off=(typeof SundanceBare!=='undefined'?SundanceBare.missing(eq):{});
 const variant=pose==='downhill'&&globalThis.SundanceBare?.normalRidingVariant?.(eq),art=variant&&normalRidingArt[variant],redraw=!!(art?.complete&&art.naturalWidth),im=redraw?art:base;
 if(!im||!im.complete||!im.naturalWidth||(!ids.length&&!Object.keys(off).length&&!redraw))return im;
 const R=globalThis.SundanceRentals,signature=pose+'|'+(redraw?variant:'original')+'|'+ids.join(',')+'|'+Object.keys(off).join(',')+'|'+(globalThis.SundanceRentals?.lookKey()||'');if(actionCache.has(signature))return actionCache.get(signature);
 const overlays=ids.filter(id=>actionHeadgear[id]).map(id=>actionGearFrames[pose][id]);
 if(overlays.some(im=>!im.complete||!im.naturalWidth))return base;
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0);
 const map=Object.assign({},...ids.filter(id=>actionPalettes[id]).map(id=>Object.fromEntries(Object.entries(actionPalettes[id]).map(([k,v])=>[k,R?.tint(id,v)||v]))));
 if(redraw){
  const palettes={},slots={jacket:SundanceBare.GROUPS.jacket,gloves:SundanceBare.GROUPS.gloves,boots:SundanceBare.GROUPS.boots,board:['all_mountain_snowboard','splitboard']},lum=a=>.3*a[0]+.59*a[1]+.11*a[2];
  for(const [slot,keys] of Object.entries(slots)){const id=ids.find(k=>keys.includes(k)&&actionPalettes[k]);if(id)palettes[slot]=Object.values(actionPalettes[id]).map(rgb=>R?.tint(id,rgb)||rgb).sort((a,b)=>lum(a)-lum(b));}
  if(off.gloves&&!eq['gift-knit-gloves'])palettes.gloves=SundanceBare.SKIN;if(off.boots)palettes.boots=SundanceBare.SKIN;
  SundanceBare.normalRidingTint(ctx,c.width,c.height,'front',palettes);
 }else if(Object.keys(map).length||Object.keys(off).length){const d=ctx.getImageData(0,0,c.width,c.height),p=d.data;if(Object.keys(off).length)SundanceBare.flat(p,c.width,c.height,off);for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const rgb=map[[p[i],p[i+1],p[i+2]].join(',')];if(rgb){p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2]}}ctx.putImageData(d,0,0)}
 for(const id of ids.filter(id=>actionHeadgear[id]))ctx.drawImage(R?.paint(id,actionGearFrames[pose][id])||actionGearFrames[pose][id],0,0);
 actionCache.set(signature,c);return c;
}
// Approved revised 80 × 80 frames, registered gear layers. The full rider
// and board rotate together, not separate sprites.
const TAME_DOG_SLOTS=['body','jacket','pants','gloves','boots','bindings','board','helmet','goggles'];
const TAME_DOG_OPTIONS=['blackhawk-flight-helmet','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated-jacket','blackpants','snow-pants','riding-gloves','snowboard-boots','snowboard-bindings','all-mountain-snowboard','splitboard','bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles','gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
const loadTameDog=(phase,name)=>{const im=new Image();im.src='downhill/assets/tamedog/'+phase+'/'+name+'.png';return im};
const tameDogArt=Object.fromEntries(['pop','invert','land','penguin'].map(phase=>[phase,{base:loadTameDog(phase,'base'),defaults:Object.fromEntries(TAME_DOG_SLOTS.map(slot=>[slot,loadTameDog(phase,'default-'+slot)])),options:Object.fromEntries(TAME_DOG_OPTIONS.map(id=>[id,loadTameDog(phase,'option-'+id)]))}]));
const tameDogCache=new Map(),tameDogReady=im=>!!(im?.complete&&im.naturalWidth===80&&im.naturalHeight===80);
function tameDogOutfit(e){return {jacket:(['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated-jacket':e.jacket?null:['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>e[k]))),pants:e.snow_pants?'snow-pants':e.blackpants?'blackpants':null,gloves:e.riding_gloves?'riding-gloves':e.gloves?null:e['gift-knit-gloves']?'gift-knit-gloves':null,boots:e.snowboard_boots?'snowboard-boots':null,bindings:e.snowboard_bindings?'snowboard-bindings':null,board:e.splitboard?'splitboard':e.all_mountain_snowboard?'all-mountain-snowboard':null,helmet:e['blackhawk-flight-helmet']?'blackhawk-flight-helmet':e.ski_helmet?'ski-helmet':e.helmet?'bike-helmet':e['gift-cap']?'gift-cap':e['gift-beanie']?'gift-beanie':null,goggles:e['blackhawk-flight-helmet']?null:e.ski_goggles?'ski-goggles':e.goggles?'fog-machines-goggles':e['gift-sunglasses']?'gift-sunglasses':null}}
function dressedTameDog(phase){
 const a=tameDogArt[phase];if(!a)return null;const wanted=tameDogOutfit(eq),off=(typeof SundanceBare!=='undefined'?SundanceBare.missing(eq):{});if(!Object.values(wanted).some(Boolean)&&!Object.keys(off).length)return a.base;
 const key=phase+'|'+JSON.stringify(wanted)+'|'+Object.keys(off).join(',')+'|'+(globalThis.SundanceRentals?.lookKey()||'');if(tameDogCache.has(key))return tameDogCache.get(key);
 if(!TAME_DOG_SLOTS.every(slot=>tameDogReady(a.defaults[slot])))return a.base;
 const layers=TAME_DOG_SLOTS.map(slot=>wanted[slot]?a.options[wanted[slot]]:a.defaults[slot]),bare=(im,slot)=>off[slot]&&!wanted[slot]?.startsWith('gift-')?SundanceBare.layer(im,slot,a.defaults.jacket,()=>document.createElement('canvas'),eq):im;
 if(!layers.every(tameDogReady))return a.base;
 try{const c=document.createElement('canvas');c.width=80;c.height=80;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;layers.forEach((im,i)=>{const w=wanted[TAME_DOG_SLOTS[i]],art=w&&globalThis.SundanceRentals?.paint(w.replace(/-/g,'_'),im)||im;ctx.drawImage(bare(art,TAME_DOG_SLOTS[i]),0,0)});tameDogCache.set(key,c);return c}catch{return a.base}
}
function tameDogSpin(progress){const t=Math.max(0,Math.min(1,progress/TAME_DOG_FROM)),roll=360*(t*t*(3-2*t)),pose=roll<25?'downhill':roll<105?'pop':roll<248?'invert':'land',baked={downhill:0,pop:50,invert:180,land:360}[pose];return {pose,roll,angle:(roll-baked)*Math.PI/180}}
function drawTameDog(x,y,t){const spin=tameDogSpin(tameDogProgress(t)),im=spin.pose==='downhill'?dressedAction('downhill'):dressedTameDog(spin.pose);if(!im||!(im.naturalWidth||im.width)){drawRider('downhill',x,y);return}
 // Native [40,64] foot anchor and [40,38] body center, same approved demo.
 g.save();g.translate(x,y-13);g.rotate(spin.angle);g.imageSmoothingEnabled=false;g.drawImage(im,-20,-19,40,40);g.restore();
}
function drawPenguin(x,y,t){const im=dressedTameDog('penguin');g.imageSmoothingEnabled=false;if(im&&(im.width||im.naturalWidth))g.drawImage(im,Math.round(x-20),Math.round(y-35),40,40);else drawRider('downhill',x,y);for(let i=0;i<5;i++){const q=(Math.floor(t/40)+i*5)%24,px=Math.round(x+11+q*.6),py=Math.round(y-12-q*.25+(i%3)*2);g.fillStyle=q>18?'#dcf1fa':'#fffdfd';g.fillRect(px,py,2+Math.floor(q/10),2)}}
// The approved Tripod is a ground-contact pose, registered at the same
// [40,64] anchor as the ordinary action art. Outfit colors are mapped by
// body region, since its jacket, gloves, boots and board share pigments.
const tripodArt=new Image();tripodArt.src='downhill/assets/tripod-downhill.png';const tripodDetailedArt=new Image();tripodDetailedArt.src='downhill/assets/tripod.png';
const SIMPLE_TRIPOD_COLOR={'78,66,100':'109,62,131','197,65,89':'169,59,84','195,63,87':'169,59,84','134,35,70':'126,42,70','109,61,134':'109,62,131','111,64,136':'109,62,131','97,53,100':'93,55,110','164,131,197':'128,84,154','61,199,194':'64,181,181','64,200,195':'64,181,181','58,196,187':'64,181,181','53,162,158':'36,142,150','37,103,99':'36,142,150','247,116,190':'235,100,155','249,119,193':'235,100,155'};
const tripodColorSource={'109,62,131':'136,75,170','93,55,110':'97,58,132','128,84,154':'156,106,194','64,181,181':'94,191,193','36,142,150':'94,191,193','108,205,204':'94,191,193','235,100,155':'223,108,187','189,66,117':'205,114,202'};
const tripodPurple=['109,62,131','93,55,110','128,84,154'],tripodTeal=['64,181,181','36,142,150','108,205,204'];
function tripodPixel(e,x,y,rgb){
 // Never recolor the face, hair, outline or transparent pixels.
 if(x>=16&&x<=30&&y>=46&&y<=60)return null
 if(typeof SundanceBare!=='undefined'){const off=SundanceBare.missing(e),skin=SundanceBare.SKIN[1],shade=SundanceBare.SKIN[0];
  if(off.pants&&x>=26&&y<46&&['169,59,84','126,42,70'].includes(rgb))return x<40?SundanceBare.shorts(e)[rgb==='126,42,70'?0:2]:rgb==='126,42,70'?shade:skin;
  if(off.boots&&x>=40&&y<58&&tripodPurple.includes(rgb))return rgb==='93,55,110'?shade:skin;
  if(off.gloves&&x<41&&y>=61&&tripodPurple.includes(rgb))return e['gift-knit-gloves']?(rgb==='93,55,110'?[73,46,65]:[118,73,98]):rgb==='93,55,110'?shade:skin;
  if(off.jacket&&x<44&&tripodColorSource[rgb]&&!tripodPurple.includes(rgb))return skin;
  if(off.jacket&&x<39&&y<60&&tripodColorSource[rgb])return e['gift-long-sleeve']?(rgb==='93,55,110'?[121,121,128]:[229,219,202]):e['gift-tee-teal']?(rgb==='93,55,110'?[45,76,80]:[80,115,120]):e['gift-tee-pine']?(rgb==='93,55,110'?[32,55,40]:[60,87,67]):skin;
 }
 if(x>=26&&y<46&&['169,59,84','126,42,70'].includes(rgb)){
  const dark=rgb==='126,42,70';if(e.snow_pants)return dark?[61,75,97]:[115,127,147];if(e.blackpants)return dark?[70,71,78]:[101,102,108];return null
 }
 if(x>=40&&tripodTeal.includes(rgb)){
  const dark=rgb==='36,142,150';if(e.splitboard)return dark?[69,111,112]:[198,184,120];if(e.all_mountain_snowboard)return dark?[206,148,63]:[246,212,115];return null
 }
 if(x>=40&&y<58&&tripodPurple.includes(rgb)&&e.snowboard_boots)return rgb==='93,55,110'?[53,51,57]:rgb==='128,84,154'?[154,152,86]:[129,115,172];
 if(x<41&&y>=61&&tripodPurple.includes(rgb)&&e.riding_gloves)return rgb==='93,55,110'?[78,94,64]:[104,131,147];
 const jacket=['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated_jacket':null),source=tripodColorSource[rgb];
 if(x<39&&y<60&&jacket&&source)return actionPalettes[jacket]?.[source]||null;
 return null
}
function dressedTripod(detailed=false){
 const simple=!detailed&&tripodArt.complete&&tripodArt.naturalWidth,im=simple?tripodArt:tripodDetailedArt,ids=actionEquipment(eq),off=(typeof SundanceBare!=='undefined'?SundanceBare.missing(eq):{});if(!im||!im.complete||!im.naturalWidth||(!ids.length&&!Object.keys(off).length))return im;
 const helmet=eq['blackhawk-flight-helmet']?'blackhawk-flight-helmet':eq.ski_helmet?'ski-helmet':eq.helmet?'bike-helmet':eq['gift-cap']?'gift-cap':eq['gift-beanie']?'gift-beanie':null,goggles=eq['blackhawk-flight-helmet']?null:eq.ski_goggles?'ski-goggles':eq.goggles?'fog-machines-goggles':eq['gift-sunglasses']?'gift-sunglasses':null;
 // These are existing approved inverted headgear sprites, re-registered to
 // the slightly smaller head on the Tripod pose (not upright overlays).
 const head=[
  helmet?{id:helmet==='blackhawk-flight-helmet'?helmet:eq.ski_helmet?'ski_helmet':eq.helmet?'helmet':helmet,im:tameDogArt.invert.options[helmet],src:helmet==='blackhawk-flight-helmet'?[25,50,27,24]:helmet==='ski-helmet'?[25,54,27,20]:[25,59,27,15],dst:helmet==='blackhawk-flight-helmet'?[16,47,15,15]:helmet==='ski-helmet'?[16,51,15,11]:[16,54,15,8]}:null,
  goggles?{im:tameDogArt.invert.options[goggles],src:[26,54,24,7],dst:[17,49,14,5]}:null
 ].filter(Boolean);
 const R=globalThis.SundanceRentals,rented=Object.keys(R?.look()||{}).filter(id=>eq[id]),without=rented.map(id=>[id,{...eq,[id]:false}]);
 const key='tripod|'+(simple?'simple':'detailed')+'|'+ids.join(',')+'|'+Object.keys(off).join(',')+'|'+(globalThis.SundanceRentals?.lookKey()||'');if(actionCache.has(key))return actionCache.get(key);
 try{
  const canvas=document.createElement('canvas');canvas.width=80;canvas.height=80;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0);
  const d=c.getImageData(0,0,80,80);for(let i=0;i<d.data.length;i+=4){const p=d.data;if(!p[i+3])continue;const n=i/4,rgb=[p[i],p[i+1],p[i+2]].join(','),source=simple?(SIMPLE_TRIPOD_COLOR[rgb]||rgb):rgb;let newColor=tripodPixel(eq,n%80,Math.floor(n/80),source);if(newColor){for(const [id,rest] of without)if(String(tripodPixel(rest,n%80,Math.floor(n/80),source))!==String(newColor))newColor=R.tint(id,newColor);p[i]=newColor[0];p[i+1]=newColor[1];p[i+2]=newColor[2]}}c.putImageData(d,0,0);
  for(const h of head)if(tameDogReady(h.im))c.drawImage(R?.paint(h.id,h.im)||h.im,...h.src,...h.dst);
  if(head.every(h=>tameDogReady(h.im)))actionCache.set(key,canvas);return canvas
 }catch{return im}
}

function drawSetupAvatar(av){ const ctx=av.getContext('2d');if(mode==='set'&&!clinicMove&&!finaleRide){ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;SundanceSprites.blake(ctx,sport==='ski'?'ski-glide':'s-idle',eq,32,56,64);return}if(sport==='ski'){const id=clinicMove||(mode==='library'?libraryMoves()[libraryIndex]?.id:selectedMove().id);ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;if(id==='cattrackflap'&&unlocked(get(id))&&SundanceSkiTricks.drawFrontSkiFlap?.(ctx,SundanceSprites.composite?.('ski-glide',eq),'glide',.18,32,57,64))return;if(isSkiMove(id)||id==='back360'){SundanceSkiTricks.draw(ctx,id==='back360'?'ski360':id,skierCanvas(),32,57,64,.45,{eq});return}SundanceSprites.blake(ctx,'ski-glide',eq,32,56,64);return}const selectedId=mode==='library'?libraryMoves()[libraryIndex]?.id:selectedMove().id,selected=selectedId==='ski360'?'back360':selectedId;if(selected==='fullmoon'&&skiUtahEscorting()&&unlocked(get(selected))){ctx.clearRect(0,0,64,64);drawSkiUtahMoonPose(ctx,32,30,64,true);return}const imSpin=dressedSpin(selected)||(selected==='tripod'?dressedTripod():null);if(!clinicMove&&LEGENDARY.includes(selected)&&unlocked(get(selected))&&globalThis.BabyTrickArt){ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;if(BabyTrickArt.drawFrame(ctx,'blake',selected,selected==='fullmoon'?.5:.35,32,30,64,eq,'profile'))return}if(!clinicMove&&unlocked(get(selectedId))&&imSpin&&(imSpin.naturalWidth||imSpin.width)){ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;ctx.drawImage(imSpin,0,0,64,64);return}if(['set','library'].includes(mode)&&!clinicMove&&selected==='tamedog'&&unlocked(get('tamedog'))){const im=dressedTameDog('invert');if(im&&(im.naturalWidth||im.width)){ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,64,64);return}}
 SundanceSprites.blake(ctx,'s-idle',eq,32,56,64)
}
function skierCanvas(){const c=document.createElement('canvas');c.width=64;c.height=64;SundanceSprites.blake(c.getContext('2d'),'ski-glide',eq,32,57,64);return c}
const skiProgress=()=>mode==='perform'?Math.min(1,landingProgress()/landingBounds()[0]):0;
// Dani's successful practice tricks get a contact pose followed by a brief
// weight-absorption and recovery. This is visual only: B timing, scoring,
// camera, steering, and progression use the existing ride state unchanged.
const CLINIC_LANDING_RECOVERY=.32;
function clinicLandingPhase(t=performance.now()){
 if(!clinicMove||sport!=='snowboard'||!run||run.crash>0||run.hop||run.forwardHop)return null;
 if(mode==='perform'&&jump?.landed&&jump.clean&&landingProgress(t)>=.88)return {phase:'touchdown',progress:0};
 if(mode!=='ride'||!Number.isFinite(run.clinicLandAt))return null;
 const p=(run.elapsed-run.clinicLandAt)/CLINIC_LANDING_RECOVERY;
 if(p<0||p>=1)return null;
 return {phase:p<.62?'absorb':'recover',progress:p};
}
function drawClinicLanding(x,y,t=performance.now()){
 const q=clinicLandingPhase(t);if(!q)return false;
 if(q.phase==='recover'){
  const u=Math.max(0,Math.min(1,(q.progress-.62)/.38));
  // Resolve back to the same equipped glide atlas, feet fixed on the snow.
  return SundanceSprites.blake(g,'snowboard-glide',eq,x,y,32,Math.round(29+3*u));
 }
 const im=dressedTameDog('land');if(!im||!(im.naturalWidth||im.width))return false;
 const u=q.phase==='touchdown'?0:Math.sin(Math.PI*Math.min(1,q.progress/.62));
 const h=Math.round(40-4*u);g.imageSmoothingEnabled=false;
 g.drawImage(im,Math.round(x-20),Math.round(y-h*.8),40,h);return true;
}
function drawRider(pose,x,y){
 if(drawClinicLanding(x,y))return;
 if(pose==='fullmoon'&&mode==='perform'&&skiUtahEscorting()){drawSkiUtahMoonPose(g,x,y,40);return}
 if(sport==='ski'){if(pose==='cattrackflap'&&flapping()&&globalThis.SundanceCatTrackFlap?.elapsed){const motion=run.vx<-8?'turn-left':run.vx>8?'turn-right':'glide';if(SundanceSkiTricks.drawFrontSkiFlap?.(g,SundanceSprites.composite?.('ski-'+motion,eq),motion,SundanceCatTrackFlap.elapsed(run.flapUntil,run.elapsed),x,y,32))return}if((isSkiMove(pose)||pose==='back360')&&SundanceSkiTricks.draw(g,pose==='back360'?'ski360':pose,skierCanvas(),x,y,32,pose==='ski360'?Math.min(1,Math.max(0,(performance.now()-jump.at)/600)):skiProgress(),{eq}))return;const motion=pose==='wipeout'||pose==='brake'?'brake':pose==='turn-left'||pose==='turn-right'?pose:'glide';SundanceSprites.blake(g,'ski-'+motion,eq,x,y,32);return}
 // A 360 is the same full rotation in either sport. Alias only its visual pose, never its learned ID.
 if(pose==='ski360')pose='back360';else if(isSkiMove(pose))pose='ollie';
 if(pose==='cattrackflap'&&globalThis.SundanceCatTrackFlap?.draw?.(g,Math.abs(run?.vx||0)>35?'profile':Math.abs(run?.vx||0)>8?'three-quarter':'front',x,y,.5,SundanceCatTrackFlap.elapsed(run.flapUntil,run.elapsed),eq,'blake',run.vx< -8))return;
 if(mode==='perform'&&LEGENDARY.includes(pose)){const p=Math.min(1,landingProgress()/landingBounds()[0]);if(globalThis.BabyTrickArt?.drawAir(g,pose,p,x,y-14,48,eq,'profile',BabyTrickArt.moonEquipped?.(state.learned,state.slots)))return;pose='ollie'}
 const im=pose==='tripod'?dressedTripod():dressedSpin(pose)||dressedAction(pose);
 if(pose==='front180'&&mode==='perform'&&globalThis.SundanceFrontside180?.draw?.(g,{view:'profile',equipment:eq,x,y,w:40,progress:Math.min(1,landingProgress()/landingBounds()[0])}))return;
 if(isSpin(pose)&&mode==='perform'&&typeof SundanceTrickMotion!=='undefined'&&SundanceTrickMotion.draw(g,im,x,y,40,pose,Math.min(1,landingProgress()/landingBounds()[0])))return;
 if(im&&(im.naturalWidth||im.width)){
  const size=(im.naturalWidth||im.width)/2;
  g.imageSmoothingEnabled=false;
  g.drawImage(im,Math.round(x-size/2),Math.round(y-32),size,(im.naturalHeight||im.height)/2);
 } else {
  // The atlas only contains these four motions. A future or legacy learned
  // trick without a dedicated action PNG must never produce an invalid key
  // and make the rider invisible.
  const motion=pose==='wipeout'?'brake':['turn-left','turn-right','brake','glide'].includes(pose)?pose:'glide';
  SundanceSprites.blake(g,'snowboard-'+motion,eq,x,y,32);
 }
}
// Four tiny native pixel glyphs, outlined in snow so the impact reads against
// any obstacle. Only the rider's local crash changes; the camera never flashes.
const IMPACT_GLYPHS=['111101101101111','111101101101111','111100110100100','010010010000010'];
function drawImpact(x,y){
 const left=Math.round(x)-7,top=Math.round(y)-39;
 const cells=[];for(let n=0;n<IMPACT_GLYPHS.length;n++)for(let i=0;i<15;i++)if(IMPACT_GLYPHS[n][i]==='1')cells.push([left+n*4+i%3,top+Math.floor(i/3)]);
 g.fillStyle='#fffdf1';for(const [xx,yy] of cells)g.fillRect(xx-1,yy-1,3,3);
 g.fillStyle='#81283f';for(const [xx,yy] of cells)g.fillRect(xx,yy,1,1);
}
function drawClinicJerry(t,p){const T=globalThis.SundanceSkiTricks;if(!T)return;let f=mode==='demo'?Math.min(1,Math.max(0,(t-jump.demoStarted)/CLINIC_DEMO_MS)):mode==='ride'?0:1;const performing=mode==='demo'&&f>.27&&f<.77,im=T.art('jerrySki')||patrolArt['patrol-ski-back'];if(!im||!(im.naturalWidth||im.width))return;const h=31,w=Math.round(h*im.naturalWidth/im.naturalHeight),x=Math.round(Math.min(145-w/2,Math.max(w/2,p.x+22+f*8))),y=Math.round(p.y+9+f*52-(performing?Math.sin((f-.27)/.5*Math.PI)*9:0));if(performing){T.draw(g,clinicMove,im,x,y,32,clinicMove==='ski360'?Math.min(1,(t-jump.demoStarted-CLINIC_DEMO_MS*.27)/600):(f-.27)/.5,{actor:'jerry'});return}if(!T.drawPose(g,f>.77?'right':'front-neutral',x,y,32,{actor:'jerry'})){g.imageSmoothingEnabled=false;g.drawImage(im,x-Math.round(w/2),y-h,w,h)}}
function drawClinicDani(t,p){if(isSkiMove(clinicMove))return drawClinicJerry(t,p);let f=mode==='demo'?Math.min(1,Math.max(0,(t-jump.demoStarted)/CLINIC_DEMO_MS)):mode==='ride'?0:1;const performing=mode==='demo'&&f>.27&&f<.77;if(clinicMove==='front180'&&mode==='demo'&&performing){const x=Math.round(Math.min(125,Math.max(20,p.x+22+f*8))),y=Math.round(p.y+9+f*52-(performing?Math.sin((f-.27)/.5*Math.PI)*9:0));if(globalThis.SundanceFrontside180?.drawDani?.(g,{view:'profile',x,y,w:40,progress:(f-.27)/.5}))return}const im=performing&&clinicMove!=='front180'?clinicPose:clinicRidePose;if(!im.complete||!im.naturalWidth)return;let h=31,w=Math.round(h*im.naturalWidth/im.naturalHeight),x=Math.round(Math.min(145-w/2,Math.max(w/2,p.x+22+f*8))),y=Math.round(p.y+9+f*52-(performing?Math.sin((f-.27)/.5*Math.PI)*9:0));g.imageSmoothingEnabled=false;g.drawImage(im,x-Math.round(w/2),y-h,w,h)}
function riderPose(){
 if(run.forwardHop)return 'downhill';if(run.hop)return 'ollie';if(mode==='perform'&&tameDogPerform())return 'tamedog';if(mode==='perform'&&penguinPerform())return 'penguinslide'; if(run.crash>0||(mode==='perform'&&!jump.selectionClean))return 'wipeout';
 if(mode==='rescue')return 'wipeout';
 if(mode==='perform'&&jump.selectionClean)return jump.move.id==='tripod'&&typeof SundanceTrickMotion!=='undefined'?SundanceTrickMotion.tripodPhase(landingProgress()/landingBounds()[1]):jump.move.id==='indy'?(landingProgress()<.18||landingProgress()>.82?'ollie':'indy'):jump.move.id==='cattrackflap'?'ollie':jump.move.id;
 if(mode==='ride'&&flapping())return 'cattrackflap';
 return held.has('up')&&!flapping()?'brake':held.has('down')||held.has('b')?'downhill':run.vx<-8?'turn-left':run.vx>8?'turn-right':'glide';
}
const patrolArt=Object.fromEntries(['patrol-ski-left','patrol-ski-right','patrol-ski-back','patrol-sled-empty','patrol-sled-loaded'].map(n=>{const im=new Image();im.src='downhill/assets/'+n+'.png';return[n,im]}));
function startRescue(){
 if(mode==='rescue'||!run)return;
 downhillAudio('rescue');rjCompanion=null;ollieCompanion=null;camCompanion=null;camCompanionEnabled=false;mode='rescue';run.forwardHop=null;run.crash=Infinity;run.speed=0;run.vx=0;held.clear();padKey=null;jump=null;forkChoice=null;
 rescue={elapsed:0,reported:false,x:run.x,y:run.y,phase:'approach'};show();
}
function patrolSprite(id,x,y,h,mirror=false){
 const im=patrolArt[id];if(im.complete&&im.naturalWidth){const w=Math.max(1,Math.round(h*im.naturalWidth/im.naturalHeight));
  if(mirror){g.save();g.translate(Math.round(x),0);g.scale(-1,1);sprite(im,-w/2,y-h,w,h);g.restore()}else sprite(im,x-w/2,y-h,w,h);return}
 // Temporary loading silhouette.
 g.fillStyle='#732d3c';g.fillRect(Math.round(x)-5,Math.round(y)-h+4,10,h-8);g.fillStyle='#233749';g.fillRect(Math.round(x)-7,Math.round(y)-4,14,3);
}
function rescueFrame(dt){
 rescue.elapsed+=dt;
 const stage=rescue.elapsed<2.4?'approach':rescue.elapsed<3.2?'load':'depart';
 if(stage!==rescue.phase){rescue.phase=stage;show()}
 if(rescue.elapsed>=6.2&&!rescue.reported){
  rescue.reported=true;
  health=5;run.paid=true;exitSent=true;held.clear();mode='exit';
  send('sundance:patrol-rescue',{health,previousHealth:0,routeId:course.id,clinicMove});
  return;
 }
 snow(run.y);drawGraves(run.y);drawVillage(run.y,false);
 const p=project(rescue.x,rescue.y,run.y),e=rescue.elapsed;
 let skierX,skierY,sledX,sledY,angle=1,loaded=e>=3.2;
 if(e<2.4){
  const f=e/2.4;angle=Math.cos(f*Math.PI*4);skierY=p.y-100+f*115;
  skierX=p.x+18*f+Math.sin(f*Math.PI*4)*(1-f)*28;
  sledY=skierY-15;sledX=skierX-18*angle;
 }else if(e<3.2){
  skierX=p.x+18;skierY=p.y+15;sledX=p.x;sledY=p.y;
 }else{
  const f=Math.min(1,(e-3.2)/3);angle=Math.cos(f*Math.PI*5);
  skierX=p.x+18*Math.cos(f*Math.PI)+Math.sin(f*Math.PI*5)*24;skierY=p.y+15+f*132;
  sledX=skierX-18*angle;sledY=skierY-15;
 }
 skierX=Math.max(9,Math.min(151,skierX));sledX=Math.max(16,Math.min(144,sledX));
 const right=angle>=0,heading=right?'patrol-ski-right':'patrol-ski-left',sign=right?1:-1;
 if(!loaded){drawRider('wipeout',p.x,p.y);drawImpact(p.x,p.y)}
 // Handles face the patroller. The angled trailing position follows turns
 // continuously; the sled is drawn first so the skier remains in the foreground.
 g.strokeStyle='#52697b';g.lineWidth=1;g.beginPath();g.moveTo(Math.round(skierX-sign*5),Math.round(skierY)-11);g.lineTo(Math.round(sledX+sign*15),Math.round(sledY)-7);g.stroke();
 patrolSprite(loaded?'patrol-sled-loaded':'patrol-sled-empty',sledX,sledY,22,right);
 patrolSprite(heading,skierX,skierY,33);
 drawVillage(run.y,true);
 relayHint();
}
function rjPosition(){if(!rjEncounterEnabled||segment?.id!=='bishop-bowl')return null;const y=segment.length*.5;return {x:Math.max(27,Math.min(133,center(y)-(segment.trailHalfWidth||43)-8)),y}}
function updateRJCompanion(dt){
 // Cosmetic only: RJ does not enter the player's hazard, gear, trick or coin systems.
 if(!rjCompanion||!run||!segment||!['ride','air','perform','fork','cliff-fall'].includes(mode))return;
 const r=rjCompanion,behind=run.y-21,target=Math.max(25,Math.min(137,center(Math.max(0,behind))+10+5*Math.sin(run.elapsed*1.9)));
 if(r.segment!==segment.id){r.segment=segment.id;r.y=behind;r.x=target}
 else{const a=1-Math.exp(-Math.max(0,dt)*8);r.x+=(target-r.x)*a;r.y+=(behind-r.y)*a}
}
// Cam is a temporary render-only follower for the parent's active outing.
function updateCamCompanion(dt){
 if(!camCompanion||!run||!segment||!['ride','air','perform','fork','cliff-fall'].includes(mode))return;
 const r=camCompanion,behind=run.y-15,c=center(Math.max(0,behind)),sway=4*Math.sin(run.elapsed*1.25);
 const lanes=[run.x,...[rjCompanion,ollieCompanion].filter(q=>q?.segment===segment.id).map(q=>q.x)];
 const candidates=[-1,1].map(side=>({side,x:Math.max(25,Math.min(137,c+side*31+sway))}));
 const space=q=>Math.min(...lanes.map(x=>Math.abs(q.x-x)));
 let preferred=candidates.find(q=>q.side===r.side)||candidates[1],other=candidates.find(q=>q.side!==r.side)||candidates[0];
 // Hysteresis avoids rapid lane swaps when Blake crosses the center.
 if(space(other)>space(preferred)+7)preferred=other;r.side=preferred.side;
 if(r.segment!==segment.id){r.segment=segment.id;r.x=preferred.x;r.y=behind}
 else{const a=1-Math.exp(-Math.max(0,dt)*6);r.x+=(preferred.x-r.x)*a;r.y+=(behind-r.y)*a}
}
const crewRiderPaths={dottie:'assets/characters/finale/dottie-sled.png',aubin:'assets/characters/finale/aubin-ride.png',rj:'assets/characters/finale/rj-ride.png',ollie:'assets/characters/finale/ollie-ride.png',cam:'assets/world/cam.png',brett:'assets/characters/student-motion/brett-glide.png',rob:'assets/characters/finale/rob-ride.png',caleb:'assets/characters/finale/caleb-ride.png',kelsie:'assets/characters/finale/kelsie-ride.png',tom:'assets/characters/finale/tom-ride.png',kasey:'assets/characters/finale/kasey-ride.png',kenzie:'assets/characters/finale/kenzie-ride.png'};
const crewRiderArt={};let crewRiders=[],aubinNormalRide=null;
// Existing approved finale sheets and covered Aubin demonstration frames only.
// Never use a signature as a run event, trick award, or physical rider collision.
const CREW_SIGNATURES={
 'rob:back360':{seconds:1.15,frames:[0,1,2,3,0],air:10},
 'cam:penguinslide':{seconds:1.9,frames:[0,1,2,2,2,3,0],air:0},
 'kelsie:tripod':{seconds:1.7,frames:[0,1,2,2,3,0],air:0},
 'brett:tamedog':{seconds:1.25,frames:[0,1,2,2,3,0],air:12},
 'caleb:helicopter':{seconds:1.15,frames:[0,1,2,3,0],air:11},
 'kenzie:spin2160':{seconds:3.2,frames:Array.from({length:24},(_,i)=>i%4),air:18},
 'tom:indy':{seconds:1.45,frames:[0,1,2,2,3,0],air:12},
 'kasey:cattrackflap':{seconds:2,special:'flap',air:0},
 'aubin:quadcork1800grab':{seconds:2.35,special:'aubin',view:'profile',air:12},
 'aubin:laidoutwildcat':{seconds:1.48,special:'aubin',view:'rear',air:10}
};
let crewSignatureOffers=[];const crewSignatureArt={},crewSignatureSpecialReady=new Set();
function setCrewSignatures(offers){
 crewSignatureOffers=[];const seen=new Set();
 for(const offer of Array.isArray(offers)?offers:[]){if(!offer||typeof offer.id!=='string'||typeof offer.move!=='string')continue;const key=offer.id+':'+offer.move,def=CREW_SIGNATURES[key];if(!def||seen.has(key)||!crewRiders.includes(offer.id))continue;seen.add(key);crewSignatureOffers.push({...offer,...def,key});if(!def.special&&!crewSignatureArt[offer.id]){const im=new Image();im.src='assets/characters/finale/tricks/'+offer.id+'.png';crewSignatureArt[offer.id]=im}if(def.special)crewSignatureReady({...offer,...def,key})}
}
function crewSignatureCandidates(){return crewSignatureOffers.filter(v=>crewRiders.includes(v.id)&&state.learned.includes(v.move))}
function crewSignatureReady(v){
 if(crewSignatureSpecialReady.has(v.key))return true;
 if(v.special==='flap'){const art=globalThis.SundanceCatTrackFlap;if(['front','three-quarter','profile'].every(view=>art?.image?.(view,0,null,'kasey'))){crewSignatureSpecialReady.add(v.key);return true}return false}
 if(v.special==='aubin'){const art=globalThis.BabyTrickArt,c=document.createElement?.('canvas');if(!art?.drawFrame||!c?.getContext)return false;c.width=c.height=48;if(art.drawFrame(c.getContext('2d'),'aubin',v.move,0,24,24,32,{},v.view)){crewSignatureSpecialReady.add(v.key);return true}return false}
 const im=crewSignatureArt[v.id];return !!(im?.complete&&im.naturalWidth>=576&&im.naturalHeight>=112)
}
// Pick a safe screen-space lane behind Blake; never insert a new companion or
// move their actual world/physics state. Blend from and back to the ordinary lane.
function crewSignatureAnchor(rows,move,seatId=null){
 const actor=rows.find(r=>r.id===move.id);if(!actor)return null;
 const blake=project(run.x,run.y,run.y),scripted=[rjCompanion,ollieCompanion,camCompanion,calebRiderPos].filter(r=>r?.segment===segment.id).map(r=>({p:project(r.x,r.y,run.y),h:30,w:24}));
 // Reuse an existing rear slot, rather than crowding a fourth rider behind
 // Blake. If the performer starts ahead, that slot's occupant trades places.
 const rear=rows.filter(r=>r.p.y<blake.y-3&&(!seatId||r.id===seatId));
 const radii={cam:53,kelsie:47,brett:42,rob:40,caleb:40,kenzie:41,tom:44};
 const half=move.special==='aubin'?actor.h*.53:move.special==='flap'?actor.h*.61:actor.h*(radii[move.id]||44)/84;
 const top=move.special==='aubin'?actor.h*1.0:move.special==='flap'?actor.h:actor.h*1.10+(move.air?7:0);
 const bounds=r=>{const im=crewRiderArt[r.id];const w=r.w||r.h*(im?.naturalWidth||20)/(im?.naturalHeight||25);return {x:r.p.x,y:r.p.y,half:Math.max(8,w/2),top:r.h,bottom:2}};
 let best=null;for(const slot of rear){
  const occupants=[{x:blake.x,y:blake.y,half:12,top:25,bottom:2},...scripted.map(bounds),...rows.filter(r=>r.id!==move.id&&r.id!==slot.id).map(bounds)];
  if(slot.id!==move.id)occupants.push(bounds({...slot,p:actor.p}));
  const side=slot.p.x>=blake.x?1:-1;
  // The existing slot's height is preserved within a safe rear display band.
  // A small outward shift accounts for the wider native trick pose.
  for(const n of [0,3,6,9,12,15,18]){const x=Math.max(20,Math.min(140,slot.p.x+side*n)),y=Math.max(39,Math.min(blake.y-4,slot.p.y));
   const wy=Math.max(0,run.y+(y-blake.y)/.91),mid=project(center(wy),wy,run.y).x,width=segment.trailHalfWidth||50;
   // Keep even the widest trick within the snow lane, not over a tree/prop.
   if(x-half<Math.max(4,mid-width+1)||x+half>Math.min(156,mid+width-1)||y-top<2)continue;
   const gap=Math.min(...occupants.map(o=>Math.max(Math.abs(o.x-x)-o.half-half,y-top-(o.y+o.bottom),o.y-o.top-(y+2))));
   // Prefer the earliest safe place and avoid trading when an equally clear
   // existing slot can be used by the performer himself.
   const score=gap-(slot.id===move.id?0:1)-n*.03;
   if(gap>=1&&(!best||score>best.score))best={x,y,seat:slot.id,gap,score}
  }
 }return best
}
function crewSignatureTick(rows){
 if(finaleRide||clinicMove||exitSent||!run||!crewSignatureOffers.length)return null;
 const t=run.elapsed||0,seed=String(runId||'').split('').reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,0),s=run.crewSignatureVisual||(run.crewSignatureVisual={last:t,time:0,next:2.2+(seed%4)*.2,index:seed%crewSignatureOffers.length,active:null});
 const jump=t-s.last,dt=Math.min(.08,Math.max(0,jump));s.last=t;if(jump>.5){s.active=null;s.next=s.time+2.4}
 const riding=['ride','air','perform'].includes(mode)&&!paused&&!(run.crash>0);
 if(!riding){if(!['fork','ride','air','perform'].includes(mode)||run.crash>0){s.active=null;s.next=s.time+3;return null}if(!s.active)return null}
 if(riding)s.time+=dt;
 const candidates=crewSignatureCandidates();
 if(s.active&&!candidates.some(v=>v.key===s.active.move.key)){s.active=null;s.next=s.time+3}
 if(s.active&&s.time>=s.active.start+1.3+s.active.move.seconds+.9){s.active=null;s.next=s.time+4.6+(s.index%4)*.4}
 if(riding&&!s.active&&s.time>=s.next&&mode==='ride'&&run.speed>8&&candidates.length){
  for(let i=0;i<candidates.length;i++){const v=candidates[(s.index+i)%candidates.length],anchor=crewSignatureAnchor(rows,v);
   if(anchor&&crewSignatureReady(v)&&rows.some(r=>r.id===v.id)){s.index+=i+1;s.active={move:v,start:s.time,x:anchor.x,y:anchor.y,seat:anchor.seat,vx:0,turn:rows.find(r=>r.id===v.id).p.x>rows.find(r=>r.id===anchor.seat).p.x?-1:1};break}}
  if(!s.active)s.next=s.time+.6;
 }
 if(!s.active)return null;const a=s.active,age=s.time-a.start,anchor=crewSignatureAnchor(rows,a.move,a.seat),ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
 // If Blake steers into the slot, ease the performer into a clearer lateral lane.
 if(riding&&dt>0){const prevX=a.x;if(anchor){const amount=Math.min(1,dt*5);a.x+=Math.max(-52*dt,Math.min(52*dt,(anchor.x-a.x)*amount));a.y+=Math.max(-25*dt,Math.min(25*dt,(anchor.y-a.y)*amount))}a.vx=(a.x-prevX)/dt}
 const q=Math.max(0,Math.min(.999,(age-1.3)/a.move.seconds)),blend=age<1.3?ease(age/1.3):age>1.3+a.move.seconds?ease((1.3+a.move.seconds+.9-age)/.9):1;
 return {id:a.move.id,move:a.move,seat:a.seat,turn:a.turn,vx:a.vx,q,blend,x:a.x,y:a.y,perform:age>=1.3&&age<1.3+a.move.seconds}
}
function drawCrewSignature(sig,x,y,h){
 const v=sig.move,arc=Math.sin(Math.PI*sig.q)*Math.min(7,v.air*.45);
 groundShadow('#bbd6e4',Math.round(x-h*.32),Math.round(y+1),Math.round(h*.64),2);
 if(v.special==='flap'){const art=globalThis.SundanceCatTrackFlap,heading=art?.downhillHeading?.(sig.vx);return !!(heading&&art.draw?.(g,heading.view,x,y,Math.max(.25,h/72),sig.q*2,null,'kasey',heading.mirror))}
 if(v.special==='aubin')return !!globalThis.BabyTrickArt?.drawFrame?.(g,'aubin',v.move,sig.q,x,y-arc-h*.45,h*1.25,{},v.view);
 const im=crewSignatureArt[v.id];if(!im?.complete||!im.naturalWidth)return false;
 const scale=h/84,frame=v.frames[Math.floor(sig.q*v.frames.length)];g.imageSmoothingEnabled=false;g.drawImage(im,frame*144,0,144,112,Math.round(x-72*scale),Math.round(y-arc-104*scale),144*scale,112*scale);return true
}

function initCrewRiders(ids,signatures=[]){crewRiders=[...new Set((Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&Object.hasOwn(crewRiderPaths,id)&&(id!=='dottie'||finaleRide)))];if(!finaleRide&&crewRiders.includes('aubin')&&!aubinNormalRide){aubinNormalRide=new Image();aubinNormalRide.src='assets/characters/family-v2/aubin-downhill-native.png'}for(const id of crewRiders)if(!crewRiderArt[id]){const im=new Image();im.src=crewRiderPaths[id];crewRiderArt[id]=im}setCrewSignatures(finaleRide?[]:signatures)}
function drawCrewSprite(id,x,y,h){
 // Normal downhill uses a separate, true 2x game-size companion. Finale and
 // park/demo art remain their approved originals.
 const aubinNative=id==='aubin'&&!finaleRide&&aubinNormalRide?.complete&&aubinNormalRide.naturalWidth;
 const im=aubinNative?aubinNormalRide:crewRiderArt[id];if(!im?.complete||!im.naturalWidth)return;
 // Ollie's approved family glide is already a 45x46 physical-pixel cel;
 // preserve its small glasses and ski tips instead of resampling to 36/38.
 const native=aubinNative||(!finaleRide&&id==='ollie'&&im.naturalWidth===45&&im.naturalHeight===46);
 const targetH=native?Math.min(h,im.naturalHeight/2):h,w=Math.max(6,Math.round(targetH*im.naturalWidth/(im.naturalHeight||targetH)));
 groundShadow('#bbd6e4',Math.round(x-w*.45),Math.round(y+1),Math.round(w*.9),2);g.imageSmoothingEnabled=false;
 if(native&&targetH*2===im.naturalHeight){g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x*2-im.naturalWidth/2),Math.round(y*2-im.naturalHeight));g.restore();return}
 g.drawImage(im,Math.round(x-w/2),Math.round(y-targetH),w,targetH)
}

// Each friend keeps a lane, and slides beside Blake when he rides into it so nobody is hidden behind him.
function crewLane(i,lane,c){
 const blake=run.x-c,all=run.crewLanes||(run.crewLanes={}),r=all[i]||(all[i]={x:lane,t:performance.now(),side:0}),gap=19;
 let want=lane;
 if(Math.abs(blake-lane)<gap){if(!r.side)r.side=lane?(Math.abs(lane)>=29&&Math.sign(lane)*(blake+Math.sign(lane)*gap)<=42?Math.sign(lane):-Math.sign(lane)):(blake>0?-1:1);want=blake+r.side*gap}
 else if(Math.abs(blake-lane)>gap+4)r.side=0;else if(r.side)want=blake+r.side*gap;
 const now=performance.now(),dt=Math.max(0,Math.min(.1,(now-r.t)/1000));r.t=now;r.x+=(want-r.x)*(1-Math.exp(-dt*7));return r.x
}
// A crew bigger than three spreads down the slope ahead of Blake: [lane, distance ahead].
const CREW_AHEAD=[[-34,26],[33,30],[-11,42],[13,50],[-33,58],[35,64],[-8,74],[19,82]];
function crewAhead(sceneY,place,rows=[]){
 for(let i=crewRiders.length-1;i>=3;i--){
  const id=crewRiders[i],[lane,d]=CREW_AHEAD[(i-3)%CREW_AHEAD.length],y=run.y+d,c=center(Math.max(0,y)),kid=['rj','ollie'].includes(id);
  const all=run.crewSpread||(run.crewSpread={}),r=all[i]||(all[i]={x:lane,t:performance.now()});
  // They steer around rocks, trees and jumps, so nobody covers one Blake needs to see.
  let want=lane+5*Math.sin(run.elapsed*1.2+i*1.7);
  for(const h of HAZARDS)if(h.y>y-26&&h.y<y+30&&Math.abs(h.x-c-want)<h.r+12)want=h.x-c+(h.x-c>want||h.x-c>22?-1:1)*(h.r+12);
  for(const f of FEATURES)if(f.y>y-20&&f.y<y+34){const q=center(f.y)+(f.offset||0)-c,room=(f.width||20)/2+9;if(Math.abs(q-want)<room)want=q+(q>want||q>16?-1:1)*room}
  want=Math.max(-40,Math.min(40,want));
  const now=performance.now(),dt=Math.max(0,Math.min(.1,(now-r.t)/1000));r.t=now;r.x+=(want-r.x)*(1-Math.exp(-dt*4));
  const p=place(project(Math.max(20,Math.min(140,c+r.x)),y,sceneY),y);if(p.y<170)rows.push({id,p,h:id==='ollie'?23:kid?18:24})
 }return rows
}
function drawCrewRiders(sceneY){if(!run||!segment||!['ride','air','perform','fork','drop','cliff-fall'].includes(mode))return;if(finaleRide&&typeof FinaleRide!=='undefined'){FinaleRide.riders(sceneY);return}if(finaleRide){const formation=[[-33,-23],[0,-23],[33,-23],[-39,7],[39,7],[-33,38],[0,38],[33,38],[-33,69],[0,69],[33,69],[20,20]];for(let i=crewRiders.length-1;i>=0;i--){const id=crewRiders[i],[offset,d]=formation[i],y=run.y+d,c=project(center(Math.max(0,y)),y,sceneY),cx=Math.max(43,Math.min(117,c.x)),x=cx+offset+2*Math.sin(run.elapsed*1.6+i);drawCrewSprite(id,x,c.y,id==='dottie'?13:['rj','ollie'].includes(id)?15:18)}return}const rows=crewAhead(sceneY,hopCliff);for(let i=Math.min(3,crewRiders.length)-1;i>=0;i--){const id=crewRiders[i],side=[-29,29,0][i%3],y=run.y-(side?6:id==='ollie'?32:20),c=center(Math.max(0,y)),x=Math.max(20,Math.min(140,c+crewLane(i,side,c)+4*Math.sin(run.elapsed*1.7+i*1.9))),p=hopCliff(project(x,y,sceneY),y);rows.push({id,p,h:id==='ollie'?23:Math.max(10,(id==='rj'?19:25))})}
 const sig=crewSignatureTick(rows),actor=sig&&rows.find(r=>r.id===sig.id),seat=sig&&rows.find(r=>r.id===sig.seat),trade=actor&&seat&&actor!==seat;
 for(const r of rows){let {x,y}=r.p;
  // Two riders trade their existing slots with opposing lateral arcs, so
  // neither disappears or passes through the other's center on transition.
  const arc=trade?Math.sin(Math.PI*sig.blend)*12:0,turn=sig?.turn||1;
  if(sig?.id===r.id){x+=(sig.x-x)*sig.blend+arc*turn;y+=(sig.y-y)*sig.blend;if(sig.perform&&drawCrewSignature(sig,x,y,r.h))continue}
  else if(trade&&r===seat){x+=(actor.p.x-x)*sig.blend-arc*turn;y+=(actor.p.y-y)*sig.blend}
  drawCrewSprite(r.id,x,y,r.h)
 }
}
function drawCam(sceneY){
 drawCrewRiders(sceneY);
 drawCalebRider(sceneY);
 const rider=kelsieRiding?(kelsieRider.complete&&kelsieRider.naturalWidth?kelsieRider:kelsieRiderFallback):brettRiding?brettRider:camRider;
 if(!camCompanion||!['ride','air','perform','fork','cliff-fall'].includes(mode)||!rider.complete||!rider.naturalWidth)return false;
 const r=camCompanion,p=hopCliff(project(r.x,r.y,sceneY),r.y);if(p.y<-20||p.y>165)return false;
 const h=31,w=Math.max(1,Math.round(h*rider.naturalWidth/(rider.naturalHeight||h)));
 groundShadow('#c6dce5',p.x-7,p.y+1,14,2);
 if(brettRiding){ // Brett’s source is a padded 64×64 sprite; scale the 42×54 opaque content, not the padding.
  const bw=Math.round(h*42/54);g.imageSmoothingEnabled=false;g.drawImage(rider,11,3,42,54,Math.round(p.x-bw/2),Math.round(p.y-h),bw,h)
 }else sprite(rider,p.x-w/2,p.y-h,w,h);return true
}
// Kasey's quest: four Ski Utah students wait halfway down Grizzly Bowl, then ski in a line behind Blake.
let kaseyQuestActive=false,kaseyMode=null,kaseyKids=[];const kaseyImages={};
const skiUtahEscorting=()=>kaseyQuestActive&&kaseyMode==='follow'&&!clinicMove&&!finaleRide;
function skiUtahCoveredOutfit(){
 const look={...eq};
 if(!look.blackpants&&!look.pants&&!look.snow_pants)look.blackpants=true;
 if(!['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','gift-long-sleeve','gift-tee-teal','gift-tee-pine'].some(id=>look[id]))look.jacket=true;
 return look;
}
// In the student escort the named gag is a fully clothed airborne pose.
// The group reaction is ordinary nonblocking dialogue, not a new reward or quest.
function drawSkiUtahMoonPose(ctx,x,y,w,preview=false){
 const look=skiUtahCoveredOutfit();
 if(sport==='ski'){SundanceSprites.blake(ctx,'ski-glide',look,x,y,w);return}
 // Phase zero is the existing fully covered Full Moon approach. Never show
 // the peek/full skin phases while the students are riding with Blake.
 if(globalThis.BabyTrickArt?.drawFrame(ctx,'blake','fullmoon',0,x,y-(preview?0:10),w,look,'profile'))return;
 SundanceSprites.blake(ctx,'snowboard-glide',look,x,y,w);
}
function skiUtahTrickReaction(q){
 if(!skiUtahEscorting()||!run||!q?.selectionClean||q.move?.id!=='fullmoon'||!state.learned.includes('fullmoon')||q.skiUtahReacted)return false;
 q.skiUtahReacted=true;run.skiUtahReactionUntil=run.elapsed+1.7;window.SundanceAudio?.stopEffect?.('ski-utah-ahh');downhillAudio('ski-utah-ahh');skiUtahAhh=true;updateSkiUtahReaction();return true;
}
let skiUtahAhh=false;function updateSkiUtahReaction(){
 const node=$('ski-utah-reaction');
 if(!node)return;
 const visible=!!(skiUtahEscorting()&&run&&!paused&&!exitSent&&['ride','air','perform','fork'].includes(mode)&&run.skiUtahReactionUntil>run.elapsed);
 node.hidden=!visible;
 if(skiUtahAhh&&!visible){skiUtahAhh=false;window.SundanceAudio?.stopEffect?.('ski-utah-ahh')}
 if(visible&&node.textContent!=='Ski Utah kids: Ahhhhh!')node.textContent='Ski Utah kids: Ahhhhh!';
}
const kaseyImage=(n,dir)=>{const k=n+dir;if(!kaseyImages[k]){kaseyImages[k]=new Image();kaseyImages[k].src='ski-utah/assets/student-'+n+'-'+dir+'.png'}return kaseyImages[k]};
function initKasey(state){kaseyMode=kaseyQuestActive&&['wait','follow'].includes(state)?state:null;kaseyKids=[];if(kaseyMode)for(let n=1;n<=4;n++)for(const d of ['down','left','right'])kaseyImage(n,d)}
const kaseyWaitY=()=>kaseyMode==='wait'&&segment?.id==='grizzly-bowl-after-junction'?segment.length*.48:null;
function updateKasey(dt){
 if(kaseyMode!=='follow'||!run||!segment||!['ride','air','perform','fork','cliff-fall'].includes(mode))return;
 // Each student glides down Blake's own line, a fixed distance behind him.
 const t=run.kaseyTrail||(run.kaseyTrail=[]);
 // A new section restarts its distance at the top: carry the line across so the students stay behind Blake.
 const crossed=run.kaseySegment!==segment.id&&t.length>0;
 if(run.kaseySegment!==segment.id){const last=t[0];if(last)for(const q of t){if(q===last)continue;q.y+=run.y-last.y;q.x+=run.x-last.x}if(last){last.y=run.y;last.x=run.x}run.kaseySegment=segment.id}
 while(t.length&&t[0].y>=run.y)t.shift();
 t.unshift({x:run.x,y:run.y});while(t.length>2&&t.at(-2).y<run.y-80)t.pop();
 const at=y=>{for(let i=1;i<t.length;i++)if(t[i].y<=y){const a=t[i],b=t[i-1];return a.x+(b.x-a.x)*(y-a.y)/((b.y-a.y)||1)}return t.at(-1).x};
 kaseyKids=[1,2,3,4].map(n=>{const y=run.y-12*n,turn=at(y+6)-at(y-6),was=kaseyKids[n-1]?.dir||'down';
  // Turn on a real carve and straighten only once it ends, so they never flicker between poses.
  const dir=turn>3?'right':turn<-3?'left':Math.abs(turn)<1||was==='right'&&turn<0||was==='left'&&turn>0?'down':was;
  // Sections bend differently. Ease out the difference instead of hopping sideways at the join.
  const old=kaseyKids[n-1],line=Math.max(25,Math.min(137,at(y))),x=old&&!crossed?old.line+Math.max(-2.5,Math.min(2.5,line-old.line)):line,side=project(x,y,run.y).x-project(run.x,run.y,run.y).x;
  const ease=crossed&&old?old.side-side:(old?.ease||0)*.95;
  return {n,x:x+ease,line:x,y,dir,ease:Math.abs(ease)<.3?0:ease,side:side+ease}});
}
function drawKasey(sceneY){
 if(!run||!segment)return;const wait=kaseyWaitY();let kids=[];
 if(wait!==null){const c=center(wait);kids=[[-19,0],[-6,9],[8,-4],[21,6]].map(([dx,dy],i)=>({n:i+1,x:c+dx,y:wait+dy,dir:i<2?'right':'left'}))}
 else if(kaseyMode==='follow')kids=kaseyKids;
 for(const k of [...kids].sort((a,b)=>a.y-b.y)){const art=kaseyImage(k.n,k.dir),p=hopCliff(project(k.x,k.y,sceneY),k.y);if(p.y<-20||p.y>165||!art.complete||!art.naturalWidth)continue;const h=23,w=Math.round(h*art.naturalWidth/art.naturalHeight);groundShadow('#c6dce5',p.x-5,p.y+1,10,2);sprite(art,p.x-w/2,p.y-h,w,h)}
}
function maybeKaseyKids(t){const y=kaseyWaitY();if(y===null||!run||run.kaseyMet||mode!=='ride'||run.crash>0||run.hop||run.forwardHop||(!run.kaseyReturnReady&&run.y<y-30))return false;run.kaseyReturnReady=false;run.kaseyMet=true;run.kaseyVisit=(run.kaseyVisit||0)+1;run.speed=0;run.vx=0;run.upHeldAt=null;pauseRun(true,t);send('sundance-kasey-kids',{segmentId:segment.id,visit:run.kaseyVisit});return true}
function updateOllieCompanion(dt){
 updateKasey(dt);
 // Presentation only. No hazards, tricks, prizes or player control changes.
 if(!ollieCompanion||!run||!segment||!['ride','air','perform','fork','cliff-fall'].includes(mode))return;
 const r=ollieCompanion,behind=run.y-18,c=center(Math.max(0,behind));
 const target=Math.max(25,Math.min(137,(rjCompanion?c-17:c*.7+run.x*.3-13)+3*Math.sin(run.elapsed*1.35)));
 if(r.segment!==segment.id){r.segment=segment.id;r.y=behind;r.x=target}
 else{const a=1-Math.exp(-Math.max(0,dt)*7),dx=(target-r.x)*a;r.x+=dx;r.y+=(behind-r.y)*a;if(Math.abs(dx)>.15)r.direction=Math.sign(dx)}
}
function drawOllie(sceneY){
 drawKasey(sceneY);
 if(!ollieCompanion||!['ride','air','perform','fork','cliff-fall'].includes(mode))return false;
 const preferred=run.speed<12?ollieWedge:ollieGlide,art=preferred.complete&&preferred.naturalWidth?preferred:ollieSkier;if(!art.complete||!art.naturalWidth)return false;
 const r=ollieCompanion,p=hopCliff(project(r.x,r.y,sceneY),r.y);if(p.y<-20||p.y>165)return false;
 const h=24,w=Math.max(1,Math.round(h*art.naturalWidth/(art.naturalHeight||h)));
 groundShadow('#c6dce5',p.x-5,p.y+1,10,2);
 if(r.direction>0){g.save();g.translate(p.x,0);g.scale(-1,1);sprite(art,-w/2,p.y-h,w,h);g.restore()}
 else sprite(art,p.x-w/2,p.y-h,w,h);
 return true
}
function drawRJ(sceneY,t=performance.now()){
 const r=rjCompanion||rjPosition();if(!r)return;const p=rjCompanion?hopCliff(project(r.x,r.y,sceneY),r.y):project(r.x,r.y,sceneY);if(p.y<-20||p.y>165)return;
 const f=rjCompanion?Math.max(0,Math.min(1,(t-r.popAt)/620)):1;
 const height=rjCompanion?Math.round(Math.sin(f*Math.PI)*12):0;
 if(rjCompanion&&f>0){groundShadow('#d4e6f2',p.x-5,p.y+1,10,2);if(f<.75){g.fillStyle='#f6fbff';g.fillRect(p.x-9,p.y-2,3,2);g.fillRect(p.x+7,p.y-3,3,2)}}
 const art=rjCompanion?rjStanding:rjSnowbank;if(art.complete&&art.naturalWidth){const h=rjCompanion?28:Math.round(52*art.naturalHeight/art.naturalWidth),w=rjCompanion?Math.round(h*art.naturalWidth/art.naturalHeight):52;sprite(art,p.x-w/2,p.y-h-height,w,h)}else if(rjCompanion){g.fillStyle='#334b63';g.fillRect(p.x-3,p.y-18-height,6,5);g.fillStyle='#8897b9';g.fillRect(p.x-4,p.y-13-height,8,7);g.fillStyle='#c72d31';g.fillRect(p.x-3,p.y-6-height,2,5);g.fillRect(p.x+1,p.y-6-height,2,5);g.fillRect(p.x-5,p.y-1-height,10,1)}else{g.fillStyle='#d4e6f2';g.fillRect(p.x-14,p.y-5,28,5);g.fillStyle='#c72d31';g.fillRect(p.x-4,p.y-19,3,16);g.fillRect(p.x+3,p.y-17,3,14)}
 if(!rjCompanion){const y=Math.round(r.y/29)*29,x=center(y)-64,near=backgroundTreeRect(x,y,sceneY);sprite(pine,near.x,near.y,near.w,near.h)}
}
function renderRJPop(t){snow(run.y);drawLost(run.y);drawGraves(run.y);drawVillage(run.y,false);withRiderLayers(()=>{drawCam(run.y);drawOllie(run.y);drawRJ(run.y,t);const p=project(run.x,run.y,run.y);drawRider('brake',p.x,p.y)});drawVillage(run.y,true)}
let kelsieTasks=[],kelsieSnowTasks=[],kelsieGroomProps=[],kelsieGroomReplayTasks=[],kelsieOfferedTasks=new Set();
const kelsieTrailList=v=>Array.isArray(v)?[...new Set(v.filter(x=>['no-excuse','snow-stake'].includes(x)))]:[];
function refreshKelsieTasks(m){if(!initialized||String(m.runId)!==runId||!run||exitSent)return false;kelsieTasks=kelsieTrailList(m.kelsieTasks).filter(id=>!kelsieOfferedTasks.has(id));if(Array.isArray(m.kelsieSnowTasks))kelsieSnowTasks=kelsieTrailList(m.kelsieSnowTasks).filter(id=>kelsieTasks.includes(id));if(Array.isArray(m.kelsieGroomProps))kelsieGroomProps=kelsieTrailList(m.kelsieGroomProps);if(Array.isArray(m.kelsieGroomReplayTasks))kelsieGroomReplayTasks=kelsieTrailList(m.kelsieGroomReplayTasks);return true}
function maybeKelsieTask(t){
 if(!run||mode!=='ride'||run.hop||run.forwardHop||kelsieOfferedTasks.has(segment.id)||(!kelsieTasks.includes(segment.id)&&!kelsieGroomReplayTasks.includes(segment.id))||run.y<(segment.id==='snow-stake'?stumpEnd(FEATURES.find(f=>f.art==='snow-stump')||{y:170})+10:END-35))return false;
 const replay=kelsieGroomReplayTasks.includes(segment.id)&&!kelsieTasks.includes(segment.id);
 kelsieOfferedTasks.add(segment.id);kelsieTasks=kelsieTasks.filter(id=>id!==segment.id);run.speed=0;run.vx=0;pauseRun(true,t);send('sundance-kelsie-task',{segmentId:segment.id,...(replay?{replay:true}:{})});return true
}
function maybeRJEncounter(t){const r=rjPosition();if(!rjEncounterEnabled||!r||!run||run.rjOffered||mode!=='ride'||run.crash>0||run.hop||run.forwardHop||(!run.rjReturnReady&&run.y<r.y))return false;run.rjReturnReady=false;run.rjOffered=true;run.rjVisit=(run.rjVisit||0)+1;run.speed=0;run.vx=0;run.x=r.x+30;run.y=r.y+3;run.upHeldAt=null;snow(run.y);drawLost(run.y);drawGraves(run.y);drawVillage(run.y,false);withRiderLayers(()=>{drawCam(run.y);drawOllie(run.y);drawRJ(run.y);const p=project(run.x,run.y,run.y);drawRider('brake',p.x,p.y)});drawVillage(run.y,true);pauseRun(true,t);send('sundance-rj-encounter',{segmentId:segment.id,visit:run.rjVisit});return true}
// Reports run events to the audio system once, on change. It never affects play.
let runAudio={run:null,brake:false,dir:0,crash:0};
function observeRunAudio(){
 const a=window.SundanceAudio;if(!a||!run||exitSent)return;if(paused||mode==='pipeline'||mode==='avalanche'){runAudio.needsSync=true;return}if(runAudio.needsSync){runAudio.needsSync=false;a.scene?.('run-'+course.id,true)||/black/.test(course.difficulty)&&a.scene?.('downhill-black',true)||course.difficulty==='blue'&&a.scene?.('downhill-blue',true)||a.scene?.('downhill',true)}
 const riding=['ride','air','perform','fork','cliff-fall'].includes(mode),live=mode==='ride'&&!run.crash,brake=live&&held.has('up'),dir=live?(held.has('right')?1:0)-(held.has('left')?1:0):0;
 if(riding&&runAudio.run!==run){runAudio.run=run;a.effect?.('run-start')}
 if(brake&&!runAudio.brake)a.effect?.('brake');
 if(dir&&dir!==runAudio.dir)a.effect?.(sport==='ski'?'ski-swoosh':'snowboard-carve');
 if(runAudio.crash>0&&!(run.crash>0))a.effect?.('recover');
 runAudio.brake=brake;runAudio.dir=dir;runAudio.crash=run.crash;
 a.state?.(mode==='rescue'?'rescue':!riding?'setup':segment&&!segment.next&&segment.length-run.y<260?'final-stretch':'ride');
 a.companions?.(rjCompanion?['rj']:[]);
}
function loop(t){updateSkiUtahReaction();observeRunAudio();if(woozyUntil&&Date.now()>=woozyUntil)woozy=false;updateLostToast(t);if(mode==='avalanche'){const p=avalancheSession;if(p&&!p.ready&&!paused){p.wait+=Math.min(.05,Math.max(0,(t-last)/1000));if(p.wait>6){hint.textContent='Avalanche loading · MENU to leave';relayHint()}}last=t;requestAnimationFrame(loop);return}if(mode==='pipeline'){last=t;requestAnimationFrame(loop);return}if(paused||exitSent){if(paused&&rjCompanion?.popping){renderRJPop(t);if(t-rjCompanion.popAt>=620)rjCompanion.popping=false}last=t;requestAnimationFrame(loop);return}if(padKey&&mode==='library'&&t>=padRepeatAt){press(padKey);padRepeatAt=t+135}let dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(mode==='rescue'){rescueFrame(dt);requestAnimationFrame(loop);return}
 if(run&&['ride','air','perform','drop','park-approach'].includes(mode))run.elapsed+=dt;updateLostRetry();
 if(mode==='ride'&&segment.id==='marmot-gulch'&&!run.marmotOffered&&!clinicMove&&!finaleRide){run.marmotOffered=true;send('sundance-marmot-encounter',{segmentId:segment.id});}
 if(maybeKelsieTask(t)||maybeKaseyKids(t)||maybeRJEncounter(t)){requestAnimationFrame(loop);return}
 if(mode==='park-approach'){advanceParkApproach(dt,t);if(mode==='park-gate'){requestAnimationFrame(loop);return}updateRideHUD(ui.querySelector('.hud'))}
 else if(mode==='drop'){advanceStumpDrop(dt);updateRideHUD(ui.querySelector('.hud'))}
 else if(mode==='cliff-fall'){advanceRouteEvent(dt);updateRideHUD(ui.querySelector('.hud'))}
 else if(mode==='ride'&&run.hop){advanceUphillHop(dt);updateRideHUD(ui.querySelector('.hud'))}
 else if(mode==='ride'){let flap=flapping(),braking=held.has('up')&&!flap,fast=!finaleRide&&boosting(),target=flap?run.flapSpeed:(run.crash>0?8:braking?0:fast?downBoostBase():finaleRide?44:32)*(woozy?.72:1)*(run.crash>0||braking?1:gearStats.speed*injurySpeed()*trailPace()*difficultyPace()*powderDrag());if(flatPatch()?.scoot&&!braking&&!fast&&!flap&&run.speed<22)target=8;
 run.speed+=Math.max(-dt*75,Math.min(dt*(!braking&&!run.crash&&(fast||flapping())?boostAcceleration():48*gearStats.accel),target-run.speed));let dir=Number(held.has('right'))-Number(held.has('left')),vxTarget=run.crash>0?0:dir*(braking?42:sport==='ski'?82:76)*(woozy?.64:1),rate=dir?(sport==='ski'?300:245):350;if(!dir&&run.mogulRebound?.until>run.elapsed)vxTarget=run.mogulRebound.side*58;run.vx+=Math.max(-rate*dt,Math.min(rate*dt,vxTarget-run.vx));let oldX=run.x,oldY=run.y;run.x=Math.max(18,Math.min(142,run.x+run.vx*dt));run.y+=run.speed*dt;run.topSpeed=Math.max(run.topSpeed,run.speed);checkTerrain(oldX,oldY,run.x,run.y,dt);if(run.forwardHop&&run.elapsed-run.forwardHop.started>=run.forwardHop.duration)run.forwardHop=null;if(mode==='rescue'){rescueFrame(0);requestAnimationFrame(loop);return}run.crash=Math.max(0,run.crash-dt*1000);if(maybeRouteEvent()){requestAnimationFrame(loop);return}if(maybeAvalanche()){requestAnimationFrame(loop);return}if(maybeOllieHalfway()){requestAnimationFrame(loop);return}if(maybeBabyPark(oldY,run.y,t)||maybeParkEntry(oldY,run.y,t)){requestAnimationFrame(loop);return}if(!maybeFork(oldY,run.y,t))checkFeature(oldY,run.y,t,oldX);if(mode==='pipeline'){requestAnimationFrame(loop);return}if(mode==='ride'){if(run.y>=END){const next=segments.find(s=>s.id===segment.next);if(next&&tooHard(next.difficulty)){const opt={target:next.id,direction:'straight',label:next.name,difficulty:next.difficulty};advanceTrailOptions([opt],t)}else if(!segment.next||!travelTo(segment.next))finish();else{show();tell('Continuing on '+segment.name)}}else if(run.msgUntil&&t>run.msgUntil){run.message='';run.msgUntil=0;hint.textContent='← → Carve · A Hop · B/↓ Boost · ↑ Brake'}if(mode==='ride'&&!run.message)hint.textContent=flapping()?'Flap boost! · Keep steering':segment.physicalFork&&segment.physicalFork.at>=run.y&&segment.physicalFork.at-run.y<70?segment.name+' splits ahead · Choose at the sign':sport!=='ski'&&FEATURES.some(f=>f.y>=run.y&&f.y-run.y<52&&!run.used.has(keyFor(f.id||f.y)))?'Feature ahead! Steer toward it.':trailPace()<1?(flatPatch()?.scoot&&run.speed<22?'Scoot · Hold B to push through':'Flat traverse · Hold B to keep moving'):'← → Carve · A Hop · B/↓ Boost · ↑ Brake';updateRideHUD(ui.querySelector('.hud'))}}
 if(mode==='pipeline'){requestAnimationFrame(loop);return}updateChoice(t);updateRJCompanion(dt);updateOllieCompanion(dt);updateCamCompanion(dt);relayHint();
 if(run&&mode!=='set'&&mode!=='library'&&mode!=='exit'){const stumpFlight=mode==='perform'&&jump.feature.art==='snow-stump',flightP=stumpFlight?landingProgress(t):0,sceneY=stumpFlight?run.y+(stumpEnd(jump.feature)-run.y)*flightP:run.y;snow(sceneY);drawLost(sceneY);drawGraves(sceneY);drawVillage(sceneY,false);let height=mode==='drop'?Math.round(Math.sin(Math.PI*run.stumpDrop.elapsed/run.stumpDrop.duration)*run.stumpDrop.peak):stumpFlight?Math.round(Math.sin(Math.PI*flightP)*Math.max(20,jump.peak)):run.hop?Math.round(Math.sin(Math.min(1,run.hop.elapsed/run.hop.duration)*Math.PI)*7):run.forwardHop?Math.round(forwardHopHeight()):mode==='perform'?Math.round((jump.move.id==='tripod'?0:jump.move.type==='PRESS'?3:jump.peak)*Math.cos(Math.PI*.5*Math.min(1,(t-jump.at)/performDuration()))):mode==='air'?jump.peak:0;let p=project(run.x+center(sceneY)-center(run.y),sceneY,sceneY);const pose=riderPose();if(pose==='wipeout'&&!stumpFlight)height=0;withRiderLayers(()=>{drawCam(sceneY);drawOllie(sceneY);drawRJ(sceneY,t);if(!run.drop)groundShadow('#89a8b8',p.x-6,p.y+1,12,2);if(run.drop){drawCliffRider(p)}else if(sport!=='ski'&&pose==='penguinslide'&&penguinPerform()){drawPenguin(p.x,p.y,t)}else if(sport!=='ski'&&pose==='tamedog'&&tameDogPerform()){height=Math.round(Math.sin(Math.PI*tameDogProgress(t))*Math.max(25,jump.peak));drawTameDog(p.x,p.y-height,t)}else drawRider(pose,p.x,p.y-height)});drawVillage(sceneY,true);if(pose==='wipeout'&&!stumpFlight)drawImpact(p.x,p.y);if(clinicMove&&['ride','demo','air','perform'].includes(mode))drawClinicDani(t,p);if(woozy&&!finaleRide&&!clinicMove){for(const [dx,dy] of [[-5,2],[0,-1],[5,2]]){const x=Math.round(p.x+dx),y=Math.round(p.y-height-39+dy);g.fillStyle='#6f5528';g.fillRect(x,y-1,1,3);g.fillRect(x-1,y,3,1);g.fillStyle='#ffdf80';g.fillRect(x,y,1,1)}if(!hostCoffeeThoughts&&mode==='ride'&&run.elapsed>(run.woozyThoughtAt??4)){run.woozyThoughtAt=run.elapsed+10;tell(Math.floor(run.elapsed/10)%2?'I need a coffee.':'I feel funny.')}}globalThis.SundanceWoozyFX?.composite?.(g,t,woozy&&!finaleRide&&!clinicMove)}
 if(finaleRide&&typeof FinaleRide!=='undefined')FinaleRide.frame();
 if(mode==='set'){let av=$('avatar');if(av)drawSetupAvatar(av)}
 requestAnimationFrame(loop)}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',Enter:'a',Escape:'b'};let padKey=null,padRepeatAt=0;
function down(k){if(forkBlocked.has(k))return;if(mode==='avalanche'){if(!paused&&!exitSent)avalanchePost('sundance-avalanche-key',{key:k,down:true});return}if(mode==='pipeline'){if(!paused&&!exitSent)pipePost('sundance-pipeline-key',{key:k,down:true});return}if(held.has(k)||!initialized||exitSent||paused||mode==='rescue'||mode==='cliff-fall')return;held.add(k);if(k==='up'&&mode==='ride'&&sport!=='ski'&&run&&!run.hop&&!run.forwardHop&&!flapping())run.upHeldAt=run.elapsed;press(k);if(['up','down','left','right'].includes(k)&&held.has(k)){padKey=k;padRepeatAt=performance.now()+280}}
function beginUphillHop(){if(!run||mode!=='ride'||sport==='ski'||run.crash>0||run.hop||run.forwardHop||flapping()||run.y<=0)return false;for(const c of COINS)if(c.y<=run.y)run.coinPassed.add(keyFor(c.id));const found=lostPosition();if(found&&found.y<=run.y)run.lostMissed=true;run.speed=0;run.vx=0;run.hop={from:run.y,to:Math.max(0,run.y-24),x:run.x,elapsed:0,duration:.34};tell('Hop uphill!');return true}
function advanceUphillHop(dt){const h=run.hop;if(!h)return;h.elapsed+=dt;run.y=h.from+(h.to-h.from)*Math.min(1,h.elapsed/h.duration);run.x=Math.max(18,Math.min(142,h.x+center(run.y)-center(h.from)));run.speed=0;if(h.elapsed>=h.duration){
 // A declined RJ encounter stays dormant until Blake actually hops back to
 // the same location. Landing above or within four pixels below him qualifies.
 const r=rjPosition();if(r&&run.rjOffered&&!rjRescuedThisRun&&h.from>=r.y&&run.y<=r.y+4){run.rjOffered=false;run.rjReturnReady=true}
 // A Snake exit leaves the students waiting. Re-arm only after a real uphill return.
 const kidsY=kaseyWaitY();if(kidsY!==null&&run.kaseyMet&&h.from>=kidsY-30&&run.y<=kidsY-26){run.kaseyMet=false;run.kaseyReturnReady=true}
 for(const f of FEATURES){const k=keyFor(f.id||f.y);if(!run.completedFeatures.has(k)&&run.y<f.y-5&&h.from>=f.y-5)run.used.delete(k)}run.hop=null}}
function up(k){forkBlocked.delete(k);if(mode==='avalanche'){avalanchePost('sundance-avalanche-key',{key:k,down:false});return}if(mode==='pipeline'){pipePost('sundance-pipeline-key',{key:k,down:false});return}const was=held.has(k);held.delete(k);if(k==='up'&&run){const at=run.upHeldAt;run.upHeldAt=null;if(was&&!paused&&!exitSent&&at!==null&&run.elapsed-at<=.22)beginUphillHop()}if(padKey===k){padKey=null;padRepeatAt=0}}
function pauseRun(value,now=performance.now()){
 if(mode==='avalanche'){paused=!!value;avalanchePost('sundance-avalanche-pause',{paused});last=now;return}
 if(mode==='pipeline'){paused=!!value;pipePost('sundance-pipeline-pause',{paused});last=now;return}
 if(value===paused||mode==='rescue')return;if(run)run.upHeldAt=null;held.clear();padKey=null;padRepeatAt=0;
 if(value){pauseAt=now;paused=true;return}
 const span=Math.max(0,now-pauseAt);
 if(jump){jump.opened+=span;if(jump.at!=null)jump.at+=span;if(jump.demoStarted!=null)jump.demoStarted+=span}
 if(forkChoice)forkChoice.opened+=span;
 if(run?.msgUntil)run.msgUntil+=span;
 paused=false;last=now;
}
function initialize(m){
 if(initialized)return false;finaleRide=m.finale===true&&m.route?.id==='one-more-run';globalThis.FinaleRide?.setLessonCompleted?.(finaleRide&&m.bunnyHopLessonCompleted===true);kaseyQuestActive=m.kaseyQuestActive===true&&!m.clinicMove&&!finaleRide;initKasey(m.kaseyMode);initCrewRiders(m.crew,m.clinicMove?[]:m.crewSignatures);calebRunTrail=['jamies','juniors'].includes(m.companionCaleb)?m.companionCaleb:null;calebRunFollowing=!!calebRunTrail&&m.calebFollowing===true;calebJoined=false;calebWaitingSent=false;calebRiderPos=null;kelsieOfferedTasks=new Set();kelsieTasks=kelsieTrailList(m.kelsieTasks);kelsieSnowTasks=kelsieTrailList(m.kelsieSnowTasks).filter(x=>kelsieTasks.includes(x));kelsieGroomProps=kelsieTrailList(m.kelsieGroomProps);kelsieGroomReplayTasks=kelsieTrailList(m.kelsieGroomReplayTasks).filter(x=>kelsieGroomProps.includes(x));lostToastUntil=0;lostReceiptHTML=null;const toast=$('lost-toast');if(toast){toast.hidden=true;toast.classList.remove('found')}initialized=true;runId=String(m.runId);babyParkEnabled=m.babyParkEnabled===true;packReady=m.pack===true;health=m.health==null?5:Math.max(0,Math.min(5,Math.round(Number(m.health)||0)));rescue=null;state=cleanProgress(m.progress);brettChallengeActive=m.brettChallengeActive===true;tamedogLocked=m.tamedogLocked===true;pipelineEnabled=m.pipelineEnabled===true;avalancheEnabled=m.avalancheEnabled===true;parkBypass=m.parkBypass===true;brettAtPark=m.brettAtPark===true;rjEncounterEnabled=m.rjEncounterEnabled===true;rjRescuedThisRun=false;rjCompanion=null;ollieCompanionEnabled=m.companionOllie===true;ollieCompanion=null;brettRiding=m.companionBrett===true&&!m.companionCam;kelsieRiding=m.companionKelsie===true&&!m.companionCam&&!brettRiding;camCompanionEnabled=m.companionCam===true||brettRiding||kelsieRiding;camCompanion=null;course=normalizeRoute(m.route);downhillAudioScene();sport=m.sport==='ski'?'ski':'snowboard';segments=course.segments;reward={...ECONOMY[bucket(course.difficulty)],coinCap:course.coinCap??ECONOMY[bucket(course.difficulty)].coinCap,target:course.goal||ECONOMY[bucket(course.difficulty)].target};
 if(m.equipment&&typeof m.equipment==='object')eq={...m.equipment};if(state.learned.some(k=>LEGENDARY.includes(k)))globalThis.BabyTrickArt?.preloadBlake(eq,'profile');woozy=!!m.woozy;woozyUntil=Number(m.woozyUntil)||0;hostCoffeeThoughts=m.hostCoffeeThoughts===true;clinicMove=['ollie','front180','tailpress'].includes(m.clinicMove)||isSkiMove(m.clinicMove)?m.clinicMove:null;clinicNeeded=Math.min(2,Math.max(1,Number(m.clinicNeeded)||2));if(clinicMove&&(sport==='ski')!==isSkiMove(clinicMove))clinicMove=null;if(clinicMove&&!isSkiMove(clinicMove))clinicPose.src=daniPose(clinicMove);gearStats=(globalThis.SundanceRentals?.ride||((f,...a)=>f(...a)))(globalThis.SundanceGear?.stats(ridingStats,sport)||ridingStats,sport==='ski'?{...eq,snowboard_boots:false,snowboard_bindings:false,all_mountain_snowboard:false}:eq,!!m.wax,sport==='snowboard'&&m.bindingTune===true,m.rental);lostPlan=normalizeLostPlan(m.lostFind);tomIpod=m.tomIpod===true;setSegment(course.startSegment);
skipOffer=!finaleRide&&!clinicMove&&m.skipOffer?.cost===2?{cost:2,affordable:m.skipOffer.affordable===true}:null;skipSelection=0;skipWaiting=false;skipNotice='';if(skipOffer)mode='skip-offer';
show();relayHint();return true;
}
function clearRunControls(){held.clear();forkBlocked.clear();padKey=null;padRepeatAt=0;if(run)run.upHeldAt=null;if(mode==='avalanche')avalanchePost('sundance-avalanche-release');else if(mode==='pipeline')pipePost('sundance-pipeline-release')}
addEventListener('message',handlePipeEvent);
addEventListener('message',handleAvalancheEvent);
addEventListener('message',event=>{if(event.source!==parent||event.origin!==location.origin)return;let m=event.data;if(!m||typeof m!=='object')return;
 if(m.type==='sundance-run-init'&&m.runId!=null&&!initialized){ollieRefusalPending=null;ollieRefusalSeq=0;aubinRefusesBlack=m.aubinAlong===true&&!m.finale;ollieTag=m.ollieTag===true;ollieLines=Array.isArray(m.ollieLines)&&m.ollieLines.length>1?m.ollieLines.map(x=>String(x).slice(0,90)):null;initialize(m)}
 else if(m.type==='sundance-run-skip-status'&&initialized&&String(m.runId)===runId&&mode==='skip-offer'&&skipWaiting){skipWaiting=false;if(!m.eligible){dismissInitialSkip();return}skipOffer.affordable=m.affordable===true;skipNotice=String(m.reason||'Could not skip.').slice(0,100);show()}
else if(m.type==='sundance-run-woozy'&&initialized&&String(m.runId)===runId&&!finaleRide&&!clinicMove&&m.woozy===true){woozy=true;woozyUntil=Number.MAX_SAFE_INTEGER;if(run)run.woozyThoughtAt=0}
 else if(m.type==='sundance-kasey-joined'&&initialized&&String(m.runId)===runId&&kaseyQuestActive&&kaseyMode==='wait'&&run?.kaseyMet)initKasey('follow');
 else if(m.type==='sundance-kasey-clear'&&initialized&&String(m.runId)===runId){kaseyQuestActive=false;initKasey(null);if(run?.kaseyMet&&paused)pauseRun(false);}
 else if(m.type==='sundance-rj-rescued'&&initialized&&run?.rjOffered&&!rjRescuedThisRun&&segment?.id==='bishop-bowl'){const from=rjPosition();rjEncounterEnabled=false;rjRescuedThisRun=true;rjCompanion={...from,segment:segment.id,popAt:performance.now(),popping:true};renderRJPop(rjCompanion.popAt);}
 else if(m.type==='sundance-kelsie-tasks')refreshKelsieTasks(m);
 else if(m.type==='sundance-maverick-park-resume'&&m.runId===runId)resumeParkEntry(m);
 else if(m.type==='sundance-run-found-accepted')acceptLostToast(m);
 else if(m.type==='sundance-run-bank-pending'&&initialized&&!exitSent&&String(m.runId)===runId&&mode==='finish'&&run){run.bankPending=true;show();relayHint()}
 else if(m.type==='sundance-run-found-rejected')rejectLostToast(m);
 else if(m.type==='sundance-run-ipod-gone')tomIpod=false;  else if(m.type==='sundance-run-pack-used')packReady=false;
 else if(m.type==='sundance-run-key'&&initialized&&(!m.runId||String(m.runId)===runId)&&['up','down','left','right','a','b'].includes(m.key)){if(m.down===false){if(m.cancel&&m.key==='up'&&run)run.upHeldAt=null;up(m.key)}else down(m.key)}
 else if(m.type==='sundance-run-exit-request'&&initialized)exitRun();
 else if(m.type==='sundance-baby-resume'&&initialized&&m.runId===runId&&run?.babyOffered&&segment?.id==='rollers'&&paused){run.babyGateWaiting=false;run.y=Math.max(run.y,250.1);if(Number.isInteger(m.health)&&m.health>0&&m.health<=health)health=m.health;pauseRun(false)}
 else if(['sundance-ollie-refusal-result','sundance-aubin-refusal-result'].includes(m.type)&&initialized&&m.runId===runId)resolveOllieRefusal(m);
 else if(m.type==='sundance-run-pause'&&initialized)pauseRun(!!m.paused);
 else if(m.type==='sundance-run-release')clearRunControls();
});
addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)down(keys[e.key])}});addEventListener('keyup',e=>{if(keys[e.key])up(keys[e.key])});addEventListener('blur',clearRunControls);
ui.innerHTML='<section class="panel full"><div class="title">Loading snowboarding…</div></section>';send('sundance-run-ready');requestAnimationFrame(loop);
