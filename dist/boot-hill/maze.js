(function(root){
'use strict';
const W=11,H=41,STAGES=['Marmot Gulch','Roundup','Stampede','Lower Stampede','Ray’s Run'],MAX_LEVEL=STAGES.length,clampLevel=n=>Math.max(1,Math.min(MAX_LEVEL,Math.floor(Number(n)||1))),DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},KEYS=Object.keys(DIR),START={x:5,y:1};
const key=(x,y)=>y*W+x, same=(a,b)=>a.x===b.x&&a.y===b.y, step=(p,d)=>({x:p.x+DIR[d][0],y:p.y+DIR[d][1]});
function seeded(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function makeMaze(seed,requestedLevel=1){
 const level=clampLevel(requestedLevel),H=41+(level-1)*6,EXIT={x:5,y:H-1};
 const rng=seeded(seed),cells=Array.from({length:H},()=>Array(W).fill(false)),wallArt=Array.from({length:H},()=>Array.from({length:W},()=>rng()));
 const open=p=>p.x>=0&&p.x<W&&p.y>=0&&p.y<H&&cells[p.y][p.x];
 const stack=[START];cells[START.y][START.x]=true;
 while(stack.length){const p=stack.at(-1),options=KEYS.map(d=>step(step(p,d),d)).filter(n=>n.x>0&&n.x<W-1&&n.y>0&&n.y<H-1&&!open(n));if(!options.length){stack.pop();continue}const n=options[Math.floor(rng()*options.length)];cells[(p.y+n.y)/2][(p.x+n.x)/2]=true;cells[n.y][n.x]=true;stack.push(n)}
 // Additional openings make escape routes, not a single forced corridor.
 for(let y=2;y<H-2;y++)for(let x=1;x<W-1;x++){if(cells[y][x]||rng()>.21)continue;const h=cells[y][x-1]&&cells[y][x+1],v=cells[y-1][x]&&cells[y+1][x];if(h||v)cells[y][x]=true}
 cells[0][5]=true;cells[1][5]=true;cells[H-2][5]=true;cells[H-1][5]=true;cells[2][5]=true;cells[3][5]=true;
 // A hiding alcove is a one-entrance pocket, never required for the escape route.
 const pockets=new Set();for(let y=3;y<H-3;y++)for(let x=1;x<W-1;x++){const p={x,y};if(open(p)&&KEYS.filter(d=>open(step(p,d))).length===1)pockets.add(key(x,y))}
 // Ensure handy pockets even in unusually open mazes. Carve isolated wall cells only.
 if(pockets.size<4)for(let y=4;y<H-4&&pockets.size<4;y++)for(let x=1;x<W-1&&pockets.size<4;x++){const p={x,y};if(!open(p)&&KEYS.filter(d=>open(step(p,d))).length===1){const near=KEYS.map(d=>step(p,d)).find(open);if(!pockets.has(key(near.x,near.y))){cells[y][x]=true;pockets.add(key(x,y))}}}
 const coins=new Set();for(let y=3;y<H-1;y++)for(let x=1;x<W-1;x++)if(cells[y][x]&&rng()<.16)coins.add(key(x,y));
 return {seed:seed>>>0,level,height:H,cells,coins,pockets,wallArt,start:{...START},exit:{...EXIT},open};
}
function shortest(maze,from,to){if(same(from,to))return [];let queue=[from],seen=new Set([key(from.x,from.y)]),previous=new Map();for(let i=0;i<queue.length;i++){const p=queue[i];for(const d of KEYS){const n=step(p,d),k=key(n.x,n.y);if(!maze.open(n)||seen.has(k))continue;seen.add(k);previous.set(k,{p,d});queue.push(n);if(same(n,to)){let route=[],cur=n;while(!same(cur,from)){let q=previous.get(key(cur.x,cur.y));route.unshift(q.d);cur=q.p}return route}}}return null}
function create(seed,withCam=false,requestedLevel=1){
 const maze=makeMaze(seed,requestedLevel),level=maze.level,pace=(level-1)*14,headStart=4400-(level-1)*300;return {maze,level,headStart,player:{...maze.start,from:{...maze.start},movedAt:0,period:190,dir:'down',queued:'down'},companion:withCam?{...maze.start,from:{...maze.start},movedAt:0,period:190,dir:'down'}:null,patrol:[{x:5,y:0,from:{x:5,y:0},movedAt:0,period:300-pace,next:headStart,delay:300-pace},{x:5,y:0,from:{x:5,y:0},movedAt:0,period:340-pace,next:headStart+1000,delay:340-pace}],phase:'intro',time:0,next:190,coins:new Set(maze.coins),collected:0,held:new Set(),reason:'',boost:100,hidden:false};
}
function start(s){if(s.phase!=='intro')return;s.phase='ride';s.next=190;s.player.movedAt=0}
function input(s,d,down){if(KEYS.includes(d)&&down){s.player.queued=d;return}if(d==='a'||d==='b'){if(down)s.held.add(d);else s.held.delete(d)}}
function settle(s,a,n,now,period){a.from={x:a.x,y:a.y};a.x=n.x;a.y=n.y;a.movedAt=now;a.period=period}
function finish(s,phase){if(s.phase==='ride')s.phase=phase;s.held.clear()}
function visible(maze,a,b){if(a.x!==b.x&&a.y!==b.y)return false;const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y),dist=Math.abs(b.x-a.x)+Math.abs(b.y-a.y);if(dist>5)return false;for(let i=1;i<=dist;i++)if(!maze.open({x:a.x+dx*i,y:a.y+dy*i}))return false;return true}
function tick(s,dt){
 if(s.phase!=='ride')return;
 const previousTime=s.time;s.time+=Math.min(80,Math.max(0,dt));
 const brake=s.held.has('a'),fast=s.held.has('b')&&!brake&&s.boost>0;
 if(fast)s.boost=Math.max(0,s.boost-(s.time-previousTime)*.018);else s.boost=Math.min(100,s.boost+(s.time-previousTime)*.008);
 if(s.time>=s.next){
  const p=s.player,period=fast?125:brake?270:190;
  // Retain a requested corner turn until the rider reaches an open junction.
  if(s.maze.open(step(p,p.queued)))p.dir=p.queued;
  const n=step(p,p.dir);
  if(s.maze.open(n)){const pocket=s.maze.pockets.has(key(n.x,n.y));s.hidden=pocket&&!s.patrol.some(g=>g.active&&visible(s.maze,g,n));if(s.companion){s.companion.dir=p.dir;settle(s,s.companion,{x:p.x,y:p.y},s.time,period)}settle(s,p,n,s.time,period);if(s.hidden&&s.companion)settle(s,s.companion,n,s.time,period);const k=key(n.x,n.y);if(s.coins.delete(k))s.collected++;
   if(same(n,s.maze.exit)){if(s.companion)settle(s,s.companion,n,s.time,period);finish(s,'escaped');return}
   if(!s.hidden&&s.patrol.some(g=>g.next<=s.time||g.active? same(g,n):false)){finish(s,'caught');return}
  }
  s.next=s.time+period
 }
 for(const g of s.patrol){
  if(s.time<g.next)continue;
  g.active=true;
  let path;if(s.hidden){if(same(g,s.maze.exit))g.searchUp=true;if(same(g,s.maze.start))g.searchUp=false;path=shortest(s.maze,g,g.searchUp?s.maze.start:s.maze.exit)}else{g.searchUp=false;path=shortest(s.maze,g,s.player)}if(s.companion&&!s.hidden){const buddyPath=shortest(s.maze,g,s.companion);if(buddyPath?.length&&buddyPath.length<path.length)path=buddyPath}
  if(path?.length)settle(s,g,step(g,path[0]),s.time,g.delay);
  if(!s.hidden&&same(g,s.player)){finish(s,'caught');return}
  g.next=s.time+g.delay
 }
}
const api={W,H,STAGES,MAX_LEVEL,clampLevel,DIR,key,same,step,seeded,makeMaze,shortest,create,start,input,tick};if(typeof module!=='undefined')module.exports=api;else root.BootMaze=api;
})(typeof window!=='undefined'?window:globalThis);
