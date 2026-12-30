'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const origin='https://game.local',events=[],handlers={},nodes=new Map(),noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
let t=1000,raf;const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,innerHTML:'',hidden:true});return nodes.get(id)};
const parent={postMessage:(m,o)=>{assert.equal(o,origin);events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>handlers[k]=h,requestAnimationFrame:h=>raf=h,performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);const r=s=>vm.runInContext(s,c),msg=(m,o=origin,source=parent)=>handlers.message({source,origin:o,data:m});
const counts=()=>events.filter(m=>m.type==='sundance-run-found').length;
function start(id){
 r('initialized=false;exitSent=false;paused=false;run=null;mode="set";held.clear()');t=1000;events.length=0;el('lost-toast').hidden=true;el('lost-toast').innerHTML='';
 const route=JSON.parse(r('JSON.stringify({...SUNDANCE_TRAIL_ROUTES_V35.stampede,startSegment:"rays-run"})'));
 msg({type:'sundance-run-init',runId:id,route,health:5,equipment:{},progress:{version:8,learned:[],slots:[null,null,null,null]},lostFind:{itemId:'found-beanie',segmentIds:['rays-run'],roll:.4}});
 for(const down of [true,false])msg({type:'sundance-run-key',runId:id,key:'b',down});
 r('var pickup=lostPosition();checkLost(pickup.x,pickup.y-12,pickup.x,pickup.y+12)');assert.equal(counts(),1);
 return {type:'sundance-run-found-rejected',runId:id,itemId:'found-beanie',segmentId:'rays-run',attempt:0,reason:'save'};
}
function advance(n){for(let i=0;i<n;i++){t+=50;raf(t)}}
// The authenticated matching failure response may schedule a single retry.
let m=start('transient'),before=r('JSON.stringify(run.lostPending)');
for(const [q,o,src] of [[m,'https://evil.local',parent],[m,origin,{}],[{...m,runId:'other'},origin,parent],[{...m,itemId:'found-bra'},origin,parent],[{...m,segmentId:'other'},origin,parent],[{...m,attempt:1},origin,parent],[{...m,reason:'unknown'},origin,parent]])msg(q,o,src);
assert.equal(r('JSON.stringify(run.lostPending)'),before);
msg(m);const due=r('run.lostPending.retryAt');assert.ok(due>=.25);msg(m);assert.equal(r('run.lostPending.retryAt'),due);
msg({type:'sundance-run-pause',paused:true});const elapsed=r('run.elapsed');advance(20);assert.equal(r('run.elapsed'),elapsed);assert.equal(counts(),1);msg({type:'sundance-run-pause',paused:false});advance(6);assert.equal(counts(),2);assert.equal(events.filter(e=>e.type==='sundance-run-found')[1].attempt,1);
msg(m);assert.equal(r('run.lostPending.attempt'),1);assert.equal(r('run.lostPending.retryAt'),null);
const ack={type:'sundance-run-found-accepted',runId:m.runId,itemId:m.itemId,segmentId:m.segmentId,name:'Lost Beanie'};msg(ack);assert.ok(r('run.lostAccepted'));assert.equal(r('run.lostPending'),null);assert.match(el('lost-toast').innerHTML,/You found Lost Beanie/);const deadline=r('lostToastUntil');msg(ack);msg({...m,attempt:1});assert.equal(r('lostToastUntil'),deadline);advance(20);assert.equal(counts(),2);
m=start('persistent');msg(m);advance(6);assert.equal(counts(),2);msg({...m,attempt:1});assert.equal(r('run.lostClaimed'),false);assert.equal(r('run.lostMissed'),true);assert.equal(r('run.lostPending'),null);assert.equal(r('!!run.lostAccepted'),false);assert.match(el('lost-toast').innerHTML,/Could not save this find/);assert.doesNotMatch(el('lost-toast').innerHTML,/Added to Bag|You found/);
msg({...m,attempt:1});msg({...ack,runId:m.runId,itemId:m.itemId});advance(30);assert.equal(counts(),2);assert.equal(r('lostPosition()'),null);
console.log('PASS wrong-origin/source/run/item/segment/attempt/reason, paused retry, duplicate and stale rejects, one retry, accepted or explicit failure without false receipt');
