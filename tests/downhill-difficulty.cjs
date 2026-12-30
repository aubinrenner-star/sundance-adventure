const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>events.push(JSON.parse(JSON.stringify(m)))};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
const run=s=>vm.runInContext(s,c);
for(const p of ['dist/downhill/game.js','dist/assets/trail-routes-v35.js'])vm.runInContext(fs.readFileSync(p,'utf8'),c);
const grades=['green','blue','black','double-black'];
const defs=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)'));
const segs=[...new Map(Object.values(defs).flatMap(r=>r.segments).map(s=>[s.id,s])).values()].filter(s=>!s.arrivalOnly&&!s.halfpipe&&!/^pipeline/.test(s.id)&&s.length>=180);
const density=grades.map(g=>{const a=segs.filter(s=>s.difficulty===g);return 1000*a.reduce((n,s)=>n+s.hazards.length,0)/a.reduce((n,s)=>n+s.length,0)});
for(let i=1;i<4;i++)assert.ok(density[i]>density[i-1],grades[i]+' increases actual authored hazards per 1000 units');
const results=[];
for(const difficulty of grades){
 const id='speed-'+difficulty;
 const route={id,name:id,difficulty,goal:300,coinCap:3,startSegment:id,segments:[{id,name:id,mark:id,difficulty,length:600,centerline:[{x:80,y:0},{x:80,y:600}],hazards:[],features:[],coins:[]}]};
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:id,route,progress:{version:8,learned:['ollie','tamedog'],slots:['ollie','tamedog',null,null]},health:5,equipment:{}}});
 run('start()');t=1000;run('last=1000');
 const point=run('trickValue(get("ollie"))'),hard=run('trickValue(get("tamedog"))');
 for(let frame=0;frame<1000&&run('mode==="ride"');frame++){t+=50;run('loop('+t+')')}
 assert.equal(run('mode'),'finish');
 const event=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id).result;
 assert.equal(event.health,5);assert.equal(event.sunEligible,false);
 assert.equal(event.score,event.stats.speedScore);assert.ok(event.stats.speedScore<=60);
 results.push({difficulty,elapsed:event.stats.elapsed,top:event.stats.topSpeed,point,hard});
}
for(let i=1;i<4;i++){assert.ok(results[i].elapsed<results[i-1].elapsed);assert.ok(results[i].top>results[i-1].top);assert.ok(results[i].point>results[i-1].point);assert.ok(results[i].hard>results[i-1].hard)}
assert.equal(results[0].point,42);assert.equal(results[3].hard,175);
console.log('PASS published obstacle density by grade '+JSON.stringify(density.map(n=>Math.round(n*100)/100))+' per 1000 downhill units');
console.log('PASS equal-length real RAF coast without tricks: '+JSON.stringify(results));
// Simulate every double-black authored section in isolation, steering around obstacles without trick moves.
for(const orig of segs.filter(s=>s.difficulty==='double-black')){
 const id='actual-'+orig.id,part={...orig,next:null,physicalFork:null,fork:null};
 const route={id,name:orig.name,difficulty:'double-black',goal:300,coinCap:3,startSegment:orig.id,segments:[part]};
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:id,route,progress:{version:8,learned:[],slots:[null,null,null,null]},health:5,equipment:{}}});
 run('start()');t=1000;run('last=1000');
 for(let frame=0;frame<1000&&run('mode==="ride"');frame++){
  run(`{held.clear();let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-10&&v.y-run.y<45);if(h)desired=h.x<80?110:40;
    let delta=desired-run.x,stopDistance=Math.abs(run.vx)**2/700;if(Math.abs(delta)>Math.max(2,stopDistance))held.add(delta>0?'right':'left');}`);
  t+=50;run('loop('+t+')');
 }
 assert.equal(run('mode'),'finish',orig.id);assert.equal(run('health'),5,orig.id+' permits a clean bypass with no required tricks');
 console.log('PASS actual double-black '+orig.name+' obstacle bypass, health 5');
}
// Test the exact swept hit radius (obstacle radius + rider radius) against every
// ordinary feature from approach through the full post-animation travel envelope.
let protectedCount=0;
const unique=[...new Map(Object.values(defs).flatMap(r=>r.segments).map(s=>[s.id,s])).values()];
for(const s of unique.filter(s=>!s.halfpipe&&!/^pipeline/.test(s.id))){
 const normalized=JSON.parse(run('JSON.stringify(normalizeRoute('+JSON.stringify({id:s.id,name:s.name,difficulty:s.difficulty,segments:[s]})+').segments[0])'));
 assert.equal(normalized.hazards.length,s.hazards.length,s.id+' must already be safe before runtime');
 const extra={green:0,blue:1,black:2,'double-black':3}[s.difficulty]||0;
 for(const f of normalized.features){
  protectedCount++;
  const from=f.y-(f.art==='snow-stump'?34:f.kind==='cliff'?34:f.kind==='jump'?30:20)-extra,
        to=f.y+(f.art==='snow-stump'?64:f.kind==='cliff'?48:f.kind==='jump'?42:30)+extra;
  for(const h of normalized.hazards){
   assert.equal(run('contactAt('+JSON.stringify(h)+','+[h.x,from,h.x,to,h.r+3].join(',')+')'),false,s.id+' '+f.id+' sweeps into '+h.id);
  }
 }
}
assert.ok(protectedCount>100);
console.log('PASS exact collision sweep protected on '+protectedCount+' authored features, all grade-adjusted approaches and recovery zones');
// Protect against unsafe legacy/static route data; prove actual runtime collision does
// not trigger when checking the full approach/landing path and a real further obstacle does.
const fixture={id:'safe-fixture',name:'Safe',difficulty:'double-black',segments:[{id:'safe-fixture',name:'Safe',difficulty:'double-black',length:300,features:[{id:'jump1',kind:'jump',y:120,offset:0,width:11}],hazards:[{id:'too-close-before',kind:'tree',x:80,y:105,r:7},{id:'too-close-after',kind:'rock',x:80,y:145,r:7},{id:'farther',kind:'rock',x:80,y:230,r:7}],coins:[]}]};
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'safe-fixture',route:fixture,health:5,equipment:{}}});
run('start();checkTerrain(80,85,80,175)');assert.equal(run('health'),5);assert.equal(run('HAZARDS.length'),1);
run('checkTerrain(80,215,80,235)');assert.equal(run('health'),4);assert.equal(run('run.hitHazards.size'),1);
console.log('PASS actual checkTerrain protected legacy launch/landing collision, further obstacle still causes wipeout');
// Real held DOWN contact, first-frame acceleration, time to 90% of unchanged
// capped boost, coasting after release, and unchanged uphill braking.
const boostResults=[];
for(const cfg of [{grade:'green'},{grade:'blue'},{grade:'black'},{grade:'double-black'},{grade:'green',flat:true},{grade:'black',flat:true},{grade:'black',health:1,wax:true,woozy:true,gear:true}]){
 const id='boost-'+boostResults.length,route={id,name:id,difficulty:cfg.grade,segments:[{id,name:id,difficulty:cfg.grade,length:3000,centerline:[{y:0,x:80},{y:3000,x:80}],flatPatches:cfg.flat?[{from:0,to:2900,factor:.68,scoot:true}]:[],hazards:[],features:[],coins:[]}]};
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:id,route,health:cfg.health||5,equipment:cfg.gear?{insulated_jacket:true}:{},wax:!!cfg.wax,woozy:!!cfg.woozy,progress:{}}});
 run('start()');t=1000;run('last=1000');
 const cap=run('boostTarget()');
 const expected=(cfg.flat?64:73)*(cfg.flat?.68:({'green':1,'blue':1.12,'black':1.25,'double-black':1.375}[cfg.grade]))*(cfg.health===1?.9:1)*(cfg.wax?1.1:1)*(cfg.woozy?.72:1);
 assert.ok(Math.abs(cap-expected)<.0001);
 // Coast from the actual steady-state speed (or stalled scoot on flat cat track).
 run('run.speed='+ (cfg.flat?8:cap*32/73));
 const before=run('run.speed');run('down("b")');
 const first=run('run.speed');assert.ok(first>before+(cap-before)*.6);
 let ms=0;
 while(run('run.speed')<cap*.9&&ms<1000){t+=16;ms+=16;run('loop('+t+')')}
 assert.ok(ms<=160,'90% boost nearly immediate: '+ms);
 for(let j=0;j<25;j++){t+=16;run('loop('+t+')')}
 assert.ok(Math.abs(run('run.speed')-cap)<.0001);
 run('up("b")');
 let release=0;while(run('run.speed')>cap*.55&&release<1000){t+=16;release+=16;run('loop('+t+')')}
 assert.ok(release<=650,'release naturally coasts, not stuck boosting');
 run('down("up")');
 for(let j=0;j<60;j++){t+=16;run('loop('+t+')')}
 assert.ok(run('run.speed')<.001,'brake unchanged');run('up("up")');
 boostResults.push({grade:cfg.grade,flat:!!cfg.flat,injuredWoozy:!!cfg.woozy,first:Math.round(first*10)/10,cap:Math.round(cap*10)/10,to90ms:ms,releaseMs:release});
}
console.log('PASS real RAF boost latency, cap, release, brake, cat-track, health/gear/woozy balance: '+JSON.stringify(boostResults));
// A real boosted collision still produces the normal heart loss; fast input does not
// tunnel through obstacles or bypass the existing crash penalty/cap.
const fastFixture={id:'boost-hazard',name:'Boost Hazard',difficulty:'black',segments:[{id:'boost-hazard',name:'Boost Hazard',difficulty:'black',length:300,centerline:[{y:0,x:80},{y:300,x:80}],hazards:[{id:'rock-ahead',kind:'rock',x:80,y:40,r:7}],features:[],coins:[]}]};
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'boost-hazard',route:fastFixture,health:5,progress:{}}});
run('start();down("b")');t=1000;run('last=1000');
for(let j=0;j<60&&run('health===5');j++){t+=16;run('loop('+t+')')}
assert.equal(run('health'),4);assert.equal(run('run.hitHazards.size'),1);assert.ok(run('run.speed')<20);
console.log('PASS actual boosted rock collision still costs heart and speed, no obstacle tunneling.');
// Open-grade B boost receives the usual cap. A named cat track remains capped,
// and Down shares exactly the same boost cap.
const catFixture={id:'sample-cat-track',name:'Sample Cat Track',difficulty:'green',segments:[{id:'sample-cat-track',name:'Sample Cat Track',difficulty:'green',length:3000,centerline:[{y:0,x:80},{y:3000,x:80}],hazards:[],features:[],coins:[]}]};
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'cat-speed',route:catFixture,health:5,progress:{}}});
run('start();down("b")');assert.equal(run('boostTarget()'),64);
const openFixture={...catFixture,id:'open-boost',name:'Open Boost',segments:[{...catFixture.segments[0],id:'open-boost',name:'Open Boost'}]};
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'open-speed',route:openFixture,health:5,progress:{}}});
run('start();down("b")');t=1000;run('last=1000');
for(let j=0;j<100;j++){t+=16;run('loop('+t+')')}
assert.equal(run('run.speed'),73,'B uses the higher boost cap');
run('up("b");down("down")');
for(let j=0;j<100;j++){t+=16;run('loop('+t+')')}
assert.equal(run('run.speed'),73,'Down uses the same higher boost cap as B');
run('up("down")');for(let j=0;j<100;j++){t+=16;run('loop('+t+')')}
assert.equal(run('run.speed'),32,'releasing Down returns to cruise');
assert.ok(run('speedBonus(1)')<=60);
console.log('PASS named cat-track restriction, equal B/Down cap and capped speed reward; held B receives 14.1% boost on open slopes.');
// A single solid snow ramp preserves the exact original trigger width and does not
// use the previous negative-width bump rectangle or rail-like flags.
let kickerDraws=[];ctx2.fillRect=(x,y,w,h)=>kickerDraws.push({x,y,w,h});
const q=Object.values(defs).flatMap(v=>v.segments).find(q=>q.id==='no-excuse');
run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'kicker-review',route:{id:q.id,name:q.name,difficulty:q.difficulty,segments:[{...q,next:null,fork:null}]},health:5,progress:{version:8,learned:['ollie'],slots:['ollie',null,null,null]}}});
run('start()');for(const i of [0,1]){const f=JSON.parse(run('JSON.stringify(FEATURES['+i+'])')),r=JSON.parse(run('JSON.stringify(snowKickerRect(FEATURES['+i+'],'+f.y+'))'));assert.equal(r.w,f.width*2);assert.ok(r.h>=8);assert.ok(r.y<=58-4&&r.y+r.h>=58);kickerDraws=[];run('drawSnowKicker(FEATURES['+i+'],'+f.y+')');assert.equal(kickerDraws.length,5);assert.ok(kickerDraws.every(d=>d.w>0&&d.h>0));assert.deepEqual(kickerDraws[0],r);assert.ok(kickerDraws[2].x+kickerDraws[2].w<=r.x&&kickerDraws[4].x>=r.x+r.w,'flags face outward');assert.equal(kickerDraws[1].w,2);assert.equal(kickerDraws[3].w,2)}
run('run.x=center(FEATURES[1].y)+FEATURES[1].offset+FEATURES[1].width+2;checkFeature(FEATURES[1].y-6,FEATURES[1].y-4,1000)');assert.equal(run('mode'),'ride','outside original feature width remains a bypass');
run('run.used.clear();run.x=center(FEATURES[1].y)+FEATURES[1].offset;checkFeature(FEATURES[1].y-6,FEATURES[1].y-4,1000)');assert.equal(run('mode'),'air','old exact trigger stays intact');
console.log('PASS new ordinary snow kicker blocks retain exact trigger width and approach crossing, positive rectangle dimensions, bypass stays optional');
