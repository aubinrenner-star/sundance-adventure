const assert=require('node:assert/strict'),N=require('../dist/nacho/engine.js');
const DT=.01,EXPECTED_SPEED=256;
for(const [key,sign] of [['left',-1],['right',1]]){
 const s=N.create(12);N.start(s);N.input(s,key,true);for(let i=0;i<25;i++)N.tick(s,DT);
 assert.ok(Math.abs(s.x-(160+sign*EXPECTED_SPEED*.25))<1e-6,key+' movement');
 N.input(s,key,false);let x=s.x,t=s.time;for(let i=0;i<20;i++)N.tick(s,DT);assert.equal(s.x,x);assert.ok(Math.abs(s.time-t-.2)<1e-6,'elapsed game time unchanged');
 N.input(s,key,true);for(let i=0;i<100;i++)N.tick(s,DT);assert.equal(s.x,sign<0?37:283,'walls unchanged');
}
const neutral=N.create(6);N.start(neutral);N.input(neutral,'left',true);N.input(neutral,'right',true);N.tick(neutral,.05);assert.equal(neutral.x,160,'opposite directions neutral');
function catchNext(s){let target=s.caught+1;for(let i=0;i<3000&&s.caught<target;i++){
 if(s.falling){const d=s.falling.x-s.x-N.top(s).x;N.input(s,'left',d<-1.5);N.input(s,'right',d>1.5);assert.equal(s.speed,Math.min(205,82+s.caught*6+s.misses*3),'unchanged fall ramp')}
 N.tick(s,DT);assert.equal(s.misses,0);
 }assert.equal(s.caught,target,'authentic catch using only timed controller input');N.input(s,'left',false);N.input(s,'right',false)}
for(const seed of [1,4,12,98765,0x12345678]){let s=N.create(seed);N.start(s);for(let i=0;i<25;i++)catchNext(s);assert.equal(s.speed,205);assert.equal(s.perfect,25);assert.ok(s.score>25*15);for(let i=1;i<s.layers.length;i++)assert.ok(N.overlap(s.layers[i-1],s.layers[i])>=9);}
// Authentic miss: steer to the opposite wall from each automatically spawned topping, never edit its placement.
for(const seed of [1,4,12,123]){let s=N.create(seed);N.start(s);for(let i=0;i<4000&&s.phase==='ride';i++){
 if(s.falling){const left=s.falling.x>=160;N.input(s,'left',left);N.input(s,'right',!left)}N.tick(s,DT)}assert.equal(s.phase,'finish');assert.equal(s.misses,3);assert.equal(s.caught,0);assert.equal(s.score,0);assert.equal(s.held.size,0);}
console.log('PASS +24.878% exact basket speed, lateral boundaries, input neutral/release, unchanged fall ramp and game time, 125 authentic perfect catches, 12 authentic misses across seeds.');
