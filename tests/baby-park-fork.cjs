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

const route=defs['navajo-green'],rollers=route.segments.find(s=>s.id==='rollers');assert.ok(rollers);
function begin(){t+=1000;run('initialized=false;paused=false');events.length=0;msg({type:'sundance-run-init',runId:'rollers-test',route:{...route,startSegment:'rollers'},progress:trained,sport:'snowboard',health:5,babyParkEnabled:true});run('start();run.y=249');t+=20;assert.equal(run('maybeBabyPark(249,251,'+t+')'),true);assert.equal(run('mode'),'fork');assert.ok(el('ui').innerHTML.includes('CHOOSE TRAIL'));assert.ok(el('ui').innerHTML.includes('Baby Park'));assert.ok(el('ui').innerHTML.includes('direct-fork'));assert.ok(!el('ui').innerHTML.includes('Those jumps'));assert.equal(events.filter(e=>e.type==='sundance-baby-park').length,0);t+=1000}
begin();run("press('left')");assert.equal(run('mode'),'ride');assert.equal(run('paused'),false);assert.equal(events.filter(e=>e.type==='sundance-baby-park').length,0);assert.equal(run('maybeBabyPark(250,252,'+t+')'),false);
begin();run("press('right')");assert.equal(run('mode'),'ride');assert.equal(run('paused'),true);assert.equal(run('run.babyGateWaiting'),true);assert.deepEqual(events.filter(e=>e.type==='sundance-baby-park'),[{type:'sundance-baby-park',runId:'rollers-test',segmentId:'rollers',gate:true}]);msg({type:'sundance-baby-resume',runId:'rollers-test',health:5});assert.equal(run('paused'),false);assert.equal(run('run.babyGateWaiting'),false);assert.equal(run('segment.id'),'rollers');assert.ok(run('run.y')>250);assert.equal(run('maybeBabyPark(250,252,'+t+')'),false);console.log('PASS actual shared fork HTML, left on Rollers, right sends the authenticated Baby Park gate only once, correct Rollers resume.');
