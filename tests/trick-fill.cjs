const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','front180','nosepress','tailpress'],slots:['ollie','front180','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
const msg=data=>listener.message({origin:'https://example.test',source:parent,data});
// Four assigned tricks, four arrows, the same everywhere: unusable ones stay put, greyed out.
const slots=['ollie','helicopter','spin2160','penguinslide'];
msg({type:'sundance-run-init',runId:'fill',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:{version:8,learned:['ollie','front180','indy','helicopter','spin2160','penguinslide','tripod','nosepress','tailpress'],slots}});
for(const f of [{kind:'bump'},{kind:'jump'},{kind:'cliff'},{kind:'rail'},{kind:'box'},{kind:'jump',art:'snow-stump'}]){
 run('start();mode="air";jump={opened:0,feature:'+JSON.stringify(f)+'};show()');
 assert.deepEqual(JSON.parse(run('JSON.stringify(pickerSlots())')),slots,'arrows never move '+JSON.stringify(f));
 const html=el('ui').innerHTML;assert.equal((html.match(/data-row=/g)||[]).length,4,'nothing disappears in the air');
 assert.equal((html.match(/dir-unavailable/g)||[]).length,slots.filter(id=>!run('canUseMove('+JSON.stringify(id)+','+JSON.stringify(f)+')')).length);
 for(const [i,key] of ['up','left','right','down'].entries()){run('mode="air";jump={opened:0,peak:20,feature:'+JSON.stringify(f)+'}');run('press("'+key+'")');
  const ok=run('canUseMove('+JSON.stringify(slots[i])+','+JSON.stringify(f)+')');assert.equal(run('mode'),ok?'perform':'air',key);if(ok)assert.equal(run('jump.move.id'),slots[i])}}
// Gaps are kept: an empty arrow stays empty when nothing else is learned.
run('state.learned=["ollie","indy"];state.slots=[null,"ollie",null,"indy"];mode="air";jump={feature:{kind:"jump"}}');assert.deepEqual(JSON.parse(run('JSON.stringify(pickerSlots())')),[null,'ollie',null,'indy']);
// Nothing usable assigned: ride past the feature, no fall, no invented trick.
run('state.learned=["ollie","spin2160","back360","tamedog","helicopter"];state.slots=["spin2160","back360","tamedog","helicopter"];start();show=()=>{}');
assert.equal(run('enterFeature({id:"reserve-bump",kind:"bump",y:100,offset:0,width:20})'),false);assert.equal(run('mode'),'ride');assert.equal(run('run.crash'),0);
// Pipeline
const box={module:{exports:{}},Math,Date};vm.runInNewContext(fs.readFileSync('dist/pipeline/engine.js','utf8').replace('const api={','const api={launch,'),box);
const P=box.module.exports,J=x=>JSON.parse(JSON.stringify(x));
const launch=(slots,extra)=>{const s=Object.assign(P.create(slots,7),extra);Object.assign(s,{phase:'ride',x:.9,speed:31,armed:true,crash:0,air:null});assert.ok(P.launch(s,true));return s};
let s=launch(['ollie','front180','spin2160','tamedog']);assert.deepEqual(J(s.air.order),['ollie','front180','spin2160','tamedog']);assert.deepEqual(J(s.air.usable),[true,true,false,true]);
P.input(s,'right',true);assert.equal(s.air.trick,null,'too low for a 2160');assert.equal(s.air.pick,true);P.input(s,'down',true);assert.equal(s.air.trick,'tamedog');
s=launch([null,'ollie',null,null]);assert.deepEqual(J(s.air.usable),[false,true,false,false]);P.input(s,'up',true);assert.equal(s.air.trick,null);P.input(s,'left',true);assert.equal(s.air.trick,'ollie');
s=launch([null,null,null,null]);assert.equal(s.air.pick,false);assert.equal(s.air.noTrick,true);
// Terrain Park
const Q=require('../dist/terrain-park/park-engine.js');
const park=Q.create(3,['ollie','indy','front180','nosepress','tailpress']);park.line=0;
const ids=()=>Q.choices(park).map(t=>t?.id||null);
park.slots=['ollie','nosepress','front180','tailpress'];park.run={feature:{id:'j',type:'jump',width:10}};assert.deepEqual(ids(),['ollie',null,'front180',null]);
park.run={feature:{id:'r',type:'rail',width:10}};assert.deepEqual(ids(),[null,'nosepress',null,'tailpress'],'plain slide never replaces the assigned arrow');
park.slots=['ollie','nosepress',null,'tailpress'];assert.deepEqual(ids(),[null,'nosepress',null,'tailpress']);
park.slots=['nosepress','ollie','front180','indy'];assert.deepEqual(ids(),['nosepress',null,null,null]);
park.mode='trick';park.run={feature:{id:'r',type:'rail',width:10}};Q.press(park,'down');assert.equal(park.mode,'trick');Q.press(park,'a');assert.equal(park.run.move.id,Q.BASIC.id);
console.log('PASS each arrow keeps its own trick in all three modes; unusable tricks are shown but never fire, move or vanish');
