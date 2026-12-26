(function(root){'use strict';
const W=15,H=12,TARGET=80,LIMIT=40,DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},key=(x,y)=>y*W+x,inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const LEVELS=[{id:'easy',label:'Easy',goal:70,limit:40,traffic:2,interval:.40},{id:'medium',label:'Medium',goal:80,limit:40,traffic:3,interval:.31},{id:'hard',label:'Hard',goal:85,limit:40,traffic:4,interval:.25}];
const EDGES=['top','left','right','bottom'];
function create(seed=Date.now()){return {seed:seed>>>0,phase:'intro',menu:0,grid:[],p:{x:2,y:H-2},heading:'up',held:new Set(),skiers:[],time:0,stepClock:0,skiClock:0,cut:0,notice:'',noticeTime:0,difficulty:'medium',goal:TARGET,limit:LIMIT,interval:.31,nextEdge:0,nextRider:0,won:false,sunDollar:0}}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function spawnRider(s,delay=1){const side=EDGES[s.nextEdge++%EDGES.length],n=s.nextRider++,kind=((n+Math.floor(n/EDGES.length))%2===0)?'skier':'snowboarder',dir=rand(s)<.5?-1:1;let x,y;
 if(side==='top'||side==='bottom'){x=3+Math.floor(rand(s)*(W-6));y=side==='top'?-delay:H-1+delay}
 else{x=side==='left'?-delay:W-1+delay;y=2+Math.floor(rand(s)*(H-5))}
 return {side,kind,dir,x,y,steps:0}}
function start(s,level=s.difficulty){const d=LEVELS.find(d=>d.id===level)||LEVELS[1];Object.assign(s,{phase:'play',menu:0,difficulty:d.id,goal:d.goal,limit:d.limit,interval:d.interval,time:0,stepClock:0,skiClock:0,cut:0,notice:'',noticeTime:0,heading:'up',won:false,sunDollar:0,nextEdge:0,nextRider:0});s.grid=Array(W*H).fill(0);s.held.clear();s.p={x:2,y:H-2};s.skiers=Array.from({length:d.traffic},(_,i)=>spawnRider(s,1+i*3));s.grid[key(s.p.x,s.p.y)]=1;for(const [x,y] of [[3,2],[11,3],[7,8],[13,9],[5,5]])s.grid[key(x,y)]=3;}
function percent(s){const possible=s.grid.filter(v=>v!==3).length;return Math.floor(100*s.grid.filter(v=>v===1).length/Math.max(1,possible))}
const claimed=v=>v===1||v===2;
// Only snow the cat actually drives over is groomed, and each square counts once. Nothing is filled in by looping around it.
function move(s,dir){const [dx,dy]=DIR[dir],x=s.p.x+dx,y=s.p.y+dy;if(!inside(x,y)||s.grid[key(x,y)]===3)return false;s.heading=dir;s.p={x,y};s.grid[key(x,y)]=1;return true}
function cutTrail(s,kind='skier'){s.cut++;s.notice=kind==='snowboarder'?'WAIT FOR THE BOARDER!':'WAIT FOR THE SKIER!';s.noticeTime=1.4;s.stepClock=-.6}
function skierStep(s,g){const side=g.side||'top',kind=g.kind||'skier',horizontal=side==='left'||side==='right',delta=side==='left'||side==='top'?1:-1,wasInside=inside(g.x,g.y);
 let x=g.x+(horizontal?delta:0),y=g.y+(horizontal?0:delta);
 if(horizontal?(delta>0?x>=W:x<0):(delta>0?y>=H:y<0)){Object.assign(g,spawnRider(s,2+Math.floor(rand(s)*3)));return}
 // Every third in-bounds step carves across the direction of travel; stop at rocks rather than paint through them.
 const carve=wasInside&&(horizontal?x:y)%3===0?g.dir:0;
 let nx=x+(horizontal?0:carve),ny=y+(horizontal?carve:0);
 if(inside(x,y)){
  if(!inside(nx,ny)){g.dir*=-1;nx=x+(horizontal?0:g.dir);ny=y+(horizontal?g.dir:0)}
  const options=[[nx,ny],[x,y], [x+(horizontal?0:1),y+(horizontal?1:0)],[x-(horizontal?0:1),y-(horizontal?1:0)]];
  const dest=options.find(([cx,cy])=>inside(cx,cy)&&s.grid[key(cx,cy)]!==3);
  if(!dest){Object.assign(g,spawnRider(s,3));return}[x,y]=dest;
 }
 g.x=x;g.y=y;if(!inside(x,y))return;
 const i=key(x,y);if(x===s.p.x&&y===s.p.y){cutTrail(s,kind);return}if(carve&&s.grid[i]===1){s.grid[i]=0;if(s.noticeTime<=0){s.notice=kind==='snowboarder'?'BOARDER TRACKS!':'SKIER TRACKS!';s.noticeTime=.7}}
}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);if(s.phase==='intro'){const levels=s.allowedLevels||LEVELS;if(k==='up'||k==='down')s.menu=(s.menu+(k==='up'?levels.length-1:1))%levels.length;if(k==='a')start(s,levels[s.menu].id);return}if(s.phase==='result'){if(k==='up'||k==='down')s.menu=1-s.menu;if(k==='a'){if(s.menu===0)start(s);else {s.phase='intro';s.menu=(s.allowedLevels||LEVELS).findIndex(d=>d.id===s.difficulty)}}if(k==='b'){s.phase='intro';s.menu=(s.allowedLevels||LEVELS).findIndex(d=>d.id===s.difficulty)}return}if(s.phase==='pause'){if(k==='up'||k==='down')s.menu=(s.menu+(k==='up'?2:1))%3;if(k==='b'||k==='menu'){s.phase='play';s.held.clear()}else if(k==='a'){if(s.menu===0){s.phase='play';s.held.clear()}else if(s.menu===1)start(s);else{s.phase='intro';s.menu=(s.allowedLevels||LEVELS).findIndex(d=>d.id===s.difficulty);s.held.clear()}}return}if(k==='menu'||k==='b'){s.phase='pause';s.menu=0;s.held.clear();return}if(DIR[k]){for(const d of Object.keys(DIR))if(d!==k)s.held.delete(d);s.heading=k;s.stepClock=.125}}
function finish(s){if(s.phase!=='play')return;s.won=percent(s)>=s.goal;s.sunDollar=s.won?1:0;s.phase='result';s.menu=0;s.held.clear()}
function tick(s,dt){if(s.phase!=='play')return;dt=Math.min(.05,Math.max(0,dt));s.time+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);s.stepClock+=dt;s.skiClock+=dt;let dir=Object.keys(DIR).find(d=>s.held.has(d));if(dir&&s.stepClock>=.125){s.stepClock=0;move(s,dir)}
 // A completed claim wins immediately; a rider cannot erase it in the same tick after the goal is reached.
 if(percent(s)>=s.goal){finish(s);return}
 if(s.skiClock>=s.interval){s.skiClock=0;for(const g of s.skiers)skierStep(s,g)}if(s.time>=s.limit)finish(s)}
const api={W,H,TARGET,LIMIT,LEVELS,EDGES,create,start,tick,input,move,percent,skierStep,spawnRider,key,cutTrail};if(typeof module!=='undefined')module.exports=api;else root.SnowTerritory=api})(typeof window!=='undefined'?window:globalThis);
