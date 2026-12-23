(function(root){'use strict';
const LENGTH=1450,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const track=Array.from({length:16},(_,i)=>({id:i,y:95+i*83,x:[.50,.23,.76,.50,.72,.25][i%6],kind:i%3===1?'rock':'tree'}));
function create(){return{phase:'intro',held:new Set(),queued:[],sim:0,elapsed:0,menu:0,rider:null,rob:null,result:null}}
function racer(){return{x:.50,y:0,v:0,speed:0,dir:0,crash:0,falls:0,hit:new Set(),finish:null}}
function start(s){s.phase='race';s.rider=racer();s.rob=racer();s.sim=0;s.elapsed=0;s.result=null;s.menu=0;s.held.clear();s.queued=[]}
function reset(s){s.phase='intro';s.held.clear();s.queued=[];s.menu=0}
function pause(s){if(s.phase==='race'){s.phase='menu';s.menu=0;s.held.clear();s.queued=[];s.rider.dir=0}else if(s.phase==='menu'){s.phase='race';s.held.clear();s.queued=[]}}
function input(s,k,on){if(!on){s.held.delete(k);if(s.phase==='race'&&['left','right'].includes(k))s.queued.push({at:s.sim+.19,dir:Number(s.held.has('left'))-Number(s.held.has('right'))});return}if(s.held.has(k))return;s.held.add(k);
 if(s.phase==='intro'&&k==='a'){start(s);return}if(s.phase==='menu'){if(k==='up'||k==='down')s.menu=(s.menu+(k==='up'?2:1))%3;if(k==='b')pause(s);if(k==='a'){if(s.menu===0)pause(s);else if(s.menu===1)start(s);else reset(s)}return}
 if(s.phase==='result'){if(['up','down','left','right'].includes(k))s.menu=1-s.menu;if(k==='a'){if(s.menu===0)start(s);else reset(s)}if(k==='b')reset(s);return}if(s.phase==='race'&&['left','right'].includes(k))s.queued.push({at:s.sim+.19,dir:Number(s.held.has('left'))-Number(s.held.has('right'))})}
function move(s,r,dt,player){if(r.finish!==null)return;let dir=0,target=0;
 if(player){while(s.queued.length&&s.queued[0].at<=s.sim)r.dir=s.queued.shift().dir;dir=r.dir;target=s.held.has('up')||s.held.has('b')?18:s.held.has('down')?57:35}
 else{const upcoming=track.find(h=>h.y>=r.y-4&&h.y-r.y<58&&h.id%7!==5),want=upcoming?(upcoming.x<.50?.81:.20):.50+Math.sin(s.sim*1.05)*.15;dir=clamp((want-r.x)*5,-1,1);target=42+Math.sin(s.sim*.45)*2.2;}
 r.crash=Math.max(0,r.crash-dt);if(r.crash>0){target=12;dir=0}r.speed+=clamp(target-r.speed,-83*dt,64*dt);const oldX=r.x,oldY=r.y;let aim=dir*(player?1.6:2.4)+(player&&r.crash<=0?.37*Math.sin(s.sim*3.7)+.22*Math.sin(s.sim*7.1):0);r.v+=clamp(aim-r.v,-(player?3.7:10)*dt,(player?3.7:10)*dt);r.x=clamp(r.x+r.v*dt,.10,.90);if(r.x===.10||r.x===.90)r.v*=.25;r.y=Math.min(LENGTH,r.y+r.speed*dt);
 for(const h of track){if(r.hit.has(h.id)||!(oldY<h.y&&r.y>=h.y))continue;r.hit.add(h.id);const x=oldX+(r.x-oldX)*(h.y-oldY)/Math.max(.001,r.y-oldY);if(Math.abs(x-h.x)<.17&&r.crash<=0){r.falls++;r.crash=1.85;r.speed=5;r.v=0}}
 if(r.y>=LENGTH)r.finish=s.elapsed;
}
function tick(s,dt){if(s.phase!=='race')return;dt=clamp(dt,0,.05);s.sim+=dt;s.elapsed+=dt;move(s,s.rider,dt,true);move(s,s.rob,dt,false);if(s.rider.finish!==null&&s.rob.finish!==null||s.rider.finish!==null&&s.elapsed-s.rider.finish>10||s.rob.finish!==null&&s.elapsed-s.rob.finish>10){s.result={won:s.rider.finish!==null&&(s.rob.finish===null||s.rider.finish<=s.rob.finish),time:s.rider.finish,robTime:s.rob.finish,falls:s.rider.falls,robFalls:s.rob.falls};s.phase='result';s.menu=0;s.held.clear();s.queued=[]}}
const api={LENGTH,track,create,start,reset,pause,input,tick};if(typeof module!=='undefined')module.exports=api;else root.RobRace=api})(typeof window!=='undefined'?window:globalThis);
