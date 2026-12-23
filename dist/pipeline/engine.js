(function(root){
'use strict';
const LENGTH=4660,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TRICKS=[{id:'ollie',name:'Ollie',points:45},{id:'nollie',name:'Nollie',points:60},{id:'nosepress',name:'Nose Press',points:75},{id:'tailpress',name:'Tail Press',points:90},{id:'tripod',name:'Tripod',points:75},{id:'penguinslide',name:'Penguin Slide',points:75},{id:'tamedog',name:'Tame Dog',points:125}];
// One deliberately spaced collectible every 194 distance units; two ground
// coins for each airborne coin, with only four directly on the center line.
const COINS=Array.from({length:24},(_,i)=>{
 const d=85+i*194;
 if(i%3===2){const n=Math.floor(i/3);return{id:i,d,x:n%2===0?-.96:.96,h:n%3===0?1.25:.8}}
 const n=i-Math.floor(i/3);return{id:i,d,x:[0,-.44,.48,-.26,.26,-.52,0,.43][n%8],h:0}
});
function momentum(s){const p=clamp(s.distance/LENGTH,0,1);return {p,lateral:1.15+.75*p,response:4+2.2*p,returnV:.78+.45*p,recovery:.72+.44*p,target:48+46*p,cap:60+54*p,accel:.85+.25*p}}
function create(slots=[],seed=(Date.now()>>>0)){return {seed:seed||1,lastPicker:null,feedback:"",feedbackTime:0,phase:'intro',health:5,rescue:null,flow:0,slotCount:4,landCounts:{},slideUntil:0,slots:[...slots],distance:0,speed:38,x:0,v:0,edgeTime:0,air:null,crash:0,falls:0,score:0,landed:0,missed:0,sloppy:0,bestCombo:0,combo:0,lastWall:0,lastTrick:null,variety:new Set(),coins:new Set(),peak:0,held:new Set(),message:'',messageTime:0,time:0,armed:true,brettChallengeActive:false,tamedogLocked:false,brettOutcome:null}}
function feedback(s,text){s.feedback=text;s.feedbackTime=.8}
function rng(s){let x=s.seed;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296}
function shufflePicker(s){let previous=s.lastPicker||s.slots,order;
 for(let attempt=0;attempt<32;attempt++){order=[...s.slots];for(let i=order.length-1;i>0;i--){let j=Math.floor(rng(s)*(i+1));[order[i],order[j]]=[order[j],order[i]]}if(order.every((id,i)=>id!==previous[i]))break}
 if(order.length>1&&order.some((id,i)=>id===previous[i])&&previous.length===order.length&&previous.every(id=>order.includes(id)))order=[...previous.slice(1),previous[0]];
 s.lastPicker=[...order];return order
}
function cue(s,text){s.message=text;s.messageTime=1.4}
function start(s){if(['intro','prepare'].includes(s.phase)&&s.slots.length===s.slotCount&&new Set(s.slots).size===s.slotCount&&s.slots.every(id=>TRICKS.some(t=>t.id===id)&&!(id==='tamedog'&&s.tamedogLocked)))s.phase='ride'}
function configureBrett(s,active,locked){s.brettChallengeActive=active===true&&!locked;s.tamedogLocked=locked===true;s.brettOutcome=null;if(s.tamedogLocked)s.slots=s.slots.filter(id=>id!=='tamedog')}
function resolveBrett(s,q,clean){if(q.trick!=='tamedog'||!s.brettChallengeActive||s.brettOutcome)return;
 s.brettChallengeActive=false;s.brettOutcome=clean?'landed':'failed';
 if(!clean){s.tamedogLocked=true;s.slots=s.slots.filter(id=>id!=='tamedog');s.lastPicker=null}
}
function takeBrettOutcome(s){const result=s.brettOutcome;s.brettOutcome=null;return result}
// A Tame Dog chosen late still gets a complete readable roll before the green zone.
// Other moves retain exactly their original timing.
function chooseTrick(s,q,id){if(id==='tamedog'&&s.tamedogLocked)return false;
 if(id==='penguinslide'&&!s.slots.includes(id))return false;const heightBefore=currentHeight(s);q.trick=id;q.pick=false;q.chosenAt=q.t;
 if(id==='tripod'){
  // Plant on the snowy pipe lip rather than pretending to be an aerial flip.
  const width=.38-.10*momentum(s).p,center=q.t+.78;q.chosenHeight=heightBefore;q.duration=q.t+1.12;
  q.landFrom=(center-width/2)/q.duration;q.landTo=(center+width/2)/q.duration;
 }
 if(id==='tamedog'){const start=q.duration*q.landFrom,end=q.duration*q.landTo,shift=Math.max(0,q.t+1.05-start);q.chosenProgress=q.t/q.duration;q.duration+=shift;q.rollEnd=start+shift;q.landFrom=q.rollEnd/q.duration;q.landTo=(end+shift)/q.duration}
 return true
}
function tameDogSpin(q){const t=clamp((q.t-q.chosenAt)/Math.max(.001,q.rollEnd-q.chosenAt),0,1),roll=360*t*t*(3-2*t);const pose=roll<25?'downhill':roll<105?'pop':roll<248?'invert':'land';const baked={downhill:0,pop:50,invert:180,land:360}[pose];return{pose,roll,angle:(roll-baked)*Math.PI/180,t}}

function fall(s,reason){if(s.phase!=='ride'||s.crash>0)return false;s.falls++;s.health=Math.max(0,s.health-1);s.crash=.85;s.air=null;s.v=0;s.x*=.60;s.speed=26;s.combo=0;s.flow=0;s.lastWall=0;s.edgeTime=0;feedback(s,'OOF!');cue(s,reason+' · Try again!');if(s.health===0){s.phase='rescue';s.crash=0;s.held.clear();s.rescue={reason,x:s.x,distance:s.distance,time:s.time};cue(s,'Ski Patrol is on the way…')}return true}
function launch(s,force=false){let wall=Math.sign(s.x);if(!s.armed||!wall||s.air||s.crash>0||s.speed<30||Math.abs(s.x)<.70)return false;
 const m=momentum(s),p=m.p,peak=clamp(.7+(s.speed-30)*.035,.7,2.5+.8*p);
 s.air={wall,t:0,duration:2.12+Math.min(.24,(s.speed-30)/150)-.70*p,pickUntil:.57-.015*p,landFrom:.66-.10*p,landTo:.99-.11*p,peak,trick:null,noTrick:s.slots.length===0,land:null,cursor:0,pick:s.slots.length>0,order:s.slots.length?shufflePicker(s):[]};s.x=wall*.94;s.v=0;s.armed=false;s.edgeTime=0;cue(s,s.slots.length?'Pick a trick · D-pad + A':'B in green to land');return true
}
function currentHeight(s){let q=s.air;if(!q)return 0;if(q.trick==='tripod'&&Number.isFinite(q.chosenHeight))return q.chosenHeight*Math.max(0,1-(q.t-q.chosenAt)/.18);const progress=q.trick==='tamedog'&&Number.isFinite(q.chosenProgress)?q.chosenProgress+(1-q.chosenProgress)*clamp((q.t-q.chosenAt)/Math.max(.001,q.duration-q.chosenAt),0,1):q.t/q.duration;return Math.sin(Math.PI*clamp(progress,0,1))*q.peak}
function collect(s,prev){if(s.crash>0)return;let h=currentHeight(s);for(let c of COINS){if(s.coins.has(c.id)||c.d<prev-7||c.d>s.distance+7)continue;if(Math.abs(c.x-s.x)>.18)continue;if(c.h===0?h>.27:!s.air||Math.abs(c.h-h)>.42)continue;s.coins.add(c.id)}}
function tick(s,dt){if(s.phase!=='ride')return;dt=clamp(dt,0,.06);let prev=s.distance;s.time+=dt;s.messageTime=Math.max(0,s.messageTime-dt);s.feedbackTime=Math.max(0,s.feedbackTime-dt);
 if(s.crash>0){s.crash=Math.max(0,s.crash-dt);s.distance+=s.speed*dt*.45}
 else if(s.air){let q=s.air;q.t+=dt;s.distance+=s.speed*dt;s.peak=Math.max(s.peak,currentHeight(s));
   if(q.pick&&q.t/q.duration>(q.pickUntil??.57)){q.pick=false;cue(s,'Missed trick · Try again!')}
   collect(s,prev);
   if(q.t>=q.duration){s.x=q.wall*.70;s.v=-q.wall*momentum(s).returnV;s.air=null;
     resolveBrett(s,q,!!q.trick&&q.land==='perfect');
     if(q.trick&&q.land==='perfect'){if(q.trick==='penguinslide')s.slideUntil=s.time+.9;
      const alternating=s.lastWall===-q.wall;s.combo=alternating?s.combo+1:1;s.flow=alternating?Math.min(16,s.flow+4):Math.min(4,s.flow+2);s.lastWall=q.wall;s.bestCombo=Math.max(s.bestCombo,s.combo);s.landed++;s.landCounts[q.trick]=(s.landCounts[q.trick]||0)+1;
      let move=TRICKS.find(t=>t.id===q.trick),novel=!s.variety.has(q.trick),repeat=s.lastTrick===q.trick;let points=Math.round((move.points+(['penguinslide','tripod'].includes(q.trick)?0:q.peak*28)+Math.max(0,s.combo-1)*35+(novel?20:0))*(repeat?.72:1));s.score+=points;s.variety.add(q.trick);s.lastTrick=q.trick;s.speed=clamp(s.speed+(['penguinslide','tripod'].includes(q.trick)?0:alternating?12:7),30,momentum(s).cap);feedback(s,'NICE!');cue(s,'+'+points+' · Combo ×'+s.combo)
     }else if(q.noTrick&&q.land==='perfect'){feedback(s,'NICE!');cue(s,'Clean landing · No trick')}else {s.missed++;fall(s,q.trick||q.noTrick?'Missed landing':'Missed trick')}

   }
 }else{
   let dir=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);
   let throttle=s.held.has('up')?.60:s.held.has('down')?1.32:1;
   const m=momentum(s);let target=Math.min(m.cap,m.target*throttle+(s.held.has('up')?0:s.flow));
   s.speed+=(target-s.speed)*dt*m.accel;s.v+=((dir*m.lateral)-s.v)*Math.min(1,dt*m.response);
   // A rider drifting down from a bank must re-enter the middle before another launch.
   if(!s.armed&&dir===Math.sign(s.x)&&Math.abs(s.x)>.62)s.v=-Math.sign(s.x)*m.recovery;
   s.x=clamp(s.x+s.v*dt,-1,1);s.distance+=s.speed*dt;
   if(Math.abs(s.x)<.55)s.armed=true;
   collect(s,prev);
   if(s.time>=s.slideUntil&&s.armed&&Math.abs(s.x)>.78&&dir===Math.sign(s.x))launch(s);
   if(s.armed&&Math.abs(s.x)>.93&&dir===Math.sign(s.x)){s.edgeTime+=dt;if(s.edgeTime>.9)fall(s,'Clipped the lip')}else s.edgeTime=0;
 }
 if(s.phase==='ride'&&s.distance>=LENGTH&&!s.air){s.distance=LENGTH;s.phase='finish';s.held.clear()}
}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);
 if(s.phase!=='ride'||s.crash>0)return;
 if(s.air){let q=s.air,p=q.t/q.duration;
   if(q.pick&&['up','down','left','right'].includes(k)){q.cursor=(q.cursor+(['up','left'].includes(k)?q.order.length-1:1))%q.order.length}
   else if(k==='a'&&q.pick){if(chooseTrick(s,q,q.order[q.cursor]))cue(s,'B in the green zone to land')}
   else if(k==='b'&&q.pick){cue(s,'Pick with A, then land with B')}
   else if(k==='b'&&(q.trick||q.noTrick)&&!q.pick&&q.land!=='perfect'){if(p>=(q.landFrom??.66)&&p<=(q.landTo??.99)){q.land='perfect';cue(s,'Landing locked!')}else if(p>=.47){q.land='bad';cue(s,'Early landing · B again in green')}else {q.land='bad';cue(s,'Too early · Recover with B in green')}}
 }else if(k==='a'){cue(s,'Carve into either wall to jump automatically')}
}
const api={LENGTH,TRICKS,COINS,momentum,create,start,tick,input,currentHeight,configureBrett,takeBrettOutcome,tameDogSpin};if(typeof module!=='undefined')module.exports=api;else root.Pipeline=api;
})(typeof window==='undefined'?globalThis:window);
