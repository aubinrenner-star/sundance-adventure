(function(root){
'use strict';
const LENGTH=4660,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TRICKS=[{id:'ollie',name:'Ollie',points:42},{id:'nosepress',name:'Nose Press',points:46},{id:'tailpress',name:'Tail Press',points:46},{id:'tripod',name:'Tripod',points:75},{id:'penguinslide',name:'Penguin Slide',points:60},{id:'tamedog',name:'Tame Dog',points:125},{id:'back360',name:'Backside 360',points:115},{id:'spin2160',name:'2160 Grab',points:180},{id:'indy',name:'Indy Grab',points:65},{id:'front180',name:'Frontside 180',points:80},{id:'helicopter',name:'Helicopter',points:95},{id:'cattrackflap',name:'Cat Track Flap',points:50,secret:true}];
// One deliberately spaced collectible every 194 distance units; two ground
// coins for each airborne coin, with only four directly on the center line.
const COINS=Array.from({length:24},(_,i)=>{
 const d=85+i*194;
 if(i%3===2){const n=Math.floor(i/3);return{id:i,d,x:n%2===0?-.96:.96,h:n%3===0?1.25:.8}}
 const n=i-Math.floor(i/3);return{id:i,d,x:[0,-.44,.48,-.26,.26,-.52,0,.43][n%8],h:0}
});
const LEGENDARY=['quadcork1800grab','laidoutwildcat','fullmoon'];TRICKS.push({id:'quadcork1800grab',name:'Quad Cork 1800 Grab',points:200,secret:true},{id:'laidoutwildcat',name:'Laid-out Wildcat',points:150,secret:true},{id:'fullmoon',name:'Full Moon',points:90,secret:true});const bigEnough=(id,peak)=>id==='quadcork1800grab'?peak>=2.1:id==='laidoutwildcat'?peak>=1.5:true;
const LAND_MS={quadcork1800grab:205,laidoutwildcat:285,fullmoon:390,ollie:528,nosepress:508,tailpress:508,tripod:373,penguinslide:432,tamedog:237,back360:257,spin2160:180,indy:470,front180:360,helicopter:305,cattrackflap:480};
function configureScoring(s,p={}){
 s.basePoints=Object.fromEntries([...TRICKS,...SKI].map(t=>[t.id,Number.isFinite(p.basePoints?.[t.id])?p.basePoints[t.id]:t.points+15*Math.min(2,Math.floor((Number(p.landings?.[t.id])||0)/3))]));
 s.initialLandCounts={...(p.landCounts||{})};s.mastery={...(p.landings||{})};s.packSave=p.gear?.pack===true;s.packUsed=false;s.gear={trick:Number(p.gear?.trick)||1,airScore:Number(p.gear?.airScore)||1,landing:Math.max(0,Number(p.gear?.landing)||0)};
}
function coreValue(s,id,count=0){const t=find(id);if(!t)return 0;const n=(s.initialLandCounts?.[id]||0)+count,bonus=(s.gear?.trick||1)*(['nosepress','tailpress','tripod','penguinslide'].includes(id)?1:s.gear?.airScore||1);return Math.round((s.basePoints?.[id]??t.points)*(bonus*1.25)*(n===0?1:n===1?.8:.5))}
function landingMs(s,id,q){return (LAND_MS[id]||find(id)?.land||375)*(.90-.22*momentum(s).p)+Math.min(2,Math.floor((Number(s.mastery?.[id])||0)/3))*.015*q.duration*1000+(s.gear?.landing||0)}
function momentum(s){const p=clamp(s.distance/LENGTH,0,1);return {p,lateral:1.15+.75*p,response:4+2.2*p,returnV:.78+.45*p,recovery:.72+.44*p,target:48+46*p,cap:60+54*p,accel:.85+.25*p}}
const SKI=(root.SundanceSkiTricks?.LIST||[]).map(t=>({id:t.id,name:t.name,points:t.points,ski:true,land:t.land}));const find=id=>TRICKS.find(t=>t.id===id)||SKI.find(t=>t.id===id);
function create(slots=[],seed=(Date.now()>>>0)){return {seed:seed||1,feedback:"",feedbackTime:0,phase:'intro',health:5,rescue:null,flow:0,slotCount:4,landCounts:{},slideUntil:0,slots:[...slots],distance:0,speed:38,x:0,v:0,edgeTime:0,air:null,crash:0,falls:0,score:0,coreScore:0,styleScore:0,landed:0,missed:0,sloppy:0,bestCombo:0,combo:0,lastWall:0,lastTrick:null,variety:new Set(),coins:new Set(),peak:0,held:new Set(),message:'',messageTime:0,time:0,armed:true,brettChallengeActive:false,tamedogLocked:false,brettOutcome:null}}
function feedback(s,text){s.feedback=text;s.feedbackTime=.8}
function cue(s,text){s.message=text;s.messageTime=1.4}
function start(s){if(['intro','prepare'].includes(s.phase)&&s.slots.filter(Boolean).length===s.slotCount&&new Set(s.slots.filter(Boolean)).size===s.slotCount&&s.slots.every(id=>!id||find(id)&&!(id==='tamedog'&&s.tamedogLocked)))s.phase='ride'}
function configureBrett(s,active,locked){s.brettChallengeActive=active===true&&!locked;s.tamedogLocked=locked===true;s.brettOutcome=null;if(s.tamedogLocked)s.slots=s.slots.map(id=>id==='tamedog'?null:id)}
function resolveBrett(s,q,clean){if(q.trick!=='tamedog'||!s.brettChallengeActive||s.brettOutcome)return;
 s.brettChallengeActive=false;s.brettOutcome=clean?'landed':'failed';
 if(!clean){s.tamedogLocked=true;s.slots=s.slots.map(id=>id==='tamedog'?null:id)}
}
function takeBrettOutcome(s){const result=s.brettOutcome;s.brettOutcome=null;return result}
// A Tame Dog chosen late still gets a complete readable roll before the green zone.
// Other moves retain exactly their original timing.
function chooseTrick(s,q,id){if(id==='tamedog'&&s.tamedogLocked||id==='spin2160'&&q.peak<1.2||!bigEnough(id,q.peak))return false;
 if(id==='penguinslide'&&!s.slots.includes(id)&&!q.order?.includes(id))return false;const heightBefore=currentHeight(s);q.trick=id;q.pick=false;q.chosenAt=q.t;
 if(id==='tripod'){
  // Plant on the snowy pipe lip rather than pretending to be an aerial flip.
  const center=q.t+.78;q.chosenHeight=heightBefore;q.duration=q.t+1.12;
  const width=landingMs(s,id,q)/1000;q.landFrom=(center-width/2)/q.duration;q.landTo=(center+width/2)/q.duration;
 }else{
  const center=q.duration*(q.landFrom+q.landTo)/2,width=landingMs(s,id,q)/1000;
  q.landFrom=Math.max(q.pickUntil??.57,(center-width/2)/q.duration);q.landTo=Math.min(.99,(center+width/2)/q.duration);
 }
 if(['back360','spin2160','front180','helicopter','ski360',...LEGENDARY].includes(id)){const start=q.duration*q.landFrom,end=q.duration*q.landTo,shift=Math.max(0,q.t+(id==='quadcork1800grab'?2.20:id==='laidoutwildcat'?1.2:id==='spin2160'?1.9:id==='front180'?.45:id==='ski360'?.6:.75)-start);q.chosenProgress=q.t/q.duration;q.duration+=shift;q.spinEnd=start+shift;if(LEGENDARY.includes(id))q.legendaryVisualEnd=Math.min(q.spinEnd,q.chosenAt+(id==='quadcork1800grab'?2.20:1.05));q.landFrom=q.spinEnd/q.duration;q.landTo=Math.min(.99,(end+shift)/q.duration)}
 if(id==='tamedog'){const start=q.duration*q.landFrom,end=q.duration*q.landTo,shift=Math.max(0,q.t+1.05-start);q.chosenProgress=q.t/q.duration;q.duration+=shift;q.rollEnd=start+shift;q.landFrom=q.rollEnd/q.duration;q.landTo=(end+shift)/q.duration}
 return true
}
function tameDogSpin(q){const t=clamp((q.t-q.chosenAt)/Math.max(.001,q.rollEnd-q.chosenAt),0,1),roll=360*t*t*(3-2*t);const pose=roll<25?'downhill':roll<105?'pop':roll<248?'invert':'land';const baked={downhill:0,pop:50,invert:180,land:360}[pose];return{pose,roll,angle:(roll-baked)*Math.PI/180,t}}

function fall(s,reason){if(s.phase!=='ride'||s.crash>0)return false;s.falls++;const saved=s.packSave&&s.health<=1;if(saved){s.packSave=false;s.packUsed=true}else s.health=Math.max(0,s.health-1);s.crash=.85;s.flapUntil=0;s.air=null;s.v=0;s.x*=.60;s.speed=26;s.combo=0;s.flow=0;s.lastWall=0;s.edgeTime=0;feedback(s,'OOF!');cue(s,saved?'Avalanche pack saved your last heart!':reason+' · Try again!');if(s.health===0){s.phase='rescue';s.crash=0;s.held.clear();s.rescue={reason,x:s.x,distance:s.distance,time:s.time};cue(s,'Ski Patrol is on the way…')}return true}
function launch(s,force=false){let wall=Math.sign(s.x);if(!s.armed||!wall||s.air||s.crash>0||s.speed<30||Math.abs(s.x)<.70)return false;
 const m=momentum(s),p=m.p,peak=clamp(.7+(s.speed-30)*.035,.7,2.5+.8*p);
 const allowed=id=>bigEnough(id,peak)&&(id!=='spin2160'||peak>=1.2)&&!(id==='tamedog'&&s.tamedogLocked);
 const usable=id=>!!id&&allowed(id),order=[...s.slots],eligible=order.filter(usable);
 s.air={wall,t:0,duration:2.12+Math.min(.24,(s.speed-30)/150)-.70*p,pickUntil:.57-.015*p,landFrom:.66-.10*p,landTo:.99-.11*p,peak,trick:null,noTrick:eligible.length===0,land:null,cursor:Math.max(0,order.findIndex(usable)),pick:eligible.length>0,order,usable:order.map(usable)};s.x=wall*.94;s.v=0;s.armed=false;s.edgeTime=0;cue(s,eligible.length?'D-pad picks a trick':'B in green to land');return true
}
function currentHeight(s){let q=s.air;if(!q)return 0;if(q.trick==='tripod'&&Number.isFinite(q.chosenHeight))return q.chosenHeight*Math.max(0,1-(q.t-q.chosenAt)/.18);const progress=['tamedog','back360','spin2160','front180','helicopter',...LEGENDARY].includes(q.trick)&&Number.isFinite(q.chosenProgress)?q.chosenProgress+(1-q.chosenProgress)*clamp((q.t-q.chosenAt)/Math.max(.001,q.duration-q.chosenAt),0,1):q.t/q.duration;return Math.sin(Math.PI*clamp(progress,0,1))*q.peak}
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
      let novel=!s.variety.has(q.trick),core=coreValue(s,q.trick,s.landCounts[q.trick]-1),style=(['penguinslide','tripod'].includes(q.trick)?0:Math.min(20,Math.round(q.peak*8)))+Math.min(18,Math.max(0,s.combo-1)*4)+(novel?6:0);const points=core+style;s.coreScore+=core;s.styleScore+=style;s.score+=points;s.variety.add(q.trick);s.lastTrick=q.trick;s.speed=clamp(s.speed+(['penguinslide','tripod'].includes(q.trick)?0:alternating?12:7),30,momentum(s).cap);if(q.trick==='cattrackflap'){s.flapUntil=s.time+2;s.flapSpeed=Math.max(s.speed,momentum(s).cap)*1.12;s.speed=s.flapSpeed}feedback(s,'NICE!');cue(s,'+'+points+' · Combo ×'+s.combo+(q.trick==='cattrackflap'?' · Flap boost!':''))
     }else if(q.noTrick&&q.land==='perfect'){feedback(s,'NICE!');cue(s,'Clean landing · No trick')}else {s.missed++;fall(s,q.trick||q.noTrick?'Missed landing':'Missed trick')}

   }
 }else{
   let dir=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);
   let throttle=s.held.has('up')?.60:s.held.has('down')||s.held.has('b')?1.32:1;
   const m=momentum(s),flap=(s.flapUntil||0)>s.time;let target=flap?s.flapSpeed:Math.min(m.cap,m.target*throttle+(s.held.has('up')?0:s.flow));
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
const trickDirections=['up','left','right','down'];
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);
 if(s.phase!=='ride'||s.crash>0)return;
 if(s.air){let q=s.air,p=q.t/q.duration;
   if(q.pick&&trickDirections.includes(k)){const i=trickDirections.indexOf(k);s.held.delete(k);if(q.order[i]&&q.usable?.[i]!==false){q.cursor=i;if(chooseTrick(s,q,q.order[i])){s.held.delete(k);cue(s,'B in the green zone to land')}}}
   else if(k==='a'&&q.pick){if(q.order[q.cursor]&&chooseTrick(s,q,q.order[q.cursor]))cue(s,'B in the green zone to land')}
   else if(k==='b'&&q.pick){cue(s,'Pick a direction, then time B')}
   else if(k==='b'&&(q.trick||q.noTrick)&&!q.pick&&q.land!=='perfect'){if(p>=(q.landFrom??.66)&&p<=(q.landTo??.99)){q.land='perfect';cue(s,'Landing locked!')}else{q.land='bad';resolveBrett(s,q,false);s.missed++;fall(s,p<(q.landFrom??.66)?'Too early':'Too late')}}
 }else if(k==='a'){cue(s,'Carve into either wall to jump automatically')}
}
const api={trickDirections,LENGTH,TRICKS,SKI,find,COINS,LAND_MS,configureScoring,coreValue,landingMs,momentum,create,start,tick,input,currentHeight,configureBrett,takeBrettOutcome,tameDogSpin};if(typeof module!=='undefined')module.exports=api;else root.Pipeline=api;
})(typeof window==='undefined'?globalThis:window);
