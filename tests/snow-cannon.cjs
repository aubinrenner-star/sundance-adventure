const assert=require('node:assert/strict'),S=require('../dist/snow-cannon/engine.js'),fs=require('node:fs'),vm=require('node:vm');
function fresh(){let s=S.create();S.start(s);return s}
function tick(s,t){for(let i=0;i<t;i+=10)S.tick(s,10)}
let s=fresh();assert.ok(s.patches.length>=21);assert.ok(s.patches.every(p=>p.type==='dirt'&&p.hp===1));assert.ok(S.wavePatches(2).some(p=>p.type==='ice'&&p.hp===2));assert.ok(S.wavePatches(3).some(p=>p.type==='grass'));assert.ok(S.wavePatches(4).some(p=>p.type==='rock'&&p.hp===3));let x=s.x;S.input(s,'left',true);tick(s,200);S.input(s,'left',false);assert.ok(s.x<x);x=s.x;tick(s,100);assert.equal(s.x,x);
S.input(s,'a',true);tick(s,1000);assert.ok(s.shotCount>=6&&s.shotCount<=8);S.input(s,'a',false);let count=s.shotCount;tick(s,500);assert.equal(s.shotCount,count,'release stops new snow');
s=fresh();s.patches=[{id:0,x:140,y:100,w:34,h:21,hp:2,maxHp:2,flash:0}];s.x=157;S.input(s,'a',true);S.input(s,'a',false);tick(s,400);assert.equal(s.patches[0].hp,1);assert.equal(s.cleared,0);assert.equal(s.score,0);assert.ok(s.hitCount===1);assert.ok(s.particles.length>0);
S.input(s,'a',true);S.input(s,'a',false);tick(s,400);assert.equal(s.patches.length,0);assert.equal(s.cleared,1);assert.equal(s.score,70);assert.equal(s.wavesCleared,1);assert.ok(s.flashes.length>0);tick(s,1200);assert.equal(s.wave,2);assert.ok(s.patches.length>0);
s=fresh();s.patches=[{id:0,x:30,y:90,w:34,h:21,hp:1,maxHp:1,flash:0}];s.x=250;S.input(s,'a',true);S.input(s,'a',false);tick(s,1000);assert.equal(s.patches[0].hp,1);assert.equal(s.score,0);assert.equal(s.hitCount,0);
s=fresh();s.patches=[{id:0,x:140,y:85,w:34,h:21,hp:1,maxHp:1,flash:0},{id:1,x:140,y:130,w:34,h:21,hp:1,maxHp:1,flash:0}];s.x=157;S.input(s,'a',true);S.input(s,'a',false);tick(s,400);assert.equal(s.patches.length,1);assert.equal(s.patches[0].id,0,'nearest intersecting patch cleared first');assert.equal(s.hitCount,1);assert.equal(s.score,10);
s=fresh();s.patches=[{id:0,x:10,y:S.LOSS_Y-21-.1,w:34,h:21,hp:1,maxHp:1,flash:0}];tick(s,100);assert.equal(s.phase,'finish');assert.equal(s.score,0);
let r=S.bankRecord(null,0);assert.equal(r.earned,0);r=S.bankRecord(r,50);assert.deepEqual(r,{best:50,demoCoins:0,sunDollars:1,earned:1});r=S.bankRecord(JSON.parse(JSON.stringify(r)),50);assert.equal(r.earned,0);r=S.bankRecord(r,51);assert.equal(r.sunDollars,2);
console.log('PASS physical motion/release, held fire cadence, multi-hit contact whitening, missed shot, closest-hit collision, wave clear, bottom loss and strict record ties.');
let raf,draws=[],events={},nodes=new Map(),store=new Map();let g=new Proxy({}, {get:(o,k)=>o[k]||((...args)=>{if(k==='drawImage')draws.push(args[0].src)}),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>g,classList:{add(){},remove(){},toggle(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)}
let buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));let c=vm.createContext({SnowCannon:S,document:{getElementById:el,querySelectorAll:()=>buttons},window:{addEventListener:(n,h)=>events[n]=h},Image:class{constructor(){this.complete=true;this.naturalWidth=20;this.naturalHeight=39}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/snow-cannon/game.js','utf8'),c);let run=s=>vm.runInContext(s,c),e={pointerId:1,preventDefault(){}};
function press(k){el(k).pointerdown(e);el(k).pointerup(e)}
assert.match(el('overlay').innerHTML,/SNOW CANNON/);press('a');assert.equal(run('state.phase'),'play');el('a').pointerdown(e);for(let i=1;i<=45;i++)raf(i*20);el('a').pointerup(e);assert.ok(run('state.shotCount')>=5);let ct=run('state.shotCount');for(let i=46;i<=65;i++)raf(i*20);assert.equal(run('state.shotCount'),ct);assert.ok(draws.some(d=>d.includes('blake.png')));
el('m').onclick();assert.equal(run('menuOpen'),true);let t=run('state.time');raf(1400);assert.equal(run('state.time'),t);press('b');assert.equal(run('menuOpen'),false);run('state.score=123;state.phase="finish"');raf(1450);assert.match(el('overlay').innerHTML,/SNOW REPORT/);assert.match(el('overlay').innerHTML,/NEW HIGH SCORE!/);assert.match(el('overlay').innerHTML,/alt="Sun Dollar"> \+1/);assert.equal(JSON.parse(store.get('snow-cannon-pivot-record-v1')).sunDollars,1);raf(1470);assert.equal(JSON.parse(store.get('snow-cannon-pivot-record-v1')).sunDollars,1);press('a');assert.equal(run('state.phase'),'play');assert.equal(run('state.score'),0);
assert.match(fs.readFileSync('dist/snow-cannon/index.html','utf8'),/<footer><small>SNOW CANNON<\/small><button id="m">MENU<\/button><small>\/{7}<\/small><\/footer>/);
console.log('PASS original console, A start/hold/release/retry, approved avatar, pause, results and single demo record.');

// Fixed cannon, diagonal contact, frozen between commands, and no unintended pause on focus blur.
let pivot=S.create('pivot');S.start(pivot);pivot.patches=[{id:0,x:55,y:90,w:34,h:21,hp:1,maxHp:1,type:'grass',flash:0}];S.input(pivot,'left',true);tick(pivot,270);S.input(pivot,'left',false);assert.equal(pivot.x,160);assert.ok(pivot.angle<-.5);let angle=pivot.angle;tick(pivot,100);assert.equal(pivot.angle,angle);assert.ok(S.fire(pivot));tick(pivot,800);assert.equal(pivot.cleared,1);
assert.equal(run('state.mode'),'pivot');assert.equal(run('state.x'),160);el('right').pointerdown(e);raf(1500);raf(1550);el('right').pointerup(e);assert.ok(run('state.angle')>0);assert.equal(run('state.x'),160);events.blur();assert.equal(run('menuOpen'),false);
console.log('PASS fixed pivot, diagonal real collision, direction release, and new Sun Dollar record');
// Real max-rate spray, actual pivot motion and swept contacts. Late boards
// repeat four layouts at the same bounded pace. Test each, including a far-tilted start.
function clearWave(w,initialAngle=0){
 const st=S.create('pivot');S.start(st);st.wave=w;st.angle=initialAngle;st.patches=S.wavePatches(w);let key=null,margin=Infinity;S.input(st,'a',true);
 for(let i=0;i<5000&&st.phase==='play'&&st.wave===w;i++){
  const angle=p=>Math.atan2(p.x+p.w/2-160,S.BLAST_Y+12-(p.y+p.h/2));const target=st.patches.slice().sort((a,b)=>b.y-a.y||Math.abs(angle(a)-st.angle)-Math.abs(angle(b)-st.angle))[0];
  if(target){let delta=angle(target)-st.angle,k=Math.abs(delta)>.038?(delta<0?'left':'right'):null;if(k!==key){if(key)S.input(st,key,false);if(k)S.input(st,k,true);key=k}margin=Math.min(margin,S.LOSS_Y-Math.max(...st.patches.map(p=>p.y+p.h)))}
  S.tick(st,10);
 }
 assert.equal(st.wavesCleared,1,'wave '+w+' must be clearable at physical fire/aim speed');assert.ok(margin>0);return {w,margin,time:st.time/1000,shots:st.shotCount};
}
const late=[];for(const w of [1,2,3,4,5,6,7,8,9,10,100,101,102,103])for(const a of [0,-1.43,1.43])late.push(clearWave(w,a));console.log('PASS all finite late-wave layouts (including wave 100+) at max real fire speed; minimum pixels above loss line',Math.min(...late.map(x=>x.margin)).toFixed(1));
let cp=S.create('pivot');S.start(cp);cp.wave=2;cp.score=500;cp.cleared=40;cp.wavesCleared=1;cp.patches=[];S.tick(cp,10);tick(cp,1100);assert.equal(cp.wave,3);assert.equal(cp.checkpoint.wave,3);assert.equal(cp.checkpoint.score,550);const checkpoint=JSON.parse(JSON.stringify(cp.checkpoint));cp.score+=123;cp.patches=[{id:0,x:10,y:S.LOSS_Y-21,w:34,h:21,hp:1,maxHp:1,flash:0}];S.tick(cp,10);assert.equal(cp.phase,'finish');const retry=S.create('pivot',checkpoint);assert.equal(retry.wave,3);assert.equal(retry.score,550);assert.equal(retry.patches.length,S.wavePatches(3).length);
retry.wave=5;retry.wavesCleared=4;retry.score=1200;retry.patches=[];S.start(retry);S.tick(retry,10);tick(retry,1100);assert.equal(retry.checkpoint.wave,6);assert.equal(retry.checkpoint.score,1250);
run('state.wave=2;state.score=500;state.wavesCleared=1;state.patches=[]');for(let i=0;i<60;i++)raf(1600+i*20);assert.equal(run('state.wave'),3);assert.equal(JSON.parse(store.get('snow-cannon-pivot-record-v1-checkpoint')).wave,3);run('state.score=600;state.phase="finish"');raf(2880);assert.match(el('overlay').innerHTML,/Retry wave 3/);press('a');assert.equal(run('state.wave'),3);assert.equal(run('state.score'),550);
console.log('PASS checkpoints at waves 3 and 6, persistent saved baseline, loss and retry restore without duplicating score');
const beforeLeave=store.get('snow-cannon-pivot-record-v1');el('m').onclick();assert.match(el('overlay').innerHTML,/Leave/);press('up');press('a');assert.equal(run('state.phase'),'intro');assert.equal(run('state.wave'),3);assert.equal(store.get('snow-cannon-pivot-record-v1'),beforeLeave);console.log('PASS MENU Leave retains checkpoint without score bank');
// Quest mode uses a fresh course regardless of the standalone checkpoint;
// real held inputs must clear sequential waves without ending, then bank one task only when leaving the report.
const quests=[],questParent={postMessage:(m,o)=>quests.push(m)},questOrigin='https://game.local';
const qwin={addEventListener:(n,h)=>events[n]=h};
c=vm.createContext({SnowCannon:S,document:{getElementById:el,querySelectorAll:()=>buttons},window:qwin,parent:questParent,location:{search:'?quest=no-excuse&session=q1',origin:questOrigin},URLSearchParams,Image:class{constructor(){this.complete=true;this.naturalWidth=20;this.naturalHeight=39}},localStorage:{getItem:k=>store.get(k),setItem:()=>{throw Error('Quest must not write demo storage')}},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/snow-cannon/game.js','utf8'),c);run=s=>vm.runInContext(s,c);
assert.equal(run('state.wave'),1);assert.equal(quests[0].type,'sundance-kelsie-ready');
const qkey=(key,down)=>events.message({source:questParent,origin:questOrigin,data:{type:'sundance-kelsie-key',session:'q1',key,down}});
qkey('a',true);qkey('a',false);qkey('a',true);let prev=null;
for(let i=1;i<=5000&&run('state.wavesCleared')<2;i++){
 const delta=run('(()=>{const target=state.patches.slice().sort((a,b)=>b.y-a.y||Math.abs(Math.atan2(a.x+a.w/2-160,S.BLAST_Y+12-(a.y+a.h/2))-state.angle)-Math.abs(Math.atan2(b.x+b.w/2-160,S.BLAST_Y+12-(b.y+b.h/2))-state.angle))[0];return target?Math.atan2(target.x+target.w/2-160,S.BLAST_Y+12-(target.y+target.h/2))-state.angle:0})()');
 const k=Math.abs(delta)>.038?(delta<0?'left':'right'):null;if(k!==prev){if(prev)qkey(prev,false);if(k)qkey(k,true);prev=k}raf(i*10)
}
assert.equal(run('state.wavesCleared'),2);assert.equal(run('state.phase'),'play');assert.equal(quests.filter(m=>m.result==='won').length,0);
qkey('a',false);if(prev)qkey(prev,false);
for(let i=5001;i<=5110;i++)raf(i*10);
assert.ok(run('state.wave')>=3);assert.equal(quests.length,1,'does not report a win upon wave clearance');
// Pause controls via the embedded parent and resume.
qkey('menu',true);assert.equal(run('menuOpen'),true);qkey('b',true);assert.equal(run('menuOpen'),false);
run('state.wait=0;state.patches=[{id:0,x:10,y:S.LOSS_Y-21,w:34,h:21,hp:1,maxHp:1,flash:0}]');raf(52000);
assert.equal(run('state.phase'),'finish');assert.match(el('overlay').innerHTML,/Trail fixed!/);assert.match(el('overlay').innerHTML,/alt="Sun Dollar"> \+1/);assert.equal(quests.filter(m=>m.result==='won').length,0);
qkey('a',true);qkey('a',false);assert.equal(quests.filter(m=>m.result==='won').length,1);qkey('b',true);raf(60000);assert.equal(quests.filter(m=>m.result==='won').length,1);
// Fresh Snow Stake: premature loss and leave must not credit; successful wave then voluntary leave must credit.
function bootQuest(trail,session){const out=[],p={postMessage:m=>out.push(m)};const w={addEventListener:(n,h)=>events[n]=h};const qc=vm.createContext({SnowCannon:S,document:{getElementById:el,querySelectorAll:()=>buttons},window:w,parent:p,location:{search:'?quest='+trail+'&session='+session,origin:questOrigin},URLSearchParams,Image:class{constructor(){this.complete=true;this.naturalWidth=20;this.naturalHeight=39}},localStorage:{getItem:k=>store.get(k),setItem:()=>{throw Error('Quest must not write demo storage')}},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});vm.runInContext(fs.readFileSync('dist/snow-cannon/game.js','utf8'),qc);return {out,r:s=>vm.runInContext(s,qc),k:(key,down=true)=>events.message({source:p,origin:questOrigin,data:{type:'sundance-kelsie-key',session,key,down}})}}
let q=bootQuest('snow-stake','q2');q.k('a');q.r('state.patches=[{id:0,x:10,y:S.LOSS_Y-21,w:34,h:21,hp:1,maxHp:1,flash:0}]');raf(20);assert.equal(q.r('state.phase'),'finish');assert.match(el('overlay').innerHTML,/No full wave cleared/);q.k('a');assert.equal(q.r('state.phase'),'play');q.r('state.patches=[{id:0,x:10,y:S.LOSS_Y-21,w:34,h:21,hp:1,maxHp:1,flash:0}]');raf(40);q.k('b');assert.equal(q.out.at(-1).result,'quit');
q=bootQuest('snow-stake','q3');q.k('a');q.r('state.patches=[]');raf(20);assert.equal(q.r('state.wavesCleared'),1);q.k('menu');q.k('up');q.k('a');assert.equal(q.out.at(-1).result,'won');assert.equal(q.out.filter(m=>m.result==='won').length,1);
console.log('PASS embedded consecutive waves, pause/resume, post-loss report, retry before first clearance, leave before/after clearance and single credit for each trail');
