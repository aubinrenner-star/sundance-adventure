(function(root){
'use strict';
const W=160,H=144,HOP=.60,HEARTS=3,SECTIONS=3,END=360,LEFT=9,RIGHT=151;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=(x,n)=>((x%n)+n)%n;
function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
function lineAt(route,y){
 for(let i=1;i<route.length;i++){
  let a=route[i-1],b=route[i];
  if(y<=b.y){const t=clamp((y-a.y)/(b.y-a.y),0,1);return a.x+(b.x-a.x)*t}
 }
 return route[route.length-1].x;
}
function course(seed,section=1){
 const rand=rng(seed),debris=[],types=['rock','branch','dirt','log','ice','grass','stump','drift'];
 const bounds={rock:[8,5],branch:[7,4],dirt:[8,7],log:[13,5],ice:[11,7],grass:[6,5],stump:[8,6],drift:[12,6]};
 // A hidden, smoothly winding escape corridor guarantees there is always a
 // rideable route; scenery is independently scattered on either side.
 const route=[{x:80,y:0}];
 for(let y=47;y<END;y+=47){let prev=route[route.length-1].x;let x=clamp(prev+(rand()-.5)*76,27,133);route.push({x,y})}
 route.push({x:route[route.length-1].x,y:END});
 const count=section===1?13:section===2?28:45;
 const typeOrder=[...types];for(let i=typeOrder.length-1;i>0;i--){let k=Math.floor(rand()*(i+1));[typeOrder[i],typeOrder[k]]=[typeOrder[k],typeOrder[i]]}
 for(let i=0;i<count;i++){
  let type=typeOrder[i%types.length], [r,ry]=bounds[type];
  for(let attempt=0;attempt<400;attempt++){
   // Independent continuous positions, slightly weighted toward the downhill
   // end. Avoid aligned rows, crowded silhouettes and the safe corridor.
   const y=32+(END-58)*Math.pow(rand(),.82),x=10+rand()*140;
   let blocked=false;
   for(let dy=-ry-3;dy<=ry+3;dy+=2)if(Math.abs(x-lineAt(route,y+dy))<r+12){blocked=true;break}
   if(blocked)continue;
   if(debris.some(o=>Math.abs(o.y-y)<o.ry+ry+4&&Math.abs(o.x-x)<o.r+r+5))continue;
   if(debris.filter(o=>Math.abs(o.y-y)<7).length>=2)continue;
   debris.push({x,y,kind:type,r,ry});break;
  }
 }
 return {debris:debris.sort((a,b)=>a.y-b.y),route};
}
function camera(s){return s.y-52}
const obstacleAt=o=>o;
function terrainAt(s,x,y,time=s.time){
 if(x<LEFT-1||x>RIGHT+1)return 'edge';
 const debris=s.course.debris.find(o=>Math.abs(y-o.y)<o.ry&&Math.abs(x-o.x)<o.r);
 return debris?debris.kind:'snow';
}
const safeAt=(s,x,y,t=s.time)=>terrainAt(s,x,y,t)==='snow';
function create(seed=Date.now()){return {seed:seed>>>0,attempt:0,phase:'title',course:course(seed),intro:0,time:0,total:0,section:1,between:0,wall:-28,y:0,x:80,vx:0,speed:42,hearts:HEARTS,hop:null,flash:0,result:null,recover:0,progress:0,previous:'title',held:new Set(),lastHazard:'',lastLanding:'',jumps:0}}
function stageReset(s){s.time=0;s.wall=-(40-(s.section-1)*3);s.x=80;s.y=0;s.vx=0;s.speed=42+(s.section-1)*3;s.hop=null;s.flash=0;s.recover=0;s.lastHazard='';s.lastLanding='';s.course=course((Math.imul(s.seed,1659)+s.section*33)>>>0,s.section);s.held.clear()}
function start(s){if(s.attempt++)s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;s.phase='intro';s.intro=0;s.total=0;s.section=1;s.between=0;s.hearts=HEARTS;s.progress=0;s.result=null;s.jumps=0;stageReset(s)}
function play(s){s.phase='play';s.intro=2.8;s.held.clear()}
function pause(s){if(s.phase==='paused'){s.phase=s.previous;s.held.clear();return}if(['play','intro','between'].includes(s.phase)){s.previous=s.phase;s.phase='paused';s.held.clear()}}
function lose(s,reason){s.result={won:false,reason,time:s.total,hearts:s.hearts,progress:s.progress};s.phase='result';s.held.clear();s.hop=null}
function win(s){s.result={won:true,reason:'Safe at the bottom!',time:s.total,hearts:s.hearts,progress:END*SECTIONS};s.phase='result';s.held.clear();s.hop=null}
function next(s){if(s.section===SECTIONS){win(s);return}s.phase='between';s.between=0;s.held.clear();s.hop=null;s.progress=s.section*END}
function beginSection(s){s.section++;s.hearts=Math.min(HEARTS,s.hearts+1);stageReset(s);s.phase='play'}
function hop(s){if(s.phase!=='play'||s.hop||s.recover>0)return false;s.hop={age:0};s.jumps++;return true}
function input(s,k,on){if(!on){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);if(k==='b'||k==='menu'){pause(s);return}if((s.phase==='title'||s.phase==='result')&&k==='a'){start(s);return}if(s.phase==='intro'&&k==='a'){play(s);return}if(s.phase==='paused'&&k==='a'){pause(s);return}if(s.phase==='play'&&k==='a')hop(s)}
function hurt(s,kind){
 if(s.recover>0)return;s.hearts--;s.flash=.74;s.recover=.95;s.lastHazard=kind;s.speed*=.55;
 if(s.hearts<=0){lose(s,'Too many wipeouts!');return}
 // Move to a nearby clear spot rather than losing hearts repeatedly on one obstacle.
 for(let dx=0;dx<142;dx++){
  let a=s.x-dx,b=s.x+dx;
  if(a>=LEFT&&safeAt(s,a,s.y)){s.x=a;return}
  if(b<=RIGHT&&safeAt(s,b,s.y)){s.x=b;return}
 }
}
function tick(s,dt){
 dt=clamp(dt,0,.05);if(s.phase==='intro'){s.intro+=dt;if(s.intro>=2.8)play(s);return}
 if(s.phase==='between'){s.between+=dt;if(s.between>=1.15)beginSection(s);return}
 if(s.phase!=='play')return;
 s.time+=dt;s.total+=dt;s.flash=Math.max(0,s.flash-dt);s.recover=Math.max(0,s.recover-dt);
 const base=42+(s.section-1)*3,target=s.recover>0?base*.72:s.held.has('down')?base+12:s.held.has('up')?base*.54:base;
 s.speed+=(target-s.speed)*Math.min(1,dt*6);
 const dir=Number(s.held.has('right'))-Number(s.held.has('left'));
 s.vx+=(dir*96-s.vx)*Math.min(1,dt*11);
 s.x=clamp(s.x+s.vx*dt,LEFT,RIGHT);s.y=Math.min(END,s.y+s.speed*dt);
 if(s.hop){s.hop.age+=dt;if(s.hop.age>=HOP){s.hop=null;const kind=terrainAt(s,s.x,s.y);s.lastLanding=kind;if(!safeAt(s,s.x,s.y))hurt(s,kind)}}
 else if(!safeAt(s,s.x,s.y))hurt(s,terrainAt(s,s.x,s.y));
 if(s.phase!=='play')return;
 s.progress=(s.section-1)*END+s.y;
 // Keep the wave genuinely advancing just behind Blake, even during a strong run.
 let gap=s.y-s.wall;const pace=base+1.0+(s.section-1)*1.1+(s.y/END)*.6+Math.max(0,gap-39)*.35;
 s.wall+=Math.min(base+15,pace)*dt;
 if(s.wall>=s.y-4){lose(s,'The whiteout caught up!');return}
 if(s.y>=END)next(s);
}
function position(s){return{x:s.x,y:52,z:s.hop?Math.sin(clamp(s.hop.age/HOP,0,1)*Math.PI)*11:0}}
const API={W,H,END,HOP,HEARTS,SECTIONS,LEFT,RIGHT,create,start,play,pause,input,hop,tick,safeAt,terrainAt,position,camera,obstacleAt,wrap,lineAt};
if(typeof module==='object'&&module.exports)module.exports=API;else root.AvalancheGame=API;
})(typeof window==='undefined'?globalThis:window);
