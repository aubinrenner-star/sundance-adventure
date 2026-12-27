const assert=require('node:assert/strict');
require('../dist/terrain-park/baby-park-course.js');const P=require('../dist/terrain-park/baby-park-engine.js');
const tap=(s,k)=>{P.input(s,k,true);P.input(s,k,false)},s=P.create(1,['ollie','quadcork1800grab','laidoutwildcat']);
s.story=true;s.storySport='snowboard';s.allowed=['ollie','quadcork1800grab','laidoutwildcat'];s.preferredSlots=['quadcork1800grab','laidoutwildcat','ollie',null];
P.chooseLine(s,1);assert.equal(s.line,0);tap(s,'a');assert.equal(s.mode,'prepare');assert.deepEqual(s.slots,s.preferredSlots);tap(s,'b');assert.equal(s.mode,'ride');
const fs=P.LINES[0].features;
for(const f of fs){
 let guard=5000;while(s.mode!=='trick'&&s.mode==='ride'&&guard--){s.run.x=f.x;P.tick(s,.02)}
 assert.equal(s.mode,'trick');const k=f.id===2?'up':f.id===3?'left':'right';tap(s,k);
 while(s.mode!=='land'&&guard--){s.run.x=f.x;P.tick(s,.02)}assert.equal(s.mode,'land');const w=P.landingWindow(s);
 while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);tap(s,'b');assert.equal(s.mode,'ride');
}
for(let i=0;i<4000&&s.mode==='ride';i++)P.tick(s,.02);
assert.equal(s.mode,'results');assert.equal(s.run.result.clean,5);assert.equal(s.run.result.passes,5);assert.equal(s.run.result.coins,0);assert.equal(s.recordCoins,0);assert.deepEqual(s.run.result.cleanMoves.filter(m=>m.id!=='ollie'),[{id:'quadcork1800grab',featureId:2},{id:'laidoutwildcat',featureId:3}]);tap(s,'a');assert.equal(s.mode,'exited');assert.equal(s.exitReason,'continue');
const practice=P.create(1,['ollie']);practice.story=true;practice.storySport='snowboard';practice.allowed=['ollie'];tap(practice,'a');assert.deepEqual(practice.available.map(m=>m.id),['ollie']);
console.log('PASS Baby Park real engine auto-launch, five clean landings, two lesson moves on large jumps, no payout, story sport and practice gate, return.');

const front=P.create(1,['ollie','front180']);front.story=true;front.storySport='snowboard';front.allowed=['ollie','front180'];front.preferredSlots=['front180','ollie',null,null];P.chooseLine(front,0);tap(front,'a');assert.ok(front.available.some(x=>x.id==='front180'));tap(front,'b');const f=P.LINES[0].features[0];for(let i=0;i<1000&&front.mode==='ride';i++){front.run.x=f.x;P.tick(front,.02)}assert.equal(front.mode,'trick');assert.equal(P.choices(front)[0].id,'front180');tap(front,'up');for(let i=0;i<1000&&front.mode!=='land';i++)P.tick(front,.02);assert.equal(front.mode,'land');assert.equal(front.run.move.id,'front180');const w=P.landingWindow(front);while(front.run.stage<w.duration*(w.from+w.to)/2)P.tick(front,.005);tap(front,'b');assert.equal(front.run.passes,1);assert.equal(front.run.cleanMoves[0].id,'front180');console.log('PASS earned Frontside 180 can be selected and landed on first Baby Park jump; no new unlock.');

// Owner requested a slightly slower Quad Cork without changing the Wildcat or other jumps.
for(const feature of P.LINES[0].features.slice(2)){
 const probe=id=>P.landingWindow({run:{feature,move:P.find(id)},gear:{}});
 assert.equal(probe('laidoutwildcat').duration,feature.air);
 assert.equal(probe('front180').duration,feature.air);
 assert.equal(probe('quadcork1800grab').duration,Math.min(1.95,feature.air*1.25));
 assert.ok(probe('quadcork1800grab').from<probe('quadcork1800grab').to);
}
console.log('PASS Quad Cork airtime 25% longer on eligible kicks only; Wildcat and standard tricks unchanged.');
