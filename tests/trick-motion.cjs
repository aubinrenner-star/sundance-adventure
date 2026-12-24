const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../dist/assets/trick-motion.js'),P=require('../dist/pipeline/engine.js'),K=require('../dist/terrain-park/park-engine.js');
for(const [id,n] of [['back360',1],['spin2160',6],['helicopter',1],['front180',.5]]){
 let previous=M.phase(id,0).mirror,changes=0;
 for(let i=1;i<=600;i++){const f=M.phase(id,i/600);if(f.mirror!==previous)changes++;previous=f.mirror;assert.ok(f.width>=.34&&f.width<=1)}
 assert.equal(changes,n*2);assert.equal(M.phase(id,1).landing,true);
 assert.equal(M.phase(id,1).angle/(2*Math.PI),n);
 const file=fs.readFileSync('dist/downhill/assets/'+id+'.png');assert.equal(file.readUInt32BE(16),80);assert.equal(file.readUInt32BE(20),80);
 let ps=P.create(['ollie','nollie','nosepress',id],10);P.start(ps);ps.x=-.96;ps.speed=50;P.input(ps,'left',true);for(let i=0;i<100&&!ps.air;i++)P.tick(ps,.01);P.input(ps,'left',false);assert.ok(ps.air);const q=ps.air;while(q.order[q.cursor]!==id){P.input(ps,'down',true);P.input(ps,'down',false)}P.input(ps,'a',true);P.input(ps,'a',false);assert.equal(q.trick,id);assert.ok(q.landTo>q.landFrom);assert.ok(q.spinEnd>q.chosenAt);
 while(q.t<q.duration*(q.landFrom+q.landTo)/2)P.tick(ps,.001);P.input(ps,'b',true);P.input(ps,'b',false);assert.equal(q.land,'perfect');
 while(ps.air)P.tick(ps,.01);assert.equal(ps.landCounts[id],1);
 const pk=K.create(12,['ollie','nollie','nosepress',id]);K.chooseLine(pk,id==='spin2160'?2:0);K.prepare(pk);assert.equal(pk.slots.length,4);K.start(pk);assert.equal(pk.mode,'ride');pk.run.feature=K.LINES[pk.line].features.find(x=>x.type==='jump');pk.run.move=K.TRICKS.find(t=>t.id===id);pk.mode='land';const w=K.landingWindow(pk);pk.run.stage=w.duration*(w.from+w.to)/2;assert.equal(K.land(pk),true);assert.ok(pk.run.passes>=1);
}
assert.equal(M.tripodPhase(.05),'ollie');assert.equal(M.tripodPhase(.5),'tripod');assert.equal(M.tripodPhase(.99),'downhill');
console.log('PASS 360 single yaw, 2160 six yaw turns, approved native frames, Tripod plant/recover, actual Pipeline and Park input/timed landings.');
// Both rotations wait until lip; progression is real engine position, not a stationary pose.
// All three line layouts have room for the complete landing without crossing next feature.
for(let line=0;line<3;line++)for(const id of ['back360','spin2160','helicopter','front180']){
 const s=K.create(99,['ollie','nollie','nosepress',id]);K.chooseLine(s,line);K.prepare(s);K.start(s);
 const f=K.LINES[line].features.find(f=>f.type==='jump');s.run.feature=f;s.run.x=f.x;s.run.y=f.y-4;s.run.move=K.TRICKS.find(t=>t.id===id);s.mode='land';const w=K.landingWindow(s);
 K.tick(s,.05);assert.ok(s.run.y>f.y-4);assert.equal(K.spinProgress(s),0);
 while(s.run.stage<w.duration*K.JUMP_LIP)K.tick(s,.01);assert.ok(s.run.y>=f.y+8);assert.ok(K.spinProgress(s)<.05);
 while(s.run.stage<w.duration*w.from)K.tick(s,.01);assert.equal(K.spinProgress(s),1);assert.ok(s.run.y>f.y+8);
 assert.ok(K.land(s));assert.equal(s.run.tricks[id],1);assert.equal(s.run.falls,0);
}
for(let line=0;line<3;line++){const s=K.create(1,['nosepress']);K.chooseLine(s,line);K.prepare(s);K.start(s);const f=K.LINES[line].features.find(f=>f.type==='box'||f.type==='rail');s.run.feature=f;s.run.move=K.BASIC;s.run.y=f.y+15;s.mode='land';K.tick(s,.05);assert.ok(s.run.y>f.y+15)}
console.log('PASS jump lip before spin, rotations complete before green, real forward landing and rail/box dismount progression.');

for(let line=0;line<3;line++){
 const s=K.create(12,['ollie','nollie','nosepress','spin2160']);K.chooseLine(s,line);K.prepare(s);K.start(s);for(const f of K.LINES[line].features){s.run.feature=f;assert.equal(K.choices(s).some(x=>x.id==='spin2160'),line===2&&f.type==='jump'&&f.width>=20)}
}
const slow=P.create(['ollie','nollie','nosepress','spin2160'],44);P.start(slow);slow.speed=32;slow.x=.9;P.input(slow,'right',true);for(let i=0;i<100&&!slow.air;i++)P.tick(slow,.001);assert.ok(slow.air);assert.ok(slow.air.order.every(x=>x!=='spin2160'));assert.ok(slow.air.order.includes('ollie'));
console.log('PASS 2160 only on eligible Expert Park big jumps and higher Pipeline airtime; other tricks remain selectable.');
