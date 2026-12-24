const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),M=require('../dist/mogul-review/moguls.js');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\nglobalThis.r=SUNDANCE_TRAIL_ROUTES_V35',c);
const all=c.r;
for(const id of Object.keys(M.profiles)){const original=JSON.stringify(all),r=M.make(all,id),s=r.segments[0];assert.equal(JSON.stringify(all),original);assert.equal(r.preview,true);assert.equal(r.coinCap,0);assert.equal(s.next,null);assert.equal(s.features.length,0);assert.ok(s.length>=M.profiles[id].minLength);assert.ok(s.hazards.length>=s.length/30);for(let y=30,row=0;y<s.length-22;y+=M.profiles[id].span,row++){const hs=s.hazards.filter(h=>Math.abs(h.y-y)<5);assert.ok(hs.length,'every mogul row populated');const side=row%2?1:-1;assert.ok(hs.every(h=>Math.sign(h.x-M.centerAt(s.centerline,h.y))===side),'row alternates to opposite side');}for(let y=0;y<=s.length;y++){const x=M.safeAt(s,id,y);for(const h of s.hazards)assert.ok(Math.hypot(x-h.x,y-h.y)>=h.r+3,id+' obstructed trough at '+y)};for(const h of s.hazards)assert.ok(h.kind==='mogul'&&Math.abs(h.x-M.centerAt(s.centerline,h.y))+h.r<=s.trailHalfWidth);console.log('PASS',id,s.length,'world units,',s.hazards.length,'bumps, verified unobstructed trough')}

// Exercise the real isolated rider’s collision handling, not just source text.
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const riderVM=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/mogul-review/rider.js','utf8'),riderVM);const run=s=>vm.runInContext(s,riderVM);
for(const id of Object.keys(M.profiles)){
 let r=M.make(all,id);
 run('initialized=false;exitSent=false;run=null;held.clear();padKey=null;health=5;mode="set"');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:id,route:r,progress:trained,health:5,equipment:{}}});assert.match(el('ui').innerHTML,/TRICKS/,'startup must replace loading screen');run('start()');assert.match(el('ui').innerHTML,/SCORE/,'ride must render HUD');
 const h=r.segments[0].hazards[0],contact='checkTerrain('+h.x+','+(h.y-h.r-5)+','+h.x+','+(h.y+1)+')';
 run('run.speed=30;'+contact);assert.equal(run('run.falls'),0);assert.equal(run('health'),5);assert.ok(run('run.speed')<30);assert.equal(run('run.hitHazards.size'),1);assert.equal(Math.abs(run('run.vx')),58);
 run('start();run.speed=60;'+contact);assert.equal(run('run.falls'),0);assert.equal(run('health'),5);assert.ok(run('run.speed')<60);
 run('start();run.speed=78;held.add("down");'+contact);assert.equal(run('run.falls'),1);assert.equal(run('health'),4);run('held.clear()');
 run('health=5;start();snow('+h.y+')');assert.equal(run('run.falls'),0);
}
console.log('PASS real rider: ordinary and fast bumps deflect; only boosted head-on impact wipes out; both courses draw.');
