(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sign=v=>Math.sign(v),GOAL=5;
const LANES={blake:[12,70],kelsie:[90,148]},MAX_SPEED=82,ACCEL=620,BURST_SPEED=150;
function rider(id,x){return {id,x,vx:0,steer:0,carveDir:0,travel:0,peak:0,edge:0,score:0,lastTurn:-99,lastInput:0,lastApex:null,hitFlash:0}}
function create(seed=1){return {t:0,scroll:0,speed:38,blake:rider('blake',42),kelsie:rider('kelsie',124),bursts:[],particles:[],trail:{blake:[],kelsie:[]},apexes:[],winner:null,notice:'',noticeUntil:0,npc:{phase:'prepare',at:0,dodgeUntil:0,turns:0},seed,events:[]}}
function random(s){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296}
function say(s,t){s.notice=t;s.noticeUntil=s.t+.85}
function sprayRange(travel,speed,sharpness=1){return 4+Math.min(78,Math.max(0,travel)*1.44)*(.35+.65*clamp(speed/MAX_SPEED,0,1))*clamp(sharpness,0,1)}
function steer(s,r,dir){
 dir=sign(dir);if(dir===r.steer)return null;
 const old=r.carveDir;let burst=null;
 // Reversal is a single input edge, never the duration of the held input.
 // Only measured displacement and measured velocity count, not time spent pushing a boundary.
 if(dir&&old&&dir!==old){
  const sharp=clamp(Math.abs(r.vx)/MAX_SPEED,0,1),travel=r.travel,power=r.peak;
  if(travel>=1.5&&sharp>=.1&&s.t-r.lastTurn>=.16){
   const reach=sprayRange(travel,power,Math.max(.22,sharp));
   const spacing=r.lastApex==null?null:s.scroll-r.lastApex;r.lastApex=s.scroll;
   burst={owner:r.id,x:r.x,y:s.scroll,dir:old,range:reach,travel:0,age:0,hit:false,done:false,carve:travel,sharp,spacing};
   s.apexes.push({owner:r.id,x:r.x,y:s.scroll,dir:old,reach,width:travel,spacing});
   s.bursts.push(burst);r.lastTurn=s.t;
   if(r.id==='blake')s.events.push({type:'spray',owner:r.id,range:reach,carve:travel,sharp,dir:old,spacing});
   if(r.id==='blake'&&reach>20&&old===1&&s.npc.phase!=='charge'&&s.npc.phase!=='warning'&&random(s)<.43){s.npc.dodgeUntil=s.t+.33}
  }
  r.carveDir=dir;r.travel=0;r.peak=0;
 }else if(dir&&!old){r.carveDir=dir;r.travel=0;r.peak=0}
 if(dir)r.lastInput=s.t;
 r.steer=dir;
 return burst;
}
function move(s,r,dt){
 const [lo,hi]=LANES[r.id],target=r.steer*MAX_SPEED;
 r.vx+=clamp(target-r.vx,-ACCEL*dt,ACCEL*dt);const x=r.x;r.x=clamp(x+r.vx*dt,lo,hi);
 const distance=r.x-x;
 if(distance&&sign(distance)===r.carveDir){r.travel+=Math.abs(distance);r.peak=Math.max(r.peak,Math.abs(distance)/dt)}
 if(Math.abs(distance)<.001&&((r.x<=lo&&r.vx<0)||(r.x>=hi&&r.vx>0)))r.vx=0;
 if(!r.steer&&Math.abs(r.vx)<2&&s.t-r.lastInput>.24){r.carveDir=0;r.travel=0;r.peak=0}
 r.edge+=clamp((r.vx/MAX_SPEED)*.58-r.edge,-dt*9,dt*9);r.hitFlash=Math.max(0,r.hitFlash-dt);
}
function npcTick(s){const r=s.kelsie,n=s.npc;
 if(n.dodgeUntil>s.t&&n.phase!=='charge'){steer(s,r,1);return}
 if(n.phase==='prepare'){
  if(r.x>=136){steer(s,r,0);n.phase='warning';n.at=s.t+.45}
  else steer(s,r,1);
 }else if(n.phase==='warning'){
  steer(s,r,0);
  if(s.t>=n.at){n.phase='charge';n.at=s.t+.54;steer(s,r,-1)}
 }else if(n.phase==='charge'){
  // Reverse before the edge stalls the board. A wide real carve launches the snow toward Blake.
  steer(s,r,-1);
  if(r.x<=94||s.t>=n.at){steer(s,r,1);n.phase='recover';n.at=s.t+.55+random(s)*.15;n.turns++}
 }else if(n.phase==='recover'){
  steer(s,r,1);if(s.t>=n.at){n.phase='prepare';n.at=s.t}
 }
}
function tick(s,dt,playerDir=0,pace=0){if(s.winner)return s;dt=clamp(dt,0,.05);if(!dt)return s;s.t+=dt;const target=pace>0?69:pace<0?14:38;s.speed+=clamp(target-s.speed,-150*dt,150*dt);const dy=s.speed*dt;s.scroll+=dy;
 steer(s,s.blake,playerDir);npcTick(s);move(s,s.blake,dt);move(s,s.kelsie,dt);for(const r of [s.blake,s.kelsie]){const a=s.trail[r.id];if(!a.length||s.scroll-a.at(-1).y>=.8)a.push({x:r.x,y:s.scroll});while(a.length&&a[0].y<s.scroll-115)a.shift()}while(s.apexes.length&&s.apexes[0].y<s.scroll-115)s.apexes.shift();
 for(const b of s.bursts){if(b.done)continue;let before=b.travel;b.y+=dy*.65;b.travel=Math.min(b.range,b.travel+BURST_SPEED*dt);b.age+=dt;
  let target=b.owner==='blake'?s.kelsie:s.blake,owner=b.owner==='blake'?s.blake:s.kelsie;
  // The actual moving spray front sweeps against the rider, so dodging away can beat it.
  const delta=(target.x-b.x)*b.dir;
  if(!b.hit&&s.scroll-b.y<15&&delta>=Math.max(2,before-5)&&delta<=b.travel+4&&b.dir===(target.x>b.x?1:-1)){
   b.hit=true;owner.score++;target.hitFlash=.36; s.events.push({type:'hit',owner:b.owner,score:owner.score,t:s.t,range:b.range});say(s,b.owner==='blake'?'Clean hit!':'Snow in your face!');if(owner.score>=GOAL){s.winner=owner.id;break}
  }
  if(b.travel>=b.range&&b.age>b.range/BURST_SPEED+.16)b.done=true;
 }
 s.bursts=s.bursts.filter(b=>!b.done);return s
}
root.CarveDuelEngine=Object.freeze({create,tick,steer,sprayRange,GOAL,MAX_SPEED,LANES});
if(typeof module==='object'&&module.exports)module.exports=root.CarveDuelEngine;
})(globalThis);
