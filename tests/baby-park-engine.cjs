const assert=require('node:assert/strict');
require('../dist/terrain-park/baby-park-course.js');const P=require('../dist/terrain-park/baby-park-engine.js');
const tap=(s,k)=>{P.input(s,k,true);P.input(s,k,false)},s=P.create(1,['ollie','quadcork1800grab','laidoutwildcat']);
s.story=true;s.storySport='snowboard';s.allowed=['ollie','quadcork1800grab','laidoutwildcat'];s.preferredSlots=['quadcork1800grab','laidoutwildcat','ollie',null];
P.chooseLine(s,1);assert.equal(s.line,0);tap(s,'a');assert.equal(s.mode,'prepare');assert.deepEqual(s.slots,s.preferredSlots);tap(s,'b');assert.equal(s.mode,'ride');
const fs=P.LINES[0].features;
for(const f of fs){
 let guard=5000;while(s.mode!=='trick'&&['ride','land'].includes(s.mode)&&guard--){s.run.x=f.x;if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed)tap(s,'a');P.tick(s,.02)}
 assert.equal(s.mode,'trick');const k=f.id===2?'up':f.id===3?'left':'right';tap(s,k);
 while(s.mode!=='land'&&guard--){s.run.x=f.x;if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed)tap(s,'a');P.tick(s,.02)}assert.equal(s.mode,'land');const w=P.landingWindow(s);
 while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);tap(s,'b');assert.equal(s.mode,'ride');
}
for(let i=0;i<4000&&s.mode==='ride';i++)P.tick(s,.02);
assert.equal(s.mode,'results');assert.equal(s.run.result.clean,5);assert.equal(s.run.result.passes,5);assert.equal(s.run.result.coins,0);assert.equal(s.recordCoins,0);assert.deepEqual(s.run.result.cleanMoves.filter(m=>m.id!=='ollie'),[{id:'quadcork1800grab',featureId:2},{id:'laidoutwildcat',featureId:3}]);tap(s,'a');assert.equal(s.mode,'exited');assert.equal(s.exitReason,'continue');
const practice=P.create(1,['ollie']);practice.story=true;practice.storySport='snowboard';practice.allowed=['ollie'];tap(practice,'a');assert.deepEqual(practice.available.map(m=>m.id),['ollie']);
console.log('PASS Baby Park real engine manual A launch, five clean landings, two lesson moves on large jumps, no payout, story sport and practice gate, return.');

const front=P.create(1,['ollie','front180']);front.story=true;front.storySport='snowboard';front.allowed=['ollie','front180'];front.preferredSlots=['front180','ollie',null,null];P.chooseLine(front,0);tap(front,'a');assert.ok(front.available.some(x=>x.id==='front180'));tap(front,'b');const f=P.LINES[0].features[0];for(let i=0;i<1000&&front.mode!=='trick';i++){front.run.x=f.x;if(front.mode==='ride'&&front.run.feature&&!front.run.courseJumpArmed)tap(front,'a');P.tick(front,.02)}assert.equal(front.mode,'trick');assert.equal(P.choices(front)[0].id,'front180');tap(front,'up');for(let i=0;i<1000&&front.mode!=='land';i++)P.tick(front,.02);assert.equal(front.mode,'land');assert.equal(front.run.move.id,'front180');const w=P.landingWindow(front);while(front.run.stage<w.duration*(w.from+w.to)/2)P.tick(front,.005);tap(front,'b');assert.equal(front.run.passes,1);assert.equal(front.run.cleanMoves[0].id,'front180');console.log('PASS earned Frontside 180 can be selected and landed on first Baby Park jump; no new unlock.');

// Owner requested a slightly slower Quad Cork without changing the Wildcat or other jumps.
for(const feature of P.LINES[0].features.slice(2)){
 const probe=id=>P.landingWindow({run:{feature,move:P.find(id)},gear:{}});
 assert.equal(probe('laidoutwildcat').duration,feature.air);
 assert.equal(probe('front180').duration,feature.air);
 assert.equal(probe('quadcork1800grab').duration,Math.min(2.65,feature.air*1.15));
 assert.ok(probe('quadcork1800grab').from<probe('quadcork1800grab').to);
}
console.log('PASS Quad Cork airtime 15% longer on eligible kicks only; Wildcat and standard tricks unchanged.');

const moon=P.create(7,['ollie','fullmoon']);moon.story=true;moon.storySport='snowboard';moon.allowed=['ollie','fullmoon'];moon.preferredSlots=['fullmoon','ollie',null,null];P.chooseLine(moon,0);P.prepare(moon);P.start(moon);
assert.equal(P.arrows(moon,P.LINES[0].features[0])[0].ok,true);
const mf=P.LINES[0].features[4];moon.run.y=mf.y-45;moon.run.x=mf.x;moon.run.speed=48;
for(let i=0;i<1000&&moon.mode!=='trick';i++){if(moon.mode==='ride'&&moon.run.feature&&!moon.run.courseJumpArmed)tap(moon,'a');P.tick(moon,.02);}
assert.equal(moon.mode,'trick');tap(moon,'up');for(let i=0;i<1000&&moon.mode!=='land';i++){if(moon.mode==='ride'&&moon.run.feature&&!moon.run.courseJumpArmed)tap(moon,'a');P.tick(moon,.02);}assert.equal(moon.mode,'land');assert.equal(moon.run.move.id,'fullmoon');
const mw=P.landingWindow(moon),heights=[];while(moon.run.stage<mw.duration*(mw.from+mw.to)/2){heights.push([P.courseLift(moon),P.moonAirProgress(moon)]);P.tick(moon,.005)}
const peak=heights.reduce((a,b)=>a[0]>b[0]?a:b);assert.ok(Math.abs(peak[1]-.5)<.08,'moon shows at actual flight peak');tap(moon,'b');assert.equal(moon.run.cleanMoves[0].id,'fullmoon');assert.equal(moon.run.health,5);
console.log('PASS Full Moon is secret, selectable on any actual jump, real flight apex phase and clean landing');

function tutorialRun(){const q=P.create(9,['ollie']);q.story=true;q.storySport='snowboard';q.allowed=['ollie'];q.preferredSlots=['ollie',null,null,null];q.bunnyHopLesson=true;P.chooseLine(q,0);P.prepare(q);P.start(q);const f=P.LINES[0].features[0];q.run.y=f.y-45;q.run.x=f.x;q.run.speed=0;for(let i=0;i<1000&&q.mode!=='trick';i++){if(q.mode==='ride'&&q.run.feature&&!q.run.courseJumpArmed)tap(q,'a');P.tick(q,.01)}assert.equal(q.mode,'trick');assert.ok(q.run.tutorialAirborne&&q.run.y>f.y+8);assert.ok(P.courseLift(q)>P.courseGround(q));const before=q.run.stage;for(let i=0;i<50;i++)P.tick(q,.02);assert.equal(q.run.stage,before);return q}
const bunny=tutorialRun();tap(bunny,'up');assert.equal(bunny.mode,'land');assert.equal(bunny.run.move.id,'ollie');tap(bunny,'b');assert.equal(bunny.run.falls,1);
const retryBunny=tutorialRun();tap(retryBunny,'up');const bw=P.landingWindow(retryBunny);while(retryBunny.run.stage<bw.duration*(bw.from+bw.to)/2)P.tick(retryBunny,.005);tap(retryBunny,'b');assert.equal(retryBunny.run.tricks.ollie,1);assert.equal(retryBunny.run.cleanMoves[0].id,'ollie');assert.equal(P.find('ollie').name,'Ollie');
console.log('PASS lesson-only real airborne Bunny Hop picker, paused selection, early B fails and retry clean B lands actual Ollie; global trick name unchanged');

const miss=P.create(12,['ollie']);miss.story=true;miss.storySport='snowboard';miss.allowed=['ollie'];miss.preferredSlots=['ollie',null,null,null];P.prepare(miss);P.start(miss);const first=P.LINES[0].features[0];miss.run.x=first.x;for(let i=0;i<3000&&miss.run.y<P.courseLate(miss.run,first)+2;i++){assert.equal(miss.mode,'ride','no A means no launch/picker');P.tick(miss,.02)}assert.equal(miss.run.health,5);assert.equal(miss.run.missed,1);tap(miss,'up');for(let i=0;i<80&&miss.run.hop;i++)P.tick(miss,.02);assert.ok(miss.run.y<first.y-4);assert.ok(!miss.run.used.has(first.id));
for(let i=0;i<3000&&miss.mode!=='trick';i++){miss.run.x=first.x;if(miss.mode==='ride'&&miss.run.feature&&!miss.run.courseJumpArmed)tap(miss,'a');P.tick(miss,.02)}assert.equal(miss.mode,'trick');assert.ok(miss.run.tutorialAirborne&&P.courseLift(miss)>P.courseGround(miss));assert.equal(miss.run.move,null);tap(miss,'a');assert.equal(miss.mode,'trick','A does not choose the airborne trick');tap(miss,'up');assert.equal(miss.mode,'land');assert.equal(miss.run.move.id,'ollie');
for(let i=0;i<fs.length-1;i++)assert.ok((fs[i+1].y-fs[i].y-fs[i].fly)/P.COURSE.boost>2.8,'room between even boosted jumps');assert.ok(P.COURSE.ride>P.COURSE.hike/2&&P.COURSE.boost>P.COURSE.ride);
console.log('PASS missing A safely passes, uphill retry, actual airborne picker, no A auto-pick, and wider landing separation at boosted speed.');

function lipRun(boost=false){const q=P.create(77,['ollie']);q.story=true;q.storySport='snowboard';q.allowed=['ollie'];q.preferredSlots=['ollie',null,null,null];P.prepare(q);P.start(q);const f=P.LINES[0].features[0];q.run.y=f.y-40;q.run.x=f.x;q.run.speed=boost?P.COURSE.boost:P.COURSE.ride;if(boost)P.input(q,'b',true);return{q,f}}
for(const boost of [false,true]){
 const {q,f}=lipRun(boost),lip=P.COURSE.shape(f).lip;assert.equal(P.courseLip(f),lip);
 // A before the painted lip merely arms; boots remain grounded until they reach it.
 while(q.run.y<lip-2)P.tick(q,.005);tap(q,'a');assert.equal(q.mode,'ride');assert.equal(P.courseLift(q),P.courseGround(q));while(q.mode==='ride')P.tick(q,.005);assert.equal(q.mode,'land');assert.equal(q.run.y,lip);assert.equal(P.courseLift(q),P.courseGround(q));
 const late=lipRun(boost);while(late.q.run.y<lip+8)P.tick(late.q,.005);assert.equal(late.q.mode,'ride');const y=late.q.run.y;tap(late.q,'a');assert.equal(late.q.mode,'land');assert.equal(late.q.run.y,y,'late press never snaps backwards');assert.equal(P.courseLift(late.q),P.courseGround(late.q));while(late.q.mode!=='trick')P.tick(late.q,.005);assert.ok(late.q.run.y>y);assert.ok(P.courseLift(late.q)>P.courseGround(late.q));tap(late.q,'up');const w=P.landingWindow(late.q);while(late.q.run.stage<w.duration*(w.from+w.to)/2)P.tick(late.q,.005);tap(late.q,'b');assert.equal(late.q.run.cleanMoves[0].id,'ollie');
}
console.log('PASS A at painted ramp lip and +8 world-unit grace at normal and boosted speed, no premature flight or rewind, actual airborne pick and clean landing.');

// Releasing B on a real boost, then tapping A with the same thumb, is a
// natural transition. Exercise actual input rather than assigning speed.
for(const gap of [.016,.12,.22]){
 const q=P.create(88,['ollie']);q.story=true;q.storySport='snowboard';q.allowed=['ollie'];q.preferredSlots=['ollie',null,null,null];P.prepare(q);P.start(q);
 const f=P.LINES[0].features[0],lip=P.courseLip(f);q.run.x=f.x;
 P.input(q,'b',true);
 while(q.run.y<lip-18)P.tick(q,.005);
 assert.ok(q.run.speed>=P.COURSE.boost-.1);
 const boosted=q.run.speed;P.input(q,'b',false);
 for(let t=0;t<gap;t+=.005)P.tick(q,.005);
 tap(q,'a');assert.ok(q.run.courseJumpArmed);assert.equal(q.mode,'ride');
 assert.ok(Math.abs(q.run.speed-boosted)<.01,'boost momentum preserved during thumb switch');
 while(q.mode==='ride')P.tick(q,.005);
 assert.equal(q.mode,'land');assert.ok(Math.abs(q.run.courseLaunchSpeed-boosted)<.01);
 const y=q.run.y;P.tick(q,.005);assert.ok(Math.abs((q.run.y-y)/.005-boosted)<2,'first airborne frame maintains true approach speed');
 while(q.mode!=='trick')P.tick(q,.005);
 const at=q.run.y;tap(q,'up');P.tick(q,.005);assert.ok(q.run.y>at&&q.run.y-at<1,'picker resumes without snap');
 const w=P.landingWindow(q);while(q.run.stage<w.duration*(w.from+w.to)/2)P.tick(q,.005);
 tap(q,'b');assert.equal(q.run.cleanMoves[0].id,'ollie');assert.equal(q.run.health,5);
}
const coast=lipRun(true).q;P.input(coast,'b',false);for(let i=0;i<80;i++)P.tick(coast,.005);assert.ok(coast.run.speed<P.COURSE.boost,'ordinary release still returns to regular speed');
console.log('PASS genuine B-release to A-press at 16/120/220 ms, unchanged takeoff velocity, smooth flight, picker continuity, clean touchdown, ordinary coasting');

// Regular park: countdown is visible immediately and counts independently of
// the approved landing arc, pauses with MENU, and times out safely without points.
{
 const {q,f}=lipRun(false);while(q.run.y<P.courseLip(f)-2)P.tick(q,.005);tap(q,'a');while(q.mode!=='trick')P.tick(q,.005);
 assert.equal(P.approachSeconds(q),1.5);const pos=q.run.y,stage=q.run.stage;
 for(let i=0;i<10;i++)P.tick(q,.05);assert.ok(Math.abs(P.approachSeconds(q)-1)<1e-8);assert.equal(q.run.y,pos);assert.equal(q.run.stage,stage);
 P.openMenu(q);for(let i=0;i<80;i++)P.tick(q,.05);assert.ok(Math.abs(P.approachSeconds(q)-1)<1e-8);P.openMenu(q);
 for(let i=0;i<21;i++)P.tick(q,.05);assert.equal(q.mode,'land');assert.equal(q.run.pickerExpired,true);assert.equal(q.run.move,null);
 for(let i=0;i<100&&q.mode==='land';i++)P.tick(q,.02);
 assert.equal(q.mode,'ride');assert.equal(q.run.missed,1);assert.equal(q.run.score,0);assert.equal(q.run.health,5);assert.ok(q.run.y>=f.y+f.fly);
}
{
 const q=tutorialRun();assert.equal(q.run.pickerRemaining,null);for(let i=0;i<100;i++)P.tick(q,.05);assert.equal(q.mode,'trick');tap(q,'up');assert.equal(q.mode,'land');
}
console.log('PASS replay picker decision timer, pause/resume, natural unscored timeout landing, lesson still untimed');

// Story-mode menu calls its fourth item "Leave Park", unlike standalone Board or skis.
for(const from of ['prepare','ride']){
 const q=P.create(352,['ollie']);q.story=true;q.storySport='snowboard';q.allowed=['ollie'];P.chooseLine(q,0);tap(q,'a');if(from==='ride')tap(q,'b');assert.equal(q.mode,from);
 P.openMenu(q);tap(q,'up');assert.equal(q.menuIndex,3);tap(q,'a');assert.equal(q.mode,'exited');assert.equal(q.exitReason,'leave');
}
const lab=P.create(352,['ollie']);P.chooseLine(lab,0);tap(lab,'a');P.openMenu(lab);tap(lab,'up');tap(lab,'a');assert.equal(lab.mode,'select');assert.equal(lab.exitReason,null);
console.log('PASS Baby Park story Leave Park exits from prepare and ride; standalone still returns to board/skis.');
