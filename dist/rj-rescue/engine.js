'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RJRescue=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const W=10,H=8,START={x:4,y:7},DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},target=(s,x,y)=>s.targets.some(([tx,ty])=>x===tx&&y===ty),valid=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const LEVELS=[{name:'Easy',depth:1,range:3,cols:3,rows:2,rollSpeed:3.9,rollDelay:4.4},{name:'Standard',depth:2,range:3,cols:3,rows:3,rollSpeed:4.5,rollDelay:3},{name:'Hard',depth:3,range:2,cols:4,rows:3,rollSpeed:5.4,rollDelay:1.8}];
function create(seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0,level=1){
 level=Math.max(0,Math.min(2,Math.round(level)||0));const cfg=LEVELS[level];const s={level,grid:[],goal:null,targets:[],discovered:false,x:START.x,y:START.y,facing:'up',phase:'intro',time:0,held:new Set(),moveAt:0,digAt:0,stun:0,nextRoll:cfg.rollDelay,roll:null,notice:'',noticeUntil:0,anim:null,scoops:0,bumps:0,rolls:0,seed:(seed>>>0)||1};
 // RJ is hidden independently of the visible snow depths. Every spot is reachable.
 const spot=rand(s,24);s.goal={x:2+spot%6,y:1+Math.floor(spot/6)};
 s.targets=Array.from({length:cfg.rows},(_,y)=>Array.from({length:cfg.cols},(_,x)=>[s.goal.x+x-1,s.goal.y+y-1])).flat();
 s.grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>y===7?0:y===6?(x>1&&x<8?1+rand(s,2):0):(x===0||x===9?1+rand(s,2):cfg.depth+rand(s,cfg.range))));
 return s
}
function rand(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed%n}
function start(s){if(s.phase!=='intro')return false;s.phase='dig';s.held.clear();s.notice='RJ is hidden in the snow!';s.noticeUntil=2.3;return true}
function remaining(s){return s.targets.reduce((sum,[x,y])=>sum+s.grid[y][x],0)}
function announce(s,text,duration=1.2){s.notice=text;s.noticeUntil=s.time+duration}
function move(s,key){if(s.phase!=='dig'||s.stun>0||!DIR[key])return false;s.facing=key;const [dx,dy]=DIR[key],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||s.grid[y][x]>0)return false;s.x=x;s.y=y;return true}
function dig(s){if(s.phase!=='dig'||s.stun>0||s.time+1e-6<s.digAt)return false;const [dx,dy]=DIR[s.facing],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||!s.grid[y][x])return false;s.grid[y][x]--;s.scoops++;s.digAt=s.time+.44;s.anim={x,y,start:s.time};if(x===s.goal.x&&y===s.goal.y&&s.grid[y][x]===0){s.discovered=true;announce(s,'Found RJ! Dig around him.',2.2)}else if(s.discovered&&target(s,x,y)){announce(s,'Keep digging!',.7)}else if(!s.discovered&&s.grid[y][x]===0){const d=Math.abs(x-s.goal.x)+Math.abs(y-s.goal.y);announce(s,d<=2?'RJ: Dad? I’m close!':'Nothing here…',1.1)}if(s.discovered&&remaining(s)===0){s.phase='pop';s.popStart=s.time;s.held.clear();s.roll=null;return true}return true}
function input(s,key,down){if(!down){s.held.delete(key);return}if(s.phase!=='dig'||s.held.has(key))return;s.held.add(key);if(DIR[key]){move(s,key);s.moveAt=s.time+.16}else if(key==='a'){dig(s)}}
function rollStart(s){const rows=[1,3,4,5,6];let y=rows[rand(s,rows.length)],side=rand(s,2)?1:-1;s.roll={y,dir:side,warning:.8,x:side===1?-1:W,hit:false,deposited:false};s.rolls++;announce(s,'Snowball incoming!',1.1)}
function tick(s,dt){dt=Math.min(.10,Math.max(0,Number(dt)||0));if(s.phase!=='dig'&&s.phase!=='pop')return;s.time+=dt;if(s.phase==='pop'){if(s.time-s.popStart>=1.7)s.phase='finish';return}if(s.stun>0)s.stun=Math.max(0,s.stun-dt);
 const dir=[...s.held].reverse().find(k=>DIR[k]);if(dir&&s.time>=s.moveAt){move(s,dir);s.moveAt=s.time+.15}if(s.held.has('a')&&s.time>=s.digAt){dig(s)}if(s.phase!=='dig')return;
 if(!s.roll&&s.time>=s.nextRoll)rollStart(s);const r=s.roll;if(!r)return;if(r.warning>0){r.warning-=dt;return}const old=r.x;r.x+=r.dir*LEVELS[s.level].rollSpeed*dt;
 if(!r.hit&&s.y===r.y&&Math.min(old,r.x)-.65<=s.x&&Math.max(old,r.x)+.65>=s.x){r.hit=true;s.stun=.65;s.bumps++;announce(s,'Snowball! Shake it off!',1.3)}
 // At most one drift per roll; never undo the rescue target or bury Blake.
 const x=Math.round(r.x);if(!r.deposited&&valid(x,r.y)&&!target(s,x,r.y)&&!(x===s.x&&r.y===s.y)&&s.grid[r.y][x]===0&&rand(s,4)===0){s.grid[r.y][x]=1;r.deposited=true}
 if(r.x<-1.5||r.x>W+.5){s.roll=null;s.nextRoll=s.time+LEVELS[s.level].rollDelay+rand(s,200)/100}
}
return {W,H,START,DIR,LEVELS,target,create,start,input,tick,remaining,move,dig};
});
