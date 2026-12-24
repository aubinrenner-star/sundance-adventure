const assert=require('node:assert/strict'),P=require('../dist/snowcat-territory/engine.js');
let s=P.create(5);P.start(s);assert.ok(P.percent(s)>0);const beginning=P.percent(s);for(let i=0;i<6;i++)assert.ok(P.move(s,'up'));for(let i=0;i<2;i++)P.move(s,'left');for(let i=0;i<6;i++)P.move(s,'down');assert.equal(s.trail.size,0);assert.ok(P.percent(s)>=beginning+8);assert.equal(s.grid[P.key(1,7)],1);s.grid[P.key(1,4)]=1;s.skiers[0]={x:1,y:3,dir:1};P.skierStep(s,s.skiers[0]);assert.equal(s.grid[P.key(1,4)],0);P.start(s);for(let i=0;i<4;i++)P.move(s,'up');let k=[...s.trail][0];assert.ok(k!==undefined);s.skiers[0]={x:k%P.W,y:Math.floor(k/P.W)-1,dir:0};P.skierStep(s,s.skiers[0]);assert.equal(s.trail.size,0);assert.equal(s.cut,1);assert.deepEqual(s.p,s.safe);P.input(s,'menu',true);assert.equal(s.phase,'pause');let t=s.time;P.tick(s,.05);assert.equal(s.time,t);P.input(s,'menu',false);P.input(s,'menu',true);assert.equal(s.phase,'play');s.time=P.LIMIT;P.tick(s,.05);assert.equal(s.phase,'result');console.log('PASS real enclosed flood capture, skiers erase finished cells or cut unfinished lines, restart-safe position, pause/time limit');

// Both rider sports enter all four edges, and make real first in-bounds contact.
s=P.create(13);P.start(s,'hard');const entrants=[];
for(let i=0;i<8;i++){const rider=P.spawnRider(s);const side=rider.side,kind=rider.kind;P.skierStep(s,rider);assert.ok(rider.x>=0&&rider.x<P.W&&rider.y>=0&&rider.y<P.H);assert.equal(side==='left'?rider.x:side==='right'?rider.x:side==='top'?rider.y:rider.y,{left:0,right:P.W-1,top:0,bottom:P.H-1}[side]);entrants.push(side+':'+kind);}
assert.equal(new Set(entrants).size,8);console.log('PASS both skiers and snowboarders enter every edge, including left');
const press=(s,k)=>{P.input(s,k,true);P.input(s,k,false)};
const paths=[
[['right',6],['up',9],['left',6],['down',9],['up',10],['left',2],['down',10],['right',2]],
[['right',6],['up',6],['left',6],['down',6],['right',8],['up',10],['left',8],['down',10],['up',4],['left',2],['down',4],['right',2]],
[['right',6],['up',3],['left',6],['down',3],['right',6],['up',10],['left',6],['down',10],['right',8],['up',10],['left',8],['down',10],['right',10],['up',10],['left',10],['down',10],['right',10],['down',2],['left',10],['up',2],['up',11],['right',10],['down',11],['left',10]]
];
for(let i=0;i<P.LEVELS.length;i++){
 s=P.create(7);for(let j=0;j<i;j++)press(s,'down');assert.equal(s.menu,i);press(s,'a');const d=P.LEVELS[i];assert.equal(s.difficulty,d.id);assert.equal(s.goal,d.goal);assert.equal(s.skiers.length,d.traffic);assert.equal(s.sunDollar,0);
 for(const [dir,n] of paths[i]){P.input(s,dir,true);for(let j=0;j<n*3&&s.phase==='play';j++)P.tick(s,.05);P.input(s,dir,false)}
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
