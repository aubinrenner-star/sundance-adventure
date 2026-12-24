const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../dist/avalanche-lab/engine.js');
function step(s,t){for(let i=0;i<Math.round(t*60);i++)E.tick(s,1/60)}
function start(seed){let s=E.create(seed);E.start(s);step(s,3);assert.equal(s.phase,'play');return s}
function nextState(seed,section){let s=start(seed);if(section>1){s.section=section-1;s.phase='between';s.between=1.14;E.tick(s,.04)}return s}
let counts=[new Set(),new Set(),new Set()],types=new Set(),allX=new Set();
for(let seed=1;seed<=100;seed++)for(let stage=1;stage<=3;stage++){
 const s=nextState(seed,stage),o=s.course.debris;counts[stage-1].add(o.length);
 for(const d of o){types.add(d.kind);allX.add(d.x)}
 const hurdles=o.filter(d=>d.hop);assert.equal(hurdles.length,[4,5,6][stage-1]);
 assert.ok(hurdles[0].y<55&&hurdles.at(-1).y>310);
 for(let i=1;i<hurdles.length;i++)assert.ok(hurdles[i].y-hurdles[i-1].y>41);
 for(let y=0;y<=E.END;y++){const x=E.lineAt(s.course.route,y);if(!hurdles.some(h=>Math.abs(h.y-y)<h.ry&&Math.abs(h.x-x)<h.r))assert.ok(E.safeAt(s,x,y),'blocked corridor '+seed+'/'+stage+'/'+y)}
 for(let i=1;i<o.length;i++)assert.ok(o[i].y>o[i-1].y);
 assert.ok(o.every(d=>Number.isFinite(d.x)&&d.x>=10&&d.x<=150));
 assert.ok(!('patches'in s.course));
}
assert.ok(Math.max(...counts[0])<Math.min(...counts[1])&&Math.max(...counts[1])<Math.min(...counts[2]));
assert.ok(allX.size>6500);
assert.deepEqual([...types].sort(),['deer','drift','grass','ice','log','rock','stump','turkey']);
for(const a of ['log','rock','drift','snow-stump','deer','turkey'])assert.equal(fs.readFileSync(path.join(__dirname,'../dist/carve-runner/assets',a+'.png')).subarray(1,4).toString(),'PNG');
let s=start(10),o=s.course.debris.find(d=>d.kind==='rock');s.x=o.x;s.y=o.y-12.6;const before=s.hearts;E.input(s,'a',true);E.input(s,'a',false);step(s,.64);assert.equal(s.hearts,before);assert.equal(s.lastLanding,'snow');
s=start(10);o=s.course.debris.find(d=>d.kind==='rock');s.x=o.x;s.y=o.y-12.6;step(s,.33);assert.equal(s.hearts,2);
s=start(7);let gap=s.y-s.wall;step(s,.35);assert.ok(s.y>10&&s.y-s.wall<=gap+1);E.pause(s);let t=s.time;step(s,1);assert.equal(t,s.time);E.pause(s);
let won=0,mean=0;
for(let seed=1;seed<=40;seed++){
 s=start(seed);
 for(let i=0;i<3000&&['play','between'].includes(s.phase);i++){
  if(s.phase==='play'){const target=E.lineAt(s.course.route,s.y+s.speed*.12),delta=target-s.x-s.vx*.085;E.input(s,'left',delta<-1.8);E.input(s,'right',delta>1.8);E.input(s,'down',s.y-s.wall<16);if(E.jumpCue(s)){E.input(s,'a',true);E.input(s,'a',false);}}
  E.tick(s,1/60)
 }
 if(s.result?.won){won++;mean+=s.total}
}
assert.equal(won,40);
console.log('PASS 300 seeded courses, natural continuous scatter and progressively increasing counts '+counts.map(x=>[...x].sort((a,b)=>a-b).join('-')).join(' / ')+', all eight obstacle types and six approved Carve Runner PNGs, full safe corridor except jump-priority hurdles, jumping vs ground collision, wall pacing/pause, '+won+'/40 full input-driven races ('+(mean/won).toFixed(1)+'s average)');
