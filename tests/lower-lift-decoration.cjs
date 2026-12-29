const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const calls=[],ctx=new Proxy({},{get(o,k){if(k in o)return o[k];return (...a)=>calls.push([k,...a])},set(o,k,v){o[k]=v;return true}});
const C=vm.createContext({ctx,performance:{now:()=>0},console});
const src=fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8');
vm.runInContext(src,C);const r=x=>vm.runInContext(x,C),j=x=>JSON.parse(r('JSON.stringify('+x+')'));
const specs=j('LOWER_LIFT_CHAIRS');
assert.deepEqual(Object.keys(specs),['schoolApproach','jakesLower','redsBase']);
for(const id of ['jakesUpper','flatheadLower','flatheadUpper','raySummit','redsSummit','midway','handleTow','chair','ticketApproach']){
 assert.deepEqual(j('lowerLiftChairSamples('+JSON.stringify(id)+',1000)'),[]);
 calls.length=0;r('drawLowerLiftChairs('+JSON.stringify(id)+',1000)');assert.equal(calls.length,0,id);
}
for(const [id,cfg] of Object.entries(specs)){
 for(let t=0;t<18000;t+=67){
  const a=j(`lowerLiftChairSamples('${id}',${t})`);
  for(const [i,l] of cfg.lanes.entries()){
   const seats=a.filter(c=>c.up===l.up).sort((a,b)=>a.distance-b.distance);
   assert.ok(seats.length);
   for(let k=0;k<seats.length;k++){
    const s=seats[k],dx=l.to[0]-l.from[0],dy=l.to[1]-l.from[1],d=Math.hypot(dx,dy);
    assert.ok(s.distance>=0&&s.distance<d);assert.ok(Math.abs(s.x-l.from[0]-dx*s.distance/d)<1e-8);assert.ok(Math.abs(s.y-l.from[1]-dy*s.distance/d)<1e-8);
    if(k)assert.ok(Math.abs(s.distance-seats[k-1].distance-cfg.spacing)<1e-7,'even spacing');
   }
  }
  const b=j(`lowerLiftChairSamples('${id}',${t+1})`);
  for(const c of a){
   if(c.distance+cfg.speed/1000>=Math.hypot(...cfg.lanes.find(l=>l.up===c.up).from.map((v,i)=>v-cfg.lanes.find(l=>l.up===c.up).to[i])))continue;
   const q=b.find(x=>x.up===c.up&&Math.abs(x.distance-c.distance-cfg.speed/1000)<1e-6);
   assert.ok(q);assert.ok(Math.abs(Math.hypot(q.x-c.x,q.y-c.y)-cfg.speed/1000)<1e-6);
  }
 }
 assert.ok(cfg.lanes[0].from[1]>cfg.lanes[0].to[1]&&cfg.lanes[1].from[1]<cfg.lanes[1].to[1]);
 const cycle=cfg.spacing/cfg.speed*1000,a=j(`lowerLiftChairSamples('${id}',1234)`),b=j(`lowerLiftChairSamples('${id}',1234+${cycle})`);
 assert.equal(a.length,b.length);a.forEach((v,i)=>{assert.equal(v.up,b[i].up);assert.ok(Math.hypot(v.x-b[i].x,v.y-b[i].y)<1e-6)});
 console.log('PASS',id,'distance-based spacing, opposing direction, looping, upright geometry, no state change');
}
// Red's requires the real source PNG ready, not a floating animation.
calls.length=0;r("drawLowerLiftChairs('redsBase',1000)");assert.equal(calls.length,0);
r("mountainHubImages.set('mountain-v50/Reds-2017-Alpinstar-Bottom-Terminal.png',{complete:true,naturalWidth:80})");
for(const id of Object.keys(specs)){
 calls.length=0;r(id==='schoolApproach'?"drawRayLowerLift('schoolApproach',{bg:{rayLowerArtReady:true}},1000)":`drawLowerLiftChairs('${id}',1000)`);
 assert.deepEqual(calls.find(c=>c[0]==='rect').slice(1),specs[id].clip);
 assert.ok(calls.some(c=>c[0]==='clip'));assert.ok(calls.some(c=>c[0]==='fillRect'));
 assert.ok(!calls.some(c=>['rotate','scale','translate'].includes(c[0])),'seats remain upright');
 assert.equal(calls[0][0],'save');assert.equal(calls.at(-1)[0],'restore');
}
const samples=j("lowerLiftChairSamples('jakesLower',1500)");assert.ok(samples.some(v=>v.y<30)&&samples.some(v=>v.y>90));
assert.deepEqual(specs.jakesLower.lanes.map(l=>[l.from,l.to]),[[[154,171],[154,0]],[[176,0],[176,171]]]);
assert.ok(src.indexOf('drawLowerLiftChairs(id);')<src.indexOf('if(id===\'redsBase\'&&a.file.endsWith(\'/Reds-Liftie.png\')'));
console.log('PASS continuous Jake’s base/mid-load lanes, clip bounds, terminal artwork drawn over the empty chairs, no unsupported station');

for(const [id,ready] of [['schoolApproach',false],['raySummit',true],['flatheadLower',true],['midway',true],['redsBase',true]]){calls.length=0;r(`drawRayLowerLift('${id}',{bg:{rayLowerArtReady:${ready}}},0)`);assert.equal(calls.length,0,id)}
console.log('PASS Ray artwork readiness and approved exposed line clipping; no summit or machinery decoration');
