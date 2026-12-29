'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RJRescue=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const W=10,H=8,START={x:4,y:7},DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},target=(s,x,y)=>s.targets.some(([tx,ty])=>x===tx&&y===ty),valid=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const BEACON_SECONDS=5;
const LEVELS=[{name:'Easy',search:BEACON_SECONDS,depth:1,range:3,cols:3,rows:2,rollSpeed:3.9,rollDelay:3.0,maxRolls:1},{name:'Medium',search:BEACON_SECONDS,depth:2,range:2,cols:3,rows:3,rollSpeed:4.5,rollDelay:1.65,maxRolls:2},{name:'Hard',search:BEACON_SECONDS,depth:3,range:2,cols:4,rows:3,rollSpeed:5.4,rollDelay:1.05,maxRolls:3}];
function create(seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0,level=1){
 level=Math.max(0,Math.min(2,Math.round(level)||0));const cfg=LEVELS[level];const s={level,search:cfg.search,moves:0,lastSlideScoops:0,grid:[],goal:null,targets:[],discovered:false,x:START.x,y:START.y,facing:'up',phase:'intro',time:0,held:new Set(),moveAt:0,digAt:0,stun:0,immune:0,nextRoll:cfg.rollDelay,activeRolls:[],edgeBag:[],notice:'',noticeUntil:0,anim:null,scoops:0,bumps:0,rolls:0,seed:(seed>>>0)||1};
 // RJ is hidden independently of the visible snow depths. Every spot is reachable.
 const spot=rand(s,24);s.goal={x:2+spot%6,y:1+Math.floor(spot/6)};
 s.targets=aroundGoal(s);
 s.grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>y===7?0:y===6?(x>1&&x<8?cfg.depth+rand(s,cfg.range):0):cfg.depth+rand(s,cfg.range)));
 return s
}
function aroundGoal(s){const cfg=LEVELS[s.level];return Array.from({length:cfg.rows},(_,y)=>Array.from({length:cfg.cols},(_,x)=>[s.goal.x+x-1,s.goal.y+y-1])).flat()}
// The light's strength follows actual grid distance, not a faster blink.
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function beaconSignal(s){
 const d=distance(s,s.goal),level=d<=2?3:d<=4?2:1;
 return {distance:d,level,label:['','Weak','Warm','Strong'][level]};
}
// Estimate actual walk and shovel time through the remaining depth grid.
// Prefer the historical interior spots, but don't send a moving beacon
// farther than a reasonable player can reach in the next five seconds.
function accessCosts(s){
 const best=Array.from({length:H},()=>Array(W).fill(Infinity)),todo=[{x:s.x,y:s.y,cost:0}];
 best[s.y][s.x]=0;
 while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const p=todo.shift();if(p.cost!==best[p.y][p.x])continue;
  for(const [dx,dy] of Object.values(DIR)){const x=p.x+dx,y=p.y+dy;if(!valid(x,y))continue;
   const cost=p.cost+.15+.44*s.grid[y][x];
   if(cost+1e-6<best[y][x]){best[y][x]=cost;todo.push({x,y,cost})}
  }
 }
 return best;
}
function approachCost(s,spot,costs=accessCosts(s)){
 return Math.min(...Object.values(DIR).map(([dx,dy])=>valid(spot.x+dx,spot.y+dy)?costs[spot.y+dy][spot.x+dx]:Infinity));
}
function relocate(s){
 if(s.phase!=='dig')return false;
 const cfg=LEVELS[s.level],costs=accessCosts(s),spots=[];
 // The complete rescue footprint must be on the field. Include lower/edge
 // interior squares only if none of the usual hiding locations is reachable.
 for(let y=1;y<=Math.min(H-2,H-cfg.rows+1);y++)for(let x=1;x<=W-cfg.cols+1;x++){
  const spot={x,y};if(distance(spot,s.goal)===0||distance(spot,s)<2)continue;
  const cost=approachCost(s,spot,costs);
  // Prefer partially cleared footprints. Otherwise a hard-level board could
  // keep sending a good player into wholly fresh deep snow every five seconds.
  let snow=0;for(let yy=y-1;yy<y-1+cfg.rows;yy++)for(let xx=x-1;xx<x-1+cfg.cols;xx++)snow+=xx===x&&yy===y?Math.max(cfg.depth,s.grid[yy][xx]):s.grid[yy][xx];
  spots.push({...spot,cost,rescueCost:cost+.44*snow,usual:x>=2&&x<8&&y>=1&&y<5,far:distance(spot,s.goal)>=3})
 }
 const feasible=spots.filter(p=>p.cost<=cfg.search-.55);
 const best=Math.min(...feasible.map(p=>p.rescueCost));
 const economical=s.scoops>s.lastSlideScoops?feasible.filter(p=>p.rescueCost<=best+.44):feasible;
 const pools=[economical.filter(p=>p.usual&&p.far),economical.filter(p=>p.far),economical.filter(p=>p.usual),economical];
 let choices=pools.find(a=>a.length);
 if(!choices){const least=Math.min(...spots.map(p=>p.cost));choices=spots.filter(p=>p.cost<=least+.001)}
 if(!choices.length)return false;
 const {x,y}=choices[rand(s,choices.length)];s.goal={x,y};s.targets=aroundGoal(s);s.discovered=false;
 // The new centre must still be buried even if Blake dug there earlier.
 // All other previously cleared paths and snow depths remain intact.
 s.grid[y][x]=Math.max(s.grid[y][x],cfg.depth);s.search=cfg.search;s.moves++;s.lastSlideScoops=s.scoops;announce(s,'RJ slid! Follow the beacon.',2);return true;
}
function rand(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed%n}
function start(s){if(s.phase!=='intro')return false;s.phase='dig';s.held.clear();s.notice='RJ is hidden in the snow!';s.noticeUntil=2.3;return true}
function remaining(s){return s.targets.reduce((sum,[x,y])=>sum+s.grid[y][x],0)}
function announce(s,text,duration=1.2){s.notice=text;s.noticeUntil=s.time+duration}
function move(s,key){if(s.phase!=='dig'||s.stun>0||!DIR[key])return false;s.facing=key;const [dx,dy]=DIR[key],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||s.grid[y][x]>0)return false;s.x=x;s.y=y;return true}
function dig(s,tap=false){if(s.phase!=='dig'||s.stun>0||(!tap&&s.time+1e-6<s.digAt))return false;const [dx,dy]=DIR[s.facing],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||!s.grid[y][x])return false;s.grid[y][x]--;s.scoops++;s.digAt=s.time+.44;s.anim={x,y,start:s.time};if(x===s.goal.x&&y===s.goal.y&&s.grid[y][x]===0){s.discovered=true;announce(s,'Found RJ! Dig around him.',2.2)}else if(s.discovered&&target(s,x,y)){announce(s,'Keep digging!',.7)}else if(!s.discovered&&s.grid[y][x]===0){const d=Math.abs(x-s.goal.x)+Math.abs(y-s.goal.y);announce(s,d<=2?'Muffled shout nearby!':'Nothing here…',1.1)}if(s.discovered&&remaining(s)===0){s.phase='pop';s.popStart=s.time;s.held.clear();s.activeRolls=[];return true}return true}
function input(s,key,down){if(!down){s.held.delete(key);return}if(s.phase!=='dig')return;if(DIR[key]){const same=s.held.has(key);for(const k of Object.keys(DIR))s.held.delete(k);s.held.add(key);if(!same){move(s,key);s.moveAt=s.time+.16}return}if(s.held.has(key))return;s.held.add(key);if(key==='a')dig(s,true)}
function rollStart(s){
 if(!s.edgeBag.length){s.edgeBag=['left','right','top','bottom'];for(let i=3;i>0;i--){const j=rand(s,i+1);[s.edgeBag[i],s.edgeBag[j]]=[s.edgeBag[j],s.edgeBag[i]]}}
 const edge=s.edgeBag.pop(),horizontal=edge==='left'||edge==='right',dir=edge==='left'||edge==='top'?1:-1;
 const lane=horizontal?1+rand(s,H-2):1+rand(s,W-2);
 const r={edge,lane,horizontal,dir,warning:.9,pos:dir===1?-1:horizontal?W:H,hit:false,deposited:false};s.activeRolls.push(r);s.rolls++;announce(s,'Snowball incoming!',1.1)
}
function updateRoll(s,r,dt){
 if(r.warning>0){r.warning-=dt;return true}
 const old=r.pos;r.pos+=r.dir*LEVELS[s.level].rollSpeed*dt;const pos=r.horizontal?s.x:s.y,fixed=r.horizontal?s.y:s.x;
 if(!r.hit&&fixed===r.lane&&Math.min(old,r.pos)-.65<=pos&&Math.max(old,r.pos)+.65>=pos){r.hit=true;if(s.immune<=0){s.stun=.55;s.immune=1.25;s.bumps++;announce(s,'Snowball! Shake it off!',1.3)}}
 // Each snowball can refill one cleared non-rescue tile. Never bury Blake or erase progress.
 const x=r.horizontal?Math.round(r.pos):r.lane,y=r.horizontal?r.lane:Math.round(r.pos);
 if(!r.deposited&&valid(x,y)&&!target(s,x,y)&&!(x===s.x&&y===s.y)&&s.grid[y][x]===0&&rand(s,3)===0){s.grid[y][x]=1;r.deposited=true}
 return r.pos>=-1.5&&r.pos<=(r.horizontal?W:H)+.5;
}
function tick(s,dt){dt=Math.min(.10,Math.max(0,Number(dt)||0));if(s.phase!=='dig'&&s.phase!=='pop')return;s.time+=dt;if(s.phase==='pop'){if(s.time-s.popStart>=1.7)s.phase='finish';return}if(s.stun>0)s.stun=Math.max(0,s.stun-dt);s.immune=Math.max(0,s.immune-dt);
 const dir=[...s.held].reverse().find(k=>DIR[k]);if(dir&&s.time>=s.moveAt){move(s,dir);s.moveAt=s.time+.15}if(s.held.has('a')&&s.time>=s.digAt){dig(s)}if(s.phase!=='dig')return;
 // The timer runs until the last rescue scoop, including while Blake is actively digging.
 s.search-=dt;if(s.search<=1e-6)relocate(s);
 const cfg=LEVELS[s.level];if(s.time>=s.nextRoll&&s.activeRolls.length<cfg.maxRolls){rollStart(s);s.nextRoll=s.time+cfg.rollDelay+rand(s,70)/100}
 s.activeRolls=s.activeRolls.filter(r=>updateRoll(s,r,dt));
}
return {W,H,START,DIR,LEVELS,BEACON_SECONDS,beaconSignal,approachCost,relocate,target,create,start,input,tick,remaining,move,dig};
});
