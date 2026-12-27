(function(root){
'use strict';
const W=320,H=288,FIRE_MS=145,SNOW_SPEED=350,XMIN=18,XMAX=302,BLAST_Y=239,LOSS_Y=232,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function wavePatches(wave){let out=[],rows=Math.min(5,3+Math.floor((wave-1)/2));for(let row=0;row<rows;row++)for(let col=0;col<7;col++){let seed=(row*5+col*3+wave),type=wave===1?'dirt':wave===2?(seed%4===0?'ice':'dirt'):wave===3?['dirt','grass','ice'][((row+col+seed)%3)]:['dirt','grass','ice','rock'][(row+col+wave)%4];let hp=type==='rock'?3:type==='ice'?2:1;out.push({id:row*7+col,x:20+col*41,y:48+row*28,w:34,h:21,type,hp,maxHp:hp,flash:0})}return out}
// Kelsie's trail job is a short, five level course: fewer rows, a faster hose and quicker falling patches.
const LEVELS=[{rows:2,fall:7},{rows:2,fall:9},{rows:3,fall:10},{rows:3,fall:12},{rows:4,fall:13}],LEVEL_FIRE_MS=105;
function levelPatches(level){const spec=LEVELS[level-1],all=wavePatches(level===5?5:level);return all.filter(p=>p.y<48+spec.rows*28)}
function checkpoint(raw){const n=(v)=>Math.max(0,Math.floor(Number(v)||0)),wave=n(raw?.wave);if(wave<3||wave%3!==0||!Number.isSafeInteger(wave))return {wave:1,time:0,score:0,cleared:0,wavesCleared:0,shotCount:0,hitCount:0};return {wave,time:n(raw.time),score:n(raw.score),cleared:n(raw.cleared),wavesCleared:wave-1,shotCount:n(raw.shotCount),hitCount:Math.min(n(raw.hitCount),n(raw.shotCount))}}
function create(mode='slide',resume=null,levels=false){const cp=checkpoint(levels?null:resume);return {levels:levels?LEVELS.length:0,won:false,phase:'intro',mode:mode==='pivot'?'pivot':'slide',angle:0,x:160,...cp,checkpoint:cp,patches:levels?levelPatches(1):wavePatches(cp.wave),shots:[],particles:[],flashes:[],held:new Set(),cooldown:0,wait:0,message:'',messageTime:0,recoil:0}}
function start(s){if(s.phase==='intro')s.phase='play';return s.phase==='play'}
function fire(s){if(s.phase!=='play'||s.cooldown>0||s.wait>0)return false;let angle=s.mode==='pivot'?s.angle:0,dx=Math.sin(angle),dy=-Math.cos(angle);s.shots.push({x:s.x+dx*12,y:BLAST_Y+12+dy*12,vx:dx*SNOW_SPEED,vy:dy*SNOW_SPEED});s.cooldown=s.levels?LEVEL_FIRE_MS:FIRE_MS;s.shotCount++;s.recoil=.10;return true}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);if(k==='a')fire(s)}
function burst(s,p,big){const count=big?17:8;for(let i=0;i<count;i++)s.particles.push({x:p.x+p.w/2,y:p.y+p.h/2,vx:Math.cos(i*2.399)* (20+i*4),vy:Math.sin(i*2.399)*(25+i*4),life:.3+(i%5)*.055,max:.6});if(s.particles.length>260)s.particles.splice(0,s.particles.length-260)}
function hit(s,p){p.hp--;s.hitCount++;p.flash=.14;burst(s,p,p.hp===0);
 if(p.hp===0){s.score+=p.maxHp*10;s.cleared++;s.flashes.push({x:p.x,y:p.y,w:p.w,h:p.h,life:.58});s.patches=s.patches.filter(q=>q!==p)}}
function tick(s,ms){if(s.phase!=='play')return;ms=clamp(ms,0,60);const dt=ms/1000;s.time+=ms;s.cooldown=Math.max(0,s.cooldown-ms);s.recoil=Math.max(0,s.recoil-dt);s.messageTime=Math.max(0,s.messageTime-dt);
 let dir=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);if(s.mode==='pivot'){s.x=160;s.angle=clamp(s.angle+dir*2.25*dt,-1.43,1.43)}else s.x=clamp(s.x+dir*178*dt,XMIN,XMAX);
 for(let p of s.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;p.life-=dt}
 s.particles=s.particles.filter(p=>p.life>0);for(let f of s.flashes)f.life-=dt;s.flashes=s.flashes.filter(f=>f.life>0);
 if(s.wait>0){s.wait=Math.max(0,s.wait-dt);if(s.wait===0){s.wave++;s.patches=s.levels?levelPatches(s.wave):wavePatches(s.wave);s.shots=[];if(!s.levels&&s.wave%3===0){s.checkpoint=checkpoint(s);s.message='CHECKPOINT! WAVE '+s.wave;s.messageTime=1.8}}return}
 if(s.held.has('a'))fire(s);
 // Test each angled swept snow particle against the moving patches; take nearest contact.
 const fallSpeed=s.levels?LEVELS[s.wave-1].fall:Math.min(7.5,4.2+(s.wave-1)*1.1);
 for(const p of s.patches){p.y+=fallSpeed*dt;p.flash=Math.max(0,p.flash-dt)}
 let remaining=[];
 for(let shot of s.shots){let dx=(shot.vx??0)*dt,dy=(shot.vy??-SNOW_SPEED)*dt;
  let first=null,at=Infinity;for(let p of s.patches){let t=segmentHit(shot.x,shot.y,dx,dy-fallSpeed*dt,p.x-3,p.y-fallSpeed*dt-3,p.w+6,p.h+6);if(t!==null&&t<at){at=t;first=p}}
  if(first){hit(s,first);continue}shot.x+=dx;shot.y+=dy;if(shot.y>=-10&&shot.x>=-12&&shot.x<=W+12)remaining.push(shot)}
 s.shots=remaining;
 if(!s.patches.length){s.wavesCleared++;s.score+=50;s.shots=[];if(s.levels&&s.wavesCleared>=s.levels){s.won=true;s.phase='finish';s.held.clear();s.message='TRAIL FIXED!';s.messageTime=2;return}s.wait=s.levels?.6:1;s.message='ALL WHITE! +50';s.messageTime=s.wait;return}
 if(s.patches.some(p=>p.y+p.h>=LOSS_Y)){s.phase='finish';s.held.clear();s.message='PATCHES REACHED THE BASE';s.messageTime=2}
}
function segmentHit(x,y,dx,dy,rx,ry,w,h){let low=0,high=1;for(let [v,d,min,max] of [[x,dx,rx,rx+w],[y,dy,ry,ry+h]]){if(Math.abs(d)<1e-9){if(v<min||v>max)return null;continue}let a=(min-v)/d,b=(max-v)/d;if(a>b)[a,b]=[b,a];low=Math.max(low,a);high=Math.min(high,b);if(low>high)return null}return low}
function record(r){return {best:Math.max(0,Math.floor(Number(r?.best)||0)),demoCoins:Math.max(0,Math.floor(Number(r?.demoCoins)||0)),sunDollars:Math.max(0,Math.floor(Number(r?.sunDollars)||0))}}
function bankRecord(r,score){let v=record(r),n=Math.max(0,Math.floor(Number(score)||0));return n>v.best?{...v,best:n,sunDollars:v.sunDollars+1,earned:1}:{...v,earned:0}}
const api={LEVELS,LEVEL_FIRE_MS,levelPatches,W,H,FIRE_MS,SNOW_SPEED,BLAST_Y,LOSS_Y,wavePatches,checkpoint,create,start,input,tick,fire,record,bankRecord};if(typeof module!=='undefined')module.exports=api;else root.SnowCannon=api;
})(typeof window==='undefined'?globalThis:window);
