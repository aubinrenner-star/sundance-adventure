(function(root){
'use strict';
const LENGTH=3380,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TRICKS=[{id:'ollie',name:'Ollie',points:45},{id:'nollie',name:'Nollie',points:60},{id:'nosepress',name:'Nose Press',points:75},{id:'tailpress',name:'Tail Press',points:90}];
const COINS=Array.from({length:34},(_,i)=>({id:i,d:75+i*96,x:[0,-.44,.48,0,.26,-.52,0,.43][i%8],h:0})).concat(Array.from({length:18},(_,i)=>({id:34+i,d:125+i*178,x:i%2===0?-.96:.96,h:i%3===0?1.25:.8})));
function create(slots=[]){return {phase:'intro',slots:[...slots],distance:0,speed:43,x:0,v:0,edgeTime:0,air:null,crash:0,falls:0,score:0,landed:0,sloppy:0,bestCombo:0,combo:0,lastWall:0,lastTrick:null,variety:new Set(),coins:new Set(),peak:0,held:new Set(),message:'',messageTime:0,time:0,armed:true}}
function cue(s,text){s.message=text;s.messageTime=1.4}
function start(s){if(['intro','prepare'].includes(s.phase)&&s.slots.length===4&&new Set(s.slots).size===4&&s.slots.every(id=>TRICKS.some(t=>t.id===id)))s.phase='ride'}
function fall(s,reason){s.falls++;s.crash=.85;s.air=null;s.v=0;s.x*=.60;s.speed=26;s.combo=0;s.lastWall=0;s.edgeTime=0;cue(s,reason+' • Wipeout!')}
function launch(s,force=false){let wall=Math.sign(s.x);if(!s.armed||!wall||s.air||s.crash>0||s.speed<30||Math.abs(s.x)<.70)return false;
 let peak=clamp(.7+(s.speed-30)*.035,.7,2.5);
 s.air={wall,t:0,duration:2.10+(s.speed-30)/88,peak,trick:null,land:null,cursor:0,pick:true};s.x=wall*.94;s.v=0;s.armed=false;s.edgeTime=0;cue(s,'Pick a trick · D-pad + A');return true
}
function currentHeight(s){let q=s.air;return q?Math.sin(Math.PI*clamp(q.t/q.duration,0,1))*q.peak:0}
function collect(s,prev){if(s.crash>0)return;let h=currentHeight(s);for(let c of COINS){if(s.coins.has(c.id)||c.d<prev-7||c.d>s.distance+7)continue;if(Math.abs(c.x-s.x)>.18)continue;if(c.h===0?h>.27:!s.air||Math.abs(c.h-h)>.42)continue;s.coins.add(c.id)}}
function tick(s,dt){if(s.phase!=='ride')return;dt=clamp(dt,0,.06);let prev=s.distance;s.time+=dt;s.messageTime=Math.max(0,s.messageTime-dt);
 if(s.crash>0){s.crash=Math.max(0,s.crash-dt);s.distance+=s.speed*dt*.45}
 else if(s.air){let q=s.air;q.t+=dt;s.distance+=s.speed*dt;s.peak=Math.max(s.peak,currentHeight(s));
   if(q.pick&&q.t/q.duration>.57){q.pick=false;cue(s,'No trick · Safe landing')}
   collect(s,prev);
   if(q.t>=q.duration){s.x=q.wall*.70;s.v=-q.wall*.66;s.air=null;
     if(q.trick&&q.land!=='bad'){
      let clean=q.land==='perfect';s.combo=clean&&s.lastWall===-q.wall?s.combo+1:1;s.lastWall=q.wall;s.bestCombo=Math.max(s.bestCombo,s.combo);s.landed++;if(!clean)s.sloppy++;
      let move=TRICKS.find(t=>t.id===q.trick),novel=!s.variety.has(q.trick),repeat=s.lastTrick===q.trick;let points=Math.round((move.points+q.peak*28+Math.max(0,s.combo-1)*35+(novel?20:0))*(clean?1:.45)*(repeat?.72:1));s.score+=points;s.variety.add(q.trick);s.lastTrick=q.trick;s.speed=clamp(s.speed+(clean?8:-5),30,82);cue(s,'+'+points+(clean?' · Combo ×'+s.combo:' · Sloppy landing'))
     }else if(q.trick){fall(s,'Bad landing')}else{cue(s,'Safe hop');s.combo=0;s.lastWall=0}
   }
 }else{
   let dir=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);
   let throttle=s.held.has('down')?1.22:s.held.has('up')?.65:1;
   let target=(s.held.has('b')?26:60*throttle)+Math.min(7,s.combo*1.5);
   s.speed+=(target-s.speed)*dt*.70;s.v+=((dir*.99)-s.v)*Math.min(1,dt*3.2);
   // A rider drifting down from a bank must re-enter the middle before another launch.
   if(!s.armed&&dir===Math.sign(s.x)&&Math.abs(s.x)>.62)s.v=-Math.sign(s.x)*.62;
   s.x=clamp(s.x+s.v*dt,-1,1);s.distance+=s.speed*dt;
   if(Math.abs(s.x)<.55)s.armed=true;
   collect(s,prev);
   if(s.armed&&Math.abs(s.x)>.78&&dir===Math.sign(s.x))launch(s);
   if(s.armed&&Math.abs(s.x)>.93&&dir===Math.sign(s.x)){s.edgeTime+=dt;if(s.edgeTime>.9)fall(s,'Clipped the lip')}else s.edgeTime=0;
 }
 if(s.distance>=LENGTH&&!s.air){s.distance=LENGTH;s.phase='finish';s.held.clear()}
}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);
 if(s.phase!=='ride'||s.crash>0)return;
 if(s.air){let q=s.air,p=q.t/q.duration;
   if(q.pick&&['up','down','left','right'].includes(k)){q.cursor=(q.cursor+(['up','left'].includes(k)?3:1))%4}
   else if(k==='a'&&q.pick){q.trick=s.slots[q.cursor];q.pick=false;cue(s,'Tap A again in green zone')}
   else if(k==='b'&&q.pick){q.pick=false;cue(s,'Safe hop')}
   else if(k==='a'&&q.trick&&!q.pick&&q.land!=='perfect'){if(p>=.66&&p<=.99){q.land='perfect';cue(s,'Landing locked!')}else if(p>=.47){q.land='sloppy';cue(s,'Early landing · A again in green')}else {q.land='bad';cue(s,'Too early · Recover with A in green')}}
 }else if(k==='a'){if(!launch(s))cue(s,Math.abs(s.x)<.70?'Carve toward either wall':'More momentum needed')}
}
const api={LENGTH,TRICKS,COINS,create,start,tick,input,currentHeight};if(typeof module!=='undefined')module.exports=api;else root.Pipeline=api;
})(typeof window==='undefined'?globalThis:window);
