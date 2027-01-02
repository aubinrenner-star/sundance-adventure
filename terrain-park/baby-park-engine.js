(function(root){
'use strict';
// Only the Big Air prototype page sets a course. Without one everything below is Maverick.
const COURSE=root.ParkCourse||null;
const LINES=COURSE?COURSE.lines:[
 {id:'green',name:'Easy Line',desc:'Wide boxes & little jumps',length:625,window:1.45,balance:.68,landWindow:.20,features:[[95,80,'box',31],[205,45,'jump',32],[330,115,'box',25],[445,80,'jump',26],[555,80,'rail',22]]},
 {id:'blue',name:'Progression Line',desc:'Rails, boxes & bigger air',length:740,window:1.25,balance:1.18,landWindow:.17,features:[[95,47,'rail',21],[205,110,'jump',23],[325,80,'box',23],[440,49,'rail',20],[555,111,'jump',23],[675,80,'box',21]]},
 {id:'black',name:'Expert Line',desc:'Narrow rails & quick landings',length:820,window:1.1,balance:1.4,landWindow:.145,features:[[95,110,'rail',18],[205,40,'jump',20],[315,82,'rail',17],[425,116,'box',19],[535,50,'jump',19],[645,108,'rail',17],[755,80,'jump',20]]}
].map(l=>({...l,features:l.features.map(([y,x,type,width],index)=>({id:index,y,x,type,width,variant:type==='rail'?(l.id==='green'?'red-rail':l.id==='blue'?(index===0?'a-frame':'rainbow-rail'):(index===0?'zigzag-rail':index===2?'a-frame':'rainbow-rail')):type==='box'?(l.id==='green'?'wide-box':'raised-box'):l.id==='black'&&index===6?'quarter-pipe':'kicker'})),coins:[{id:0,y:48,x:80},{id:1,y:Math.round(l.length*.48),x:40},{id:2,y:l.length-38,x:110}]}));
const TRICKS=[{id:'ollie',name:'Ollie',score:42,type:'air',difficulty:1},{id:'nosepress',name:'Nose Press',score:46,type:'press',difficulty:1},{id:'tailpress',name:'Tail Press',score:46,type:'press',difficulty:1},{id:'tripod',name:'Tripod',score:75,type:'ground',difficulty:2,pose:'tripod'},{id:'penguinslide',name:'Penguin Slide',score:60,type:'air',difficulty:2,pose:'penguinslide'},{id:'tamedog',name:'Tame Dog',score:125,type:'air',difficulty:3,pose:'tamedog-pop'},{id:'back360',name:'Backside 360',score:115,type:'air',difficulty:3,pose:'back360'},{id:'spin2160',name:'2160 Grab',score:180,type:'air',difficulty:4,pose:'spin2160'},{id:'indy',name:'Suitcase Grab',score:65,type:'air',difficulty:2,pose:'indy'},{id:'front180',name:'Frontside 180',score:80,type:'air',difficulty:2,pose:'front180'},{id:'helicopter',name:'Helicopter',score:95,type:'air',difficulty:2,pose:'helicopter'},{id:'cattrackflap',name:'Cat Track Flap',score:50,type:'air',difficulty:1,pose:'cattrackflap',secret:true}];TRICKS.push({id:'quadcork1800grab',name:'Quadruple Cork',score:200,type:'air',difficulty:4,pose:'quadcork1800grab'},{id:'laidoutwildcat',name:'Laid-out Wildcat',score:150,type:'air',difficulty:3,pose:'laidoutwildcat'},{id:'fullmoon',name:'Full Moon',score:90,type:'air',difficulty:2,pose:'fullmoon',secret:true});const SKI=(root.SundanceSkiTricks?.LIST||[]).map(t=>({id:t.id,name:t.name,score:t.points,type:'air',difficulty:1,land:t.land,ski:true}));const find=id=>TRICKS.find(t=>t.id===id)||SKI.find(t=>t.id===id);const JUMP=TRICKS.filter(t=>t.type==='air');const BASIC={id:'fifty-fifty',name:'Slide',score:20,type:'slide',pose:'slide',difficulty:1};const MOVE_LIST=[...TRICKS,...SKI,BASIC];
// Existing approved trick pose IDs only. The park prototype does not unlock
// tricks or spend/award any currency in Blake's main adventure.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function create(seed=Date.now(),learned=TRICKS.filter(t=>!['tamedog','penguinslide','tripod','back360','spin2160','helicopter','indy','cattrackflap','fullmoon'].includes(t.id)).map(t=>t.id)){const available=[...TRICKS,...SKI].filter(t=>learned.includes(t.id));return{seed:seed>>>0||1,available,allowed:[...learned],mode:'select',line:0,index:0,slots:[],resumeMode:null,menuIndex:0,instructionIndex:0,resultIndex:0,exitReason:null,held:new Set(),best:{},recordCoins:0,run:null}};
const LAND_MS={ollie:528,nosepress:508,tailpress:508,tripod:373,penguinslide:432,tamedog:237,back360:257,spin2160:180,quadcork1800grab:205,laidoutwildcat:285,fullmoon:390,indy:470,front180:360,helicopter:305,cattrackflap:480,'fifty-fifty':528};
function configureScoring(s,p={}){if('pack' in p){s.packSave=p.pack===true;s.packUsed=false}s.mastery={...(p.landings||{})};s.gear={trick:p.equipment?.all_mountain_snowboard?1.1:1,airScore:p.equipment?.snowboard_boots?1.05:1,landing:p.equipment?.snowboard_bindings?100:0}}
function baseValue(s,m){return m.score+(m.id==='fifty-fifty'?0:15*Math.min(2,Math.floor((Number(s.mastery?.[m.id])||0)/3)))}
function slotCount(s){return Math.min(4,s.available.length)}
function chooseSport(s){const ski=!!LINES[s.line].ski,list=[...TRICKS,...SKI].filter(t=>(s.allowed||s.available.map(a=>a.id)).includes(t.id));if(s.ski===ski&&s.sportReady)return;s.sportReady=true;s.ski=ski;s.available=list;s.slots=[]}
function prepare(s){if(COURSE)chooseSport(s);if(s.ollieLines&&LINES[s.line]?.id==='black'){s.ollieNote=s.ollieLines[(s.ollieSaid=(s.ollieSaid||0)+1)%(s.ollieLines.length-1)];s.line=s.index=1;return}s.ollieNote='';s.mode='prepare';s.slots=arrangeSlots(s,s.slots?.some(Boolean)?s.slots:s.preferredSlots);s.index=0;s.held.clear()}
// Each slot is one arrow (↑ ← → ↓) and stays put; a learned trick with no arrow yet takes a free one.
function arrangeSlots(s,ids){const can=id=>s.available.some(t=>t.id===id),out=[null,null,null,null];(ids||[]).slice(0,4).forEach((id,i)=>{if(can(id)&&!out.includes(id))out[i]=id});for(const {id} of s.available)if(!out.includes(id)&&out.includes(null))out[out.indexOf(null)]=id;return out}
// A secret trick is listed only once it is learned.
function library(s){
 const learned=t=>s.available.some(a=>a.id===t.id);
 // Baby Park intentionally lists learned moves only; do not expose hidden tricks.
 return (COURSE?[...s.available]:[...TRICKS,...SKI].filter(t=>!t.secret||learned(t)))
  .sort((a,b)=>Number(learned(b))-Number(learned(a))||(learned(a)&&learned(b)?baseValue(s,b)-baseValue(s,a)||a.name.localeCompare(b.name):0));
}
function openLibrary(s,at=s.index){const choices=library(s);if(!choices.length){s.held.clear();return false}s.editingSlot=at;s.index=Math.max(0,choices.findIndex(t=>t.id===s.slots[at]));s.mode='library';s.held.clear();return true}
function equip(s){const id=library(s)[s.index]?.id;if(!s.available.some(t=>t.id===id))return false;const other=s.slots.indexOf(id),at=s.editingSlot;if(other>=0)[s.slots[at],s.slots[other]]=[s.slots[other],s.slots[at]];else s.slots[at]=id;s.mode='prepare';s.index=at;s.held.clear();return true}
function start(s){if(s.slots.filter(Boolean).length!==slotCount(s)||new Set(s.slots.filter(Boolean)).size!==s.slots.filter(Boolean).length||s.slots.some(id=>id!=null&&!s.available.some(t=>t.id===id))){prepare(s);return false}const l=LINES[s.line];s.run={x:80,y:0,vx:0,speed:s.line===2?27:20,top:s.line===2?27:20,clean:0,cleanMoves:[],lastJump:null,time:0,rideTime:0,score:0,combo:0,bestCombo:0,passes:0,falls:0,missed:0,used:new Set(),completed:new Set(),missedFeatures:new Set(),upHeldAt:null,hop:null,flatHop:0,takeoffArmed:false,slideUntil:0,launchY:0,launchDistance:0,health:s.initialHealth??5,perfectTamedog:null,rescueElapsed:0,entryX:80,coinPassed:new Set(),coins:new Set(),variety:new Set(),tricks:{},basePoints:Object.fromEntries(MOVE_LIST.map(m=>[m.id,baseValue(s,m)])),feature:null,pickerSpeed:23,stage:0,balance:0,unstable:0,move:null,message:'',messageTime:0,flash:0,result:null};s.mode='ride';s.held.clear()}
function bigAirFeature(s,f){return s.line===2&&f?.type==='jump'&&f.width>=20}
// What each arrow does on this feature. Tricks it cannot take stay listed but unusable.
// Rails and boxes allow a plain Slide on A, never by replacing an assigned arrow.
function arrows(s,f){
 const feature=!!f&&['jump','rail','box'].includes(f.type)&&LINES[s.line]?.features.some(v=>v.id===f.id&&v.type===f.type);
 return [0,1,2,3].map(i=>{const move=find(s.slots[i])||null;return {move,ok:feature&&!!move&&s.available.some(t=>t.id===move.id)&&!(s.brettPractice&&move.id==='tamedog'&&f.type!=='jump')}});
}
function pool(s,f){return [...arrows(s,f).filter(a=>a.ok).map(a=>a.move),...(f&&f.type!=='jump'?[BASIC]:[])]}
function choices(s){return arrows(s,s.run?.feature).map(a=>a.ok?a.move:null)}
// t, native art x, native art y, physical height. Front-to-back board contact points.
const RAIL_TRACKS={
 'zigzag-rail':[[0,20,57,4],[.20,24,47,4],[.36,29,43,4],[.53,41,36,4],[.70,30,27,4],[1,39,11,4]],
 'rainbow-rail':[[0,15,54,3],[.20,20,39,8],[.43,27,25,14],[.65,35,13,17],[.82,42,13,12],[1,46,19,3]],
 'a-frame':[[0,16,56,3],[.24,25,46,9],[.48,30,36,14],[.70,35,23,14],[.84,42,17,14],[1,46,19,3]],
 'red-rail':[[0,26,55,4],[.33,30,40,4],[.66,34,25,4],[1,38,12,4]],
 'wide-box':[[0,36,51,3],[1,36,12,3]],'raised-box':[[0,36,46,7],[1,36,7,7]]};
const balanceDuration=f=>2+(f?.type==='rail'?.2:0);
function railProfile(f,t){const points=RAIL_TRACKS[f?.variant]||RAIL_TRACKS['wide-box'];t=clamp(t,0,1);let a=points[0],b=points[points.length-1];for(let i=1;i<points.length;i++)if(t<=points[i][0]){a=points[i-1];b=points[i];break}const k=(t-a[0])/(b[0]-a[0]),lerp=i=>a[i]+(b[i]-a[i])*k;return {u:lerp(1)/72,v:lerp(2)/72,x:f.x+(lerp(1)/72-.5)*37,height:lerp(3)}}
// Each future trick can declare its own challenge level, independent of trail rating.
function moveDifficulty(s){return clamp(Math.round(Number(s.run?.move?.difficulty)||1),1,4)}
function challengeScale(s){return [1,.83,.65,.50][moveDifficulty(s)-1]}
function courseWindow(s){const f=s.run?.feature,m=s.run?.move,baseAir=f?.air||1.5,duration=m?.id==='quadcork1800grab'?Math.min(2.65,baseAir*1.15):baseAir;if(s.bunnyHopLesson&&s.easyBunnyHop)return{duration:2.6,from:.45,to:.95};if(!m)return{duration,from:.6,to:.97};
 const width=Math.max(420,LAND_MS[m.id]||m.land||375)*f.ease+(m.id==='tamedog'?90:0)+(s.gear?.landing||0),half=Math.min(.18,width/(duration*1000)/2),center=Math.min(.80,.97-half);return{duration,from:center-half,to:center+half}}
function landingWindow(s){if(COURSE)return courseWindow(s);const i=s.line,first=s.run?.feature?.id===0||s.run?.feature?.id===1;
 const base=i===0?(first?{duration:1.6,from:.38,to:.99}:{duration:1.4,from:.43,to:.99}):{duration:1.25,from:.58+i*.035,to:.98-i*.025};
 const m=s.run?.move;if(m?.id==='spin2160')base.duration=Math.max(base.duration,2.5);if(!m||(i===0&&first&&moveDifficulty(s)===1))return base;const center=(base.from+base.to)/2,master=Math.min(2,Math.floor((Number(s.mastery?.[m.id])||0)/3)),factor=[1,.82,.68][i],parkEase=m.id==='tamedog'?1.6:1.15;
 const width=(LAND_MS[m.id]||m.land||375)*factor*parkEase+master*.015*base.duration*1000+(s.gear?.landing||0),half=Math.min((base.to-base.from),width/(base.duration*1000))/2;
 return{duration:base.duration,from:center-half,to:center+half}}
function balanceWindow(s){const half=(s.line===0?.30:.25)*challengeScale(s);return{from:.5-half,to:.5+half}}
function selectLineAgain(s){s.mode='select';s.run=null;s.resumeMode=null;s.exitReason=null;s.held.clear()}
function leavePark(s,reason){s.mode='exited';s.exitReason=reason;s.run=null;s.resumeMode=null;s.held.clear()}
function openMenu(s){if(s.run)s.run.upHeldAt=null;if(s.mode==='instructions'){s.mode='menu'}else if(s.mode==='menu'){s.mode=s.resumeMode;s.resumeMode=null}else if(['ride','trick','takeoff','balance','land','prepare','library'].includes(s.mode)){s.resumeMode=s.mode;s.mode='menu';s.menuIndex=0}s.held.clear()}
// Big Air heights. Blake rides the shaped snow up to the lip, flies one arc, and meets the landing slope at the gold center.
function courseTouch(s){const w=landingWindow(s);return (w.from+w.to)/2}
function courseGround(s){return COURSE.ground(LINES[s.line].features,s.run.x,s.run.y)}
function moonAirProgress(s){const r=s.run,f=r?.feature;if(!f)return 0;const t=clamp(r.stage/landingWindow(s).duration,0,1),u=(t-JUMP_LIP)/(courseTouch(s)-JUMP_LIP),down=COURSE.height(f,f.y+f.fly),peak=clamp(.5+(down-COURSE.height(f,r.courseLaunchAt??courseLip(f)))/(8*f.peak),.2,.8);return u<=peak?clamp(.5*u/peak,0,.5):clamp(.5+.5*(u-peak)/(1-peak),.5,1)}
function courseLift(s){const r=s.run,f=r.feature,under=courseGround(s);if((s.mode!=='land'&&!r.tutorialAirborne)||!f)return under;const t=clamp(r.stage/landingWindow(s).duration,0,1),u=(t-JUMP_LIP)/(courseTouch(s)-JUMP_LIP);if(u<=0||u>=1)return under;const down=COURSE.height(f,f.y+f.fly),rise=COURSE.height(f,r.courseLaunchAt??courseLip(f));return Math.max(under+1,rise+(down-rise)*u+4*f.peak*u*(1-u))}
function chooseLine(s,n){s.line=s.story?(s.storySport==='ski'?1:0):clamp(n,0,LINES.length-1);s.index=s.line}
function endFeature(s,success){const r=s.run,f=r.feature;if(!f)return;if(COURSE)r.lastJump=f.id;
 if(success){
  if(r.move?.id==='penguinslide')r.slideUntil=r.time+.9;if(r.move?.id==='cattrackflap')r.flapUntil=r.time+2;
  const id=r.move?.id||f.type,base=(r.basePoints?.[id]??baseValue(s,r.move))*(s.gear?.trick||1)*(r.move.type==='air'?(s.gear?.airScore||1):1)*[1,1.12,1.25][s.line],featureBonus=f.type==='rail'?8:f.type==='box'?2:0;
  const repeated=r.tricks[id]||0,comboBonus=Math.min(30,r.combo*6),varietyBonus=r.variety.has(id)?0:8,risk=Math.round(Math.max(0,r.speed-34)/5);
  if(COURSE){const clean=r.cleanLanding===true,points=Math.round((base*(repeated===0?1:repeated===1?.8:.5)+comboBonus+varietyBonus+Math.min(8,risk)+(clean?COURSE.clean:0))*f.mult);if(clean){r.clean++;r.cleanMoves=r.cleanMoves.filter(v=>v.featureId!==f.id);r.cleanMoves.push({id,featureId:f.id})}scored(points,(clean?'Clean! +':'Nice! +')+points)}else{const earned=Math.max(1,Math.round(base*(repeated===0?1:repeated===1?.8:.5))+featureBonus+comboBonus+varietyBonus+Math.min(8,risk));
  scored(earned,'Nice! +'+earned)}
  function scored(earned,message){r.score+=earned;r.passes++;r.completed.add(f.id);r.missedFeatures.delete(f.id);r.missed=r.missedFeatures.size;r.combo++;r.bestCombo=Math.max(r.bestCombo,r.combo);r.variety.add(id);r.tricks[id]=repeated+1;r.message=message}
 }else{r.score=Math.max(0,r.score-15);r.falls++;const saved=s.packSave&&r.health<=1;if(saved){s.packSave=false;s.packUsed=true}else r.health=Math.max(0,r.health-1);r.combo=0;r.speed=15;r.flash=0.7;r.message=saved?'Avalanche pack saved your last heart!':'OOF! −15 pts'}
 r.messageTime=1.4;r.y=Math.max(r.y,f.y+10);r.vx=0;r.feature=null;r.move=null;r.stage=0;r.takeoffArmed=false;r.courseJumpArmed=false;r.courseArmSpeed=0;r.boostReleasedAt=null;r.tutorialPickerPending=false;r.tutorialAirborne=false;r.pickerRemaining=null;r.pickerExpired=false;s.mode=r.health===0?'rescue':'ride';if(r.health===0){r.speed=0;r.rescueElapsed=0} s.held.clear();
}
function missed(s,f){const r=s.run;if(COURSE)r.lastJump=f.id;r.missedFeatures.add(f.id);r.missed=r.missedFeatures.size;r.combo=0;r.feature=null;r.move=null;r.takeoffArmed=false;r.courseJumpArmed=false;r.courseArmSpeed=0;r.boostReleasedAt=null;r.tutorialPickerPending=false;r.tutorialAirborne=false;r.pickerRemaining=null;r.pickerExpired=false;r.stage=0;r.message='Missed feature';r.messageTime=1;s.mode='ride';s.held.delete('up');s.held.delete('down')}
function cancelPicker(s){const r=s.run;if(s.mode!=='trick'||!r.feature)return false;r.used.add(r.feature.id);missed(s,r.feature);return true}
function readyApproach(s,f){const r=s.run;r.feature=f;r.stage=0;r.visualSkiSpinStart=null;r.balance=0;r.unstable=0;r.move=null;r.takeoffArmed=false;r.courseJumpArmed=false;r.courseArmSpeed=0;r.pickerOrder=null}
function openApproach(s,f){const r=s.run;r.feature=f;r.stage=0;r.move=null;r.takeoffArmed=true;r.flatHop=0;r.upHeldAt=null;r.launchY=r.y;r.launchDistance=Math.max(1,f.y-4-r.y);const grace=COURSE?.48:[1.6,1.02,.75][s.line],maxAir=COURSE?.70:s.line===0?1.95:99;r.pickerSpeed=Math.min(Math.max(23,r.speed,r.launchDistance/maxAir),Math.max(.1,r.launchDistance/grace));r.speed=r.pickerSpeed;s.held.delete('up');s.held.delete('down');s.index=Math.max(0,choices(s).findIndex(Boolean));s.mode='trick'}
function beginLanding(s){s.mode='land';s.run.stage=0;s.held.clear()}
function select(s,id){if(s.mode!=='trick')return false;const m=id===-1&&s.run?.feature&&s.run.feature.type!=='jump'?BASIC:choices(s)[id];if(!m)return false;if(COURSE&&s.run.tutorialAirborne){s.run.pickerRemaining=null;const oldWindow=landingWindow(s),oldTouch=courseTouch(s),u=(s.run.stage/oldWindow.duration-JUMP_LIP)/(oldTouch-JUMP_LIP);s.run.move=m;const nextWindow=landingWindow(s);s.run.stage=(JUMP_LIP+u*(courseTouch(s)-JUMP_LIP))*nextWindow.duration;if(s.ski&&m.id==='spin2160')s.run.visualSkiSpinStart=s.run.stage;s.run.tutorialAirborne=false;s.mode='land';s.held.clear();return true}s.run.move=m;s.run.pickerSpeed=Math.max(s.line===2?42:COURSE?36:32,s.run.pickerSpeed);s.mode='ride';s.held.delete('up');s.held.delete('down');return true}
function contactFeature(s,f,aligned,launchAt=null){const r=s.run;r.used.add(f.id);if(!aligned||r.flash>0||!pool(s,f).length){missed(s,f);return;}if(COURSE){if(!r.courseJumpArmed||r.feature?.id!==f.id){missed(s,f);return}r.courseJumpArmed=false;r.feature=f;r.tutorialPickerPending=true;r.tutorialAirborne=false;r.pickerRemaining=null;r.pickerExpired=false;r.move=null;r.courseLaunchAt=launchAt??courseLip(f);r.courseLaunchSpeed=r.speed;r.courseFlightSlope=null;r.boostReleasedAt=null;}else if(r.feature?.id!==f.id||!r.move||!r.takeoffArmed){r.feature=f;endFeature(s,false);return;}r.entryX=r.x;r.flatHop=0;r.takeoffArmed=false;r.y=COURSE?r.courseLaunchAt:f.y-4;r.vx=0;r.upHeldAt=null;s.held.clear();r.stage=0;if(f.type==='jump'){beginLanding(s);if(COURSE)r.stage=JUMP_LIP*landingWindow(s).duration;if(COURSE)r.courseFlightSlope=r.courseLaunchSpeed*landingWindow(s).duration*(courseTouch(s)-JUMP_LIP)/Math.max(1,f.y+f.fly-r.courseLaunchAt);}else s.mode='takeoff';}

function approachSeconds(s){const r=s.run;if(COURSE&&r?.tutorialAirborne)return r.pickerRemaining==null?0:Math.max(0,r.pickerRemaining);return r?.feature?Math.max(0,(r.feature.y-4-r.y)/Math.max(.1,r.takeoffArmed?r.pickerSpeed:r.speed)):0}
function approachLift(r,line=0){return r?.takeoffArmed&&r.feature?(line===2?6:8)*Math.sin(Math.PI*.5*clamp((r.y-r.launchY)/Math.max(1,r.launchDistance),0,1)):0}
// The rendered kicker spans the contact point; travel up its surface first,
// then travel beyond the lip before the landing window opens.
const JUMP_LIP=COURSE?COURSE.lip:.18;
function jumpFlightY(f,progress,line=0,touch=1,launchAt=f.y+8,launchSpeed=NaN,duration=NaN,launchSlope=NaN){const t=clamp(progress,0,1);if(COURSE&&t>=JUMP_LIP){const u=(t-JUMP_LIP)/(touch-JUMP_LIP),distance=f.y+f.fly-launchAt;
 if(!Number.isFinite(launchSpeed)||!Number.isFinite(duration)||distance<=0)return launchAt+distance*u;
 // Initial tangent is the actual takeoff velocity; gradually ease into the
 // fixed downhill landing point, never jump backward or stretch the flight.
 const slope=clamp(Number.isFinite(launchSlope)?launchSlope:launchSpeed*duration*(touch-JUMP_LIP)/distance,0,3);
 if(u>=1)return launchAt+distance*u;
 const progress=u+(slope-1)*u*(1-u)*(1-u);
 return launchAt+distance*progress;}return t<=JUMP_LIP?f.y-4+12*t/JUMP_LIP:f.y+8+(line===2?35:25)*(t-JUMP_LIP)/(1-JUMP_LIP)}
// On the long jumps a spin finishes at a natural pace and Blake holds it, instead of turning in slow motion.
function spinEnd(s){const w=landingWindow(s);return COURSE?Math.min(w.from,JUMP_LIP+(s.run?.move?.id==='spin2160'?2.4:1.8)/w.duration):w.from}
function spinProgress(s){const w=landingWindow(s),t=clamp(s.run.stage/w.duration,0,1);return clamp((t-JUMP_LIP)/Math.max(.001,spinEnd(s)-JUMP_LIP),0,1)}
// Visual-only: the Baby Park picker opens after takeoff. Begin the six
// ski rotations at the selected trick, not during the preceding unselected airtime.
function skiSpin2160Progress(s){if(!COURSE||!Number.isFinite(s.run?.visualSkiSpinStart))return spinProgress(s);const w=landingWindow(s),start=s.run.visualSkiSpinStart;return clamp((s.run.stage-start)/Math.max(.001,spinEnd(s)*w.duration-start),0,1)}
function land(s){if(s.mode!=='land'||COURSE&&(s.run?.tutorialPickerPending||s.run?.pickerExpired))return false;const {duration,from,to}=landingWindow(s),r=s.run,t=r.stage/duration;const good=t>=from&&t<=to,perfect=good&&r.move?.id==='tamedog'&&r.feature?.type==='jump'&&Math.abs(t-(from+to)/2)<=(to-from)/6;r.cleanLanding=good&&(s.easyBunnyHop||Math.abs(t-(from+to)/2)<=(to-from)/6);if(perfect&&r.perfectTamedog===null)r.perfectTamedog=r.feature.id;endFeature(s,good);if(perfect&&!COURSE)r.message='Perfect Tame Dog!';return good}
function finish(s){if(s.mode!=='ride'||!s.run||s.run.health<=0||s.run.y<LINES[s.line].length)return;let r=s.run,l=LINES[s.line],bonus=Math.round(clamp((l.length/38+8-r.rideTime)*3,0,45)),total=r.score+bonus;
 const prior=s.best[l.id]||0,record=total>prior&&(prior>0||total>(s.legacyBest?.[l.id]||0));if(record&&!COURSE)s.recordCoins++;r.result={difficulty:l.id,clean:r.clean,cleanMoves:r.cleanMoves.slice(),perfectTamedog:!COURSE&&r.perfectTamedog!==null,featureId:r.perfectTamedog,tricks:{...r.tricks},health:r.health,total,featureScore:r.score,speedBonus:bonus,time:r.time,top:Math.round(r.top),passes:r.passes,missed:r.missed,falls:r.falls,coins:r.coins.size,variety:r.variety.size,combo:r.bestCombo,best:Math.max(prior,total),record};s.best[l.id]=r.result.best;s.mastery=s.mastery||{};for(const [id,count] of Object.entries(r.tricks))if(id!=='fifty-fifty')s.mastery[id]=(Number(s.mastery[id])||0)+count;s.mode='results';s.resultIndex=0;s.held.clear()
}
const trickDirections=['up','left','right','down'];
function press(s,k){
 if(s.mode==='select'){if(k==='up'||k==='left')chooseLine(s,(s.line+LINES.length-1)%LINES.length);if(k==='down'||k==='right')chooseLine(s,(s.line+1)%LINES.length);if(k==='a')prepare(s);return}
 if(s.mode==='menu'){if(k==='up'||k==='down')s.menuIndex=(s.menuIndex+(k==='up'?3:1))%4;if(k==='b')openMenu(s);if(k==='a'){if(s.menuIndex===0)openMenu(s);else if(s.menuIndex===1){s.mode='instructions';s.instructionIndex=0;s.held.clear()}else if(COURSE)s.menuIndex===2?start(s):s.story?leavePark(s,'leave'):selectLineAgain(s);else if(s.menuIndex===2)selectLineAgain(s);else leavePark(s,'leave')}return}
 if(s.mode==='instructions'){if(k==='up'||k==='left')s.instructionIndex=(s.instructionIndex+2)%3;if(k==='down'||k==='right')s.instructionIndex=(s.instructionIndex+1)%3;if(k==='a'){if(s.instructionIndex===2){s.mode='menu';s.held.clear()}else s.instructionIndex++}if(k==='b'){s.mode='menu';s.held.clear()}return}
 if(s.mode==='prepare'){if(trickDirections.includes(k))openLibrary(s,trickDirections.indexOf(k));else if(k==='a')openLibrary(s);else if(k==='b')start(s);return}
 if(s.mode==='library'){if(['up','left','down','right'].includes(k))s.index=(s.index+(['up','left'].includes(k)?library(s).length-1:1))%library(s).length;if(k==='a')equip(s);if(k==='b'){s.index=s.editingSlot;s.mode='prepare';s.held.clear()}return}
 if(s.mode==='rescued'){if(k==='a'||k==='b'){s.mode='select';s.run=null;s.held.clear()}return}
 if(s.mode==='rescue')return;
 if(s.mode==='results'){if(k==='up'||k==='down')s.resultIndex=1-s.resultIndex;if(k==='a'){if(s.resultIndex===0)COURSE&&!s.story?start(s):leavePark(s,'continue');else selectLineAgain(s)}if(k==='b')selectLineAgain(s);return}
 if(s.mode==='exited'){if(k==='a'||k==='b')selectLineAgain(s);return}
 if(s.mode==='trick'){if(trickDirections.includes(k)){const i=trickDirections.indexOf(k);s.held.delete(k);if(choices(s)[i]){s.index=i;select(s,i)}}else if(!COURSE&&k==='a')select(s,s.run.feature?.type!=='jump'?-1:choices(s).findIndex(Boolean));return}
 if(s.mode==='land'){if(k==='b')land(s);return}
 if(!COURSE&&k==='b'&&s.run?.move&&s.run.feature&&(['takeoff','balance'].includes(s.mode)||(s.mode==='ride'&&s.run.takeoffArmed))){s.run.used.add(s.run.feature.id);endFeature(s,false);return}
 if(COURSE&&s.mode==='ride'&&k==='a'&&s.run&&!s.run.hop&&!s.run.flash){const r=s.run,f=r.feature||LINES[s.line].features.find(f=>!r.used.has(f.id)&&courseLate(r,f)>=r.y);if(f&&pool(s,f).length&&courseLip(f)-r.y<=courseReach(r)&&r.y<=courseLate(r,f)){if(!r.feature)readyApproach(s,f);r.courseJumpArmed=true;r.courseArmSpeed=r.speed;r.flatHop=0;if(r.y>=courseLip(f)){contactFeature(s,f,Math.abs(r.x-f.x)<=f.width,r.y);}}else if(r.flatHop<=0)r.flatHop=.38;return}
 if(!COURSE&&s.mode==='ride'&&k==='a'&&s.run&&!s.run.hop&&!s.run.flash&&s.run.time>=s.run.slideUntil){const r=s.run;if(r.feature){if(!r.takeoffArmed)openApproach(s,r.feature);return}const f=LINES[s.line].features.find(f=>!r.used.has(f.id)&&(COURSE?courseLate(r,f)>=r.y:f.y-4>r.y));if(f&&pool(s,f).length&&(COURSE?courseLip(f):f.y-4)-r.y<=(COURSE?courseReach(r):[48,54,44][s.line])){openApproach(s,f);return}if(r.flatHop<=0)r.flatHop=.38;return}
 // B is reserved for landings during play; MENU opens the pause menu.
}
const courseReach=r=>clamp(r.speed*1.45,46,88);
const courseLip=f=>COURSE.shape(f).lip;
const courseLate=(r,f)=>courseLip(f)+clamp(Math.max(r.speed,COURSE.ride)*.25,10,16);
// Uphill hop. In Big Air one tap goes back above the last jump that was not landed.
function hopTarget(s){const r=s.run,f=COURSE&&!r.completed.has(r.lastJump)?LINES[s.line].features[r.lastJump]:null;return f&&r.y>f.y-4&&r.y<f.y+f.fly+70?f.y-COURSE.hike:r.y-24}
function input(s,k,down){if(down){if(s.held.has(k))return;s.held.add(k);if(k==='up'&&s.mode==='ride'&&s.run&&!s.run.hop&&!s.run.takeoffArmed)s.run.upHeldAt=s.run.time;press(s,k)}else{const active=s.held.has(k);s.held.delete(k);if(COURSE&&s.mode==='ride'&&active&&k==='b'&&s.run)s.run.boostReleasedAt=s.run.time;if(k==='up'&&s.run){const r=s.run,at=r.upHeldAt;r.upHeldAt=null;if(active&&s.mode==='ride'&&!r.hop&&!r.takeoffArmed&&r.flash<=0&&at!==null&&r.time-at<=.22&&r.y>0){for(const c of LINES[s.line].coins)if(c.y<=r.y)r.coinPassed.add(c.id);r.speed=0;r.vx=0;r.flatHop=0;r.takeoffArmed=false;r.courseJumpArmed=false;r.hop={from:r.y,to:Math.max(0,hopTarget(s)),elapsed:0,duration:r.y-hopTarget(s)>30?.8:.34};r.message='Hop uphill!';r.messageTime=.6}}}}
const TAKEOFF_DURATION=.32;
function takeoffDuration(s){return s.line===2?.22:TAKEOFF_DURATION}
function tick(s,dt){if(!s.run||!['ride','trick','takeoff','balance','land','rescue'].includes(s.mode))return;dt=clamp(dt,0,.05);let r=s.run,l=LINES[s.line];if(s.mode==='rescue'){r.rescueElapsed+=dt;if(r.rescueElapsed>=6.2){s.mode='rescued';r.health=5;r.flash=0;s.held.clear()}return}r.time+=dt;r.messageTime=Math.max(0,r.messageTime-dt);r.flash=Math.max(0,r.flash-dt);r.flatHop=Math.max(0,r.flatHop-dt);
 if(s.mode==='trick'&&COURSE&&r.tutorialAirborne){
  // The lesson's one-choice demonstration stays untimed. The regular picker
  // pauses the physical arc (so the approved B landing window is unchanged),
  // but its separate 1.5-second decision timer now counts down.
  if(r.pickerRemaining!=null){r.pickerRemaining=Math.max(0,r.pickerRemaining-dt);if(r.pickerRemaining<=1e-6){r.pickerRemaining=0;r.pickerExpired=true;r.tutorialAirborne=false;s.mode='land';s.held.clear()}}
  return;
 }
 if(s.mode==='ride'||s.mode==='trick'){
  r.rideTime+=dt;
  if(r.hop){const h=r.hop;h.elapsed+=dt;r.y=h.from+(h.to-h.from)*Math.min(1,h.elapsed/h.duration);r.speed=0;if(h.elapsed>=h.duration){for(const f of l.features)if(!r.completed.has(f.id)&&r.y<f.y-4&&h.from>=f.y-4)r.used.delete(f.id);r.hop=null;if(r.feature&&!r.completed.has(r.feature.id)){r.feature=null;r.move=null;r.takeoffArmed=false}}return}
  // Picker keeps the rider moving; vertical input navigates instead of changing speed.
  if(s.mode==='ride'&&!r.feature&&!r.hop&&r.flash===0&&r.speed>8){const f=l.features.find(f=>!r.used.has(f.id)&&(COURSE?courseLate(r,f)>=r.y:f.y-4>r.y));if(f&&pool(s,f).length&&(COURSE?courseLip(f):f.y-4)-r.y<=(COURSE?courseReach(r):s.line===0?44:Math.min(88,Math.max(23,r.speed)*(l.window+.35))))readyApproach(s,f)}

  const oldY=r.y,oldX=r.x,picking=s.mode==='trick',airborne=r.takeoffArmed,fast=!airborne&&(s.held.has('b')),brake=!airborne&&s.held.has('up'),carry=COURSE&&!brake&&((r.boostReleasedAt!=null&&r.time-r.boostReleasedAt<=.24)||r.courseJumpArmed)?Math.max(r.speed,r.courseArmSpeed||0):0,flap=!airborne&&!brake&&r.flash<=0&&(r.flapUntil||0)>r.time,target=r.flash>0?15:airborne?r.pickerSpeed:brake?0:fast||flap?(COURSE?COURSE.boost:s.line===2?63:54)*(flap?1.12:1):(COURSE?COURSE.ride:s.line===2?31:23);
  if(brake){r.boostReleasedAt=null;r.courseArmSpeed=0}r.speed+=clamp(Math.max(target,carry)-r.speed,-(s.lessonGlide?19:90)*dt,52*dt);r.top=Math.max(r.top,r.speed);
  const dir=Number(s.held.has('right'))-Number(s.held.has('left')),vx=dir*(brake?51:75);r.vx+=clamp(vx-r.vx,-280*dt,280*dt);
  r.x=clamp(r.x+r.vx*dt,20,140);r.y+=r.speed*dt;
  for(const c of l.coins){if(!r.coinPassed.has(c.id)&&oldY<c.y&&r.y>=c.y){r.coinPassed.add(c.id);const t=(c.y-oldY)/(r.y-oldY);if(Math.abs(oldX+(r.x-oldX)*t-c.x)<=9){r.coins.add(c.id);r.message='+1 practice coin';r.messageTime=1}}}
  for(const f of l.features){
   if(r.used.has(f.id))continue;
   if(COURSE){const lip=courseLip(f),late=courseLate(r,f);if(r.courseJumpArmed&&r.feature?.id===f.id&&oldY<lip&&r.y>=lip){const frac=clamp((lip-oldY)/(r.y-oldY),0,1),x=oldX+(r.x-oldX)*frac;contactFeature(s,f,Math.abs(x-f.x)<=f.width,lip);return}
    if(oldY<=late&&r.y>late){r.used.add(f.id);missed(s,f);return}continue}
   if(oldY>=f.y-4||r.y<f.y-4)continue;r.used.add(f.id);const frac=clamp((f.y-4-oldY)/(r.y-oldY),0,1),x=oldX+(r.x-oldX)*frac;contactFeature(s,f,Math.abs(x-f.x)<=f.width);return;
  }
  if(r.y>=l.length&&!s.lessonGlide)finish(s);
 }else if(s.mode==='takeoff'){r.stage+=dt;const k=clamp(r.stage/takeoffDuration(s),0,1);r.y=r.feature.y-4+k*3;r.x=r.entryX+(railProfile(r.feature,0).x-r.entryX)*k;if(k>=1){s.mode='balance';r.stage=0;s.held.clear()}}else if(s.mode==='balance'){
  r.stage+=dt;const phase=Math.min(1,r.stage/balanceDuration(r.feature));r.y=r.feature.y-1+phase*16;r.x=railProfile(r.feature,phase).x;const dir=Number(s.held.has('right'))-Number(s.held.has('left')),drift=((r.feature.id%2?1:-1)*(r.feature.type==='rail'?.73:.45)+Math.sin(r.stage*4.7+r.feature.id*1.7)*.52)*l.balance*(r.move?.id===BASIC.id ? .50 : 1)*(1+.23*(moveDifficulty(s)-1));
  r.balance=clamp(r.balance+(drift+dir*1.45)*dt,-1.4,1.4);
  const safe=(s.line===0?1.13:.92)*challengeScale(s);r.unstable=Math.abs(r.balance)>safe?r.unstable+dt:Math.max(0,r.unstable-dt*2.5);
  if(r.unstable>(s.line===0?.4:.27)*Math.max(.65,challengeScale(s))){endFeature(s,false);return}
  if(r.stage>=balanceDuration(r.feature)){if(Math.abs(r.balance)>(s.line===0?1.0:.85)*challengeScale(s))endFeature(s,false);else beginLanding(s)}
 }else if(s.mode==='land'){r.stage+=dt;let progress=clamp(r.stage/landingWindow(s).duration,0,1);if(COURSE&&r.tutorialPickerPending&&progress>=JUMP_LIP+.10){r.stage=(JUMP_LIP+.10)*landingWindow(s).duration;r.tutorialPickerPending=false;r.tutorialAirborne=true;r.pickerRemaining=s.lesson||s.bunnyHopLesson?null:1.5;s.mode='trick';s.index=0;s.held.clear();progress=JUMP_LIP+.10}if(r.feature.type==='jump')r.y=jumpFlightY(r.feature,progress,s.line,COURSE?courseTouch(s):1,r.courseLaunchAt,r.courseLaunchSpeed,landingWindow(s).duration,r.courseFlightSlope);else r.y=r.feature.y+15+progress*14;if(COURSE&&r.pickerExpired&&progress>=courseTouch(s)){const f=r.feature;r.y=f.y+f.fly;missed(s,f);r.message='Missed trick';r.messageTime=1;s.held.clear();return}if(r.stage>landingWindow(s).duration)endFeature(s,false)}
}
const api={COURSE,courseLift,moonAirProgress,courseGround,courseTouch,courseLip,courseLate,spinEnd,trickDirections,LINES,SKI,find,TRICKS,JUMP,BASIC,library,LAND_MS,configureScoring,baseValue,create,slotCount,prepare,arrangeSlots,arrows,openLibrary,equip,start,choices,landingWindow,balanceWindow,moveDifficulty,openMenu,chooseLine,tick,input,press,select,land,finish,clamp,approachSeconds,railProfile,balanceDuration,TAKEOFF_DURATION,takeoffDuration,approachLift,bigAirFeature,JUMP_LIP,jumpFlightY,spinProgress,skiSpin2160Progress};
if(typeof module!=='undefined')module.exports=api;else root.ParkEngine=api;
})(typeof window!=='undefined'?window:globalThis);
