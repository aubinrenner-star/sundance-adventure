const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','front180','nosepress','tailpress'],slots:['ollie','front180','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
assert.equal(events[0].type,'sundance-run-ready');
const msg=(m,origin='https://example.test',source=parent)=>listener.message({origin,source,data:m});
vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const defs=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)'));
for(const id of ['rollers','rollers-approach']){const seg=Object.values(defs).flatMap(r=>r.segments).find(s=>s.id===id);assert.ok(seg&&seg.features.length);assert.ok(seg.features.every(f=>['bump','jump'].includes(f.kind)),id+' must be snow rollers, not rail/box park');}
for(const key of ['sunnyside','sunnyside-reds','long-hollow']){
 const route=defs[key],m=route.segments.find(s=>s.id==='maverick-middle');
 assert.ok(m.fork.wait,'Maverick destination must wait for confirmation');
 assert.equal(m.fork.defaultTarget,'maverick-jakes');
 assert.equal(route.segments.find(s=>s.id==='maverick-jakes').destination.area,'jakesLower');
 assert.ok(route.segments.filter(s=>s.id.startsWith('sunnyside')).every(s=>s.features.every(f=>['bump','jump'].includes(f.kind))));
 assert.ok(m.features.every(f=>['bump','jump'].includes(f.kind)),'ordinary Maverick merge has no park rails');
 assert.equal(m.parkEntry,120,'merged Maverick has one lower optional park opportunity');assert.ok(route.segments.filter(s=>s.id.startsWith('sunnyside')).every(s=>!Number.isFinite(s.parkEntry)));
 if(key==='long-hollow')assert.ok(route.segments.find(s=>s.id==='long-hollow-junction').fork.wait);
}
const mv=defs.maverick,upper=mv.segments.find(s=>s.id==='maverick-upper');assert.ok(Number.isFinite(upper.parkEntry));assert.ok(upper.parkEntry>80&&upper.parkEntry<upper.length-80);assert.ok(mv.segments.filter(s=>s.id.startsWith('maverick')).every(s=>s.features.every(f=>['bump','jump'].includes(f.kind))));
console.log('PASS Rollers and all Maverick ordinary segments use snow features; separate park offered only partway down Maverick');

let tested=0;
const areas=new Set(['redsBase','redsSummit','jakesUpper','jakesLower','flatheadUpper','flatheadLower','midway','schoolApproach','mandanHikeBase']);
function paths(r){
 const segs=new Map(r.segments.map(s=>[s.id,s]));assert.equal(segs.size,r.segments.length);
 const out=[];
 function walk(id,prev=[]){
  assert.ok(!prev.includes(id),'cycle '+id);
  const s=segs.get(id);assert.ok(s,'missing route segment '+id);
  assert.equal(s.centerline[0].y,0);assert.equal(s.centerline.at(-1).y,s.length);
  assert.ok(s.centerline.every(p=>p.x>=20&&p.x<=140));
  for(const f of s.features)assert.ok(f.y>0&&f.y<s.length);
  for(const h of s.hazards)assert.ok(h.y>0&&h.y<s.length);
  const targets=s.fork?s.fork.options.map(o=>o.target):s.physicalFork?[s.physicalFork.left,s.physicalFork.right]:s.next?[s.next]:[];
  const path=[...prev,id];if(!targets.length){if(s.destination){assert.ok(areas.has(s.destination.area));assert.ok(Number.isFinite(s.destination.x)&&Number.isFinite(s.destination.y))}out.push(path);}
  for(const target of targets)walk(target,path)
 }
 walk(r.startSegment);return out;
}
function setup(route,id){
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 msg({type:'sundance-run-init',runId:id,route,progress:trained,health:5,equipment:{}});
 run('start()');
}
for(const [key,route] of Object.entries(defs)){
 if(['stampede','outlaw','navajo','sunnyside-cat-track'].includes(key))continue;
 const variants=paths(route);
 for(let p=0;p<variants.length;p++){
  const path=variants[p],rid=key+'-'+p;
  setup(route,rid);
  let count=0;
  for(let i=0;i<path.length;i++){
   assert.equal(run('segment.id'),path[i]);
   for(let j=0;j<run('FEATURES.length');j++){
    run('run.speed=48;enterFeature(FEATURES['+j+'],0)');const ok=JSON.parse(run('JSON.stringify(pickerSlots().filter(pickable))')),move=ok[count++%ok.length];if(!move)continue;
    run('index=pickerSlots().indexOf('+JSON.stringify(move)+');commit(200);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())');
   }
   run('for(const coin of COINS)checkTerrain(coin.x,coin.y-1,coin.x,coin.y+1)');
   if(i===path.length-1){run('run.elapsed=26;finish();finish()');break;}
   if(run('!!segment.physicalFork')){
    run('run.x=center(segment.physicalFork.at)'+(path[i+1]===run('segment.physicalFork.left')?'-12':'+12')+';maybeFork(segment.physicalFork.at-1,segment.physicalFork.at+1,1000)');
    assert.equal(run('mode'),'fork');run('chooseFork(forkChoice.options.findIndex(o=>o.target==='+JSON.stringify(path[i+1])+'))');
   }else if(run('!!segment.fork')){
    const only=run('segment.fork.options.length')===1;run('maybeFork(segment.fork.at-1,segment.fork.at+1,1000)');
    if(only){assert.equal(run('mode'),'fork');run('chooseFork(0)');assert.equal(run('segment.id'),path[i+1],'single continuation waits for choice');continue}
    assert.equal(run('mode'),'fork');
    const opts=path[i]&&route.segments.find(s=>s.id===path[i]).fork?.options;
    if(opts){assert.deepEqual(JSON.parse(run('JSON.stringify(forkChoice.options)')),[...opts].sort((a,b)=>['left','straight','right'].indexOf(a.direction)-['left','straight','right'].indexOf(b.direction)));for(const o of opts){assert.ok(el('ui').innerHTML.includes(o.label.replace(/&/g,'&amp;')),'missing displayed option '+o.label);assert.ok(o.hike?el('ui').innerHTML.includes('aria-label="Hike"'):el('ui').innerHTML.includes('difficulty-'+o.difficulty+'.png'),'missing difficulty '+o.label)}}
    run('chooseFork(forkChoice.options.findIndex(o=>o.target==='+JSON.stringify(path[i+1])+'))');
   }else run('travelTo(segment.next)');
  }
  const messages=events.filter(e=>e.type==='sundance-run-complete'&&e.runId===rid);assert.equal(messages.length,1);
  const result=messages[0].result;
  assert.equal(result.stats.terminalId,path.at(-1));assert.deepEqual(result.stats.visited,path);assert.ok(result.coins<=route.coinCap);assert.ok(result.score>=route.goal,rid+' '+result.score+' < '+route.goal);assert.ok(result.sunEligible);assert.ok(result.stats.trailMarks.length);
  tested++;
 }
}
// Score bank uses one named award, even if route variant starts somewhere new.
setup(defs['navajo-green'],'sun-lock');run('state.sunAwards["navajo-cat-track"]=true;run.trickScore=500;finish()');
assert.equal(events.find(e=>e.type==='sundance-run-complete'&&e.runId==='sun-lock').result.sunEligible,false);
// Boot Hill and all other non-Marmot routes do not trigger. Marmot triggers once for each sport and each new ride.
for(const [key,expected] of [['boot-hill',0],['mandan',0],['roundup',0],['marmot-gulch',1]]){setup(defs[key],key+'-encounter');run('loop(1000);loop(1050);loop(1100)');assert.equal(events.filter(e=>e.type==='sundance-marmot-encounter'&&e.runId===key+'-encounter').length,expected)}
for(const sport of ['ski','snowboard']){setup(defs['marmot-gulch'],sport+'-marmot');run('sport='+JSON.stringify(sport)+';loop(1200);loop(1250);loop(1300)');assert.equal(events.filter(e=>e.type==='sundance-marmot-encounter'&&e.runId===sport+'-marmot'&&e.segmentId==='marmot-gulch').length,1)}
// Pipeline bank trick opportunity leaves its center untriggered.
setup(defs['bishops-bowl'],'pipe');run('travelTo("pipeline-upper")');
assert.equal(run('segment.halfpipe'),true);const fy=run('FEATURES[0].y');
assert.equal(run('run.x=center('+fy+');checkFeature('+(fy-6)+','+(fy-4)+',1000)'),false);
console.log('PASS '+tested+' complete expanded route paths, attainable goals, 3-coin cap, no duplicate payout, physical Bear Claw fork, Marmot-only surprise event, Pipeline center bypass');
// Actual RAF-driven descent through the published child engine and controls,
// no direct segment transitions; steer around hazards and confirm route forks.
for(const key of ['diamondback','bear-claw','bishops-bowl','grizzly-ridge','mandan']){
 const route=defs[key],id='raf-'+key;
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 msg({type:'sundance-run-init',runId:id,route,progress:{version:8,slots:[null,null,null,null],learned:[]},health:5,equipment:{}});
 msg({type:'sundance-run-key',key:'b',down:true,runId:id});msg({type:'sundance-run-key',key:'b',down:false,runId:id});
 t=1000;run('last=1000');
 for(let frame=0;frame<5000&&!['finish','rescue'].includes(run('mode'));frame++){
  if(run('mode')==='fork'){t+=300;for(const k of JSON.parse(run('JSON.stringify([...forkBlocked])')))msg({type:'sundance-run-key',key:k,down:false,runId:id});const key=run('forkArrows(forkChoice.options.length)[0][0]');msg({type:'sundance-run-key',key,down:true,runId:id});msg({type:'sundance-run-key',key,down:false,runId:id});}
  if(run('mode')==='ride')run(`{held.clear();let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<45);
   if(h)desired=h.x<80?110:40;
   if(segment.physicalFork&&segment.physicalFork.at-run.y<40)desired=center(segment.physicalFork.at)-10;
   if(trailPace()<1)held.add('b');let delta=desired-run.x,stopDistance=Math.abs(run.vx)**2/700;
   if(Math.abs(delta)>Math.max(2,stopDistance))held.add(delta>0?'right':'left');}`);
  t+=50;run('loop('+t+')');
 }
 assert.equal(run('mode'),'finish',key);
 const r=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id).result;
 assert.ok(r.health>0);assert.ok(r.stats.elapsed>0);assert.ok(r.stats.visited.length>0);
 console.log('PASS actual RAF-powered '+key+' descent, health '+r.health+', '+r.stats.elapsed.toFixed(1)+'s');
}

// Mandan Hike must be explicit and untimed; B/default continues the downhill
// Roundup path, while selecting Hike finishes immediately at the trailhead.
const hikeRoute=defs['bear-claw'];
for(const chooseHike of [false,true]){
 const id='mandan-hike-choice-'+chooseHike;setup(hikeRoute,id);
 run('travelTo("headwall-upper");travelTo("freddies");travelTo("roundup-east-upper");travelTo("roundup-east-middle");travelTo("roundup-east-lower");travelTo("roundup-east");travelTo("roundup-east-return")');
 run('run.trickScore=320;run.coins=2;run.elapsed=40;maybeFork(segment.fork.at-1,segment.fork.at+1,1000)');
 assert.equal(run('mode'),'fork');assert.equal(run('forkChoice.limit'),undefined);assert.match(el('ui').innerHTML,/Mandan Hike/);assert.match(el('ui').innerHTML,/aria-label="Hike"/);
 t+=9000;run('loop('+t+')');assert.equal(run('mode'),'fork','never decides for him');
 if(chooseHike){
  run('chooseFork(forkChoice.options.findIndex(o=>o.hike))');assert.equal(run('mode'),'finish');assert.equal(run('segment.id'),'mandan-hike-arrival');
  assert.equal(run('FEATURES.length+HAZARDS.length+COINS.length'),0);
  assert.deepEqual(JSON.parse(run('JSON.stringify(segment.destination)')),{area:'mandanHikeBase',x:96,y:88});
  const result=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id).result;
  assert.equal(result.stats.terminalId,'mandan-hike-arrival');assert.equal(result.coins,2);assert.equal(result.stats.elapsed,40);
  assert.ok(!result.stats.trailMarks.includes('mandan-hike-arrival'));run('finish()');assert.equal(events.filter(e=>e.type==='sundance-run-complete'&&e.runId===id).length,1);
 }else{run('press("b")');assert.equal(run('mode'),'fork','B picks nothing');run('press('+JSON.stringify(run('forkChoice.options.findIndex(o=>!o.hike)')?'right':'left')+')');assert.equal(run('segment.id'),'roundup-upper');assert.ok(!events.some(e=>e.type==='sundance-run-complete'&&e.runId===id));}
}
console.log('PASS untimed Mandan Hike route choice; no automatic selection, no downhill hike or duplicate payout, Roundup default preserved');

// Authentic mid-run fork uses the downhill picker; skip requires no host event.
// Entering rides a visibly separate approach before a single gate event, then
// returns to the original run without duplicate coins/points or mastery.
for(const visited of [false,true]){
 run('initialized=false;exitSent=false;paused=false;run=null;mode="set"');t=1000;
 const id='maverick-park-'+visited;msg({type:'sundance-run-init',route:mv,runId:id,progress:trained,companionKelsie:true,brettAtPark:true,health:5});run('start();run.trickScore=42;run.score=42;run.coins=1;run.elapsed=7;run.y=segment.parkEntry-.2;run.speed=32;run.x=center(run.y);last=950;loop(1000)');
 assert.equal(run('paused'),false);assert.equal(run('mode'),'fork');assert.equal(run('run.y'),upper.parkEntry);assert.equal(events.filter(e=>e.runId===id&&e.type==='sundance-maverick-park').length,0);
 assert.deepEqual(JSON.parse(run('JSON.stringify(forkChoice.options.map(o=>o.label))')),['Maverick','Terrain Park']);
 assert.match(el('ui').innerHTML,/difficulty-blue.png/);assert.match(el('ui').innerHTML,/park-kicker.png/);
 t=2000;run('loop(2000)');assert.equal(run('mode'),'fork');
 if(!visited){
  t=9000;run('loop(9000)');assert.equal(run('mode'),'fork','waits for him');run('press("left")');t=9050;run('loop(9050)');assert.equal(run('mode'),'ride');assert.equal(run('paused'),false);assert.ok(run('run.y')>upper.parkEntry);assert.equal(events.filter(e=>e.runId===id&&e.type==='sundance-maverick-park').length,0);
 }else{
  run('press("right")');assert.equal(run('mode'),'park-approach');assert.equal(events.filter(e=>e.runId===id&&e.type==='sundance-maverick-park').length,0);
  const priorX=run('run.x');for(let n=0;n<15;n++){t+=50;run('loop('+t+')')}assert.ok(run('run.x')>priorX);assert.equal(run('paused'),false);assert.equal(run('mode'),'park-approach');
  // Menu pause during the short approach freezes motion, then resumes it.
  const y=run('run.y');run('pauseRun(true,3000);loop(3500)');assert.equal(run('run.y'),y);run('pauseRun(false,3500)');t=3500;
  for(let n=0;n<60&&!run('paused');n++){t+=50;run('loop('+t+')')}
  assert.equal(run('mode'),'park-gate');assert.equal(run('paused'),true);assert.equal(run('run.y'),upper.parkEntry+126);assert.equal(run('run.x'),run('run.parkApproach.gateCenter-6'));
  const gate=events.find(e=>e.runId===id&&e.type==='sundance-maverick-park');assert.equal(gate.gate,true);
  msg({type:'sundance-maverick-park-resume',runId:'wrong',health:4});assert.equal(run('paused'),true);
  msg({type:'sundance-maverick-park-resume',runId:id,health:4,landings:{ollie:1},visited:true,companionKelsie:true});
  assert.equal(run('mode'),'ride');assert.equal(run('paused'),false);assert.ok(run('run.y')>upper.parkEntry&&run('run.y')<upper.parkEntry+1);
  assert.equal(run('state.landings.ollie'),1);assert.equal(run('health'),4);assert.ok(run('camCompanion'));
  msg({type:'sundance-maverick-park-resume',runId:id,health:5,landings:{ollie:4}});assert.equal(run('state.landings.ollie'),1);
 }
 assert.equal(run('run.score'),42);assert.equal(run('run.coins'),1);
 assert.equal(run('maybeParkEntry(segment.parkEntry-1,segment.parkEntry+1,4000)'),false);
 assert.equal(events.filter(e=>e.runId===id&&e.type==='sundance-maverick-park').length,visited?1:0);
}
console.log('PASS Maverick standard fork, short rightward approach, pause, two-flag gate event only after arrival, authenticated resume and no duplicate payout; Kelsie rejoins');
for(const bypass of [false,true]){
 run('initialized=false;exitSent=false;paused=false;run=null;mode="set"');t=1000;
 const route=bypass?{...defs.maverick,startSegment:'maverick-middle'}:{...defs.sunnyside,startSegment:'maverick-middle'},id='park-middle-'+bypass;
 msg({type:'sundance-run-init',route,runId:id,progress:trained,health:5,parkBypass:bypass});run('start();run.y=segment.parkEntry+3;run.x=center(run.y);last=950;loop(1000)');
 assert.equal(run('mode'),bypass?'ride':'fork');assert.equal(run('paused'),false);
 assert.equal(events.filter(e=>e.runId===id&&e.type==='sundance-maverick-park').length,0);
 if(!bypass){t+=300;run('press("b")');assert.equal(run('mode'),'fork');run('press("left")');assert.equal(run('mode'),'ride');assert.equal(run('segment.id'),'maverick-middle');assert.equal(run('maybeParkEntry(110,130,1100)'),false)}
}
console.log('PASS Sunnyside-to-Maverick merged entrance after threshold and no repeated prompt on legacy park exit');
