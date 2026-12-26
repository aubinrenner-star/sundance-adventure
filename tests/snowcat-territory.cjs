const assert=require('node:assert/strict'),P=require('../dist/snowcat-territory/engine.js');
let s=P.create(5);P.start(s);s.skiers=[];assert.equal(P.percent(s),0,'only the square under the cat at the start');
const squares=s.grid.filter(v=>v!==3).length,painted=()=>s.grid.filter(v=>v===1).length;
// Perimeter lap: drive right round the edge. Only the squares driven over count.
const driven=new Set([P.key(s.p.x,s.p.y)]),go=(d,n)=>{for(let i=0;i<n;i++)if(P.move(s,d))driven.add(P.key(s.p.x,s.p.y))};
go('down',1);go('left',2);go('up',11);go('right',14);go('down',11);go('left',14);
assert.equal(painted(),driven.size,'no interior fill');assert.equal(P.percent(s),Math.floor(100*driven.size/squares));assert.ok(P.percent(s)<35);assert.equal(s.grid[P.key(7,5)],0);
const before=painted();go('up',11);go('down',11);assert.equal(painted(),driven.size,'repeat passes never count twice');assert.ok(painted()>=before);
s.skiers=[{side:'top',kind:'skier',dir:1,x:1,y:1,steps:0}];s.p={x:5,y:7};s.grid[P.key(2,3)]=1;P.skierStep(s,s.skiers[0]);P.skierStep(s,s.skiers[0]);assert.equal(s.grid[P.key(2,3)],0,'a carving rider scrubs the square');
s.skiers=[{side:'top',kind:'skier',dir:1,x:5,y:6,steps:0}];P.skierStep(s,s.skiers[0]);assert.equal(s.cut,1,'a rider running into the cat stalls it');assert.ok(s.stepClock<0);
P.input(s,'menu',true);assert.equal(s.phase,'pause');let t=s.time;P.tick(s,.05);assert.equal(s.time,t);P.input(s,'menu',false);P.input(s,'menu',true);assert.equal(s.phase,'play');s.time=s.limit;P.tick(s,.05);assert.equal(s.phase,'result');console.log('PASS unique coverage only, no perimeter fill, riders scrub and stall, pause/time limit');
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
// Drive with held D-pad input toward the nearest untouched square until the round ends.
function drive(s){let cur=null;while(s.phase==='play'){const Q=[[s.p.x,s.p.y,null]],seen=new Set([P.key(s.p.x,s.p.y)]);let next=null;while(Q.length&&!next){const [x,y,f]=Q.shift();for(const [d,[dx,dy]] of Object.entries(DIRS)){const a=x+dx,b=y+dy,i=P.key(a,b);if(a<0||a>=P.W||b<0||b>=P.H||seen.has(i)||s.grid[i]===3)continue;seen.add(i);if(s.grid[i]===0){next=f||d;break}Q.push([a,b,f||d])}}
 if(next&&next!==cur){if(cur)P.input(s,cur,false);P.input(s,next,true);cur=next;s.stepClock=0}P.tick(s,.025)}if(cur)P.input(s,cur,false)}
// Both rider sports enter all four edges, and make real first in-bounds contact.
s=P.create(13);P.start(s,'hard');const entrants=[];
for(let i=0;i<8;i++){const rider=P.spawnRider(s);const side=rider.side,kind=rider.kind;P.skierStep(s,rider);assert.ok(rider.x>=0&&rider.x<P.W&&rider.y>=0&&rider.y<P.H);assert.equal(side==='left'?rider.x:side==='right'?rider.x:side==='top'?rider.y:rider.y,{left:0,right:P.W-1,top:0,bottom:P.H-1}[side]);entrants.push(side+':'+kind);}
assert.equal(new Set(entrants).size,8);console.log('PASS both skiers and snowboarders enter every edge, including left');
const press=(s,k)=>{P.input(s,k,true);P.input(s,k,false)};
for(let i=0;i<P.LEVELS.length;i++){
 s=P.create(7);for(let j=0;j<i;j++)press(s,'down');assert.equal(s.menu,i);press(s,'a');const d=P.LEVELS[i];assert.equal(s.difficulty,d.id);assert.equal(s.goal,d.goal);assert.equal(s.skiers.length,d.traffic);assert.equal(s.sunDollar,0);
 drive(s);
 assert.equal(s.phase,'result');assert.equal(s.won,true);assert.ok(P.percent(s)>=d.goal);assert.equal(s.sunDollar,1);const saved=JSON.stringify({time:s.time,reward:s.sunDollar});for(let j=0;j<100;j++)P.tick(s,.05);assert.equal(JSON.stringify({time:s.time,reward:s.sunDollar}),saved);
 console.log('PASS actual D-pad '+d.label+' win including traffic, '+P.percent(s)+'% in '+Math.floor(s.time)+'s');
 press(s,'a');assert.equal(s.phase,'play');assert.equal(s.difficulty,d.id);assert.equal(s.sunDollar,0);assert.equal(s.won,false);s.time=s.limit;P.tick(s,.05);assert.equal(s.phase,'result');assert.equal(s.sunDollar,0);assert.equal(s.won,false);
 press(s,'down');press(s,'a');assert.equal(s.phase,'intro');assert.equal(s.menu,i);
}
// Test cycling the real live traffic, not just creating riders directly.
s=P.create(31);P.start(s,'easy');const edges=new Set(),types=new Set();for(let i=0;i<1600&&s.phase==='play';i++){P.tick(s,.05);for(const rider of s.skiers)if(rider.x>=0&&rider.y>=0&&rider.x<P.W&&rider.y<P.H){edges.add(rider.side);types.add(rider.kind)}}assert.equal(edges.size,4);assert.equal(types.size,2);
const code=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/snowcat-territory/game.js'),'utf8');assert.match(code,/ALL GROOMED!/);assert.match(code,/alt="Sun Dollar"> \+1/);assert.match(code,/s\.sunDollar&&!REPLAY\?/);assert.match(code,/pad\.onpointermove/);assert.match(code,/\(s\.allowedLevels\|\|P\.LEVELS\)\.map/);assert.match(code,/art\.snowcat\.complete/);assert.doesNotMatch(code,/localStorage/);
console.log('PASS menu, retry and timeout reward state, live all-edge traffic, explicit result reward UI and retained slide D-pad');

s=P.create(8);s.allowedLevels=P.LEVELS.slice(1);press(s,'a');assert.equal(s.difficulty,'medium');
s.time=s.limit;P.tick(s,.05);press(s,'down');press(s,'a');assert.equal(s.phase,'intro');assert.equal(s.menu,0);press(s,'up');assert.equal(s.menu,1);press(s,'a');assert.equal(s.difficulty,'hard');press(s,'menu');press(s,'down');press(s,'down');press(s,'a');assert.equal(s.phase,'intro');assert.equal(s.menu,1);press(s,'down');assert.equal(s.menu,0);
console.log('PASS restricted Snow Stake difficulty menu wraps only Medium/Hard including retry and pause return.');

// Draw both approved crops in all four directions through the actual renderer.
const vm=require('node:vm'), fs=require('node:fs'), draws=[], rotations=[];
const mockCtx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
mockCtx.drawImage=(im,...a)=>{if(im.src.endsWith('overhead-riders-approved.png'))draws.push(a)};
mockCtx.rotate=(a)=>rotations.push(a);
const node={getContext:()=>mockCtx,querySelectorAll:()=>[],classList:{add(){},remove(){}}};
const ctx=vm.createContext({SnowTerritory:P,document:{getElementById:()=>node,querySelector:()=>node,querySelectorAll:()=>[]},Image:class{complete=true;naturalWidth=1086;naturalHeight=1448},performance:{now:()=>0},location:{search:'',origin:'https://game.local'},URLSearchParams,window:{addEventListener(){}},requestAnimationFrame(){}});
vm.runInContext(code.replace('draw();render();requestAnimationFrame(loop)})();','globalThis.qa={s,draw};draw();render();requestAnimationFrame(loop)})();'),ctx);
ctx.qa.s.skiers=['skier','snowboarder'].flatMap((kind,j)=>['top','left','right','bottom'].map((side,i)=>({kind,side,x:i+1,y:j+1})));
ctx.qa.draw();
assert.equal(draws.length,8);assert.equal(new Set(draws.map(a=>a.slice(0,4).join(','))).size,2);
assert.equal(new Set(rotations).size,4);
for(const d of draws){assert.ok(d[0]>=0&&d[1]>=724&&d[0]+d[2]<=1086&&d[1]+d[3]<=1448);assert.ok(d[6]>0&&d[6]<=12&&d[7]>0&&d[7]<=12)}
assert.ok(fs.existsSync('dist/snowcat-territory/assets/overhead-riders-approved.png'));
console.log('PASS approved overhead sprites drawn in both sports and all four orientations');
