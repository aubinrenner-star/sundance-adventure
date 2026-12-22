(function(root){
'use strict';
const W=320,H=288,FIRE_MS=145,SNOW_SPEED=350,XMIN=18,XMAX=302,BLAST_Y=239,LOSS_Y=232,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function wavePatches(wave){let out=[],rows=Math.min(5,3+Math.floor((wave-1)/2));for(let row=0;row<rows;row++)for(let col=0;col<7;col++){let thick=(row*5+col*3+wave)%6===0||(wave>2&&(row+col*2+wave)%7===0);out.push({id:row*7+col,x:20+col*41,y:48+row*28,w:34,h:21,hp:thick?2:1,maxHp:thick?2:1,flash:0})}return out}
function create(){return {phase:'intro',x:160,wave:1,patches:wavePatches(1),shots:[],particles:[],flashes:[],held:new Set(),cooldown:0,time:0,score:0,cleared:0,wavesCleared:0,shotCount:0,hitCount:0,wait:0,message:'',messageTime:0,recoil:0}}
function start(s){if(s.phase==='intro')s.phase='play';return s.phase==='play'}
function fire(s){if(s.phase!=='play'||s.cooldown>0||s.wait>0)return false;s.shots.push({x:s.x,y:BLAST_Y});s.cooldown=FIRE_MS;s.shotCount++;s.recoil=.10;return true}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);if(k==='a')fire(s)}
function burst(s,p,big){const count=big?17:8;for(let i=0;i<count;i++)s.particles.push({x:p.x+p.w/2,y:p.y+p.h/2,vx:Math.cos(i*2.399)* (20+i*4),vy:Math.sin(i*2.399)*(25+i*4),life:.3+(i%5)*.055,max:.6});if(s.particles.length>260)s.particles.splice(0,s.particles.length-260)}
function hit(s,p){p.hp--;s.hitCount++;p.flash=.14;burst(s,p,p.hp===0);
 if(p.hp===0){s.score+=p.maxHp===2?20:10;s.cleared++;s.flashes.push({x:p.x,y:p.y,w:p.w,h:p.h,life:.58});s.patches=s.patches.filter(q=>q!==p)}}
function tick(s,ms){if(s.phase!=='play')return;ms=clamp(ms,0,60);const dt=ms/1000;s.time+=ms;s.cooldown=Math.max(0,s.cooldown-ms);s.recoil=Math.max(0,s.recoil-dt);s.messageTime=Math.max(0,s.messageTime-dt);
 let dir=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);s.x=clamp(s.x+dir*178*dt,XMIN,XMAX);
 for(let p of s.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;p.life-=dt}
 s.particles=s.particles.filter(p=>p.life>0);for(let f of s.flashes)f.life-=dt;s.flashes=s.flashes.filter(f=>f.life>0);
 if(s.wait>0){s.wait=Math.max(0,s.wait-dt);if(s.wait===0){s.wave++;s.patches=wavePatches(s.wave);s.shots=[]}return}
 if(s.held.has('a'))fire(s);
 // Snow must contact the closest intersected dirt patch, not skip through one.
 // Swept vertical collision avoids missed contact under a slow frame.
 for(const p of s.patches){p.y+=Math.min(13,4.2+(s.wave-1)*1.1)*dt;p.flash=Math.max(0,p.flash-dt)}
 let remaining=[];
 for(let shot of s.shots){let old=shot.y,newY=old-SNOW_SPEED*dt;
  const candidates=s.patches.filter(p=>shot.x+3>=p.x&&shot.x-3<=p.x+p.w&&newY<=p.y+p.h&&old>=p.y).sort((a,b)=>b.y-a.y);
  if(candidates.length){hit(s,candidates[0]);continue}shot.y=newY;if(shot.y>=-10)remaining.push(shot)}
 s.shots=remaining;
 if(!s.patches.length){s.wavesCleared++;s.score+=50;s.wait=1;s.message='ALL WHITE! +50';s.messageTime=1;s.shots=[];return}
 if(s.patches.some(p=>p.y+p.h>=LOSS_Y)){s.phase='finish';s.held.clear();s.message='DIRT REACHED THE BASE';s.messageTime=2}
}
function record(r){return {best:Math.max(0,Math.floor(Number(r?.best)||0)),demoCoins:Math.max(0,Math.floor(Number(r?.demoCoins)||0))}}
function bankRecord(r,score){let v=record(r),n=Math.max(0,Math.floor(Number(score)||0));return n>v.best?{best:n,demoCoins:v.demoCoins+1,earned:1}:{...v,earned:0}}
const api={W,H,FIRE_MS,SNOW_SPEED,BLAST_Y,LOSS_Y,wavePatches,create,start,input,tick,fire,record,bankRecord};if(typeof module!=='undefined')module.exports=api;else root.SnowCannon=api;
})(typeof window==='undefined'?globalThis:window);
