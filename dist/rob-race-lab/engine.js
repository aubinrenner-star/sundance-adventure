(function(root){'use strict';
const LENGTH=1450,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const HALF=.235;
function course(seed){let x=seed>>>0;const rand=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);const bends=[{y:0,x:.5}];let y=90+rand()*30,side=rand()<.5?-1:1;while(y<LENGTH-75){bends.push({y,x:.5+side*(.16+rand()*.13)});side*=-1;y+=95+rand()*100}bends.push({y:LENGTH,x:.5});return bends}
function center(s,y){const path=s.course;let a=path[0],b=path.at(-1);for(let i=1;i<path.length;i++){if(y<=path[i].y){a=path[i-1];b=path[i];break}}let q=clamp((y-a.y)/(b.y-a.y),0,1);q=q*q*(3-2*q);return a.x+(b.x-a.x)*q}
function makeTrack(s){return Array.from({length:16},(_,i)=>{let y=95+i*83;return{id:i,y,x:clamp(center(s,y)+[.05,-.14,.14,-.05,.13,-.13][i%6],.09,.91),kind:i%3===1?'rock':'tree'}})}
function create(seed=Date.now()){let s={seed:seed>>>0,run:0,phase:'intro',held:new Set(),queued:[],sim:0,elapsed:0,menu:0,rider:null,rob:null,result:null};s.course=course(s.seed);s.track=makeTrack(s);return s}
function racer(){return{x:.50,y:0,v:0,speed:0,dir:0,crash:0,falls:0,hit:new Set(),finish:null}}
function start(s){s.phase='race';if(s.run++)s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;s.course=course(s.seed);s.track=makeTrack(s);s.rider=racer();s.rob=racer();s.sim=0;s.elapsed=0;s.result=null;s.menu=0;s.held.clear();s.queued=[]}
function reset(s){s.phase='intro';s.held.clear();s.queued=[];s.menu=0}
function pause(s){if(s.phase==='race'){s.phase='menu';s.menu=0;s.held.clear();s.queued=[];s.rider.dir=0}else if(s.phase==='menu'){s.phase='race';s.held.clear();s.queued=[]}}
function input(s,k,on){if(!on){s.held.delete(k);if(s.phase==='race'&&['left','right'].includes(k))s.queued.push({at:s.sim+.19,dir:Number(s.held.has('left'))-Number(s.held.has('right'))});return}if(s.held.has(k))return;s.held.add(k);
 if(s.phase==='intro'&&k==='a'){start(s);return}if(s.phase==='menu'){if(k==='up'||k==='down')s.menu=(s.menu+(k==='up'?2:1))%3;if(k==='b')pause(s);if(k==='a'){if(s.menu===0)pause(s);else if(s.menu===1)start(s);else reset(s)}return}
 if(s.phase==='result'){if(['up','down','left','right'].includes(k))s.menu=1-s.menu;if(k==='a'){if(s.menu===0)start(s);else reset(s)}if(k==='b')reset(s);return}if(s.phase==='race'&&['left','right'].includes(k))s.queued.push({at:s.sim+.19,dir:Number(s.held.has('left'))-Number(s.held.has('right'))})}
function move(s,r,dt,player){if(r.finish!==null)return;let dir=0,target=0;
 if(player){while(s.queued.length&&s.queued[0].at<=s.sim)r.dir=s.queued.shift().dir;dir=r.dir;target=s.held.has('down')||s.held.has('b')?18:s.held.has('up')?57:35}
 else{const upcoming=s.track.find(h=>h.y>=r.y-4&&h.y-r.y<42&&h.id%7!==5),middle=center(s,r.y+12),want=upcoming?clamp(upcoming.x+(upcoming.x<center(s,upcoming.y)?.205:-.205),middle-HALF+.03,middle+HALF-.03):middle+Math.sin(s.sim*1.05)*.065;dir=clamp((want-r.x)*6,-1,1);target=43+Math.sin(s.sim*.45)*2.2;}
 r.crash=Math.max(0,r.crash-dt);if(r.crash>0){target=12;dir=0}else if(Math.abs(r.x-center(s,r.y))>HALF){target=Math.min(target,22)}r.speed+=clamp(target-r.speed,-83*dt,64*dt);const oldX=r.x,oldY=r.y;let aim=dir*(player?1.6:2.4)+(player&&r.crash<=0?.51*Math.sin(s.sim*3.7)+.31*Math.sin(s.sim*7.1):player?0:.15*Math.sin(s.sim*4.9));r.v+=clamp(aim-r.v,-(player?3.7:10)*dt,(player?3.7:10)*dt);r.x=clamp(r.x+r.v*dt,.10,.90);if(r.x===.10||r.x===.90)r.v*=.25;r.y=Math.min(LENGTH,r.y+r.speed*dt);
 for(const h of s.track){if(r.hit.has(h.id)||!(oldY<h.y&&r.y>=h.y))continue;r.hit.add(h.id);const x=oldX+(r.x-oldX)*(h.y-oldY)/Math.max(.001,r.y-oldY);if(Math.abs(x-h.x)<.13&&r.crash<=0){r.falls++;r.crash=1.85;r.speed=5;r.v=0}}
 if(r.y>=LENGTH)r.finish=s.elapsed;
}
function tick(s,dt){if(s.phase!=='race')return;dt=clamp(dt,0,.05);s.sim+=dt;s.elapsed+=dt;move(s,s.rider,dt,true);move(s,s.rob,dt,false);if(s.rider.finish!==null&&s.rob.finish!==null||s.rider.finish!==null&&s.elapsed-s.rider.finish>10||s.rob.finish!==null&&s.elapsed-s.rob.finish>10){s.result={won:s.rider.finish!==null&&(s.rob.finish===null||s.rider.finish<=s.rob.finish),time:s.rider.finish,robTime:s.rob.finish,falls:s.rider.falls,robFalls:s.rob.falls};s.phase='result';s.menu=0;s.held.clear();s.queued=[]}}
const api={LENGTH,HALF,center,create,start,reset,pause,input,tick};if(typeof module!=='undefined')module.exports=api;else root.RobRace=api})(typeof window!=='undefined'?window:globalThis);
