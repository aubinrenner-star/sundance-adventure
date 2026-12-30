const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../dist/assets/trick-motion.js'),P=require('../dist/pipeline/engine.js'),K=require('../dist/terrain-park/park-engine.js');
for(const [id,n] of [['back360',1],['spin2160',6],['helicopter',1],['front180',.5]]){
 let previous=M.phase(id,0).mirror,changes=0;
 for(let i=1;i<=600;i++){const f=M.phase(id,i/600);if(f.mirror!==previous)changes++;previous=f.mirror;assert.ok(f.width>=.34&&f.width<=1)}
 assert.equal(changes,n*2);assert.equal(M.phase(id,1).landing,true);
 assert.equal(M.phase(id,1).angle/(2*Math.PI),n);
 const file=fs.readFileSync('dist/downhill/assets/'+id+'.png');assert.equal(file.readUInt32BE(16),80);assert.equal(file.readUInt32BE(20),80);
 let ps=P.create(['ollie','indy','nosepress',id],10);P.start(ps);ps.x=-.96;ps.speed=50;P.input(ps,'left',true);for(let i=0;i<100&&!ps.air;i++)P.tick(ps,.01);P.input(ps,'left',false);assert.ok(ps.air);const q=ps.air;const key=P.trickDirections[q.order.indexOf(id)];P.input(ps,key,true);P.input(ps,key,false);assert.equal(q.trick,id);assert.ok(q.landTo>q.landFrom);assert.ok(q.spinEnd>q.chosenAt);
 while(q.t<q.duration*(q.landFrom+q.landTo)/2)P.tick(ps,.001);P.input(ps,'b',true);P.input(ps,'b',false);assert.equal(q.land,'perfect');
 while(ps.air)P.tick(ps,.01);assert.equal(ps.landCounts[id],1);
 const pk=K.create(12,['ollie','indy','nosepress',id]);K.chooseLine(pk,id==='spin2160'?2:0);K.prepare(pk);assert.equal(pk.slots.length,4);K.start(pk);assert.equal(pk.mode,'ride');pk.run.feature=K.LINES[pk.line].features.find(x=>x.type==='jump');pk.run.move=K.TRICKS.find(t=>t.id===id);pk.mode='land';const w=K.landingWindow(pk);pk.run.stage=w.duration*(w.from+w.to)/2;assert.equal(K.land(pk),true);assert.ok(pk.run.passes>=1);
}
assert.equal(M.tripodPhase(.05),'ollie');assert.equal(M.tripodPhase(.5),'tripod');assert.equal(M.tripodPhase(.99),'downhill');
console.log('PASS 360 single yaw, 2160 six yaw turns, approved native frames, Tripod plant/recover, actual Pipeline and Park input/timed landings.');
// Both rotations wait until lip; progression is real engine position, not a stationary pose.
// All three line layouts have room for the complete landing without crossing next feature.
for(let line=0;line<3;line++)for(const id of ['back360','spin2160','helicopter','front180']){
 const s=K.create(99,['ollie','indy','nosepress',id]);K.chooseLine(s,line);K.prepare(s);K.start(s);
 const f=K.LINES[line].features.find(f=>f.type==='jump');s.run.feature=f;s.run.x=f.x;s.run.y=f.y-4;s.run.move=K.TRICKS.find(t=>t.id===id);s.mode='land';const w=K.landingWindow(s);
 K.tick(s,.05);assert.ok(s.run.y>f.y-4);assert.equal(K.spinProgress(s),0);
 while(s.run.stage<w.duration*K.JUMP_LIP)K.tick(s,.01);assert.ok(s.run.y>=f.y+8);assert.ok(K.spinProgress(s)<.05);
 while(s.run.stage<w.duration*w.from)K.tick(s,.01);assert.equal(K.spinProgress(s),1);assert.ok(s.run.y>f.y+8);
 assert.ok(K.land(s));assert.equal(s.run.tricks[id],1);assert.equal(s.run.falls,0);
}
for(let line=0;line<3;line++){const s=K.create(1,['nosepress']);K.chooseLine(s,line);K.prepare(s);K.start(s);const f=K.LINES[line].features.find(f=>f.type==='box'||f.type==='rail');s.run.feature=f;s.run.move=K.BASIC;s.run.y=f.y+15;s.mode='land';K.tick(s,.05);assert.ok(s.run.y>f.y+15)}
console.log('PASS jump lip before spin, rotations complete before green, real forward landing and rail/box dismount progression.');

// Current approved rule: a learned, equipped trick works on any real feature.
// Preserve the historical rotation timing coverage above, and exercise the
// unrestricted 2160 picker separately from the flat-snow and learned gates.
const tap=(E,s,k)=>{E.input(s,k,true);E.input(s,k,false)};
let eligible=0,jumps=0;
for(const sport of ['snowboard','ski'])for(let line=0;line<3;line++){
 for(const f of K.LINES[line].features){
  const s=K.create(12,['spin2160']);s.ski=sport==='ski';K.chooseLine(s,line);K.prepare(s);K.start(s);assert.equal(s.mode,'ride');
  assert.ok(K.arrows(s,null).every(a=>!a.ok),'no trick on flat snow');
  const locked=K.create(12,[]);K.chooseLine(locked,line);K.prepare(locked);locked.slots[0]='spin2160';assert.equal(K.arrows(locked,f)[0].ok,false);assert.equal(K.start(locked),false);
  s.run.feature=f;assert.equal(K.choices(s)[0].id,'spin2160');eligible++;
  // Separate jump motion from rail balance; the full feature picker is checked above.
  if(f.type!=='jump')continue;
  s.run.feature=null;s.run.x=f.x;s.run.y=f.y-35;s.run.speed=23;
  for(const prior of K.LINES[line].features)if(prior.y<f.y)s.run.used.add(prior.id);
  K.tick(s,.025);tap(K,s,'a');assert.equal(s.mode,'trick',[sport,line,f.id]);assert.equal(K.choices(s)[0].id,'spin2160');tap(K,s,'up');assert.equal(s.run.move.id,'spin2160');
  for(let i=0;i<1000&&['ride','takeoff','balance'].includes(s.mode);i++){
   if(s.mode==='balance'){s.held.clear();if(s.run.balance>.035)s.held.add('left');else if(s.run.balance<-.035)s.held.add('right')}
   K.tick(s,.01);
  }
  assert.equal(s.mode,'land',[sport,line,f.id]);const w=K.landingWindow(s);assert.ok(w.duration>=2.5);
  while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)K.tick(s,.005);
  tap(K,s,'b');assert.equal(s.run.tricks.spin2160,1);assert.equal(s.run.falls,0);assert.equal(s.run.health,5);tap(K,s,'b');assert.equal(s.run.tricks.spin2160,1);jumps++;
 }
}
let pipeCases=0;
for(const sport of ['snowboard','ski'])for(const [speed,wall] of [[32,1],[50,-1]]){
 const s=P.create(['ollie','front180','nosepress','spin2160'],44);s.sport=sport;s.learned=[...s.slots];P.start(s);s.speed=speed;s.x=wall*.9;P.input(s,wall>0?'right':'left',true);
 for(let i=0;i<1000&&!s.air;i++)P.tick(s,.001);P.input(s,wall>0?'right':'left',false);assert.ok(s.air);const q=s.air,slot=q.order.indexOf('spin2160');assert.ok(q.usable[slot]);assert.ok(q.order.includes('ollie'));tap(P,s,P.trickDirections[slot]);assert.equal(q.trick,'spin2160');assert.ok(q.spinEnd-q.chosenAt>=1.9-1e-8);
 while(q.t<q.duration*(q.landFrom+q.landTo)/2)P.tick(s,.001);tap(P,s,'b');assert.equal(q.land,'perfect');while(s.air)P.tick(s,.01);assert.equal(s.landCounts.spin2160,1);assert.equal(s.health,5);
 const locked=P.create(['spin2160'],44);locked.learned=[];locked.slotCount=1;P.start(locked);assert.equal(locked.phase,'intro');pipeCases++;
}
console.log(`PASS learned 2160 on ${eligible} Park sport/feature selections, ${jumps} complete jump landings and ${pipeCases} low/high Pipeline wall launches; flat snow, unlearned slots and duplicate scoring remain blocked.`);
