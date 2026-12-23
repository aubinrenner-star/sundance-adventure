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
