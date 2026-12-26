const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
const msg=data=>listener.message({origin:'https://example.test',source:parent,data});
// Regular downhill: an equipped trick the feature cannot take is replaced, after the ones that stay.
msg({type:'sundance-run-init',runId:'fill',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:{version:8,learned:['ollie','nollie','indy','helicopter','spin2160','penguinslide','tripod','nosepress','tailpress'],slots:['ollie','helicopter','spin2160','penguinslide']}});
const picks=f=>JSON.parse(run('mode="air";jump={feature:'+JSON.stringify(f)+'};JSON.stringify(pickerSlots())'));
for(const f of [{kind:'bump'},{kind:'jump'},{kind:'cliff'},{kind:'rail'},{kind:'box'},{kind:'jump',art:'snow-stump'}]){const p=picks(f);
 assert.equal(p.length,4,JSON.stringify([f,p]));assert.equal(new Set(p).size,4);assert.ok(!p.includes('spin2160'));assert.ok(p.every(id=>run('canUseMove('+JSON.stringify(id)+','+JSON.stringify(f)+')')));
 const kept=['ollie','helicopter','penguinslide'].filter(id=>run('canUseMove('+JSON.stringify(id)+','+JSON.stringify(f)+')'));
 assert.deepEqual(p.slice(0,kept.length).sort(),kept.sort(),'equipped tricks keep the first arrows');}
assert.ok(!picks({kind:'bump'}).includes('helicopter'));assert.ok(!picks({kind:'jump',art:'snow-stump'}).some(id=>['tripod','penguinslide'].includes(id)));
run('state.learned=["ollie","indy"];state.slots=["ollie","indy",null,null]');assert.deepEqual(picks({kind:'jump'}),['ollie','indy'],'nothing invented beyond what is learned');
// If every equipped move is ineligible, a learned reserve still opens the actual feature.
run('state.learned=["ollie","spin2160","back360","tamedog","helicopter"];state.slots=["spin2160","back360","tamedog","helicopter"];start();show=()=>{}');
assert.equal(run('enterFeature({id:"reserve-bump",kind:"bump",y:100,offset:0,width:20})'),true);
assert.deepEqual(JSON.parse(run('JSON.stringify(pickerSlots())')),['ollie']);
assert.equal(run('mode'), 'air');
// Pipeline
const box={module:{exports:{}},Math,Date};vm.runInNewContext(fs.readFileSync('dist/pipeline/engine.js','utf8').replace('const api={','const api={launch,'),box);
const P=box.module.exports,all=['ollie','nollie','indy','spin2160','tamedog'];
const launch=(extra)=>{const s=Object.assign(P.create(['ollie','nollie','spin2160','tamedog'],7),{reserve:all},extra);Object.assign(s,{phase:'ride',x:.9,speed:31,armed:true,crash:0,air:null});assert.ok(P.launch(s,true));return s.air};
let air=launch({});assert.ok(air.peak<1.2);assert.deepEqual(JSON.parse(JSON.stringify(air.order)).sort(),['indy','nollie','ollie','tamedog']);
air=launch({tamedogLocked:true,slots:['ollie','nollie','spin2160']});assert.deepEqual(JSON.parse(JSON.stringify(air.order)).sort(),['indy','nollie','ollie']);
assert.equal(launch({reserve:undefined}).order.length,3,'older state without a reserve list still works');
// Terrain Park
const Q=require('../dist/terrain-park/park-engine.js');
const park=Q.create(3,['ollie','nollie','indy','front180','nosepress','tailpress']);park.line=0;
park.slots=['nosepress','tailpress'];park.run={feature:{id:'j',type:'jump',width:10}};assert.equal(Q.choices(park).length,4);assert.ok(Q.choices(park).every(t=>t.type==='air'));
park.slots=['ollie','nollie','indy','front180'];park.run={feature:{id:'r',type:'rail',width:10}};assert.deepEqual(Q.choices(park).map(t=>t.type),['press','press','slide']);assert.equal(Q.choices(park)[2].id,Q.BASIC.id);
console.log('PASS blank trick rows are filled with learned tricks the feature allows, in all three modes');
