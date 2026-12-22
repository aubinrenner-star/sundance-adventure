(function(root){
'use strict';
const ART=typeof module!=='undefined'?require('./assets/ingredient-masks.js'):NACHO_ART;
const BASE='basket-with-tortilla-chips',INGREDIENTS=Object.keys(ART).filter(k=>k!==BASE),W=320,H=288;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function random(s){let x=s.seed||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296}
function next(s){if(!s.bag.length){s.bag=[...INGREDIENTS];for(let i=s.bag.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}}return s.bag.pop()}
function create(seed=1){let s={phase:'intro',seed:seed>>>0,bag:[],x:W/2,layers:[{id:BASE,x:0,y:226}],falling:null,preview:null,camera:0,held:new Set(),score:0,caught:0,misses:0,streak:0,bestStreak:0,bestHeight:0,perfect:0,time:0,wait:.25,message:'',messageTime:0,speed:82};s.preview=next(s);return s}
function top(s){return s.layers.at(-1)}
function topY(layer){return layer.y+ART[layer.id].bounds[1]}
function center(layer){return layer.x}
function overlap(a,b){let A=ART[a.id],B=ART[b.id],ax=Math.round(a.x-A.anchor[0]),bx=Math.round(b.x-B.anchor[0]),ay=Math.round(a.y),by=Math.round(b.y),count=0;
 for(let y=Math.max(ay,by);y<Math.min(ay+A.h,by+B.h);y++)for(let x=Math.max(ax,bx);x<Math.min(ax+A.w,bx+B.w);x++)if(A.rows[y-ay][x-ax]==='1'&&B.rows[y-by][x-bx]==='1')count++;
 return count
}
function contactY(s,f){let p=top(s),sprite=ART[f.id];return topY(p)-9-sprite.bounds[1]}
function settle(s,f){let p=top(s),rel=Math.round(f.x-s.x),delta=rel-p.x;
 // Contact must already occur at the observed falling position; no off-screen snaps.
 // Tiny adjustments are limited to a few pixels and only after a legitimate catch.
 let aimed=Math.abs(delta)<=12;if(!aimed)return false;
 let observed={id:f.id,x:rel,y:Math.round(f.y)};
 if(overlap(observed,p)<9)return false;
 let stableX=p.x+clamp(delta,-5,5);stableX=clamp(stableX,-11,11);
 let layer={id:f.id,x:stableX,y:Math.round(contactY(s,f))},tries=0;
 while(overlap(layer,p)<9&&tries++<15)layer.y++;
 if(overlap(layer,p)<9||topY(layer)>=topY(p))return false;
 s.layers.push(layer);s.caught++;s.streak++;s.bestStreak=Math.max(s.streak,s.streak);
 s.bestStreak=Math.max(s.bestStreak,s.streak);let perfect=Math.abs(delta)<=4;if(perfect)s.perfect++;
 let gain=10+(perfect?5:0)+Math.min(12,Math.floor(s.streak/3)*3);s.score+=gain;s.bestHeight=Math.max(s.bestHeight,topY(s.layers[0])-topY(layer));
 s.message=(perfect?'PERFECT! ':'CATCH! ')+'+'+gain;s.messageTime=.8;s.falling=null;s.wait=.15;return true
}
function spawn(s){
 let id=s.preview;s.preview=next(s);s.speed=Math.min(205,82+s.caught*6+s.misses*3);
 const p=top(s),y=Math.min(-10+s.camera,topY(p)-128),center=s.x+p.x;
 // As pace rises, keep the next topping inside the horizontal reach available
 // before the contact window. This still takes an intentional move to catch.
 let reach=Math.max(27,205*((topY(p)-y)/s.speed-.19));
 let lo=Math.max(37+p.x,center-reach),hi=Math.min(W-37+p.x,center+reach);
 let x=Math.round(lo+random(s)*(hi-lo));s.falling={id,x,y,missed:false};
}
function start(s){if(s.phase==='intro'){s.phase='ride';spawn(s)}}
function input(s,k,down){if(down){if(!s.held.has(k)&&s.phase==='intro'&&k==='a')start(s);s.held.add(k)}else s.held.delete(k)}
function tick(s,dt){if(s.phase!=='ride')return;dt=clamp(dt,0,.06);s.time+=dt;s.messageTime=Math.max(0,s.messageTime-dt);
 let dir=Number(s.held.has('right'))-Number(s.held.has('left'));s.x=clamp(s.x+dir*205*dt,37,W-37);
 let target=Math.min(0,topY(top(s))-112);s.camera+=(target-s.camera)*Math.min(1,dt*8);
 if(!s.falling){s.wait-=dt;if(s.wait<=0)spawn(s);return}
 let f=s.falling,prev=f.y,proposed=prev+s.speed*dt,limit=contactY(s,f)+15;
 if(!f.missed&&proposed>=contactY(s,f)){
  let startY=Math.max(Math.floor(prev),Math.floor(contactY(s,f))),endY=Math.min(Math.ceil(proposed),Math.ceil(limit));
  for(let y=startY;y<=endY;y++){f.y=y;if(settle(s,f))return}
  if(proposed>limit)f.missed=true;
 }
 f.y=proposed;
 // A rejected topping visibly falls past the target. Loss triggers only after leaving the playfield.
 if(f.y>s.camera+H+5){s.misses++;s.streak=0;s.message='MISSED!';s.messageTime=.85;s.falling=null;s.wait=.2;if(s.misses>=3){s.phase='finish';s.held.clear()}}
}
const api={ART,BASE,INGREDIENTS,W,H,create,start,input,tick,top,topY,contactY,overlap,settle};if(typeof module!=='undefined')module.exports=api;else root.Nachos=api;
})(typeof window==='undefined'?globalThis:window);
