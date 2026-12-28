const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','front180','nosepress','tailpress'],slots:['ollie','front180','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
assert.equal(events[0].type,'sundance-run-ready');
const msg=(m,origin='https://example.test',source=parent)=>listener.message({origin,source,data:m});
msg({type:'sundance-run-init',runId:'bad',route:{}},'https://evil.test');assert.equal(run('initialized'),false);
msg({type:'sundance-run-init',runId:'r1',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:{slots:['front180','ollie','nosepress','tailpress'],landings:{ollie:2},sunAwards:{'verified-run':true}},equipment:{board:true,pants:true},woozy:false});
run("initCrewRiders(['cam','rob','caleb','tom','aubin','ollie','rj','rob','bogus']);for(const im of Object.values(crewRiderArt)){im.complete=true;im.naturalWidth=20;im.naturalHeight=30}");
assert.equal(run('crewRiders.length'),7);
assert.equal(run('initialized'),true);assert.equal(run('runId'),'r1');assert.equal(run('course.preview'),true);assert.equal(run('state.landings.ollie'),2);assert.equal(run('eq.board'),true);
assert.match(el('ui').innerHTML,/TRICK PICKER/);msg({type:'sundance-run-key',key:'b',down:true,runId:'r1'});msg({type:'sundance-run-key',key:'b',down:false,runId:'r1'});assert.equal(run('mode'),'ride');
let crewDraws=[];ctx2.drawImage=im=>crewDraws.push(im.src);run('drawCrewRiders(run.y)');assert.equal(crewDraws.filter(x=>x&&x.startsWith('assets/')).length,7);assert.ok(crewDraws.some(x=>x?.endsWith('aubin-ride.png')));assert.ok(crewDraws.some(x=>x?.endsWith('rj-ride.png')));assert.ok(crewDraws.some(x=>x?.endsWith('finale/ollie-ride.png')));ctx2.drawImage=()=>{};
run('run.x=center(155);run.y=140;checkFeature(140,151,1000)');assert.equal(run('mode'),'air');
run('index=pickerSlots().indexOf("ollie");commit(1600);landTrick(jump.at+performDuration()*.79);updateChoice(jump.at+performDuration())');assert.equal(run('state.landings.ollie'),3);assert.equal(run('run.score'),42);
run('run.x=center(340)-12;run.y=330;checkFeature(330,336,3000);index=pickerSlots().indexOf("ollie");commit(9000);updateChoice(9630)');assert.equal(run('run.falls'),1);
run('run.crash=0;run.speed=32;checkTerrain(66,230,66,240);checkTerrain(66,230,66,240)');assert.equal(run('run.penalties'),25);assert.equal(run('run.hitHazards.size'),1);
run('run.crash=0;checkTerrain(87,80,87,88);checkTerrain(87,80,87,88)');assert.equal(run('run.coins'),1);
run('run.trickScore=500;run.elapsed=35;finish();finish()');let complete=events.filter(e=>e.type==='sundance-run-complete');assert.equal(complete.length,1);assert.equal(complete[0].result.sunEligible,false);assert.equal(complete[0].result.coins,1);assert.equal(complete[0].result.routeId,'verified-run');assert.equal(complete[0].result.progress.landings.ollie,3);assert.equal(complete[0].result.stats.visited[0],'intro');
msg({type:'sundance-run-key',key:'a',down:true,runId:'r1'});msg({type:'sundance-run-key',key:'a',down:false,runId:'r1'});msg({type:'sundance-run-exit-request'});assert.equal(events.filter(e=>e.type==='sundance-run-exit').length,1);assert.equal(events.filter(e=>e.type==='sundance-run-complete').length,1);

// Fixture graph, generic labels only. Both branches merge to final segment.
let fixture={id:'fixture',name:'Fixture',difficulty:'green',segments:[
 {id:'upper',name:'Upper',length:100,centerline:[{y:0,x:80},{y:100,x:95}],coins:[{id:'coin',y:10,x:80}],fork:{at:95,options:[{label:'Left branch',difficulty:'green',direction:'left',target:'left'},{label:'Right branch',difficulty:'blue',direction:'right',target:'right'}],defaultTarget:'left'}},
 {id:'left',name:'Left branch',length:90,coins:[{id:'coin',y:10,x:80}],next:'merge'},
 {id:'right',name:'Right branch',length:90,coins:[{id:'coin',y:10,x:80}],next:'merge'},
 {id:'merge',name:'Lower',length:80,coins:[{id:'coin',y:10,x:80}]}
]};
function setup(){run('initialized=false;exitSent=false;run=null;mode="set";held.clear();padKey=null;last=0');msg({type:'sundance-run-init',runId:'r2',route:fixture,progress:trained,equipment:{},woozy:false});run('start()')}
setup();
run('run.trickScore=120;run.elapsed=25;run.score=120;checkTerrain(80,0,80,10);maybeFork(90,97,1000)');
assert.equal(run('mode'),'fork');assert.match(el('ui').innerHTML,/Left branch/);assert.match(el('ui').innerHTML,/Right branch/);
assert.ok(el('ui').innerHTML.includes('→'));assert.ok(el('ui').innerHTML.includes('←'));
run('chooseFork(1)');assert.equal(run('segment.id'),'right');assert.equal(run('run.score'),120);assert.equal(run('run.elapsed'),25);assert.equal(run('run.coins'),1);assert.equal(run('run.y'),0);assert.equal(run('run.routeNames.join(",")'),'Upper,Right branch');
run('checkTerrain(80,0,80,10);run.y=89;run.speed=32;last=0;loop(50)');
assert.equal(run('mode'),'fork','one way on waits for explicit selection');run('chooseFork(0)');assert.equal(run('segment.id'),'merge');assert.equal(run('mode'),'ride');assert.match(run('run.message'),/Lower/);assert.equal(run('run.coins'),2);
run('checkTerrain(80,0,80,10);run.y=79;run.speed=32;run.trickScore=300;last=50;loop(100);finish()');
assert.equal(run('mode'),'finish');assert.equal(run('run.coins'),3);complete=events.filter(e=>e.type==='sundance-run-complete'&&e.runId==='r2');assert.equal(complete.length,1);assert.equal(complete[0].result.sunEligible,true);assert.equal(complete[0].result.stats.visited.join(','),'upper,right,merge');
setup();t=500;run('maybeFork(90,97,500)');msg({type:'sundance-run-pause',paused:true});assert.equal(run('paused'),true);
t=5500;run('loop(5500)');assert.equal(run('mode'),'fork');assert.equal(run('run.elapsed'),0);
msg({type:'sundance-run-pause',paused:false});assert.equal(run('paused'),false);
t=90000;run('loop(90000)');assert.equal(run('mode'),'fork','waits for him');run('press("left")');assert.equal(run('segment.id'),'left');assert.equal(run('mode'),'ride');

// Repetition and speed scoring unchanged from Lab 07.
run('initialized=false;exitSent=false;run=null;mode="set"');msg({type:'sundance-run-init',runId:'r3',route:{id:'test',name:'Fixture'},progress:trained});run('start()');
for(let i=0;i<6;i++)run("mode='air';jump={feature:FEATURES["+i+"],opened:0,peak:12};index=pickerSlots().indexOf('ollie');commit(100);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())");
run('run.elapsed=20;finish()');assert.equal(run("run.trickScore"),160);assert.equal(run('run.speedScore'),60);assert.equal(run("run.score"),220);assert.equal(run('run.sunEarned'),0);
assert.ok(!fs.readFileSync('dist/downhill/game.js','utf8').includes('localStorage'));
assert.ok(fs.readFileSync('dist/downhill/index.html','utf8').includes('width="320" height="288"'));
console.log('PASS parent bridge, origin guard, timed fork/timeout, signed merge, preservation/deduplication, six-move anti-spam scoring, one-time Sun Dollar, native canvas');
// Real parent-authored 2017–18 graph: both verified branches rejoin and
// contain enough varied starter feature opportunities for the 360-point goal.
if(fs.existsSync('dist/assets/trail-routes-v35.js')){
 vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
 let historical=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35.stampede)'));
 for(let branch=0;branch<2;branch++){
  run('initialized=false;exitSent=false;run=null;mode="set";paused=false');
  msg({type:'sundance-run-init',runId:'stampede'+branch,route:historical,progress:trained});
  run('start()');
  const first=run('segment.id');assert.equal(first,'stampede-upper');
  // Execute every opportunity, rotating choices; simulate segment traversals.
  let count=0;
  while(run("mode==='ride'")){
   let len=run('FEATURES.length');
   for(let i=0;i<len;i++){
    run('run.crash=0;run.speed=48;enterFeature(FEATURES['+i+'],0)');const ok=JSON.parse(run('JSON.stringify(pickerSlots().filter(pickable))')),id=ok[count%ok.length];
    run('index=pickerSlots().indexOf('+JSON.stringify(id)+');commit(500);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');count++;
   }
   if(run('segment.fork!==null')){
    const single=run('segment.fork.options.length')===1;run('maybeFork(segment.fork.at-1,segment.fork.at+1,1000)');assert.equal(run('mode'),'fork');
    if(single)run('chooseFork(0)');else{run('chooseFork('+branch+')');assert.equal(run('segment.id'),branch===0?'stampede-main':'center-aisle')}
   }else if(run('segment.next!==null'))run('travelTo(segment.next)');else run('run.elapsed=29;finish()');
  }
  assert.equal(count,branch===0?9:8);assert.equal(run('mode'),'finish');assert.ok(run('run.score>=360'));assert.equal(run('run.sunEarned'),1);
  assert.equal(run('run.visited.has("lower-stampede")'),true);
  assert.equal(run('run.visited.has("rays-run")'),true);
 }
 console.log('PASS verified Stampede graph (both forks), nine or eight starter feature opportunities and reachable balanced score');
}

// Each picker selection must display its own action asset, regardless of held
// steering or shifted rank, and every collision / missed trick shows OOF locally.
const crypto=require('node:crypto');
const trickIds=['ollie','front180','nosepress','tailpress'];
assert.equal(new Set(trickIds.map(id=>crypto.createHash('sha256').update(fs.readFileSync('dist/downhill/assets/'+id+'.png')).digest('hex'))).size,4);
for(const id of trickIds){
 setup();
 run('enterFeature({y:55,kind:"'+(id.endsWith('press')?'rail':'jump')+'",width:20,offset:0},1000);index=pickerSlots().indexOf('+JSON.stringify(id)+');commit(1200);held.add("down")');
 assert.equal(run('riderPose()'),id);
 assert.equal(run('(actionFrames['+JSON.stringify(id)+']||spinFrames['+JSON.stringify(id)+']).src'),'downhill/assets/'+id+'.png');
}
setup();run('wipeout("tree")');assert.equal(run('riderPose()'),'wipeout');
setup();run('enterFeature({y:55,kind:"jump",width:20,offset:0},1000);index=pickerSlots().indexOf("tailpress");commit(9000)');assert.equal(run('riderPose()'),'wipeout');
run('let impactDraws=0;const oldImpact=drawImpact;drawImpact=(x,y)=>{impactDraws++;oldImpact(x,y)};last=9000;loop(9001)');
assert.equal(run('impactDraws'),1);
console.log('PASS four distinct selected action sprites, collision and failed trick OOF feedback');
// Build 37: every advertised stat affects actual run rules, with unmodified base and capped wallet.
run('initialized=false;exitSent=false;run=null;mode="set"');
msg({type:'sundance-run-init',runId:'gear37',route:{id:'test',name:'Gear Test'},progress:{},equipment:{ski_helmet:true,ski_goggles:true,riding_gloves:true,snowboard_bindings:true,insulated_jacket:true,snow_pants:true,snowboard_boots:true,all_mountain_snowboard:true},wax:true,woozy:false});
assert.equal(run('gearStats.coinRadius'),10);assert.equal(run('gearStats.speed'),1.1);
assert.equal(run('timingLimit(get("ollie"))'),2135);
assert.equal(run('trickValue(get("ollie"))'),49);
assert.equal(run('peakHeight({kind:"jump"},64)'),17);
run('start();wipeout("tree")');assert.equal(run('run.crash'),880);assert.equal(run('run.penalties'),12);
run('run.crash=0;checkTerrain(96,80,96,88)');assert.equal(run('run.coins'),1);
run('run.speed=64;press("b")');assert.ok(run('run.speed')>64);
run('woozy=true;run.speed=64;press("b")');assert.ok(Math.abs(run('run.speed')-run('boostTarget()'))<.001&&run('run.speed')<73,'Baileys detriment persists with wax');
assert.ok(events.some(e=>e.type==='sundance-run-start'&&e.runId==='gear37'));
assert.equal(run('ridingStats({}).coinRadius'),8);
console.log('PASS equipped-only stat effects, wax speed, and Baileys handicap');
// Build 38: a new rider knows nothing, can ride and collect, and cannot select a locked trick.
run('initialized=false;exitSent=false;run=null;mode="set";paused=false');
msg({type:'sundance-run-init',runId:'fresh38',route:{id:'test',name:'No tricks'},progress:{version:8,slots:[null,null,null,null],learned:[]},equipment:{},woozy:false});
assert.equal(run('state.slots.filter(Boolean).length'),0);
assert.match(el('ui').innerHTML,/Explore to unlock tricks/);
run('openLibrary();libraryIndex=0');assert.equal(run('equip()'),false);
run('mode="set";start()');assert.equal(run('enterFeature({id:"a",y:80,kind:"jump"},1000)'),false);
run('checkTerrain(87,80,87,88)');assert.equal(run('run.coins'),1);assert.equal(run('mode'),'ride');
// Clinic temporarily enables one move, even though the library is still locked.
run('initialized=false;exitSent=false;run=null;mode="set"');
msg({type:'sundance-run-init',runId:'clinic38',route:{id:'clinic-ollie',name:'Clinic'},progress:{version:8,slots:[null,null,null,null],learned:[]},clinicMove:'ollie',clinicNeeded:2,equipment:{}});
assert.match(el('ui').innerHTML,/DANI’S CLINIC/);run('press("a")');
for(let i=0;i<2;i++){run('run.crash=0;enterFeature({id:"practice'+i+'",y:'+(100+100*i)+',kind:"jump"},1000)');assert.equal(run('mode'),'demo');assert.match(el('ui').innerHTML,/WATCH DANI/);assert.equal(run('commit(1100)'),false);run('updateChoice(2200)');assert.equal(run('mode'),'demo');run('updateChoice(2450)');assert.equal(run('mode'),'air');assert.equal(run('jump.opened'),2450);run('commit(2550);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');}
assert.equal(run('run.landCounts.ollie'),2);assert.equal(run('state.landings.ollie'),0);
run('finish()');assert.match(el('ui').innerHTML,/clinic-confetti/);assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='clinic38').result.clinicLandings,2);
assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='clinic38').result.coins,0);
console.log('PASS zero starter moves, locked library, ride without tricks, and real clinic practice');
// Build 39: Outlaw's one-choice merge waits for A; score, coins and trail
// history are continuous, while the existing Center Aisle choice stays timed.
for(let branch=0;branch<2;branch++){
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false');
 const route=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35.outlaw)'));
 msg({type:'sundance-run-init',runId:'outlaw39-'+branch,route,progress:trained,equipment:{},woozy:false});
 run('start()');assert.equal(run('segment.id'),'outlaw-trail');assert.equal(run('segment.wooded'),true);
 assert.ok(run('HAZARDS.filter(h=>h.kind==="tree").length')>=4);
 let n=0;
 while(run("mode==='ride'")){
  const current=run('segment.id'),features=run('FEATURES.length');
  for(let i=0;i<features;i++){
   const id=['ollie','front180','nosepress','tailpress'][n++%4];
   run('run.crash=0;run.speed=48;enterFeature(FEATURES['+i+'],0);index=pickerSlots().indexOf('+JSON.stringify(id)+');commit(400);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');
  }
  if(run('segment.fork!==null')){
   const before=run('run.score'),only=run('segment.fork.options.length')===1&&run('segment.fork.options[0].target');
   run('maybeFork(segment.fork.at-1,segment.fork.at+1,1000)');
   assert.equal(run('mode'),'fork');
   if(only)run('chooseFork(0)');
   if(current==='outlaw-trail'){
    assert.equal(run('segment.id'),'stampede-merge');
   }else if(only)assert.equal(run('segment.id'),only);else{assert.equal(run('forkChoice.options.length'),2);run('chooseFork('+branch+')')}
   assert.equal(run('run.score'),before);
  }else if(run('segment.next!==null'))run('travelTo(segment.next)');
  else run('run.elapsed=29;finish()');
 }
 assert.equal(n,branch===0?10:9);assert.ok(run('run.score>=375'));assert.equal(run('run.sunEarned'),1);
 assert.equal(run('run.visited.has("outlaw-trail")'),true);
 assert.equal(run('run.visited.has("lower-stampede")'),true);
 assert.equal(run('run.visited.has("rays-run")'),true);
 console.log('PASS Outlaw route branch '+branch+' – confirm-only merge and attainable '+run('reward.target')+' goal; score '+run('run.score'));
}
// Outlaw village: native art gates have distinct transparent openings, are
// optional, score exactly once, and collide only within the solid side posts.
const outlawVillage=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35.outlaw)'));
function villageRun(){run('initialized=false;exitSent=false;run=null;mode="set";paused=false');msg({type:'sundance-run-init',runId:'outlaw-village',route:outlawVillage,progress:trained,equipment:{},woozy:false});run('start()')}
villageRun();assert.equal(run('segment.length'),390);assert.equal(run('segment.gates.length'),3);assert.equal(run('segment.scenery.length'),3);
run('for(const v of segment.gates){let x=center(v.y)+v.offset;checkTerrain(x,v.y-2,x,v.y+2);checkTerrain(x,v.y-2,x,v.y+2)}');
assert.equal(run('run.gateScore'),30);assert.equal(run('run.passedGates.size'),3);assert.equal(run('run.falls'),0);assert.equal(run('run.score'),30);
run('run.trickScore=300;run.elapsed=40;finish()');assert.match(el('ui').innerHTML,/Village gates/);let vResult=events.filter(e=>e.type==='sundance-run-complete'&&e.runId==='outlaw-village').at(-1).result;
assert.equal(vResult.stats.gateScore,30);assert.equal(vResult.stats.gatesPassed,3);assert.equal(vResult.score,vResult.stats.gateScore+vResult.stats.trickScore+vResult.stats.speedScore+vResult.stats.varietyScore-vResult.stats.penalties);
villageRun();run('const g0=segment.gates[0];let gx=center(g0.y)+g0.offset+18;checkTerrain(gx,g0.y-2,gx,g0.y+2);checkTerrain(gx,g0.y-2,gx,g0.y+2)');assert.equal(run('run.gateScore'),0);assert.equal(run('run.penalties'),10);assert.equal(run('run.falls'),1);
villageRun();run('let bypass=segment.gates[1],bx=center(bypass.y)+bypass.offset+43;checkTerrain(bx,bypass.y-2,bx,bypass.y+2)');assert.equal(run('run.gateScore'),0);assert.equal(run('run.penalties'),0);
run('travelTo("stampede-merge")');assert.equal(run('segment.gates.length'),0);assert.equal(run('segment.scenery.length'),0);
console.log('PASS Outlaw village three distinct gates +30 capped points, solid support collision, optional bypass, scorecard, and no gates in merged Stampede');
// Persistent injury: every distinct wipeout loses exactly one heart, not every
// overlap frame. Death pauses all ordinary gameplay, then rescue heals explicitly.
function injuredRun(health,id,clinicMove=null){run('initialized=false;exitSent=false;run=null;mode="set";paused=false');msg({type:'sundance-run-init',runId:id,route:fixture,progress:trained,health,equipment:{},clinicMove});run('start()')}
injuredRun(3,'health-cross');assert.equal(run('health'),3);assert.equal((run('heartHUD()').match(/filled/g)||[]).length,3);
run('wipeout("tree");wipeout("tree")');assert.equal(run('health'),2);assert.equal(events.filter(e=>e.type==='sundance:health'&&e.runId==='health-cross').length,1);
run('travelTo("right")');assert.equal(run('health'),2);run('exitRun()');assert.equal(events.filter(e=>e.type==='sundance-run-exit'&&e.runId==='health-cross').at(-1).health,2);
injuredRun(2,'healthy-finish');run('run.trickScore=300;run.elapsed=40;finish()');
const normalHealth=events.find(e=>e.type==='sundance-run-complete'&&e.runId==='healthy-finish');assert.equal(normalHealth.health,2);assert.equal(normalHealth.result.health,2);
injuredRun(5,'patrol-rescue');
for(let i=0;i<5;i++)run('run.crash=0;wipeout("rock")');
assert.equal(run('health'),0);assert.equal(run('mode'),'rescue');assert.equal(run('riderPose()'),'wipeout');
assert.deepEqual(events.filter(e=>e.type==='sundance:health'&&e.runId==='patrol-rescue').map(e=>e.health),[4,3,2,1,0]);
run('finish();exitRun();down("right");pauseRun(true)');assert.equal(run('mode'),'rescue');assert.equal(run('paused'),false);
run('rescueFrame(2.5)');assert.equal(run('rescue.phase'),'load');run('rescueFrame(.8)');assert.equal(run('rescue.phase'),'depart');run('rescueFrame(3)');assert.equal(run('health'),5);
const rescues=events.filter(e=>e.type==='sundance:patrol-rescue'&&e.runId==='patrol-rescue');assert.equal(rescues.length,1);assert.equal(rescues[0].health,5);assert.equal(rescues[0].previousHealth,0);
run('rescueFrame(10);finish();exitRun()');assert.equal(events.filter(e=>e.type==='sundance:patrol-rescue'&&e.runId==='patrol-rescue').length,1);
assert.equal(events.filter(e=>['sundance-run-complete','sundance-run-exit'].includes(e.type)&&e.runId==='patrol-rescue').length,0);
injuredRun(1,'clinic-safe','ollie');run('wipeout("mogul")');assert.equal(run('health'),1);assert.notEqual(run('mode'),'rescue');assert.equal(events.filter(e=>e.type==='sundance:patrol-rescue'&&e.runId==='clinic-safe').length,0);
injuredRun(0,'resume-injured');assert.equal(run('mode'),'rescue');
console.log('PASS persistent health initialization, hearts, duplicate wipeout guard, segment/exit/complete health, five-heart rescue animation and no payout, clinic no health loss and zero-heart resume');
// Sled artwork has left-facing handles, so both empty and loaded frames must
// mirror on right turns; sled precedes skier in the draw stack.
run('let patrolDraws=[];const origPatrolSprite=patrolSprite;patrolSprite=(...args)=>{patrolDraws.push(args);origPatrolSprite(...args)}');
for(const [elapsed,loaded,right] of [[.1,false,true],[.6,false,false],[3.3,true,true],[3.8,true,false]]){
 run('patrolDraws=[];rescue.elapsed='+elapsed+';rescueFrame(0)');
 const draws=JSON.parse(run('JSON.stringify(patrolDraws)'));
 assert.equal(draws[0][0],loaded?'patrol-sled-loaded':'patrol-sled-empty');assert.equal(draws[0][4],right);
 assert.equal(draws[1][0],right?'patrol-ski-right':'patrol-ski-left');
 assert.ok(Math.abs(draws[0][1]-draws[1][1])<=18.01);
}
console.log('PASS empty/loaded sled mirrored with direction, continuous trailing positions, correct painter order');
// Last-heart injury reduces regular and boosted downhill speed 10%, not steering.
injuredRun(1,'last-heart-speed');
assert.equal(run('injurySpeed()'),.9);
run('run.speed=60;press("b")');assert.ok(Math.abs(run('boostTarget()')-65.7)<.001);assert.ok(run('run.speed')<=65.7);
run('run.speed=32;run.y=0;last=1000;loop(1050)');assert.ok(Math.abs(run('run.speed')-28.8)<.001);
run('held.add("right");run.vx=0;last=1050;loop(1100)');assert.equal(run('run.vx'),12.25);
injuredRun(2,'two-heart-speed');assert.equal(run('injurySpeed()'),1);
run('run.speed=60;press("b")');assert.equal(run('boostTarget()'),73);assert.ok(run('run.speed')>64&&run('run.speed')<=73);
console.log('PASS last-heart 10% speed handicap, normal steering and 2+ hearts unchanged');
// Compare actual rounded projected render rectangles across camera positions,
// not merely the route-space coordinates. No gate covers an authored item.
villageRun();
run(`let villageOverlaps=[];
for(let cameraY=0;cameraY<=segment.length;cameraY+=3){
 const occupied=[];
 for(const h of HAZARDS){const p=project(h.x,h.y,cameraY);occupied.push({id:'hazard:'+h.id,x:p.x-8,y:p.y-20,w:16,h:22})}
 for(const f of FEATURES){const p=project(center(f.y)+f.offset,f.y,cameraY);occupied.push({id:'feature:'+f.id,x:p.x-f.width-2,y:p.y-14,w:2*f.width+4,h:23})}
 for(const c of COINS){const p=project(c.x,c.y,cameraY);occupied.push({id:'coin:'+c.id,x:p.x-4,y:p.y-7,w:9,h:9})}
 for(const d of segment.scenery){const p=project(center(d.y)+d.offset,d.y,cameraY);occupied.push({id:'grave:'+d.art,x:p.x-7,y:p.y-17,w:14,h:17})}
 const f=segment.fork,p=project(center(f.at)+38,f.at,cameraY);occupied.push({id:'fork',x:p.x-7,y:p.y-18,w:14,h:22});
 for(const gate of segment.gates){const box=gateScreenRect(gate,cameraY);for(const o of occupied)if(rectsTouch(box,o,4))villageOverlaps.push([cameraY,gate.id,o.id]);}
 for(let y=Math.floor((cameraY-72)/15)*15;y<cameraY+105;y+=15)for(const x of [center(y)-56,center(y)+53,center(y)-76,center(y)+73]){const q=backgroundTreeRect(x,y,cameraY);if(gateVisualClearance(q,cameraY)){for(const gate of segment.gates)if(rectsTouch(q,gateScreenRect(gate,cameraY),4))villageOverlaps.push([cameraY,gate.id,'visible-tree']);}}
}`);
assert.deepEqual(JSON.parse(run('JSON.stringify(villageOverlaps)')),[]);
assert.equal(run('gateMetrics["outlaw-saloon"].w'),46);assert.ok(run('gateMetrics["outlaw-saloon"].h')<=50);
console.log('PASS 261 projected camera positions: compact gates do not overlap authored hazards, features, coins, graves, fork, or visible scenery trees');
// Navajo is a single continuous linked route, from Ray's Summit via Jake's
// Outlaw continuation to existing Stampede / Center Aisle paths and village.
const navajoRoute=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35.navajo)'));
function navajoRun(id,sport='snowboard',sunAwards={}){
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false');
 msg({type:'sundance-run-init',runId:id,route:navajoRoute,progress:{...trained,sunAwards},equipment:sport==='ski'?{skis:true,loanerboots:true}: {},sport,health:5});
}
for(let branch=0;branch<2;branch++){
 const id='navajo-'+branch;navajoRun(id);run('start()');assert.equal(run('segment.id'),'navajo-cat-track');assert.equal(run('segment.trailHalfWidth'),56);assert.equal(run('trailPace(206)'),.85);assert.equal(run('trailPace(150)'),1);
 let n=0;while(run("mode==='ride'")){
  let seg=run('segment.id'),features=run('FEATURES.length');
  run('for(const coin of COINS)checkTerrain(coin.x,coin.y-1,coin.x,coin.y+1)');
  for(let i=0;i<features;i++){
   run('run.crash=0;run.speed=48;enterFeature(FEATURES['+i+'],0)');const ok=JSON.parse(run('JSON.stringify(pickerSlots().filter(pickable))')),move=ok[n++%ok.length];
   run('index=pickerSlots().indexOf('+JSON.stringify(move)+');commit(400);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');
  }
  if(run('segment.fork!==null')){const only=run('segment.fork.options.length')===1&&run('segment.fork.options[0].target');run('maybeFork(segment.fork.at-1,segment.fork.at+1,1000)');if(only){assert.equal(run('mode'),'fork');run('chooseFork(0)');assert.equal(run('segment.id'),only);if(seg==='navajo-cat-track')assert.equal(only,'outlaw-upper');if(seg==='outlaw-trail')assert.equal(only,'stampede-merge')}else{assert.equal(run('mode'),'fork');run('chooseFork('+branch+')')}}
  else if(run('segment.next!==null'))run('travelTo(segment.next)');
  else run('run.elapsed=58;finish()');
 }
 const result=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id).result;
 assert.equal(n,branch===0?15:14);assert.ok(result.score>=475);assert.equal(result.coins,3);assert.equal(result.sunEligible,true);
 assert.deepEqual(result.stats.visited,['navajo-cat-track','outlaw-upper','outlaw-trail','stampede-merge',branch===0?'stampede-main':'center-aisle','lower-stampede','rays-run']);assert.equal(events.filter(e=>e.type==='sundance-run-complete'&&e.runId===id).length,1);
 console.log('PASS Navajo full branch '+branch+' route '+n+' trick opportunities, fair score '+result.score+', shared coin cap 3');
}
navajoRun('navajo-no-repeat','snowboard',{'navajo-cat-track':true});run('start();run.trickScore=500;finish()');assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='navajo-no-repeat').result.sunEligible,false);
navajoRun('navajo-ski','ski');assert.match(el('ui').innerHTML,/TRICK PICKER/);run('press("b")');assert.equal(run('mode'),'ride');assert.equal(run('sport'),'ski');
run('run.crash=0;enterFeature(FEATURES[0],0)');assert.equal(run('mode'),'air');run('skipFeature()');
let skiPose; c.SundanceSprites.blake=(_g,key)=>{skiPose=key};run('drawRider("downhill",80,58)');assert.equal(skiPose,'ski-glide');run('drawRider("turn-left",80,58)');assert.equal(skiPose,'ski-turn-left');
run('run.crash=0;wipeout("rock")');assert.equal(run('health'),4);run('run.crash=0;travelTo("outlaw-upper");travelTo("outlaw-trail");travelTo("stampede-merge");travelTo("stampede-main");travelTo("lower-stampede");travelTo("rays-run");run.elapsed=55;finish()');
assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='navajo-ski').result.sunEligible,false);
assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='navajo-ski').result.health,4);
console.log('PASS Navajo ski safe exit (cross-sport trick picker), dynamic ski poses, health/currency compatibility');
// Overnight regression: side-to-side swept motion must use the nearest
// point on the whole movement segment, including horizontal movement.
assert.equal(run('contactAt({x:69,y:0},60,0,70,2,3)'),true);
assert.equal(run('contactAt({x:70,y:2},60,2,80,2,1)'),true);
assert.equal(run('contactAt({x:70,y:7},60,2,80,2,4)'),false);
assert.equal(run('contactAt({x:62,y:3},62,3,62,3,1)'),true);
assert.equal(run('contactAt({x:64,y:3},62,3,62,3,1)'),false);
assert.equal(run('contactAt({x:67,y:4},60,0,70,2,3)'),true);
assert.equal(run('contactAt({x:10,y:10},60,0,70,2,3)'),false);
// Future/legacy learned move with no action bitmap falls back to valid atlas
// glide rather than calling a nonexistent snowboard pose and vanishing.
injuredRun(5,'fallback-pose');let fallbackPose;c.SundanceSprites.blake=(_g,key)=>{fallbackPose=key};
for(const move of ['indy','front180','tripod','tamedog','back360']){run('drawRider('+JSON.stringify(move)+',80,58)');assert.equal(fallbackPose,'snowboard-glide')}
run('drawRider("turn-left",80,58)');assert.equal(fallbackPose,'snowboard-turn-left');
run('drawRider("wipeout",80,58)');assert.equal(fallbackPose,'snowboard-brake');
// HUD markup is written only when presented values actually change. Five
// unchanged hearts / coin icon nodes are not destroyed 60 times a second.
run('let hudWrites=0;let hudProbe={set innerHTML(v){hudWrites++}}');
assert.equal(run('updateRideHUD(hudProbe)'),true);assert.equal(run('hudWrites'),1);
for(let i=0;i<20;i++)assert.equal(run('updateRideHUD(hudProbe)'),false);
assert.equal(run('hudWrites'),1);run('run.coins++');assert.equal(run('updateRideHUD(hudProbe)'),true);
run('health--');assert.equal(run('updateRideHUD(hudProbe)'),true);assert.equal(run('hudWrites'),3);
console.log('PASS overnight: accurate swept collisions, valid fallback pose keys, HUD update deduplication');
// Exercise the actual RAF-driven physics rather than directly changing route
// segments: a basic ski descent follows a collision-aware path and confirms
// junctions via the same public input bridge.
navajoRun('raf-ski-return','ski');msg({type:'sundance-run-key',key:'b',down:true,runId:'raf-ski-return'});msg({type:'sundance-run-key',key:'b',down:false,runId:'raf-ski-return'});
t=1000;run('last=1000');
for(let frame=0;frame<2600&&run('mode')!=='finish'&&run('mode')!=='rescue';frame++){
 const modeNow=run('mode');
 if(modeNow==='fork'){t+=300;for(const k of JSON.parse(run('JSON.stringify([...forkBlocked])')))msg({type:'sundance-run-key',key:k,down:false,runId:'raf-ski-return'});const key=run('forkArrows(forkChoice.options.length)[0][0]');msg({type:'sundance-run-key',key,down:true,runId:'raf-ski-return'});msg({type:'sundance-run-key',key,down:false,runId:'raf-ski-return'});}
 // An autopilot uses the same held steering state as the D-pad; unlike the
 // other graph tests it never mutates rider coordinates or completes a segment.
 if(run('mode')==='ride')run(`{held.clear();
 let desired=center(run.y+20), upcoming=HAZARDS.find(h=>h.y-run.y>=-8&&h.y-run.y<45);
 if(upcoming)desired=upcoming.x<80?110:40;
 const nextGate=(segment.gates||[]).find(v=>v.y-run.y>=-2&&v.y-run.y<45);
 if(nextGate)desired=center(nextGate.y)+nextGate.offset;
 let delta=desired-run.x,stopDistance=Math.abs(run.vx)*Math.abs(run.vx)/(2*350);
 if(Math.abs(delta)>Math.max(2,stopDistance))held.add(delta>0?'right':'left');
 }`);
 t+=50;run('loop('+t+')');
}
assert.equal(run('mode'),'finish');
const rafResult=events.find(e=>e.type==='sundance-run-complete'&&e.runId==='raf-ski-return').result;
assert.ok(rafResult.health>0);assert.equal(rafResult.stats.visited.at(-1),'rays-run');
assert.equal(rafResult.stats.attempts,0);assert.ok(rafResult.stats.elapsed>40);
console.log('PASS complete actual RAF-driven Navajo ski descent, no forced transitions, health '+rafResult.health+', elapsed '+rafResult.stats.elapsed.toFixed(1)+'s');
// Actual ordinary snowboard controls: Up tap vs hold and missed feature/coin reattempt.
run('initialized=false;exitSent=false;paused=false;run=null;mode="set"');
msg({type:'sundance-run-init',runId:'hop81',route:{id:'hop',name:'Hop Test',difficulty:'green',segments:[{id:'hill',name:'Hill',length:300,centerline:[{x:80,y:0},{x:80,y:300}],coins:[{id:'c',x:80,y:65}],features:[{id:'j',y:100,kind:'jump',offset:0,width:12}]}]},progress:trained,health:5});run('start();run.x=20;run.y=60;checkTerrain(20,60,20,70);run.y=70;checkFeature(90,96,1000);run.y=96');assert.equal(run('run.coins'),0);assert.equal(run('run.coinPassed.has("hill:c")'),true);assert.equal(run('run.used.has("hill:j")'),true);
run('down("up");run.elapsed+=.7;run.speed=0;up("up")');assert.equal(run('run.hop'),null);run('down("up");up("up")');assert.ok(run('run.hop'));run('for(let i=0;i<10;i++)advanceUphillHop(.05)');assert.equal(run('run.hop'),null);assert.ok(run('run.y<95'));assert.equal(run('run.used.has("hill:j")'),false);run('run.x=80;checkFeature(90,96,1000)');assert.equal(run('mode'),'air');run('commit(1100);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');assert.equal(run('run.completedFeatures.has("hill:j")'),true);const hopScore=run('run.trickScore');run('down("up");up("up");for(let i=0;i<10;i++)advanceUphillHop(.05);checkFeature(90,96,1000);checkTerrain(80,60,80,70)');assert.equal(run('run.trickScore'),hopScore);assert.equal(run('run.coins'),0);assert.equal(run('mode'),'ride');console.log('PASS master Up hold/tap, backward missed feature retries, no duplicate trick or missed coin payouts');
// Lost-and-found: forward contact, one receipt, no route boundary or uphill retry.
const lfRoute={id:'lost-fixture',name:'Lost fixture',difficulty:'green',segments:[{id:'rays-run',name:'Ray’s Run',length:240,centerline:[{y:0,x:80},{y:240,x:80}],next:'lower-stampede'},{id:'lower-stampede',name:'Lower Stampede',length:270,centerline:[{y:0,x:80},{y:270,x:80}]}]};
function lfSetup(id,plan,route=lfRoute){run('initialized=false;exitSent=false;run=null;mode="set";paused=false;health=5;held.clear()');msg({type:'sundance-run-init',runId:id,route,progress:trained,lostFind:plan});run('start()')}
const lfPlan={itemId:'found-beanie',segmentIds:['rays-run','lower-stampede'],roll:.4};
lfSetup('lf-picked',lfPlan);assert.ok(run('lostPosition()'));assert.equal(run('lostPosition().segmentId'),'rays-run');run('let ftest=lostPosition();checkLost(ftest.x,ftest.y-12,ftest.x,ftest.y+12);checkLost(ftest.x,ftest.y-12,ftest.x,ftest.y+12);travelTo("lower-stampede")');assert.equal(run('lostPosition()'),null);assert.ok(run('run.lostClaimed'));assert.deepEqual(events.filter(e=>e.type==='sundance-run-found'&&e.runId==='lf-picked').map(e=>[e.itemId,e.segmentId]),[['found-beanie','rays-run']]);assert.equal(run('run.coins'),0);
lfSetup('lf-missed',lfPlan);run('ftest=lostPosition();checkLost(5,ftest.y-12,5,ftest.y+12);run.y=ftest.y+12;beginUphillHop();advanceUphillHop(1);checkLost(ftest.x,ftest.y-12,ftest.x,ftest.y+12);travelTo("lower-stampede")');assert.equal(run('lostPosition()'),null);assert.equal(events.filter(e=>e.type==='sundance-run-found'&&e.runId==='lf-missed').length,0);
lfSetup('lf-invalid',{...lfPlan,itemId:'coins'});assert.equal(run('lostPosition()'),null);
lfSetup('lf-no-plan',null);assert.equal(run('lostPosition()'),null);
lfSetup('lf-second',{...lfPlan,segmentIds:['lower-stampede']});assert.equal(run('lostPosition()'),null);run('travelTo("lower-stampede")');assert.ok(run('lostPosition()'));assert.equal(run('lostPosition().segmentId'),'lower-stampede');
console.log('PASS randomized lost item plan, one swept receipt, branch corridor, no uphill farming or coin payout');
lfSetup('lf-toast',lfPlan);run('ftest=lostPosition();checkLost(ftest.x,ftest.y-12,ftest.x,ftest.y+12)');assert.equal(el('lost-toast').hidden,true);const ack={type:'sundance-run-found-accepted',runId:'lf-toast',itemId:'found-beanie',segmentId:'rays-run',name:'Lost Beanie'};
msg(ack,'https://evil.test');msg({...ack,runId:'wrong'});msg({...ack,itemId:'found-bra'});assert.equal(el('lost-toast').hidden,true);msg(ack);assert.equal(el('lost-toast').hidden,false);assert.match(el('lost-toast').innerHTML,/beanie\.png/);assert.match(el('lost-toast').innerHTML,/Lost Beanie/);assert.match(el('lost-toast').innerHTML,/You found/);const toastUntil=run('lostToastUntil');msg(ack);assert.equal(run('lostToastUntil'),toastUntil);run('show()');assert.equal(el('lost-toast').hidden,false);run('updateLostToast('+String(toastUntil)+')');assert.equal(el('lost-toast').hidden,false);assert.match(el('lost-toast').innerHTML,/Added to Bag/);run('updateLostToast('+String(run('lostToastUntil'))+')');assert.equal(el('lost-toast').hidden,true);assert.equal(run('mode'),'ride');console.log('PASS authenticated pickup toast, correct icon/name, duplicate and wrong receipt blocked, nonmodal independent of UI');
const sr=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35["bear-claw"])'));const srSeg=sr.segments.find(s=>s.id==='snow-stake');const sf=srSeg.features.find(f=>f.art==='snow-stump');assert.equal(srSeg.features.length,3);assert.equal(sf.id,'snow-stake-stump');assert.ok(sf.offset===0&&sf.width>=22&&sf.width<=26);assert.ok(srSeg.hazards.every(h=>Math.abs(h.y-sf.y)>30));assert.ok(srSeg.coins.every(c=>Math.abs(c.y-sf.y)>30));assert.ok(sr.segments.filter(s=>s.id!=='snow-stake').every(s=>s.features.every(f=>f.art!=='snow-stump')));
function stumpSetup(id){run('initialized=false;exitSent=false;paused=false;run=null;mode="set"');msg({type:'sundance-run-init',runId:id,route:sr,progress:trained,health:5});run('start();setSegment("snow-stake");run.y=160;run.speed=44')}
stumpSetup('stump-bypass');run('run.x=center(170)+32;checkFeature(160,167,1000)');assert.equal(run('mode'),'ride');assert.equal(run('health'),5);assert.equal(run('run.score'),0);assert.ok(run('run.used.has("snow-stake:snow-stake-stump")'));run('run.y=175;beginUphillHop();for(let i=0;i<10;i++)advanceUphillHop(.05)');assert.equal(run('run.used.has("snow-stake:snow-stake-stump")'),false);run('run.x=center(170);checkFeature(160,167,1000)');assert.equal(run('mode'),'air');assert.equal(run('jump.feature.art'),'snow-stump');assert.ok(run('jump.peak>peakHeight({kind:"jump"},run.speed)'));assert.match(el('ui').innerHTML,/STUMP JUMP/);run('index=pickerSlots().indexOf("ollie");commit(1100);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');assert.equal(run('run.completedFeatures.has("snow-stake:snow-stake-stump")'),true);assert.equal(run('run.y'),208);const stumpPts=run('run.trickScore');run('beginUphillHop();for(let i=0;i<10;i++)advanceUphillHop(.05);run.x=center(170);checkFeature(160,167,2000)');assert.equal(run('mode'),'ride');assert.equal(run('run.trickScore'),stumpPts);assert.equal(run('health'),5);assert.equal(run('run.coins'),0);assert.ok(fs.existsSync('dist/downhill/assets/snow-stump.png'));console.log('PASS centered Snow Stake stump, large peak, clear cliff landing at y208, outside bypass and missed approach retry, no duplicate trick');

// Cliff crossing is safe without a trick, and only actual post-cliff ground can offer Kelsie's work.
for(const which of ['skip','no move','failed','landed','bypass']){
 stumpSetup('stump-'+which);run('kelsieTasks=["snow-stake"]');
 if(which==='no move')run('state.learned=[];state.slots=[null,null,null,null]');
 run('run.x=center(170)'+(which==='bypass'?'+32':'')+';checkFeature(160,167,1000)');
 assert.equal(run('maybeKelsieTask(1050)'),false);
 if(which==='skip'){run('skipFeature()');assert.equal(run('mode'),'drop')}
 if(which==='skip'||which==='no move'){run('for(let i=0;i<16;i++)advanceStumpDrop(.05)');assert.equal(run('run.y'),208);assert.equal(run('run.attempts'),0);assert.equal(run('health'),5)}
 if(which==='failed'||which==='landed'){run('commit(1050)');if(which==='landed')run('landTrick(jump.at+performDuration()*.79)');run('updateChoice(jump.at+performDuration())');assert.equal(run('run.y'),208);assert.equal(run('health'),which==='failed'?4:5)}
 assert.equal(run('maybeKelsieTask(1500)'),false);
 run('run.y=218');assert.equal(run('maybeKelsieTask(2000)'),true);assert.equal(run('maybeKelsieTask(2001)'),false);assert.equal(events.filter(e=>e.runId==='stump-'+which&&e.type==='sundance-kelsie-task').length,1);
}
console.log('PASS centered cliff safe skip/no-trick, failed and successful landings, bypass, Kelsie prompt only after cliff and never repeats');
const pFive=JSON.parse(run('JSON.stringify(cleanProgress({version:8,learned:["ollie","nollie","nosepress","tailpress","tamedog"],slots:["ollie","nollie","nosepress","tailpress"]}))'));assert.equal(pFive.slots.length,4);assert.ok(pFive.learned.includes('tamedog'));assert.equal(pFive.learned.length,5);const pTwo=JSON.parse(run('JSON.stringify(cleanProgress({version:8,learned:["ollie","nollie"],slots:["ollie","nollie",null,null],landings:{tamedog:8}}))'));assert.equal(pTwo.slots.filter(Boolean).length,2);assert.equal(pTwo.learned.includes('tamedog'),false);assert.equal(run('cleanProgress({version:8}).slots.length'),4);console.log('PASS four equipped slots, fifth known move retained in library, unearned tricks remain locked');

run('state=cleanProgress({version:8,learned:["ollie","nollie","nosepress","tailpress","tamedog"],slots:["ollie","nollie","nosepress","tailpress"]});tamedogLocked=false;mode="set";index=0;openLibrary();libraryIndex=MOVES.findIndex(m=>m.id==="tamedog")');assert.equal(run('equip()'),true);assert.equal(run('state.slots.length'),4);assert.equal(run('state.learned.length'),5);assert.ok(run('state.slots.includes("tamedog")'));console.log('PASS library swap retains all five learned moves across four selected slots');
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');msg({type:'sundance-run-init',runId:'score-freeze-all',route:{id:'score-freeze',name:'Score Test',difficulty:'green'},progress:{version:8,learned:[...trained.learned,'tamedog'],slots:trained.slots,landings:{tamedog:2}},health:5,equipment:{}});run('start()');let freezeValues=[];for(let i=0;i<3;i++){freezeValues.push(run('trickValue(get("tamedog"))'));run('run.landCounts.tamedog=(run.landCounts.tamedog||0)+1;state.landings.tamedog++')}assert.deepEqual(freezeValues,[125,100,63]);console.log('PASS Pipeline nonprepared learned move freezes level at run start');

// Build 149: all regular-run tricks require timed B on a real authenticated pad input.
// Neither selection, no selection, nor an early/late B can create a clean landing.
function landingSetup(id='ollie',difficulty='green',clinic=false){
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear();last=0');
 msg({type:'sundance-run-init',runId:'timed-landing',route:{id:'timed-landing',name:'Landing Test',difficulty,segments:[{id:'landing-test',name:'Landing Test',difficulty,length:300,features:[{id:'landing1',y:100,kind:'jump',offset:0,width:12}]}]},progress:{version:8,learned:clinic?[]:[id],slots:clinic?[]:[id]},...(clinic?{clinicMove:id,clinicNeeded:2}:{}),health:5});
 run('start();run.x=center(100);run.y=90');t=1000;
 assert.equal(run('checkFeature(90,96,1000)'),true);
 if(clinic){assert.equal(run('mode'),'demo');t=2450;run('updateChoice(2450)')}
 assert.equal(run('mode'),'air');
}
const padTap=(key)=>{msg({type:'sundance-run-key',runId:'timed-landing',key,down:true});msg({type:'sundance-run-key',runId:'timed-landing',key,down:false})};
const landingClock=(fraction)=>{t=run('jump.at+performDuration()*'+fraction);run('updateChoice('+t+')')};
for(const id of ['ollie','nosepress','tailpress','indy','front180','tripod','penguinslide','tamedog','back360']){
 landingSetup(id);padTap('a');assert.equal(run('jump.clean'),false);assert.equal(run('run.trickScore'),0);assert.match(el('ui').innerHTML,/B in green/);
 const middle=run('(landingBounds()[0]+landingBounds()[1])/2');
 landingClock(middle);assert.equal(el('tameDogLabel').textContent,'B · LAND NOW');padTap('b');
 assert.equal(run('jump.clean'),true);assert.equal(run('run.trickScore'),0);landingClock(1);
 assert.equal(run('state.landings.'+id),1);assert.equal(run('health'),5);assert.ok(run('run.trickScore')>0);
}
const widths={};
for(const grade of ['green','blue','black','double-black']){
 widths[grade]={};
 for(const id of ['ollie','front180','back360','tamedog']){
  landingSetup(id,grade);padTap('a'); widths[grade][id]=run('(landingBounds()[1]-landingBounds()[0])*performDuration()');
 }
 assert.ok(widths[grade].ollie>widths[grade].front180);assert.ok(widths[grade].front180>widths[grade].back360);
}
for(const id of ['ollie','front180','back360','tamedog'])assert.ok(widths.green[id]>widths.blue[id]&&widths.blue[id]>widths.black[id]&&widths.black[id]>widths['double-black'][id]);
for(const which of ['no B','early','late']){
 landingSetup();padTap('a');if(which!=='no B'){landingClock(which==='early'?.1:.995);padTap('b');assert.equal(run('mode'),'ride');assert.equal(run('health'),4)}
 if(which==='no B')landingClock(1);assert.equal(run('health'),4);assert.equal(run('state.landings.ollie'),0);assert.equal(run('run.trickScore'),0);
}
landingSetup();padTap('b');assert.equal(run('mode'),'ride');assert.equal(run('run.attempts'),0);assert.equal(run('health'),5);
landingSetup();t=4000;run('updateChoice(4000)');assert.equal(run('mode'),'ride');assert.equal(run('run.attempts'),0);assert.equal(run('health'),5);
const clinicWidths={};for(const id of ['ollie','front180','tailpress']){
 landingSetup(id,'green',true);padTap('a');clinicWidths[id]=run('(landingBounds()[1]-landingBounds()[0])*performDuration()');assert.ok(clinicWidths[id]>=300&&clinicWidths[id]<=500);
 // Holding B from the start of the animation must not count as a timed tap.
 msg({type:'sundance-run-key',runId:'timed-landing',key:'b',down:true});assert.equal(run('mode'),'ride');assert.equal(run('health'),5);assert.equal(run('run.landCounts.'+id),undefined);msg({type:'sundance-run-key',runId:'timed-landing',key:'b',down:false});
 landingSetup(id,'green',true);padTap('a');landingClock(.79);padTap('b');assert.equal(run('jump.clean'),true);landingClock(1);assert.equal(run('run.landCounts.'+id),1);run('finish()');assert.match(el('ui').innerHTML,/Practice again/);assert.doesNotMatch(el('ui').innerHTML,/clinic-confetti/);
}assert.ok(clinicWidths.ollie>clinicWidths.front180&&clinicWidths.front180>clinicWidths.tailpress);
landingSetup('ollie','green',true);padTap('a');assert.ok(run('(landingBounds()[1]-landingBounds()[0])*performDuration()')<widths.green.ollie);landingClock(1);run('finish()');assert.match(el('ui').innerHTML,/Practice again/);assert.doesNotMatch(el('ui').innerHTML,/clinic-confetti/);assert.equal(events.filter(e=>e.type==='sundance-run-complete'&&e.runId==='timed-landing').at(-1).result.clinicLandings,0);
console.log('PASS all ten ordinary-run real D-pad/A/B trick landings, graded timing, early/late/no B failure, chooser timeout/skip harmless, clinic no premature unlock/confetti',JSON.stringify(widths));

// Kelsie's Tripod is a grounded advanced trick, not a cliff trick or a free aerial score.
assert.equal(run('get("tripod").points'),75);assert.match(run('get("tripod").desc'),/Handplant/);assert.equal(run('get("tripod").type'),'PRESS');
run("state.learned.push('tripod')");for(const kind of ['jump','bump','cliff','rail','box'])assert.equal(run('canUseMove("tripod",{kind:'+JSON.stringify(kind)+'})'),true);
assert.equal(run('canUseMove("tripod",{kind:"jump",art:"snow-stump"})'),true);
landingSetup('tripod');padTap('a');assert.equal(run('jump.clean'),false);landingClock(.79);padTap('b');landingClock(1);assert.equal(run('run.peakAir'),0);assert.equal(run('run.trickScore'),75);assert.equal(run('state.landings.tripod'),1);
landingSetup('tripod');padTap('b');assert.equal(run('run.attempts'),0);assert.equal(run('health'),5);assert.equal(run('run.trickScore'),0);
landingSetup('tripod');padTap('a');landingClock(1);assert.equal(run('health'),4);assert.equal(run('state.landings.tripod'),0);
run('state=cleanProgress({version:8,learned:["ollie","nollie","nosepress","tailpress","tripod"],slots:["ollie","nollie","nosepress","tailpress"]});mode="set";index=0;openLibrary();libraryIndex=MOVES.findIndex(m=>m.id==="tripod")');assert.equal(run('equip()'),true);assert.equal(run('state.slots.length'),4);assert.equal(run('state.learned.length'),5);assert.ok(run('state.slots.includes("tripod")'));
console.log('PASS Tripod grounded 75 points, ordinary snow only, learned-library swap, timed B, optional skip and missed recovery penalty');

run("state.learned.push('spin2160','back360')");for(const kind of ['jump','bump','cliff','rail','box'])for(const id of ['spin2160','back360'])assert.equal(run('canUseMove('+JSON.stringify(id)+',{kind:'+JSON.stringify(kind)+'})'),true);assert.equal(run('canUseMove("spin2160",null)'),false);assert.equal(run('canUseMove("fullmoon",{kind:"jump"})'),false);console.log('PASS learned 2160 and 360 on all actual features; no unlearned or flat-snow trick.');
// A skier with purchased poles starts faster; snowboards are unaffected.
navajoRun('navajo-poles','ski');run("eq.ski_poles=true;press('b')");assert.equal(run('run.speed'),28);assert.equal(run('run.topSpeed'),28);
run("run.crash=0;health=5;run.penalties=0;wipeout('mogul')");assert.equal(run('run.penalties'),4);assert.equal(run('run.crash'),390);assert.equal(run('health'),4);
navajoRun('navajo-board-poles','snowboard');run("eq.ski_poles=true;start()");assert.equal(run('run.speed'),22);
console.log('PASS ski poles initial speed, ski mogul recovery, snowboard isolation');
assert.equal(run('ridingStats({},false,true).landing'),75);
assert.equal(run('ridingStats({snowboard_bindings:true},false,true).landing'),175);
assert.equal(run('ridingStats({},true,true).speed'),1.1);
run('initialized=false;exitSent=false;run=null;mode="set";paused=false');
msg({type:'sundance-run-init',runId:'tune202',route:{id:'test',name:'Tune Test'},progress:{},equipment:{},bindingTune:true});
assert.equal(run('gearStats.landing'),75);
console.log('PASS next-run tuned binding timing effect on initialized rider');

// A first-time rider with no learned tricks can ride with either A or B.
for(const button of ['a','b']){
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 msg({type:'sundance-run-init',runId:'first-descent-'+button,route:{id:'first-descent-'+button,name:'First descent',difficulty:'green'},progress:{version:8,learned:[],slots:[null,null,null,null]},equipment:{},health:5});
 assert.equal(run('mode'),'set');assert.equal(run('state.learned.length'),0);assert.match(el('hint').textContent,/No tricks yet/);
 run('press('+JSON.stringify(button)+')');assert.equal(run('mode'),'ride');assert.equal(run('state.learned.length'),0);
}
console.log('PASS untouched first-time rider A and B start descent without opening locked trick library');
// The Shadow Tag prompt is distance-based across a multi-segment route, not a summit trigger.
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
msg({type:'sundance-run-init',runId:'ollie-halfway',route:fixture,progress:trained,equipment:{},health:5,ollieTag:true});
run('start();run.y=96;maybeFork(90,96,1000);chooseFork(0)');
assert.equal(run('segment.id'),'left');
const total=run('run.ollieRidden+ollieRunAhead(segment)');
const half=Math.ceil(total/2)-run('run.ollieRidden');
assert.ok(half>0);
run('run.y='+String(half-1));assert.equal(run('maybeOllieHalfway()'),false);
run('run.y='+String(half));assert.equal(run('maybeOllieHalfway()'),true);
assert.equal(run('maybeOllieHalfway()'),false);
assert.equal(events.filter(e=>e.type==='sundance-ollie-halfway'&&e.runId==='ollie-halfway').length,1);
console.log('PASS once-only cross-segment halfway Shadow Tag trigger');

// All four picker arrows use the actual embedded D-pad message path.
for(const [i,key] of ['up','left','right','down'].entries()){
 setup(); t=1000;
 run('enterFeature({id:"direction-test",kind:"jump",y:40},1000)');
 assert.equal(run('mode'),'air');assert.equal(run('pickerSlots().length'),4);
 assert.match(el('ui').innerHTML,new RegExp('<span>'+['↑','←','→','↓'][i]+'</span>'));
 const expected=run('pickerSlots()['+i+']');
 msg({type:'sundance-run-key',runId:'r2',key,down:true});msg({type:'sundance-run-key',runId:'r2',key,down:false});
 assert.equal(run('mode'),'perform');assert.equal(run('jump.move.id'),expected);assert.equal(run('run.attempts'),1);
 assert.equal(run('jump.landed'),false);
}
console.log('PASS all four labelled directions commit immediately via embedded downhill controls; no A press or automatic landing.');
// Native Frontside 180 dispatch is limited to actual air and Dani's original airborne demo window.
const frontsideFrames=[],daniFrames=[];c.SundanceFrontside180={draw:(_g,o)=>{frontsideFrames.push(o);return true},drawDani:(_g,o)=>{daniFrames.push(o);return true}};
landingSetup('front180');padTap('a');landingClock(.4);run('drawRider("front180",80,110)');assert.equal(frontsideFrames.at(-1).view,'profile');const beforeFront=frontsideFrames.length;landingClock(1);run('drawRider("downhill",80,110)');assert.equal(frontsideFrames.length,beforeFront);
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');msg({type:'sundance-run-init',runId:'dani-demo',route:{id:'dani-demo',name:'Dani clinic',difficulty:'green',segments:[{id:'demo',name:'Demo',length:300,features:[{id:'j',y:100,kind:'jump',offset:0,width:12}]}]},progress:{version:8,learned:[],slots:[]},clinicMove:'front180',clinicNeeded:2,health:5});run('start();run.x=center(100);run.y=90;checkFeature(90,96,1000)');assert.equal(run('mode'),'demo');const at=run('jump.demoStarted');run('drawClinicDani('+at+',{x:80,y:60})');assert.equal(daniFrames.length,0);for(let i=0;i<6;i++)run('drawClinicDani('+(at+1450*(.27+.5*(i+.2)/6))+',{x:80,y:60})');assert.deepEqual(daniFrames.map(q=>Math.floor(q.progress*6)),[0,1,2,3,4,5]);run('drawClinicDani('+(at+1450)+',{x:80,y:60})');assert.equal(daniFrames.length,6);assert.match(run('daniPose("front180")'),/frontside180-profile-1/);assert.match(run('daniPose("front180",true)'),/frontside180-profile-6/);console.log('PASS actual downhill Frontside180 and Dani six-frame airborne-only demo; original clinic clock');
