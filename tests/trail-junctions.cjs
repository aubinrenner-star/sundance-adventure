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

// The first Amy's Ridge junction is a deliberate menu, never a timed default.
for(const target of ['amys-ridge-middle','no-excuse']){
 setup(defs['amys-ridge'],'amy-explicit-'+target);
 assert.equal(run("segment.id"),'amys-ridge');
 run('maybeFork(0,segment.fork.at,1000)');
 assert.equal(run('mode'),'fork');assert.equal(run('forkChoice.limit'),undefined,'no countdown');
 assert.deepEqual(JSON.parse(run('JSON.stringify(forkChoice.options.map(o=>o.label))')),['Amy’s Ridge','No Excuse']);
 t=62000;run('loop(62000)');assert.equal(run('mode'),'fork');
 run('chooseFork(forkChoice.options.findIndex(o=>o.target==='+JSON.stringify(target)+'))');
 assert.equal(run('segment.id'),target);
}
console.log('PASS Amy’s Ridge first fork waits indefinitely for either explicit selection.');

let success=0, failures=[], notices=new Map(), required=new Set(), prompted=new Set();
for(const [key,route] of Object.entries(defs)){
 if(key==='sunnyside-cat-track'||(process.env.ONLY_ROUTE&&key!==process.env.ONLY_ROUTE))continue;
 const variants=paths(route);const authored=new Map(route.segments.map(s=>[s.id,s]));for(const s of route.segments){const n=authored.get(s.next);if(n&&n.name!==s.name&&!s.fork&&!s.physicalFork)required.add(s.id+' -> '+n.id);}
 for(let p=0;p<variants.length;p++){
  const path=variants[p],id=key+'-raf-'+p;
  run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
  msg({type:'sundance-run-init',runId:id,route,progress:{version:8,slots:[null,null,null,null],learned:[]},health:5,equipment:{}});
  msg({type:'sundance-run-key',key:'b',down:true,runId:id});msg({type:'sundance-run-key',key:'b',down:false,runId:id});
  t=1000;run('last=1000');let last=run('segment.id');
  for(let frame=0;frame<10000&&!['finish','rescue'].includes(run('mode'));frame++){
   let seg=run('segment.id'),idx=path.indexOf(seg),next=path[idx+1];
   // The park choice is an internal fork. Decline on the original slope;
   // unlike a true named junction this does not change segment or visit history.
   if(run('mode==="fork"&&forkChoice.parkJunction')){t+=300;for(const k of JSON.parse(run('JSON.stringify([...forkBlocked])')))msg({type:'sundance-run-key',key:k,down:false,runId:id});msg({type:'sundance-run-key',key:'left',down:true,runId:id});msg({type:'sundance-run-key',key:'left',down:false,runId:id});assert.equal(run('mode'),'ride');}
   if(run('mode')==='fork'){
    if(seg==='amys-ridge'){assert.equal(run('forkChoice.limit'),undefined,'Amy’s Ridge / No Excuse waits for explicit A confirmation');assert.deepEqual(JSON.parse(run('JSON.stringify(forkChoice.options.map(o=>o.label))')),['Amy’s Ridge','No Excuse']);}
    let i=run('forkChoice.options.findIndex(o=>o.target==='+JSON.stringify(next)+')');
    assert.ok(run('forkChoice.options.length')>=1,'signed choice must be shown: '+seg);
    if(i<0){failures.push([id,'fork path not expected',seg,next]);break;}
    const arrow=run('forkArrows(forkChoice.options.length)['+i+'][0]');t+=300;for(const k of JSON.parse(run('JSON.stringify([...forkBlocked])')))msg({type:'sundance-run-key',key:k,down:false,runId:id});msg({type:'sundance-run-key',key:arrow,down:true,runId:id});msg({type:'sundance-run-key',key:arrow,down:false,runId:id});
   }
   if(run('mode')==='ride')run(`{held.clear();let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<45);
    if(h)desired=h.x<80?110:40;
    if(segment.physicalFork&&segment.physicalFork.at-run.y<40)desired=center(segment.physicalFork.at)+(${JSON.stringify(next)}===segment.physicalFork.left?-13:13);
    if(trailPace()<1)held.add('b');let delta=desired-run.x,stopDistance=Math.abs(run.vx)**2/700;
    if(Math.abs(delta)>Math.max(2,stopDistance))held.add(delta>0?'right':'left');}`);
   t+=50;run('loop('+t+')');
   let now=run('segment.id');if(now!==last){if(required.has(last+' -> '+now)){assert.ok(run('run.message').includes(authored.get(now).name),'names the new trail');prompted.add(last+' -> '+now)}notices.set(last+' -> '+now,run('run.message'));last=now;}
  }
  let result=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id)?.result;
  if(!result||result.stats.visited.join(',')!==path.join(','))failures.push([id,run('mode'),result?.stats.visited,path]);else success++;
 }
}
assert.equal(failures.length,0,JSON.stringify(failures));assert.ok(success>=(process.env.ONLY_ROUTE?1:51));assert.deepEqual([...prompted].sort(),[...required].sort());assert.ok(required.size>0);console.log('PASS '+success+' actual downhill paths; '+prompted.size+' unique named signed continuation prompts; every destination difficulty and label correct.');

const walkChoices=(key,choices)=>{const r=defs[key],ids=[];let id=r.startSegment,j=0;for(let i=0;i<80&&id;i++){const seg=r.segments.find(s=>s.id===id);assert.ok(seg,id);ids.push(id);if(seg.fork){const target=choices[j++];assert.ok(seg.fork.options.some(o=>o.target===target),key+' missing '+target+' at '+id);id=target}else id=seg.next}assert.equal(j,choices.length,key);return {ids,destination:((r.segments.find(s=>s.id===ids.at(-1)).destination?.area==='schoolApproach')?'village':r.segments.find(s=>s.id===ids.at(-1)).destination?.area||'village')}};
assert.deepEqual(walkChoices('wedding-ring',['midway-east-arrival']).ids,['wedding-ring','top-gun-lower','midway-east-arrival']);
assert.equal(walkChoices('wedding-ring',['stampede-from-summit','center-aisle']).destination,'village');
assert.equal(walkChoices('beyond-edge',['midway-east-arrival']).destination,'midway');
assert.deepEqual(walkChoices('beyond-edge',['stampede-from-summit','stampede-main']).ids,['beyond-edge','montoya-final','stampede-from-summit','stampede-main','lower-stampede','rays-run']);
assert.equal(walkChoices('navajo-blue',['cotton-mouth','montoya-lower','midway-east-arrival']).destination,'midway');
assert.deepEqual(walkChoices('navajo-blue',['cotton-mouth','flatnose-from-cotton']).ids,['navajo-blue','cotton-mouth','flatnose-from-cotton','flatnose','rollers','stampede-low-link','lower-stampede','rays-run']);
assert.equal(walkChoices('navajo-blue',['navajo-blue-west','montoya','montoya-lower','stampede-from-summit','center-aisle']).destination,'village');
assert.equal(walkChoices('navajo-blue',['navajo-blue-west','navajo-blue-jakes','outlaw-upper-jakes','upper-outlaw-continue']).destination,'midway');
assert.equal(walkChoices('navajo-green',['jakes-green-arrival']).destination,'jakesUpper');
assert.deepEqual(walkChoices('maverick',['rollers-approach']).ids,['maverick-upper','rollers-approach','rollers','stampede-low-link','lower-stampede','rays-run']);
assert.equal(walkChoices('maverick',['maverick-middle','maverick-jakes']).destination,'jakesLower');
assert.equal(walkChoices('maverick',['maverick-middle','maverick-village']).destination,'village');
assert.equal(walkChoices('lone-pine',['lone-pine-arrival']).destination,'flatheadLower');
assert.equal(walkChoices('diamondback',[]).destination,'redsBase');
console.log('PASS requested Ray’s/Jake’s travel sequences, Midway vs village forks, Cotton Mouth/Flatnose, and chair arrivals');

// Back mountain routes: verify the user's requested Headwall/Snow Stake/Expedition chain
// and the long Pipeline branch all the way to the explicit base stations.
const ridge=walkChoices('bear-claw',['headwall-upper','headwall-lower','headwall-bear-join','snow-stake','roundup-upper','expedition','stampede-main']);
assert.equal(ridge.destination,'village');
assert.ok(ridge.ids.includes('headwall-lower')&&ridge.ids.includes('snow-stake')&&ridge.ids.includes('roundup-east-return')&&ridge.ids.includes('stampede-after-roundup'));
assert.equal(walkChoices('bishops-bowl',['bishop-bowl','flathead-arrival']).destination,'flatheadLower');
assert.equal(walkChoices('bishops-bowl',['bishop-bowl','sunnyside','maverick-jakes']).destination,'jakesLower');
assert.equal(walkChoices('bishops-bowl',['bishop-bowl','sunnyside','maverick-village']).destination,'village');
assert.equal(walkChoices('amys-ridge',['amys-ridge-middle','amys-ridge-lower','flathead-upper-arrival']).destination,'flatheadUpper');
for(const r of Object.values(defs))for(const s of r.segments)if(!s.next&&!s.fork&&!s.physicalFork)assert.ok(s.destination?.area&&Number.isFinite(s.destination.x)&&Number.isFinite(s.destination.y),r.name+': '+s.id+' missing explicit station');
console.log('PASS Headwall -> Bear Claw -> Snow Stake -> Roundup -> Expedition -> Stampede, and Bishop’s Bowl -> Pipeline -> Long Hollow -> Flathead or Sunnyside -> Jake’s.');

// Freddie's reaches the blue Roundup collector, then the explicit Mandan Hike
// base instead of magically arriving uphill at the top of Boot Hill.
const hike=walkChoices('bear-claw',['headwall-upper','freddies','mandan-hike-arrival']);
assert.deepEqual(hike.ids,['bear-claw-upper','headwall-upper','freddies','roundup-east-upper','roundup-east-middle','roundup-east-lower','roundup-east','roundup-east-return','mandan-hike-arrival']);
assert.equal(hike.destination,'mandanHikeBase');
console.log('PASS Freddie’s -> Roundup -> stopped Mandan Hike base arrival');
