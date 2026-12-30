const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const routeSource=fs.readFileSync('dist/assets/trail-routes-v35.js','utf8');
const current=vm.runInNewContext(routeSource+'\n;SUNDANCE_TRAIL_ROUTES_V35');
// The audited V7 baseline has 167 distinct ordinary placements across 131 shared segments.
let seen=new Map(),now=0;
for(const [name,r] of Object.entries(current)){
 assert.ok(r.coinCap>=3&&r.coinCap<=5);assert.ok(r.goal>0);
 for(const s of r.segments){if(seen.has(s.id)){assert.equal(JSON.stringify(s.coins),seen.get(s.id),'shared route coin identity');continue}seen.set(s.id,JSON.stringify(s.coins));now+=s.coins.length;}
 assert.ok(r.segments.some(s=>s.coins.length),name+' still has coins');
}
assert.ok(now/167>.60&&now/167<.72);console.log('PASS ordinary shared segment coin density 167 -> '+now+' ('+Math.round((1-now/167)*100)+'% fewer), shared positions and caps');
let time=1000,events=[],listener={},draws=[];
const canvas=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
canvas.drawImage=(im,...p)=>draws.push([im.src,...p]);
const nodes=new Map(),el=id=>nodes.get(id)||nodes.set(id,{style:{},getContext:()=>canvas,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}}).get(id);
const parent={postMessage:m=>events.push(m)},origin='https://test.invalid';
const ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{constructor(){this.complete=true;this.naturalWidth=32;this.naturalHeight=32}},parent,window:{},location:{origin},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>time},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),ctx);
const r=x=>vm.runInContext(x,ctx),msg=m=>listener.message({source:parent,origin,data:m}),key=(k,on)=>msg({type:'sundance-run-key',runId:'run',key:k,down:on}),tap=k=>{key(k,true);key(k,false)};
function setup(route,add={}){time=1000;r('initialized=false;exitSent=false;paused=false;run=null;mode="set";held.clear()');msg({type:'sundance-run-init',runId:'run',route,health:5,...add});tap('a');assert.equal(r('mode'),'ride')}
const seg=(id,extra={})=>({id,name:id,difficulty:'green',length:200,centerline:[{x:80,y:0},{x:80,y:200}],...extra});
const make=(s,...ends)=>({id:'test',name:'Test',difficulty:'green',startSegment:s.id,segments:[s,...ends]});
const opt=(id,direction)=>({target:id,label:id,difficulty:'green',direction});
let three=make(seg('start',{fork:{at:180,options:[opt('left','left'),opt('middle','straight'),opt('right','right')]}}),seg('left'),seg('middle'),seg('right'));
setup(three);assert.deepEqual(JSON.parse(r('JSON.stringify(choicePostPositions())')),[180]);r('run.y=145;snow(145)');assert.ok(draws.some(([src])=>src?.includes('trail-fork-world-marker')));
// Same instant and held acceleration, without extra boost for pressing both keys.
for(const sport of ['snowboard','ski']){
 const speed=(keys,steps=0)=>{setup(three,{sport});r('run.speed=32;run.x=center(run.y);run.crash=0');for(const k of keys)key(k,true);for(let i=0;i<steps;i++){time+=50;r('loop('+time+')')};const result=r('run.speed');for(const k of keys)key(k,false);return result};
 for(const steps of [0,6,14]){
  const b=speed(['b'],steps),d=speed(['down'],steps);
  assert.equal(d,b,sport+' Down must exactly match B');
  assert.ok(b>speed([],steps),'boost is faster than cruise');
  assert.equal(speed(['b','down'],steps),b,'both boost buttons do not stack');
  assert.equal(speed(['down','b'],steps),b,'reverse order does not stack');
  assert.equal(speed(['up','down'],steps),speed(['up','b'],steps),'brake wins');
 }
 setup(three,{sport});key('down',true);key('b',true);key('down',false);assert.equal(r('boosting()'),true);key('b',false);assert.equal(r('boosting()'),false);
 setup(three,{sport});key('b',true);key('down',true);key('b',false);assert.equal(r('boosting()'),true);key('down',false);assert.equal(r('boosting()'),false);
 setup(three,{sport});r('run.speed=32');listener.keydown({key:'ArrowDown',preventDefault(){}});assert.ok(r('run.speed>32'));listener.keyup({key:'ArrowDown',preventDefault(){}});assert.equal(r('boosting()'),false);
}
setup(three);r('run.speed=32');key('down',true);assert.ok(r('run.speed>32'));assert.equal(r('boosting()'),true);
r('maybeFork(179,181,1000)');assert.equal(r('mode'),'fork');assert.ok(r("forkBlocked.has('down')"));time+=500;key('down',true);assert.equal(r('mode'),'fork','held Down repeated cannot select middle');key('down',false);tap('down');assert.equal(r('segment.id'),'middle');assert.equal(r('mode'),'ride');
setup(three);r('maybeFork(179,181,1000)');tap('right');assert.equal(r('mode'),'fork','immediate incidental input ignored');time+=300;tap('right');assert.equal(r('segment.id'),'right');
const one=make(seg('first',{next:'later'}),seg('later'));
setup(one);assert.deepEqual(JSON.parse(r('JSON.stringify(choicePostPositions())')),[200]);r('maybeFork(199,201,1000)');assert.equal(r('mode'),'fork');assert.match(el('ui').innerHTML,/hot-arrow">↓/);time+=90000;r('loop(91000)');assert.equal(r('mode'),'fork');tap('a');tap('b');tap('left');tap('right');tap('up');assert.equal(r('mode'),'fork');tap('down');assert.equal(r('segment.id'),'later');
// The real Sunnyside Cat Track -> Maverick path generates a single
// straight continuation. In both sports, actual held Down is blocked until
// released; a fresh Down after the guard enters Maverick, not A.
for(const sport of ['snowboard','ski']){
 setup({...current.sunnyside,startSegment:'sunnyside'},{sport});
 assert.equal(r('segment.id'),'sunnyside');assert.equal(r('segment.fork.options.length'),1);
 assert.equal(r('segment.fork.options[0].target'),'maverick-middle');
 r('run.y=segment.fork.at-1;run.x=center(run.y);run.speed=30;run.crash=0;last=1000');
 key('down',true);time=1050;r('loop(1050)');assert.equal(r('mode'),'fork');assert.match(el('ui').innerHTML,/hot-arrow">↓/);assert.match(el('ui').innerHTML,/Maverick/);
 assert.ok(r("forkBlocked.has('down')"));time+=300;key('down',true);assert.equal(r('mode'),'fork');key('down',false);
 tap('a');tap('b');assert.equal(r('mode'),'fork');tap('down');assert.equal(r('segment.id'),'maverick-middle');assert.equal(r('mode'),'ride');
}
const physical=make(seg('start',{physicalFork:{at:180,left:'inner',right:'outer'}}),seg('inner',{name:'Bear Claw'}),seg('outer',{name:'Bear Claw'}));
setup(physical);r('run.x=30;maybeFork(179,181,1000)');assert.equal(r('mode'),'fork');assert.match(el('ui').innerHTML,/Bear Claw \(left\)/);assert.match(el('ui').innerHTML,/Bear Claw \(right\)/);time+=300;tap('right');assert.equal(r('segment.id'),'outer','select rather than steering automatically');
setup(make(seg('rollers',{length:400,next:'finish'}),seg('finish')),{babyParkEnabled:true});let p=JSON.parse(r('JSON.stringify(choicePostPositions())'));assert.deepEqual(p,[250]);draws=[];r('run.y=220;snow(220)');assert.equal(draws.filter(([src])=>src?.includes('trail-fork-world-marker')).length,1);r('maybeBabyPark(249,251,1000)');assert.deepEqual(JSON.parse(r('JSON.stringify(choicePostPositions())')),[250]);time+=300;tap('left');assert.equal(r('mode'),'ride');assert.ok(!r('choicePostPositions().includes(250)'));assert.ok(r('choicePostPositions().includes(400)'));
setup(make(seg('maverick-upper',{length:420,parkEntry:215})),{});assert.ok(r('choicePostPositions().includes(215)'));r('maybeParkEntry(214,216,1000)');time+=300;tap('left');assert.equal(r('mode'),'ride');assert.ok(!r('choicePostPositions().includes(215)'));
setup(make(seg('start',{next:'pipe'}),seg('pipe',{name:'Pipeline',halfpipe:true,next:'finish'}),seg('finish')),{pipelineEnabled:true});assert.ok(r('segment.fork.options[0].target==="pipe"'));assert.ok(r('choicePostPositions().includes(200)'));
console.log('PASS actual child input bridge: B/Down equal boost, brake precedence and no stacking, held/duplicate Down rejection, fresh deliberate middle choice, single Down waits for deliberate input, physical split selection, shared post on Rollers/Maverick and named Pipeline entry');
