const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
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
const areas=new Set(['redsBase','redsSummit','jakesUpper','jakesLower','flatheadUpper','flatheadLower','midway']);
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

let success=0, failures=[], notices=new Map(), required=new Set(), prompted=new Set();
for(const [key,route] of Object.entries(defs)){
 if(key==='sunnyside-cat-track')continue;
 const variants=paths(route);const authored=new Map(route.segments.map(s=>[s.id,s]));for(const s of route.segments){const n=authored.get(s.next);if(n&&n.name!==s.name&&!s.fork&&!s.physicalFork)required.add(s.id+' -> '+n.id);}
 for(let p=0;p<variants.length;p++){
  const path=variants[p],id=key+'-raf-'+p;
  run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
  msg({type:'sundance-run-init',runId:id,route,progress:{version:8,slots:[null,null,null,null],learned:[]},health:5,equipment:{}});
  msg({type:'sundance-run-key',key:'b',down:true,runId:id});msg({type:'sundance-run-key',key:'b',down:false,runId:id});
  t=1000;run('last=1000');let last=run('segment.id');
  for(let frame=0;frame<10000&&!['finish','rescue'].includes(run('mode'));frame++){
   let seg=run('segment.id'),idx=path.indexOf(seg),next=path[idx+1];
   if(run('mode')==='fork'){
    let i=run('forkChoice.options.findIndex(o=>o.target==='+JSON.stringify(next)+')');
    if(required.has(seg+' -> '+next)){assert.equal(run('forkChoice.options.length'),1);assert.equal(run('forkChoice.limit'),null);assert.match(el('ui').innerHTML,/CONTINUE TRAIL/);assert.ok(el('ui').innerHTML.includes('difficulty-'+authored.get(next).difficulty+'.png'));assert.equal(run('forkChoice.options[0].label'),authored.get(next).name);prompted.add(seg+' -> '+next);}
    if(i<0){failures.push([id,'fork path not expected',seg,next]);break;}
    let k=0;while(run('index')!==i&&k++<4){msg({type:'sundance-run-key',key:'down',down:true,runId:id});msg({type:'sundance-run-key',key:'down',down:false,runId:id});}
    msg({type:'sundance-run-key',key:'a',down:true,runId:id});msg({type:'sundance-run-key',key:'a',down:false,runId:id});
   }
   if(run('mode')==='ride')run(`{held.clear();let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<45);
    if(h)desired=h.x<80?110:40;
    if(segment.physicalFork&&segment.physicalFork.at-run.y<40)desired=center(segment.physicalFork.at)+(${JSON.stringify(next)}===segment.physicalFork.left?-13:13);
    if(trailPace()<1)held.add('down');let delta=desired-run.x,stopDistance=Math.abs(run.vx)**2/700;
    if(Math.abs(delta)>Math.max(2,stopDistance))held.add(delta>0?'right':'left');}`);
   t+=50;run('loop('+t+')');
   let now=run('segment.id');if(now!==last){notices.set(last+' -> '+now,run('run.message'));last=now;}
  }
  let result=events.find(e=>e.type==='sundance-run-complete'&&e.runId===id)?.result;
  if(!result||result.stats.visited.join(',')!==path.join(','))failures.push([id,run('mode'),result?.stats.visited,path]);else success++;
 }
}
assert.equal(failures.length,0,JSON.stringify(failures));assert.equal(success,51);assert.deepEqual([...prompted].sort(),[...required].sort());assert.equal(required.size,35);console.log('PASS '+success+' actual downhill paths; '+prompted.size+' unique named automatic merge prompts; every destination difficulty and label correct.');
