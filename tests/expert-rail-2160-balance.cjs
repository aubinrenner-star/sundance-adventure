const assert=require('node:assert/strict');
const K=require('../dist/terrain-park/park-engine.js');
const tap=(s,k)=>{K.input(s,k,true);K.input(s,k,false)};
const steps=[.001,.01,1/60,1/30,.05];
function attempt(id,sport,line,f,step,policy){
 const s=K.create(12,[id]);s.ski=sport==='ski';K.chooseLine(s,line);K.prepare(s);K.start(s);
 assert.equal(s.mode,'ride');s.run.x=f.x;s.run.y=f.y-35;s.run.speed=23;
 for(const prior of K.LINES[line].features)if(prior.y<f.y)s.run.used.add(prior.id);
 K.tick(s,.025);tap(s,'a');assert.equal(s.mode,'trick');tap(s,'up');assert.equal(s.run.move.id,id);
 const side=f.id%2?1:-1,against=side>0?'left':'right';
 let max=0,frames=0,balanced=false,trace=[];
 while(frames++<25000&&['ride','takeoff','balance'].includes(s.mode)&&s.run.falls===0){
  if(s.mode==='balance'){
   balanced=true;
   // A player steers against the visible meter, with modest anticipation.
   const want=policy==='max'||(policy==='steer'&&s.run.balance*side>-.10);
   if(s.held.has(against)!==want)K.input(s,against,want);
   max=Math.max(max,Math.abs(s.run.balance));
   trace.push([s.run.stage,s.run.balance,s.run.unstable]);
  }
  K.tick(s,step);
 }
 assert.ok(balanced,'real approach reaches rail');
 if(s.mode!=='land')return {landed:false,max,trace};
 const w=K.landingWindow(s);while(s.mode==='land'&&s.run.stage<w.duration*(w.from+w.to)/2)K.tick(s,Math.min(step,.005));
 tap(s,'b');assert.equal(s.run.tricks[id],1);assert.equal(s.run.health,5);assert.equal(s.run.falls,0);
 tap(s,'b');assert.equal(s.run.tricks[id],1);
 return {landed:true,max,trace};
}
let cases=0,failures=[],idle=0;
for(const sport of ['snowboard','ski'])for(const id of ['spin2160','quadcork1800grab'])for(const f of K.LINES[2].features.filter(f=>f.type==='rail'))for(const dt of steps){
 const r=attempt(id,sport,2,f,dt,'steer');cases++;
 if(!r.landed)failures.push({sport,id,feature:f.id,dt,peak:r.max});
 const noInput=attempt(id,sport,2,f,dt,'none');assert.equal(noInput.landed,false,'no-input still fails');idle++;
}
console.log(JSON.stringify({cases,landed:cases-failures.length,idleFails:idle,failures}));
assert.deepEqual(failures,[],'both learned advanced tricks are beatable on every Expert rail');
