const assert=require('node:assert/strict'),P=require('../dist/pipeline/engine.js'),fs=require('node:fs'),vm=require('node:vm');
const loadout=P.TRICKS.filter(t=>!['tamedog','penguinslide','tripod','back360','spin2160','helicopter','indy','cattrackflap','quadcork1800grab','laidoutwildcat','fullmoon'].includes(t.id)).map(t=>t.id), tick=(s,d)=>{for(let t=0;t<d;t+=.01)P.tick(s,.01)},tap=(s,k)=>{P.input(s,k,true);P.input(s,k,false)};
function carve(s,wall){let key=wall<0?'left':'right';P.input(s,key,true);let i=0;while(!s.air){P.tick(s,.01);assert.ok(++i<500,'automatic lip launch')}P.input(s,key,false);assert.equal(s.air.wall,wall);assert.equal(s.air.pick,true)}
function land(s,choice=0){let q=s.air;const i=q.order.indexOf(loadout[choice]);assert.ok(i>=0);tap(s,P.trickDirections[i]);assert.equal(q.trick,loadout[choice]);assert.equal(q.pick,false);tick(s,q.duration*(q.landFrom+q.landTo)/2);tap(s,'b');assert.equal(q.land,'perfect');tick(s,q.duration*.5);assert.equal(s.air,null);assert.equal(s.crash,0)}
assert.equal(P.LENGTH,4660);assert.equal(P.COINS.length,24);assert.equal(P.COINS.filter(c=>c.h===0).length,16);assert.equal(P.COINS.filter(c=>c.h>0).length,8);assert.ok(P.COINS.every((c,i)=>!i||c.d-P.COINS[i-1].d>=190));assert.ok(P.COINS.every(c=>c.d<P.LENGTH));
let s=P.create([],10);P.start(s);assert.equal(s.phase,'intro','loadout required');s.slots=[...loadout];P.start(s);assert.equal(s.phase,'ride');
carve(s,-1);const firstOrder=[...s.air.order];assert.deepEqual([...firstOrder].sort(),[...loadout].sort());land(s,0);assert.equal(s.feedback,'NICE!');assert.ok(s.feedbackTime>0);carve(s,1);assert.deepEqual(s.air.order,firstOrder,'arrows never move between jumps');assert.deepEqual([...s.air.order].sort(),[...loadout].sort());land(s,1);carve(s,-1);land(s,2);assert.equal(s.landed,3);assert.equal(s.bestCombo,3);assert.equal(s.variety.size,3);assert.equal(s.coreScore,Math.round(42*1.25)+Math.round(46*1.25)+Math.round(46*1.25));assert.ok(s.score>s.coreScore&&s.styleScore<=3*(20+18+6));assert.ok(s.peak>1);
carve(s,1);land(s,3);assert.equal(s.falls,0);assert.equal(s.variety.size,4);
carve(s,-1);tap(s,'a');tick(s,s.air.duration*.18);tap(s,'b');assert.equal(s.air,null);assert.equal(s.falls,1);assert.equal(s.feedback,'OOF!');assert.match(s.message,/Try again/);assert.equal(s.combo,0);tick(s,1);
carve(s,1);tick(s,s.air.duration*1.1);assert.equal(s.falls,2,'missed picker wipes out');assert.equal(s.feedback,'OOF!');
let guard=0;while(s.phase==='ride'){P.tick(s,.04);assert.ok(++guard<4200)}
assert.equal(s.phase,'finish');assert.equal(s.distance,P.LENGTH);
const low=P.create(loadout);P.start(low);low.speed=33;low.x=-.8;P.input(low,'left',true);P.tick(low,.01);P.input(low,'left',false);const high=P.create(loadout);P.start(high);high.speed=78;high.x=.8;P.input(high,'right',true);P.tick(high,.01);P.input(high,'right',false);assert.ok(high.air.peak>low.air.peak);
const cancel=P.create(loadout);P.start(cancel);carve(cancel,1);tap(cancel,'b');assert.equal(cancel.air.trick,null);assert.equal(cancel.air.pick,true,'B does not skip picker');tick(cancel,cancel.air.duration*1.1);assert.equal(cancel.falls,1);
const landing=P.create(loadout);P.start(landing);carve(landing,-1);tap(landing,'a');tick(landing,landing.air.duration*.80);tap(landing,'a');assert.equal(landing.air.land,null,'A does not land trick');tap(landing,'b');assert.equal(landing.air.land,'perfect','B lands trick in green');
const missedLanding=P.create(loadout);P.start(missedLanding);carve(missedLanding,1);tap(missedLanding,'a');tick(missedLanding,missedLanding.air.duration*1.02);assert.equal(missedLanding.feedback,'OOF!');assert.equal(missedLanding.falls,1);assert.match(missedLanding.message,/Try again/);
let q=P.create(loadout);P.start(q);let ground=P.COINS.find(c=>!c.h);q.distance=ground.d-5;q.x=ground.x;P.tick(q,.06);assert.ok(q.coins.has(ground.id));P.tick(q,.06);assert.equal(q.coins.size,1,'coin cannot be collected twice');
let miss=P.create(loadout);P.start(miss);miss.distance=ground.d-5;miss.x=.65;P.tick(miss,.06);assert.equal(miss.coins.size,0,'ground coin requires actual lateral contact');
let c=P.COINS.find(c=>c.h>0);let air=P.create(loadout);P.start(air);air.distance=c.d-5;air.x=c.x;air.speed=45;P.tick(air,.06);assert.ok(!air.coins.has(c.id),'ground rider cannot collect air coin');air.air={wall:Math.sign(c.x),t:.45,duration:1.8,peak:c.h/.7071,trick:null,land:null,cursor:0,pick:true};air.distance=c.d-5;P.tick(air,.06);assert.ok(air.coins.has(c.id),'air coin contact collects');let noContact=P.create(loadout);P.start(noContact);noContact.distance=c.d-5;noContact.x=-c.x;noContact.air={...air.air,t:.45};P.tick(noContact,.06);assert.ok(!noContact.coins.has(c.id),'wrong wall cannot collect');
console.log('PASS loadout, automatic airborne picker, combo/variety, momentum height, strict missed picker/landing wipeouts, B to land, finish and real ground/air coin contacts.');
let draws=0,raf;const nodes=new Map,events={},store=new Map();let ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>draws++),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>ctx,classList:{add(){},remove(){},toggle(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)}
let buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
let vmctx=vm.createContext({Pipeline:P,document:{getElementById:el,querySelectorAll:()=>buttons},window:{addEventListener:(n,h)=>events[n]=h},Image:class{constructor(){this.complete=true;this.naturalWidth=80}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/pipeline/game.js','utf8'),vmctx);let r=s=>vm.runInContext(s,vmctx);
function press(k){const e={pointerId:1,preventDefault(){}};el(k).pointerdown(e);el(k).pointerup(e)}
assert.match(el('overlay').innerHTML,/Prepare tricks/);assert.doesNotMatch(el('overlay').innerHTML,/Prepare tricks \(A\)/);press('a');assert.match(el('overlay').innerHTML,/TRICK PICKER/);assert.match(el('overlay').innerHTML,/4\/4 SET/);assert.match(el('overlay').innerHTML,/Arrows: Change/);assert.deepEqual(JSON.parse(r('JSON.stringify(preparedSlots)')),loadout);press('a');assert.match(el('overlay').innerHTML,/LEARNED TRICKS/);press('down');press('a');assert.equal(r('state.phase'),'prepare');assert.equal(r('preparedSlots[0]'),'nosepress');press('b');assert.equal(r('state.slots.length'),4);assert.equal(r('state.phase'),'ride');
const e={pointerId:1,preventDefault(){}};el('left').pointerdown(e);for(let i=1;i<35;i++)raf(i*40);el('left').pointerup(e);assert.ok(r('state.air'));assert.match(el('overlay').innerHTML,/airmenu/);const expected=r('state.air.order[1]');assert.match(el('overlay').innerHTML,/<span>←<\/span>/);press('left');assert.equal(r('state.air.trick'),expected);assert.ok(draws>100);
el('m').onclick();assert.equal(r('menuOpen'),true);const d=r('state.distance');raf(1440);assert.equal(r('state.distance'),d);press('b');assert.equal(r('menuOpen'),false);
r('state.score=777;state.phase="finish"');raf(1480);assert.match(el('overlay').innerHTML,/RUN COMPLETE/);assert.equal(store.get('pipeline-demo-best-v4'),'777');assert.match(el('overlay').innerHTML,/TOTAL \/ BEST/);assert.doesNotMatch(el('overlay').innerHTML,/PEAK AIR/);press('a');assert.equal(r('state.phase'),'finish');assert.match(el('overlay').innerHTML,/PEAK AIR/);assert.match(el('overlay').innerHTML,/Records:/);press('a');assert.equal(r('state.phase'),'prepare');assert.equal(r('state.score'),0);
assert.match(fs.readFileSync('dist/pipeline/index.html','utf8'),/<footer><small>PIPELINE<\/small><button id="m">MENU<\/button><small>\/{7}<\/small><\/footer>/);assert.doesNotMatch(fs.readFileSync('dist/pipeline/game.js','utf8'),/\$\('start'\)\.onclick/);
console.log('PASS physical D-pad loadout and direct trick selection, menu pause, results/best/replay, original console footer.');

// Fast but continuous lateral movement: no teleport across the pipe, and
// both alternating wall approaches take substantially less time.
const sweep=P.create(loadout,4321);P.start(sweep);
function smoothCarve(s,wall){
 const k=wall<0?'left':'right';P.input(s,k,true);let ticks=0;
 while(!s.air){const x=s.x;P.tick(s,.01);ticks++;if(!s.air){assert.ok(Math.abs(s.x-x)<=.0191,'lateral ground move must remain continuous');assert.ok(Math.abs(s.v)<=1.901)}assert.ok(ticks<180,'wall-to-wall should be prompt')}
 P.input(s,k,false);assert.equal(s.air.wall,wall);return ticks/100;
}
const firstSweep=smoothCarve(sweep,-1);assert.ok(firstSweep<.95);
land(sweep,0);const oppositeSweep=smoothCarve(sweep,1);assert.ok(oppositeSweep<1.55);land(sweep,1);
assert.equal(sweep.bestCombo,2);
console.log('PASS fast continuous carving: first lip '+firstSweep.toFixed(2)+'s, opposite lip '+oppositeSweep.toFixed(2)+'s');
let lap=P.create(loadout,783);P.start(lap);let side=-1,choice=0,loops=0;
while(lap.phase==='ride'&&loops++<60){
 if(lap.distance+160>=P.LENGTH){while(lap.phase==='ride')P.tick(lap,.05);break}
 smoothCarve(lap,side);land(lap,choice++%4);side=-side;
}
assert.equal(lap.phase,'finish');assert.equal(lap.distance,P.LENGTH);assert.equal(lap.falls,0);assert.ok(lap.bestCombo>=12);assert.ok(lap.coins.size<10,'typical sweeping lap must collect single-digit coins');
const straight=P.create(loadout);P.start(straight);while(straight.phase==='ride')P.tick(straight,.06);assert.equal(straight.coins.size,4);
console.log('PASS full sweeping lap: combo '+lap.bestCombo+', coins '+lap.coins.size+' / 24, score '+lap.score+'; straight lap '+straight.coins.size+' coins');

const rampEarly=P.create(loadout);P.start(rampEarly);const earlyTime=smoothCarve(rampEarly,-1),earlyPeak=rampEarly.air.peak;
const rampLate=P.create(loadout);P.start(rampLate);rampLate.distance=P.LENGTH*.9;tick(rampLate,3);const lateTime=smoothCarve(rampLate,-1),latePeak=rampLate.air.peak;assert.ok(lateTime<earlyTime);assert.ok(latePeak>earlyPeak);assert.ok(rampLate.speed>rampEarly.speed);assert.ok(P.momentum(rampLate).cap>P.momentum(rampEarly).cap);console.log('PASS controlled opening, later fast carving and greater jump height');
function timedStraight(k){const st=P.create(loadout);P.start(st);if(k)P.input(st,k,true);let n=0;while(st.phase==='ride'){P.tick(st,.04);assert.ok(++n<5000)}return st}
const normalLap=timedStraight(),bombLap=timedStraight('down'),bLap=timedStraight('b'),brakeLap=timedStraight('up');assert.ok(bombLap.time<normalLap.time&&bombLap.time>48&&bombLap.time<65);assert.equal(bLap.time,bombLap.time,'B and ↓ are the same boost');assert.ok(brakeLap.time>normalLap.time);assert.ok(lap.time<normalLap.time&&lap.time>48&&lap.time<65);assert.equal(lap.health,5);assert.ok(lap.flow>=12);
const earlyAir=P.create(loadout);P.start(earlyAir);carve(earlyAir,1);const eAir=earlyAir.air;const lateAir=P.create(loadout);P.start(lateAir);lateAir.distance=P.LENGTH*.9;tick(lateAir,2);carve(lateAir,-1);const lAir=lateAir.air;assert.ok(lAir.duration<eAir.duration&&lAir.peak>eAir.peak&&lAir.landFrom<eAir.landFrom);assert.ok(lAir.pickUntil*lAir.duration>=.9);assert.ok((lAir.landTo-lAir.landFrom)*lAir.duration<(eAir.landTo-eAir.landFrom)*eAir.duration);
const injured=P.create(loadout);P.start(injured);for(let i=0;i<5;i++){carve(injured,i%2?1:-1);tick(injured,injured.air.duration*1.1);assert.equal(injured.health,4-i);if(i<4)tick(injured,1)}assert.equal(injured.phase,'rescue');const stoppedAt=injured.distance;tick(injured,10);assert.equal(injured.distance,stoppedAt);assert.equal(injured.falls,5);
const lastLife=P.create(loadout);P.start(lastLife);lastLife.health=1;carve(lastLife,1);lastLife.distance=P.LENGTH-1;lastLife.air.t=lastLife.air.duration-.01;P.tick(lastLife,.05);assert.equal(lastLife.phase,'rescue','zero hearts at finish cannot bank');assert.equal(lastLife.health,0);assert.equal(lastLife.rescue.reason,'Missed trick');
console.log('PASS momentum ramps, ~60s full runs, B landing only, fair dynamic windows, and five-heart rescue', {normal:normalLap.time,bomb:bombLap.time,alternating:lap.time,brake:brakeLap.time});
const beforeLeave=store.get('pipeline-demo-best-v4');el('m').onclick();assert.match(el('overlay').innerHTML,/Leave/);press('up');press('a');assert.equal(r('state.phase'),'intro');assert.equal(store.get('pipeline-demo-best-v4'),beforeLeave);console.log('PASS MENU Leave without score bank');
function neutralWall(){const s=P.create([],123);s.slotCount=0;P.start(s);P.input(s,'right',true);for(let i=0;i<100&&!s.air;i++)P.tick(s,.02);P.input(s,'right',false);assert(s.air?.noTrick);return s}
let neutral=neutralWall();while(neutral.air&&neutral.air.t/neutral.air.duration<neutral.air.landFrom+.03)P.tick(neutral,.02);P.input(neutral,'b',true);P.input(neutral,'b',false);while(neutral.air)P.tick(neutral,.02);assert.equal(neutral.health,5);assert.equal(neutral.falls,0);assert.equal(neutral.score,0);assert.equal(neutral.landed,0);assert.equal(Object.keys(neutral.landCounts).length,0);neutral=neutralWall();while(neutral.air)P.tick(neutral,.02);assert.equal(neutral.health,4);assert.equal(neutral.falls,1);assert.equal(neutral.score,0);console.log('PASS neutral B landing with no learned moves; missed still crashes');
// The learned Tripod is a snowy-lip plant, not an air-height bonus.
const td=P.create(['ollie','nosepress','tailpress','tripod'],123);P.start(td);carve(td,1);
tap(td,P.trickDirections[td.air.order.indexOf('tripod')]);assert.equal(td.air.trick,'tripod');
tick(td,.25);assert.equal(P.currentHeight(td),0);assert.ok((td.air.landTo-td.air.landFrom)*td.air.duration<.4);
while(td.air.t/td.air.duration<(td.air.landFrom+td.air.landTo)/2)P.tick(td,.01);
tap(td,'b');assert.equal(td.air.land,'perfect');while(td.air)P.tick(td,.01);
assert.equal(td.landCounts.tripod,1);assert.equal(td.score,100);assert.equal(td.falls,0);
const tf=P.create(['ollie','nosepress','tailpress','tripod'],123);P.start(tf);carve(tf,-1);tap(tf,P.trickDirections[tf.air.order.indexOf('tripod')]);while(tf.air)P.tick(tf,.01);assert.equal(tf.falls,1);assert.equal(tf.landCounts.tripod,undefined);
console.log('PASS actual Pipeline D-pad Tripod selection, grounded snowy lip, 75 base × black grade +6 variety without aerial points, timed B and missed landing');

const tripDraw=[];ctx.drawImage=im=>tripDraw.push(im.src);
r('state=P.create(["ollie","nosepress","tailpress","tripod"],123);P.start(state);state.speed=40;state.x=.82;P.input(state,"right",true);P.tick(state,.01);P.input(state,"right",false);let key=P.trickDirections[state.air.order.indexOf("tripod")];P.input(state,key,true);P.input(state,key,false);for(let i=0;i<5;i++)P.tick(state,.05);render()');assert.ok(tripDraw.includes('../downhill/assets/tripod.png'));console.log('PASS Pipeline actual renderer uses original Tripod bitmap rather than placeholder pose');

for(const [i,key] of ['up','left','right','down'].entries()){
 const s=P.create(loadout,33+i);P.start(s);carve(s,-1);
 const expected=s.air.order[i];tap(s,key);assert.equal(s.air.trick,expected);assert.equal(s.air.pick,false);assert.equal(s.air.land,null);
 tick(s,s.air.duration*(s.air.landFrom+s.air.landTo)/2);tap(s,'b');assert.equal(s.air.land,'perfect');tick(s,s.air.duration);assert.equal(s.landCounts[expected],1);
}
const one=P.create(['ollie'],33);one.slotCount=1;P.start(one);carve(one,-1);tap(one,'down');assert.equal(one.air.pick,true);tap(one,'up');assert.equal(one.air.trick,'ollie');
console.log('PASS Pipeline four direct directions, successful timed B for each, unassigned direction ignored.');

// Actual Pipeline render entry selects the ground flap only after the timed landing completes.
const flapDraw=[],FT=require('../dist/assets/cat-track-flap.js');vmctx.SundanceCatTrackFlap={...FT,draw:(_g,v,x,y,scale,phase)=>{flapDraw.push({v,scale,phase});return true}};
r('state=P.create(["cattrackflap","ollie","nosepress","front180"],123);P.start(state);state.speed=40;state.x=.82;P.input(state,"right",true);P.tick(state,.01);P.input(state,"right",false);let fk=P.trickDirections[state.air.order.indexOf("cattrackflap")];P.input(state,fk,true);P.input(state,fk,false);render()');
assert.equal(r('state.air.trick'),'cattrackflap');assert.equal(flapDraw.length,0);
r('while(state.air.t/state.air.duration<(state.air.landFrom+state.air.landTo)/2)P.tick(state,.01);P.input(state,"b",true);P.input(state,"b",false);while(state.air)P.tick(state,.01);render()');
assert.ok(r('state.flapUntil>state.time'));assert.equal(flapDraw.at(-1).v,'front');assert.equal(flapDraw.at(-1).scale,1);const beforeFlapDraw=flapDraw.length;r('state.time=state.flapUntil;render()');assert.equal(flapDraw.length,beforeFlapDraw);r('state.flapUntil=state.time+1;state.crash=.6;render()');assert.equal(flapDraw.length,beforeFlapDraw);console.log('PASS actual Pipeline renderer selects approved ground animation only in the active boost window');
const fs180Calls=[];vmctx.SundanceFrontside180={draw:(_g,o)=>{fs180Calls.push(o);return true}};
r('state=P.create(["front180","ollie","nosepress","tailpress"],123);P.start(state);state.speed=40;state.x=.82;P.input(state,"right",true);P.tick(state,.01);P.input(state,"right",false);let fskey=P.trickDirections[state.air.order.indexOf("front180")];P.input(state,fskey,true);P.input(state,fskey,false);P.tick(state,.09);render()');assert.equal(r('state.air.trick'),'front180');assert.equal(fs180Calls.at(-1).view,'profile');const fs180Before=fs180Calls.length;r('while(state.air.t/state.air.duration<(state.air.landFrom+state.air.landTo)/2)P.tick(state,.01);P.input(state,"b",true);P.input(state,"b",false);while(state.air)P.tick(state,.01);render()');assert.equal(r('state.landCounts.front180'),1);assert.equal(fs180Calls.length,fs180Before);console.log('PASS actual Pipeline Frontside180 native dispatch only in air, timed landing and unchanged ground');
