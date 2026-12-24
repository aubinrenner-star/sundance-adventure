const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
for(const engine of ['dist/downhill/game.js','dist/mogul-review/rider.js']){
 let t=1000,events=[],listener={};const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
 const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://hop.test');events.push(m)}};
 const ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://hop.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
 vm.runInContext(fs.readFileSync(engine,'utf8'),ctx);const r=s=>vm.runInContext(s,ctx);
 const msg=m=>listener.message({origin:'https://hop.test',source:parent,data:m});
 function key(k,down=true){msg({type:'sundance-run-key',runId:'hop',key:k,down})}
 function ticks(n){for(let i=0;i<n;i++){t+=16;r('loop('+t+')')}}
 function setup(hazards=[],features=[],coins=[]){
  r('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear();padKey=null;last='+t);
  msg({type:'sundance-run-init',runId:'hop',route:{id:'hop-fixture',name:'Hop Fixture',difficulty:'green',preview:true,coinCap:3,segments:[{id:'jamies',name:'Jamie’s',length:300,centerline:[{y:0,x:80},{y:300,x:80}],hazards,features,coins}],startSegment:'jamies'},progress:trained,health:5,equipment:{}});
  r('start();run.x=80;run.y=109;run.speed=32;last='+t);events=[];
 }
 setup();const speed=r('run.speed'),startY=r('run.y');key('a');assert.ok(r('run.forwardHop'));assert.equal(r('run.speed'),speed);assert.equal(r('run.y'),startY);assert.equal(r('mode'),'ride');
 ticks(12);assert.ok(r('run.y')>startY+4);assert.ok(r('forwardHopHeight()')>5);assert.equal(r('riderPose()'),'downhill');let started=r('run.forwardHop.started');key('a',false);key('a');assert.equal(r('run.forwardHop.started'),started,'second airborne A ignored');
 key('right');ticks(8);assert.ok(r('run.x')>80);assert.ok(r('run.vx')>0);key('right',false);ticks(26);assert.equal(r('run.forwardHop'),null);assert.equal(r('run.attempts'),0);assert.equal(r('run.score'),0);assert.equal(r('run.peakAir'),0);ticks(12);assert.equal(r('run.forwardHop'),null,'holding A through landing cannot bounce');key('a',false);key('a');assert.ok(r('run.forwardHop'));key('a',false);
 // Use the actual free-ride loop to clear a small rock and mogul at normal speed.
 for(const kind of ['rock','mogul']){
  setup([{id:'small',x:80,y:120,r:6,kind}]);key('a');key('a',false);ticks(47);
  assert.equal(r('health'),5,engine+' '+kind+' clear');assert.equal(r('run.hitHazards.size'),0);assert.ok(r('run.y>129'));assert.equal(r('run.forwardHop'),null);assert.equal(r('run.score'),0);assert.equal(r('run.seenHazards.size'),1);
 }
 // Starting too late hits, even while airborne; trees and oversized rock stay solid.
 for(const kind of ['tree','rock']){
  setup([{id:'solid',x:80,y:120,r:kind==='tree'?6:10,kind}]);key('a');key('a',false);ticks(32);assert.equal(r('health'),4,engine+' solid '+kind);assert.equal(r('run.hitHazards.size'),1);assert.equal(r('run.forwardHop'),null);const falls=r('run.falls');ticks(15);assert.equal(r('run.falls'),falls);key('a');assert.equal(r('run.forwardHop'),null,'no hop in recovery');key('a',false);
 }
 setup([{id:'graze',x:80,y:120,r:7,kind:'mogul'}]);r('run.speed=60;run.x=87;beginForwardHop();run.forwardHop.started=run.elapsed-.665;checkTerrain(87,116,87,123,0)');
 assert.equal(r('health'),5);assert.equal(r('run.hitHazards.size'),1);assert.ok(r('run.vx')>0);assert.equal(r('run.forwardHop'),null);assert.ok(r('run.speed')<60,'low hop grazing deflects rather than bypassing');
 // Uphill tap retains reverse hop and brake hold, including no A overlap.
 setup();key('up');ticks(3);key('up',false);assert.ok(r('run.hop'));assert.equal(r('run.forwardHop'),null);key('a');assert.equal(r('run.forwardHop'),null);key('a',false);ticks(30);assert.ok(r('run.y<109'));assert.equal(r('run.hop'),null);
 setup();key('up');ticks(22);key('up',false);assert.equal(r('run.hop'),null);assert.ok(r('run.speed')<10);
 // Actual automatic authored feature overrides hop; A remains trick-select.
 setup([], [{id:'jump',y:121,offset:0,width:30,kind:'jump'}]);key('a');key('a',false);ticks(20);assert.equal(r('mode'),'air');assert.equal(r('run.forwardHop'),null);key('a');assert.equal(r('mode'),'perform');key('a',false);
 // Coin sweep remains one-time, including normal hops and subsequent up-hop.
 setup([],[],[{id:'coin',x:80,y:120}]);key('a');key('a',false);ticks(48);assert.equal(r('run.coins'),1);r('checkTerrain(80,110,80,125,.05)');assert.equal(r('run.coins'),1);
 console.log('PASS',engine,'real message A, forward momentum/steering, short hop, no repeats/points, low clear, tall hit, graze, crash, Up reverse, authored trick and coin dedup');
}
