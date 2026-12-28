const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids=['quadcork1800grab','laidoutwildcat'];
const P=require('../dist/terrain-park/park-engine.js'),Pipe=require('../dist/pipeline/engine.js'),tap=(p,s,k)=>{p.input(s,k,true);p.input(s,k,false)};
assert.ok(P.create().available.every(x=>!ids.includes(x.id)),'regular starter cannot learn legendary');
require('../dist/terrain-park/baby-park-course.js');const Baby=require('../dist/terrain-park/baby-park-engine.js');
for(const engine of [P,Pipe,Baby])assert.equal(engine.find('quadcork1800grab').name,'Quadruple Cork');
for(const key of ['index.html','new-game.html','sprite-repair-v14.html'])assert.match(fs.readFileSync('dist/'+key,'utf8'),/\['quadcork1800grab','Quadruple Cork',200\]/);
assert.match(fs.readFileSync('dist/assets/baby-park.js','utf8'),/'quadcork1800grab':'Quadruple Cork'/);
// Actual bundled game font, at 320px native canvas. Conservative compact
// widths reserve the card border, padding, arrow and a four-digit score.
const {GlobalFonts,createCanvas}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','SundanceNameTest'));
const nameCtx=createCanvas(100,100).getContext('2d');nameCtx.font='13.8432px SundanceNameTest';
assert.ok(nameCtx.measureText('Quadruple Cork').width<90,'full name fits conservative compact name column');
nameCtx.font='13.76px SundanceNameTest';assert.ok(nameCtx.measureText('Quadruple Cork').width<80,'full name fits setup D-pad slot');
console.log('PASS title widths measured in actual game font at native 320px; compact and setup slots retain full name.');


for(const line of [0,1,2]){
 const s=P.create(1,['ollie',...ids]);P.chooseLine(s,line);P.prepare(s);s.slots=[...ids,'ollie',null];P.start(s);
 for(const f of P.LINES[line].features){const [q,w]=P.arrows(s,f);assert.equal(q.ok,line===2&&f.type==='jump'&&f.width>=20&&f.variant==='kicker');assert.equal(w.ok,f.type==='jump'&&(line===2&&f.width>=19||line===1&&f.width>=23))}
}
for(const [i,id] of ids.entries()){
 const s=P.create(1,['ollie',...ids]);P.chooseLine(s,2);P.prepare(s);s.slots=[...ids,'ollie',null];P.start(s);const f=P.LINES[2].features[1];s.run.y=f.y-22;s.run.x=f.x;s.run.speed=42;
 P.tick(s,.02);tap(P,s,'a');assert.equal(s.mode,'trick');tap(P,s,i?'left':'up');for(let n=0;n<200&&s.mode!=='land';n++){s.run.x=f.x;P.tick(s,.02)}assert.equal(s.mode,'land');assert.equal(s.run.move.id,id);const w=P.landingWindow(s);assert.ok(w.duration>1.2);while(s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);tap(P,s,'b');assert.equal(s.run.health,5);assert.equal(s.run.tricks[id],1);assert.equal(s.run.passes,1);tap(P,s,'b');assert.equal(s.run.tricks[id],1,'B cannot double-bank');console.log('PASS Park',id,w.duration,'s, one clean landing');
}
for(const [i,id] of ids.entries()){
 const low=Pipe.create(ids,42);low.slotCount=2;Pipe.start(low);low.speed=34;low.armed=true;low.x=.9;Pipe.input(low,'right',true);for(let n=0;!low.air&&n<300;n++)Pipe.tick(low,.01);assert.ok(low.air);assert.equal(low.air.usable[i],false,'low wall launch blocks legendary');
 const s=Pipe.create(ids,43);s.slotCount=2;Pipe.start(s);s.speed=80;s.armed=true;s.x=.82;Pipe.input(s,'right',true);for(let n=0;!s.air&&n<200;n++)Pipe.tick(s,.01);assert.ok(s.air);assert.ok(s.air.usable[i],'large wall launch peak '+s.air.peak);Pipe.input(s,'right',false);tap(Pipe,s,i?'left':'up');const q=s.air;assert.equal(q.trick,id);assert.ok(q.spinEnd-q.chosenAt>= (i?1.19:2.19));assert.ok(Math.abs(q.legendaryVisualEnd-q.chosenAt-(i?1.05:2.2))<.001);while(q.t<q.duration*(q.landFrom+q.landTo)/2)Pipe.tick(s,.005);tap(Pipe,s,'b');for(let n=0;n<600&&s.air;n++)Pipe.tick(s,.01);assert.equal(s.landCounts[id],1);assert.equal(s.health,5);console.log('PASS Pipeline',id,'peak',q.peak,'rotation time',q.spinEnd-q.chosenAt);
}
const elements=new Map(),noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)}),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add:noop,remove:noop,toggle:noop}});return elements.get(id)};
let now=1000;const parent={postMessage:noop},c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake:noop},Image:class{},parent,window:{},location:{origin:'https://game.local'},addEventListener:noop,requestAnimationFrame:noop,performance:{now:()=>now},console});
for(const f of ['dist/downhill/game.js','dist/assets/trail-routes-v35.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const r=s=>vm.runInContext(s,c);
for(const id of ids){
 r("initialized=false;exitSent=false;run=null;mode='set';paused=false;held.clear();initialize({runId:'new',route:SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],health:5,progress:{version:8,learned:['ollie','"+id+"'],slots:['"+id+"','ollie',null,null]},equipment:{}});start();travelTo('bishop-bowl');run.speed=45;var f=FEATURES.find(x=>x.legendaryAir===2)");
 assert.equal(r('f.width'),21);assert.ok(r("canUseMove('"+id+"',f)"));assert.ok(!r("canUseMove('"+id+"',FEATURES.find(x=>!x.legendaryAir))"));r('run.speed=20');assert.ok(!r("canUseMove('"+id+"',f)"));r('run.speed=45;run.x=center(f.y)+f.offset;run.y=f.y-8;enterFeature(f,1000);index=0;commit(1000)');
 assert.equal(r('mode'),'perform');assert.equal(r('jump.move.id'),id);if(id==='quadcork1800grab'){assert.equal(r("get('quadcork1800grab').name"),'Quadruple Cork');assert.match(r("directionTile('quadcork1800grab',0)"),/cork-name">Quadruple Cork/);assert.match(r("airDirectionRow('quadcork1800grab',0)"),/cork-name">Quadruple Cork/)}const dur=r('performDuration()'),b=r('landingBounds()');now=1000+dur*(b[0]+b[1])/2;assert.ok(r('landTrick('+now+')'));now=1000+dur; r('updateChoice('+now+')');assert.equal(r('health'),5);assert.equal(r("state.landings['"+id+"']"),1);assert.equal(r('run.completedFeatures.size'),1);assert.ok(!r('enterFeature(f,2000)'));console.log('PASS Downhill',id,dur,'ms, no second landing');now=1000;
}
assert.ok(!r("cleanProgress({version:7,learned:[],landings:{quadcork1800grab:5,laidoutwildcat:5}}).learned.some(x=>['quadcork1800grab','laidoutwildcat'].includes(x))"));
console.log('PASS old-save fake mastery does not grant new legendary moves');
