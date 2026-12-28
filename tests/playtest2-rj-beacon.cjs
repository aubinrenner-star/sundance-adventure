'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),E=require('../dist/rj-rescue/engine.js'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const sourceDir=path.resolve(__dirname,'../dist/rj-rescue'),tick=(s,t)=>{for(let i=0;i<t-1e-9;i+=.025)E.tick(s,.025)};
// Decode the original supplied PNGs before taking native-canvas gameplay
// captures; native Image.src is not necessarily synchronously painted.
(async()=>{
const decodedImages=new Map();
for(const name of ['assets/blake.png','assets/rj-buried.png','../assets/characters/standing/RJ-Standing-No-Skis.png'])decodedImages.set(path.resolve(sourceDir,name),await loadImage(path.resolve(sourceDir,name)));
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
assert.equal(E.BEACON_SECONDS,5);
for(let l=0;l<3;l++){
 const s=E.create(9,l),original={...s.goal};tick(s,12);assert.equal(s.time,0);E.start(s);
 tick(s,4.95);assert.equal(s.moves,0);assert.deepEqual(s.goal,original);
 tick(s,.05);assert.equal(s.moves,1);assert.notDeepEqual(s.goal,original);assert.equal(s.search,5);assert.ok(s.grid[s.goal.y][s.goal.x]>0);
 const next={...s.goal};tick(s,4.95);assert.deepEqual(s.goal,next);tick(s,.05);assert.equal(s.moves,2);assert.notDeepEqual(s.goal,next);
}
console.log('PASS all difficulty levels: intro is not active time, exact five-second relocation and renewed countdown');

let checked=0,max=0;for(let l=0;l<3;l++)for(let seed=1;seed<=80;seed++)for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++){
 const s=E.create(seed,l);E.start(s);s.x=x;s.y=y;s.grid[y][x]=0; // starting-position fixture, never a rescue result
 const old={...s.goal},grid=s.grid.map(row=>[...row]);assert.ok(E.relocate(s));assert.notDeepEqual(s.goal,old);assert.ok(distance(s,s.goal)>=2);assert.equal(s.discovered,false);
 assert.ok(s.targets.every(([xx,yy])=>xx>=0&&xx<E.W&&yy>=0&&yy<E.H));assert.ok(E.target(s,s.goal.x,s.goal.y));assert.ok(s.grid[s.goal.y][s.goal.x]>=E.LEVELS[l].depth);
 const cost=E.approachCost(s,s.goal);assert.ok(cost<=4.45+1e-6,JSON.stringify({seed,l,x,y,cost,goal:s.goal}));max=Math.max(max,cost);
 for(let yy=0;yy<E.H;yy++)for(let xx=0;xx<E.W;xx++)if(xx!==s.goal.x||yy!==s.goal.y)assert.equal(s.grid[yy][xx],grid[yy][xx]);
 checked++;
}
console.log('PASS '+checked+' varied starting positions and seeds; all new centres reachable in <= '+max.toFixed(2)+'s conservative estimated walk/dig time, all other depths retained');

function pathToTarget(s){
 const todo=[{x:s.x,y:s.y,steps:[],cost:0}],seen=new Set();
 while(todo.length){todo.sort((a,b)=>a.cost-b.cost);let p=todo.shift(),key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);
  for(const [dir,[dx,dy]] of Object.entries(E.DIR)){const x=p.x+dx,y=p.y+dy;if(x<0||y<0||x>=E.W||y>=E.H)continue;const steps=p.steps.concat(dir);
   if((s.discovered?E.target(s,x,y):x===s.goal.x&&y===s.goal.y)&&s.grid[y][x]>0)return steps;
   todo.push({x,y,steps,cost:p.cost+1+s.grid[y][x]});
  }
 }
}
function harness(realRider=false){
 const canvas=createCanvas(320,288),events={},messages=[],nodes=new Map(),parent={postMessage:m=>messages.push(m)},win={parent,addEventListener:(k,h)=>events[k]=h};let raf,t=0;
 const el=id=>nodes.get(id)||nodes.set(id,{getContext:()=>canvas.getContext('2d'),classList:{add(){},remove(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}}).get(id);
 const buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
 const doc={hidden:false,getElementById:el,querySelectorAll:()=>buttons,documentElement:{classList:{add(){}}},addEventListener:(k,h)=>events[k]=h};
 const C=vm.createContext({RJRescue:E,SundanceSprites:realRider?undefined:{composite:()=>true,blake:()=>true},document:doc,window:win,location:{search:'?embedded=1',origin:'https://test.invalid'},URLSearchParams,Image:class{constructor(){let im=new Image();return {get complete(){return im.complete},get naturalWidth(){return im.width},get naturalHeight(){return im.height},set src(p){const file=path.resolve(sourceDir,p);if(decodedImages.has(file))im=decodedImages.get(file);else im.src=fs.readFileSync(file)},get image(){return im}}}},performance:{now:()=>t},requestAnimationFrame:f=>raf=f});
 const ctx=canvas.getContext('2d'),original=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>original(im.image||im,...args);el('screen').getContext=()=>ctx;
 vm.runInContext(fs.readFileSync(path.join(sourceDir,'game.js'),'utf8'),C);
 const run=expr=>vm.runInContext(expr,C),advance=ms=>{for(let n=0;n<ms;n+=25){t+=25;raf(t)}},send=(data,src=parent,origin='https://test.invalid')=>events.message({data,source:src,origin});
 const tap=k=>{send({type:'sundance-rj-key',session:'qa',key:k,down:true});send({type:'sundance-rj-key',session:'qa',key:k,down:false})};
 const hide=value=>{doc.hidden=value;events.visibilitychange?.()};
 return {run,advance,el,send,tap,hide,messages,canvas,ctx}
}
let h=harness(true);assert.equal(h.messages[0].type,'sundance-rj-ready');
h.send({type:'sundance-rj-init',session:'qa',equipment:{ski_helmet:true,ski_goggles:true,jacket:true,pants:true}});
h.run('state=E.create(2,1)'); // repeatable generated board, real controller thereafter
h.tap('a');assert.equal(h.run('state.phase'),'dig');assert.match(h.el('hud').textContent,/FIND RJ/);
const visualDir=process.env.RJ_BEACON_VISUAL_DIR;let nearCaptured=false;
const capture=name=>{if(visualDir){fs.mkdirSync(visualDir,{recursive:true});h.run('render()');fs.writeFileSync(path.join(visualDir,name),h.canvas.toBuffer('image/png'))}};
assert.equal(h.run('E.beaconSignal(state).label'),'Weak');capture('RJ-Beacon-Far-Native-Canvas.png');
h.advance(2000);let snap=h.run('JSON.stringify([state.time,state.search,state.moves,state.goal])');
h.tap('menu');h.advance(6000);assert.equal(h.run('JSON.stringify([state.time,state.search,state.moves,state.goal])'),snap);h.tap('b');
h.send({type:'sundance-rj-pause',session:'qa',paused:true});h.advance(6000);assert.equal(h.run('JSON.stringify([state.time,state.search,state.moves,state.goal])'),snap);
h.send({type:'sundance-rj-pause',session:'qa',paused:false});h.hide(true);h.advance(6000);assert.equal(h.run('JSON.stringify([state.time,state.search,state.moves,state.goal])'),snap);h.hide(false);
h.advance(3100);assert.equal(h.run('state.moves'),1);
assert.equal(h.messages.filter(m=>m.type==='sundance-rj-complete').length,0,'no premature rescue from timer');

// Genuine control-driven search, dig and intentional delay after exposure.
let sawExposure=false,slidWhileDigging=false,actions=0;
while(h.run("state.phase==='dig'")){
 const st=h.run('state');
 if(visualDir&&!nearCaptured&&h.run("E.beaconSignal(state).level===3&&Math.floor(state.time*4)%2===0&&!state.discovered")){capture('RJ-Beacon-Near-Native-Canvas.png');nearCaptured=true}
 if(st.discovered&&!sawExposure){
  sawExposure=true;
  assert.ok(h.run('E.remaining(state)')>0);assert.match(h.el('hud').textContent,/DIG RJ OUT.*s$/);
  let old={...st.goal},moves=st.moves,remaining=h.run('E.remaining(state)'),oldDepth=st.grid[old.y][old.x];
  assert.equal(oldDepth,0);assert.equal(h.messages.filter(m=>m.type==='sundance-rj-complete').length,0);
  if(visualDir){capture('RJ-Exposed-Dig-Timer-Native-Canvas.png')}
  // Actually shovel one adjacent snow tile if possible, then wait too long.
  const p=pathToTarget(st);assert.ok(p?.length);h.tap(p[0]);const [dx,dy]=E.DIR[p[0]];
  if(h.run('state.grid[state.y+'+dy+']?.[state.x+'+dx+']')>0)h.tap('a');
  h.advance(Math.ceil(st.search*1000/25)*25+25);
  assert.equal(h.run('state.moves'),moves+1);assert.notDeepEqual(h.run('state.goal'),old);assert.equal(h.run('state.discovered'),false);
  assert.equal(h.run('state.grid['+old.y+']['+old.x+']'),0,'previously exposed centre stays clear');
  assert.equal(h.messages.filter(m=>m.type==='sundance-rj-complete').length,0);
  assert.ok(h.run('state.grid[state.goal.y][state.goal.x]')>0);
  if(visualDir)capture('RJ-Moved-Mid-Dig-Native-Canvas.png');slidWhileDigging=true;continue;
 }
 if(st.stun>0){h.advance(600);continue}
 const p=pathToTarget(st);assert.ok(p?.length);const d=p[0];h.tap(d);const [dx,dy]=E.DIR[d];if(h.run('state.grid[state.y+'+dy+']?.[state.x+'+dx+']')>0)h.tap('a');h.advance(475);assert.ok(++actions<500);
}
assert.ok(sawExposure&&slidWhileDigging);if(visualDir)assert.ok(nearCaptured);assert.equal(h.run('state.phase'),'pop');assert.equal(h.run('E.remaining(state)'),0);assert.equal(h.run('state.discovered'),true);
let finishGoal=h.run('JSON.stringify([state.goal,state.moves,state.search])');h.advance(1800);assert.equal(h.run('state.phase'),'finish');assert.equal(h.run('JSON.stringify([state.goal,state.moves,state.search])'),finishGoal);
h.send({type:'sundance-rj-key',session:'wrong',key:'a',down:true});assert.equal(h.messages.filter(m=>m.type==='sundance-rj-complete').length,0);h.tap('a');h.tap('a');assert.equal(h.messages.filter(m=>m.type==='sundance-rj-complete').length,1);assert.equal(h.messages.at(-1).outcome,'rescued');
console.log('PASS actual embedded controller: menu/host/hidden pause, authentic exposure, slow digging relocation and cleared snow, fast completion, correct-session single genuine receipt');

// Actual controller playback for Easy, Medium and Hard with deliberately quick
// discrete input; no target coordinates, snow depths, progress or timers are injected.
for(let l=0;l<3;l++){
 let q=harness();q.send({type:'sundance-rj-init',session:'qa'});
 q.run('state=E.create(2,'+l+')');q.tap('a');let n=0;
 while(q.run("state.phase==='dig'")){
  const st=q.run('state');if(st.stun>0){q.advance(600);continue}
  const p=pathToTarget(st);assert.ok(p?.length);const d=p[0];q.tap(d);const [dx,dy]=E.DIR[d];
  if(q.run('state.grid[state.y+'+dy+']?.[state.x+'+dx+']')>0)q.tap('a');
  q.advance(150);assert.ok(++n<500);
 }
 assert.equal(q.run('state.phase'),'pop');assert.ok(q.run('state.search')>0,'quick player finishes before the next deadline');assert.equal(q.run('E.remaining(state)'),0);
 if(l===0)assert.equal(q.run('state.moves'),0,'quick Easy run completes before initial relocation');
 q.advance(1800);q.tap('a');assert.equal(q.messages.filter(m=>m.type==='sundance-rj-complete'&&m.outcome==='rescued').length,1);
 console.log('PASS quick authentic '+E.LEVELS[l].name+' controls finish with '+q.run('state.search').toFixed(2)+'s remaining after '+q.run('state.moves')+' relocations');
}

// Exact last-scoop arbitration on every level: held A completes genuine final snow
// at the same tick that would expire the countdown, so rescue wins.
for(let l=0;l<3;l++){
 const s=E.create(2,l);E.start(s);
 for(const [x,y] of s.targets)s.grid[y][x]=0;
 s.discovered=true;s.x=s.goal.x;s.y=s.goal.y;s.grid[s.y][s.x+1]=1;s.grid[s.y][s.x]=0;s.facing='right';
 assert.ok(E.target(s,s.x+1,s.y));s.search=.025;s.digAt=.025;s.held.add('a'); // exact scheduled held-repeat fixture
 E.tick(s,.025);assert.equal(s.phase,'pop');assert.equal(s.moves,0);assert.equal(E.remaining(s),0);
}
console.log('PASS Easy/Medium/Hard exact deadline: legitimate final held shovel scoop wins, relocation stops only on completed rescue');

// Render-only pixel comparison of the existing beacon art at three distances.
// No fixture placement here grants quest state or affects the preceding journey.
h=harness();h.send({type:'sundance-rj-init',session:'qa'});h.run('state=E.create(2,1);E.start(state)');const pixel=()=>h.ctx.getImageData(h.run('(X+state.goal.x*TILE+7)*2'),h.run('(Y+state.goal.y*TILE+7)*2'),1,1).data;
const on=[],off=[],labels=[];const goal=h.run('state.goal');
for(const d of [6,4,2]){
 h.run('state.x='+(goal.x-d)+ ';state.y='+goal.y+';state.time=0;render()');assert.equal(h.run('E.beaconSignal(state).distance'),d);labels.push(h.run('E.beaconSignal(state).label'));on.push(Array.from(pixel()));
 h.run('state.time=.25;render()');off.push(Array.from(pixel()));
}
assert.deepEqual(labels,['Weak','Warm','Strong']);assert.ok(on[0][0]<on[1][0]&&on[1][0]<on[2][0]);assert.ok(off.every((p,i)=>p[0]<on[i][0]));
console.log('PASS native-canvas sampled red intensity: weak/warm/strong rise with proximity; each switches off at same .25s phase');

})().catch(err=>{console.error(err);process.exitCode=1});
