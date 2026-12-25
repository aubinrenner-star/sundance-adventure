const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);

vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const route=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35["grizzly-bowl"])'));
const msg=m=>listener.message({source:parent,origin:'https://example.test',data:m});
function setup(id,active,mode){
 events.length=0;run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 msg({type:'sundance-run-init',runId:id,route,progress:{version:8,learned:[],slots:[]},health:5,kaseyQuestActive:active,kaseyMode:mode});
 run('start();if(segment.id!=="grizzly-bowl-after-junction")travelTo("grizzly-bowl-after-junction");run.y=segment.length*.5;run.crash=0');
}
for(const mode of [null,'wait','follow']){
 setup('inactive',false,mode);assert.equal(run('kaseyMode'),null);assert.equal(run('kaseyWaitY()'),null);assert.equal(run('maybeKaseyKids(1000)'),false);
 msg({type:'sundance-kasey-joined',runId:'inactive'});assert.equal(run('kaseyMode'),null);assert.equal(run('paused'),false);
 assert.equal(events.filter(e=>e.type==='sundance-kasey-kids').length,0);
}
setup('active',true,'wait');assert.ok(run('kaseyWaitY()')>0);assert.equal(run('maybeKaseyKids(1000)'),true);assert.equal(run('paused'),true);
msg({type:'sundance-kasey-joined',runId:'wrong'});assert.equal(run('kaseyMode'),'wait');
msg({type:'sundance-kasey-joined',runId:'active'});assert.equal(run('kaseyMode'),'follow');
assert.equal(run('maybeKaseyKids(1000)'),false);
setup('stale',true,'wait');run('maybeKaseyKids(1000)');msg({type:'sundance-kasey-clear',runId:'stale'});assert.equal(run('kaseyMode'),null);assert.equal(run('paused'),false);assert.equal(run('maybeKaseyKids(1000)'),false);
console.log('PASS no students or interruption without accepted Kasey quest, real Grizzly encounter only when accepted, stale messages ignored, clear resumes run.');
