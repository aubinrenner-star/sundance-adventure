const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>ctx,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return nodes.get(id)};
let handlers={},messages=[];const parent={postMessage(m){messages.push(m)}},c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://test'},addEventListener:(k,h)=>(handlers[k]??=[]).push(h),requestAnimationFrame(){},performance:{now:()=>1000},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);const r=s=>vm.runInContext(s,c),routes=JSON.parse(r('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)')),ids=JSON.parse(r('JSON.stringify(Object.keys(LOST_WINDOWS))'));let tested=0;
for(const id of ids){const candidates=Object.values(routes).filter(a=>a.segments.some(s=>s.id===id));assert.ok(candidates.length,id);
 for(const a of candidates){for(const itemId of ['mitten','found-bra','found-mardi-gras-beads'])for(const roll of [0,.23,.5,.99]){r('initialized=false;exitSent=false;run=null;mode="set";held.clear()');
 const route={...a,startSegment:id};handlers.message.forEach(h=>h({source:parent,origin:'https://test',data:{type:'sundance-run-init',runId:'test',route,lostFind:{itemId,segmentIds:[id],roll},health:5,progress:{learned:[],slots:[]}}}));r('start()');
 const p=JSON.parse(r('JSON.stringify(lostPosition())'));assert.ok(p,a.id+' '+id+' '+roll+' missing spawn');assert.ok(r('HAZARDS.every(h=>Math.hypot(h.x-run.lostPosition.x,h.y-run.lostPosition.y)>=h.r+12)'));
 assert.ok(p.y>0&&p.y<route.segments.find(s=>s.id===id).length);const before=messages.filter(m=>m.type==='sundance-run-found').length;r('checkLost('+p.x+','+(p.y-12)+','+p.x+','+(p.y+12)+');checkLost('+p.x+','+(p.y-12)+','+p.x+','+(p.y+12)+')');assert.equal(messages.filter(m=>m.type==='sundance-run-found').length,before+1);assert.equal(r('run.lostClaimed'),true);
 tested++;}}
}
console.log('PASS all '+ids.length+' under-lift segment IDs, '+tested+' route/roll spawn cases, no collision overlap, actual swept pickup exactly once');
