const assert=require('node:assert/strict'),E=require('../dist/avalanche-lab/engine.js');
function step(s,t){for(let i=0;i<Math.round(t*60);i++)E.tick(s,1/60)}
function start(seed){let s=E.create(seed);E.start(s);step(s,3);return s}
let s=start(7);assert.equal(s.phase,'play');assert.ok(s.course.debris.length>8);assert.ok(!('patches'in s.course));let y=s.y,gap=s.y-s.wall;step(s,.35);assert.ok(s.y>y+10);assert.ok(s.y-s.wall<=gap+1);
let x=s.x;E.input(s,'left',true);step(s,.18);E.input(s,'left',false);assert.ok(s.x<x-5);E.pause(s);let t=s.time;step(s,1);assert.equal(t,s.time);E.pause(s);assert.equal(s.phase,'play');
s=start(8);let o=s.course.debris[0];s.x=o.x;s.y=o.y-12.6;E.input(s,'a',true);E.input(s,'a',false);step(s,.64);assert.equal(s.hearts,3);assert.equal(s.lastLanding,'snow');
s=start(8);o=s.course.debris[0];s.x=o.x;s.y=o.y-12.6;step(s,.33);assert.equal(s.hearts,2);
s=start(7);s.x=9;E.input(s,'up',true);step(s,4);assert.equal(s.phase,'rescue');assert.match(s.result.reason,/whiteout/);step(s,3);assert.equal(s.phase,'result');E.input(s,'a',true);E.input(s,'a',false);assert.equal(s.phase,'intro');
const types=new Set(),counts=[[],[],[]]; let wins=0,times=0,fail=[];
function pilot(s){
 let near=s.course.debris.filter(o=>o.y>=s.y-7&&o.y<s.y+48),target=s.x;
 if(near.length){let best=Infinity;for(let x=11;x<=149;x+=2){let cost=Math.abs(x-s.x)*.1+Math.abs(x-80)*.006;for(let o of near){let travel=Math.max(0,(o.y-s.y)/s.speed)*96;if(Math.abs(x-o.x)<o.r+3)cost+=100;else if(Math.abs(x-s.x)>travel+3)cost+=14;}if(cost<best){best=cost;target=x}}}
 let dir=target-s.x-s.vx*.09;E.input(s,'left',dir<-2);E.input(s,'right',dir>2);
 if(!s.hop&&s.recover===0&&near.some(o=>o.y-s.y>3&&o.y-s.y<16&&Math.abs(o.x-s.x)<o.r+4)&&E.safeAt(s,s.x+s.vx*.15,s.y+s.speed*E.HOP,s.time+E.HOP)){E.input(s,'a',true);E.input(s,'a',false)}
 // Briefly boost when the avalanche is approaching; lower average speeds retain reaction time.
 E.input(s,'down',s.y-s.wall<16);
}
for(let seed=1;seed<=40;seed++){s=start(seed);let stage=0;for(let i=0;i<3200&&['play','between'].includes(s.phase);i++){if(s.phase==='play'){if(stage!==s.section){stage=s.section;counts[stage-1].push(s.course.debris.length);for(let o of s.course.debris)types.add(o.kind)}pilot(s)}E.tick(s,1/60)}if(s.result?.won){wins++;times+=s.total}else fail.push([seed,s.result?.reason,s.section,s.lastHazard])}
console.log('PASS basic snow ride, obstacle collision vs airborne crossing, steering, pause, creeping avalanche, loss/retry; counts '+counts.map(x=>x[0])+'; categories '+[...types].sort().join(', '));
console.log(wins+'/40 seeded full races ('+(times/wins).toFixed(1)+'s mean); failures '+JSON.stringify(fail.slice(0,6)));
assert.ok(wins>=32,'playability '+wins);assert.deepEqual([...types].sort(),['deer','drift','grass','ice','log','rock','stump','turkey']);assert.ok(counts[0][0]<counts[1][0]&&counts[1][0]<counts[2][0]);
