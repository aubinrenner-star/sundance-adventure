const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ski=require('../dist/assets/ski-tricks.js');globalThis.SundanceSkiTricks=ski;
const P=require('../dist/terrain-park/park-engine.js'),Pipe=require('../dist/pipeline/engine.js');
require('../dist/terrain-park/baby-park-course.js');const Baby=require('../dist/terrain-park/baby-park-engine.js');
const ids=[...P.TRICKS,...P.SKI].map(m=>m.id);
assert.equal(ids.length,18);
const origin='https://game.local',events=[],handlers=[],nodes=new Map(),noop=()=>{};
let now=1000,pose;
const g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const el=id=>nodes.get(id)||nodes.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add:noop,remove:noop,toggle:noop}}).get(id);
const parent={postMessage:(m)=>events.push(JSON.parse(JSON.stringify(m)))},ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>el('canvas')},SundanceSkiTricks:ski,SundanceSprites:{blake:(_g,key)=>pose=key},Image:class{},parent,window:{},location:{origin},addEventListener:(k,f)=>{if(k==='message')handlers.push(f)},requestAnimationFrame:noop,performance:{now:()=>now},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),ctx);const r=x=>vm.runInContext(x,ctx),msg=data=>handlers.forEach(h=>h({source:parent,origin,data}));
const tap=(engine,s,key)=>{engine.input(s,key,true);engine.input(s,key,false)};
const kinds=['jump','bump','cliff','rail','box'];let downhill=0,parks=0,baby=0,pipe=0,blocked=0;
for(const sport of ['snowboard','ski'])for(const kind of kinds)for(const id of ids){
 const route={id:'matrix',name:'Matrix',difficulty:'green',startSegment:'test',segments:[{id:'test',name:'test',length:200,features:[{id:'feature',kind,y:100,width:25}],hazards:[],coins:[]}]};
 const setup=learned=>{now=1000;r('initialized=false;exitSent=false;paused=false;run=null;mode="set"');msg({type:'sundance-run-init',route,runId:'matrix',sport,health:5,progress:{version:8,learned,slots:[id,null,null,null]}});r('start();run.x=center(100);run.y=94;run.speed=20')};
 setup([]);assert.equal(r('checkFeature(94,96,1000)'),false);assert.equal(r('mode'),'ride');assert.equal(r('run.attempts'),0);blocked++;
 setup([id]);assert.equal(r('canUseMove('+JSON.stringify(id)+',null)'),false);assert.equal(r('checkFeature(94,96,1000)'),true,[sport,kind,id]);assert.equal(r('mode'),'air');assert.equal(r('pickerSlots()[0]'),id);
 msg({type:'sundance-run-key',runId:'matrix',key:'up',down:true});msg({type:'sundance-run-key',runId:'matrix',key:'up',down:false});assert.equal(r('mode'),'perform');assert.equal(r('jump.move.id'),id);
 const duration=r('performDuration()'),target=r('jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2');now=target;msg({type:'sundance-run-key',runId:'matrix',key:'b',down:true});msg({type:'sundance-run-key',runId:'matrix',key:'b',down:false});now=1000+duration;r('updateChoice('+now+')');
 assert.equal(r('mode'),'ride',[sport,kind,id]);assert.equal(r('run.landCounts['+JSON.stringify(id)+']'),1);assert.equal(r('state.landings['+JSON.stringify(id)+']'),1);assert.equal(r('health'),5);assert.ok(r('run.trickScore')>=P.find(id).score);assert.equal(r('enterFeature(FEATURES[0],'+now+')'),false,'no duplicate feature award');downhill++;
}
console.log('PASS downhill all '+downhill+' learned sport/feature combinations landed at low approach speed, '+blocked+' unlearned combinations rejected; zero flat-snow trick, duplicate prevention');
// Verify each ordinary park move on real feature contact and through rail balance and B landing.
for(const sport of ['snowboard','ski'])for(const type of ['jump','rail','box'])for(const id of ids){
 const s=P.create(21,[id]);s.ski=sport==='ski';P.chooseLine(s,0);P.prepare(s);P.start(s);const f=P.LINES[0].features.find(f=>f.type===type);
 assert.equal(P.arrows(s,null).every(a=>!a.ok),true);assert.equal(P.arrows(s,f)[0].ok,true);
 const locked=P.create(21,[]);locked.ski=s.ski;P.prepare(locked);locked.slots[0]=id;assert.equal(P.arrows(locked,f)[0].ok,false);assert.equal(P.start(locked),false);blocked++;
 s.run.x=f.x;s.run.y=f.y-35;s.run.speed=23;P.tick(s,.025);tap(P,s,'a');assert.equal(s.mode,'trick');tap(P,s,'up');assert.equal(s.run.move.id,id);
 for(let j=0;j<1000&&['ride','takeoff','balance'].includes(s.mode);j++){if(s.mode==='balance'){s.held.clear();if(s.run.balance>.035)s.held.add('left');else if(s.run.balance<-.035)s.held.add('right')}P.tick(s,.01)}
 assert.equal(s.mode,'land',[sport,type,id,s.run.balance,s.run.falls]);const w=P.landingWindow(s);while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);tap(P,s,'b');assert.equal(s.run.tricks[id],1);assert.equal(s.run.health,5);assert.equal(s.run.passes,1);tap(P,s,'b');assert.equal(s.run.tricks[id],1);parks++;
}
console.log('PASS terrain park '+parks+' learned ski/board × actual jump, rail, box, including original balance, timed B and repeat prevention');
// Baby Park: manual A launch into first little jump and last bigger jump, no inappropriate sport restriction.
for(const sport of ['snowboard','ski'])for(const index of [0,4])for(const id of ids){
 const s=Baby.create(21,[id]);s.story=true;s.storySport=sport;s.allowed=[id];s.preferredSlots=[id,null,null,null];Baby.chooseLine(s,sport==='ski'?1:0);Baby.prepare(s);Baby.start(s);assert.equal(s.ski,sport==='ski');const f=Baby.LINES[s.line].features[index];
 assert.equal(Baby.arrows(s,f)[0].ok,true);assert.equal(Baby.arrows(s,null).every(a=>!a.ok),true);const locked=Baby.create(21,[]);locked.story=true;locked.storySport=sport;locked.allowed=[];Baby.chooseLine(locked,s.line);Baby.prepare(locked);locked.slots=[id,null,null,null];assert.equal(Baby.arrows(locked,f)[0].ok,false);blocked++;
 s.run.x=f.x;s.run.y=f.y-45;s.run.speed=36;
 for(let j=0;j<2000&&s.mode!=='trick';j++){if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed)tap(Baby,s,'a');Baby.tick(s,.01)}
 assert.equal(s.mode,'trick',[sport,index,id]);tap(Baby,s,'up');assert.equal(s.run.move.id,id);const w=Baby.landingWindow(s);while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)Baby.tick(s,.003);tap(Baby,s,'b');assert.equal(s.run.tricks[id],1);assert.equal(s.run.health,5);assert.equal(s.run.cleanMoves[0].id,id);baby++;
}
console.log('PASS Baby Park '+baby+' learned ski/board × first/last jump, real manual launch, picker and clean reward; all locks intact');
for(const sport of ['snowboard','ski'])for(const id of ids){
 const s=Pipe.create([id,null,null,null],123);s.sport=sport;s.learned=[id];s.slotCount=1;Pipe.start(s);s.speed=31;s.armed=true;s.x=.85;Pipe.input(s,'right',true);for(let j=0;j<500&&!s.air;j++)Pipe.tick(s,.005);Pipe.input(s,'right',false);assert.ok(s.air);assert.ok(s.air.usable[0]);tap(Pipe,s,'up');assert.equal(s.air.trick,id);
 while(s.air&&s.air.t/s.air.duration<(s.air.landFrom+s.air.landTo)/2)Pipe.tick(s,.003);tap(Pipe,s,'b');assert.equal(s.air.land,'perfect');for(let j=0;j<1000&&s.air;j++)Pipe.tick(s,.005);assert.equal(s.landCounts[id],1);assert.equal(s.health,5);pipe++;
 const locked=Pipe.create([id,null,null,null],123);locked.learned=[];locked.slotCount=1;Pipe.start(locked);assert.equal(locked.phase,'intro');blocked++;
}
console.log('PASS Pipeline '+pipe+' learned low-wall launches and timed landings, only approved slots; '+blocked+' total lock checks');
