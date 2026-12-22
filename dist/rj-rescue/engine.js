'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RJRescue=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const W=10,H=8,START={x:4,y:7},GOAL={x:5,y:2},DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},TARGETS=[[4,2],[5,2],[4,3],[5,3]],target=(x,y)=>TARGETS.some(([tx,ty])=>x===tx&&y===ty),valid=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const depthMap=['0111111120','0122112220','1111222211','1221221221','1112211111','0111112110','0011011000','0000000000'];
function create(seed=Date.now()){return {grid:depthMap.map(r=>[...r].map(Number)),x:START.x,y:START.y,facing:'up',phase:'intro',time:0,held:new Set(),moveAt:0,digAt:0,stun:0,nextRoll:3,roll:null,notice:'',noticeUntil:0,anim:null,scoops:0,bumps:0,rolls:0,seed:(seed>>>0)||1}}
function rand(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed%n}
function start(s){if(s.phase!=='intro')return false;s.phase='dig';s.held.clear();s.notice='Find RJ’s red skis!';s.noticeUntil=2.3;return true}
function remaining(s){return TARGETS.reduce((sum,[x,y])=>sum+s.grid[y][x],0)}
function announce(s,text,duration=1.2){s.notice=text;s.noticeUntil=s.time+duration}
function move(s,key){if(s.phase!=='dig'||s.stun>0||!DIR[key])return false;s.facing=key;const [dx,dy]=DIR[key],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||s.grid[y][x]>0)return false;s.x=x;s.y=y;return true}
function dig(s){if(s.phase!=='dig'||s.stun>0)return false;const [dx,dy]=DIR[s.facing],x=s.x+dx,y=s.y+dy;if(!valid(x,y)||!s.grid[y][x])return false;s.grid[y][x]--;s.scoops++;s.anim={x,y,start:s.time};if(remaining(s)===0){s.phase='pop';s.popStart=s.time;s.held.clear();s.roll=null;return true}if(target(x,y))announce(s,'Keep digging!',.7);return true}
function input(s,key,down){if(!down){s.held.delete(key);return}if(s.phase!=='dig'||s.held.has(key))return;s.held.add(key);if(DIR[key]){move(s,key);s.moveAt=s.time+.16}else if(key==='a'){dig(s);s.digAt=s.time+.28}}
function rollStart(s){const rows=[1,3,4,5,6];let y=rows[rand(s,rows.length)],side=rand(s,2)?1:-1;s.roll={y,dir:side,warning:.8,x:side===1?-1:W,hit:false,deposited:false};s.rolls++;announce(s,'Snowball incoming!',1.1)}
function tick(s,dt){dt=Math.min(.10,Math.max(0,Number(dt)||0));if(s.phase!=='dig'&&s.phase!=='pop')return;s.time+=dt;if(s.phase==='pop'){if(s.time-s.popStart>=1.7)s.phase='finish';return}if(s.stun>0)s.stun=Math.max(0,s.stun-dt);
 const dir=[...s.held].reverse().find(k=>DIR[k]);if(dir&&s.time>=s.moveAt){move(s,dir);s.moveAt=s.time+.15}if(s.held.has('a')&&s.time>=s.digAt){dig(s);s.digAt=s.time+.27}if(s.phase!=='dig')return;
 if(!s.roll&&s.time>=s.nextRoll)rollStart(s);const r=s.roll;if(!r)return;if(r.warning>0){r.warning-=dt;return}const old=r.x;r.x+=r.dir*4.5*dt;
 if(!r.hit&&s.y===r.y&&Math.min(old,r.x)-.65<=s.x&&Math.max(old,r.x)+.65>=s.x){r.hit=true;s.stun=.65;s.bumps++;announce(s,'Snowball! Shake it off!',1.3)}
 // At most one drift per roll; never undo the rescue target or bury Blake.
 const x=Math.round(r.x);if(!r.deposited&&valid(x,r.y)&&!target(x,r.y)&&!(x===s.x&&r.y===s.y)&&s.grid[r.y][x]===0&&rand(s,4)===0){s.grid[r.y][x]=1;r.deposited=true}
 if(r.x<-1.5||r.x>W+.5){s.roll=null;s.nextRoll=s.time+3+rand(s,200)/100}
}
return {W,H,START,GOAL,TARGETS,DIR,target,create,start,input,tick,remaining,move,dig};
});
