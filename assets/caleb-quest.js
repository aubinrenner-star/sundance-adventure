'use strict';
// Caleb's rental shift. State (calebShift) lives in the main save:
// 0 not accepted · 1 accepted · 2 rentals sorted · 3 Caleb thanked Blake.
// Move Caleb here (hub pixel coordinates).
const CALEB_SPOT={area:'jakesUpper',x:150,y:168};
// Aubin's approved lines, one click each.
const CALEB_LINES={
 hello:['Caleb: Hey, Blake!','Blake: Want to take a run?','Caleb: I’m teaching Ski Utah. And after that, I still have to sort the rentals.'],
 cover:'Oh, I’ll take some off your hands.',later:'Maybe later.',really:'Really?',tell:'I’ll finish this lesson, you finish that shift, and then we can do a run. I’ll show you a new trick I’m working on.',deal:'Deal.',
 shiftReply:'I’m here for Caleb’s shift.',start:'Start sorting',notYet:'Not yet.',
 // PLACEHOLDER wording, awaiting Aubin's approval.
 shop:['Caleb’s shift? Great.','These rentals need sorting.','Turn the gear and fit it together.','A full row gets put away. Sort eight rows.'],
 thanks:['Thanks, Blake!','Want to ride Jamie’s or Junior’s together?']
};
let calebSession=null,calebSequence=0;
const calebKeys={u:'up',d:'down',l:'left',r:'right',a:'a',b:'b',m:'menu'};
const calebArt=typeof Image==='undefined'?null:new Image();if(calebArt)calebArt.src='assets/characters/standing/caleb-standing.png';

const CALEB_TRAILS={jamies:{name:'Jamie’s',area:'redsSummit',directions:'Meet me at Jamie’s.'},juniors:{name:'Junior’s',area:'flatheadUpper',directions:'Meet me at Junior’s.'}};
let calebFollower=null,calebGreetingRide=null;
function sanitizeCalebRide(v){if(!v||!Object.hasOwn(CALEB_TRAILS,v.trail)||!['following','waiting','completed'].includes(v.phase))return null;const f=v.finish;return {trail:v.trail,phase:v.phase,finish:f&&typeof f.area==='string'&&Number.isFinite(f.x)&&Number.isFinite(f.y)?{area:f.area,x:f.x,y:f.y}:null};}
function calebRideSave(next){const old=calebRide;calebRide=next;if(saveProgress())return true;calebRide=old;return false}
function calebWait(notify=true){if(calebRide?.phase!=='following')return true;if(!calebRideSave({...calebRide,phase:'waiting'}))return false;calebFollower=null;if(notify)queueNotice('Caleb: I’ll meet you at '+CALEB_TRAILS[calebRide.trail].name+'.','','star');return true}
function calebResumeRide(){if(calebRide?.phase!=='waiting')return close();if(!calebRideSave({...calebRide,phase:'following'}))return say(['Could not save. Try again.']);calebFollower=null;close()}
function calebWrongWayRun(d){if(d!==downhillSession||d.calebWrongWay||!calebRide||calebRide.phase!=='waiting')return false;d.calebWrongWay=true;const name=CALEB_TRAILS[calebRide.trail].name;
 if(d.paused||screen!=='downhill'){queueNotice('Caleb: Wrong way, man!','I’ll meet you at the top of '+name+'.','star');return true}
 clear();d.paused=true;sendRun({type:'sundance-run-pause',paused:true});d.frame.hidden=true;overlay.classList.add('downhill-choice');
 const resume=()=>resumeAubinRun(d);say(['Caleb: That’s the wrong way, man!','Caleb: I’ll meet you at the top of '+name+'.'],[],false,resume,resume);render();return true
}
function calebEntered(name){
 if(calebGreetingRide&&name!==calebGreetingRide.finish?.area)calebGreetingRide=null;
 // Ride done and Helicopter taught: he heads back to his spot at Jake's, where the kids go to find him.
 if(calebRide?.phase==='completed'&&calebRide.finish&&foundItems.calebHelicopterTaught&&name!==calebRide.finish.area)calebRide={...calebRide,finish:null};
 if(calebRide?.phase==='following'&&['cafe','rentals','smoInterior','yurt','lockerYurt','bearclawInterior','bearclawDeck','deliInterior','owlInterior','giftInterior','handleTow','bunnyLesson','bunnyLong','mandan','mandanHikeBase'].includes(name))calebWait();}
function calebTargetReachable(route,start,trail){const seen=new Set(),nodes=route?.segments||[],walk=id=>{if(!id||seen.has(id))return false;seen.add(id);const s=nodes.find(x=>x.id===id);if(!s)return false;if(s.id===trail)return true;return [s.next,...(s.fork?.options||[]).map(o=>o.target),s.physicalFork?.left,s.physicalFork?.right].some(walk)};return walk(start||route?.startSegment)}
function calebRunTarget(route,clinic,sport){return !hikeWaiting().includes('caleb')&&!clinic&&['snowboard','ski'].includes(sport)&&calebRide&&['following','waiting'].includes(calebRide.phase)&&calebTargetReachable(route,route.startSegment,calebRide.trail)?calebRide.trail:null}
function calebRunStart(d){if(hikeWaiting().includes('caleb')||d.clinic)return;
 if(d.companionCaleb&&d.calebFollowing&&calebRide?.phase==='waiting'){if(calebRideSave({...calebRide,phase:'following'}))calebFollower=null}
 if(!d.companionCaleb&&calebRide?.phase==='following'&&calebWait(false))calebWrongWayRun(d)
}
function calebRunFinished(d,visited,terminal){if(!d.companionCaleb||!d.calebJoined||!d.started||!terminal||!calebRide||calebRide.trail!==d.companionCaleb||!['following','waiting'].includes(calebRide.phase)||!visited.includes(calebRide.trail))return false;
 calebRide={...calebRide,phase:'completed',finish:{...d.finishLocation}};calebGreetingRide=calebRide;return true}
function calebOpenSpot(anchor,list){
 const candidates=[];for(const distance of [22,30,40,50,60])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])candidates.push({x:anchor.x+dx*distance,y:anchor.y+dy*distance});
 const clear=p=>list.every(e=>Math.hypot(p.x-e.x,p.y-e.y)>((e.routeSign||e.type==='mountainInfo')?39:26));
 const safe=p=>valid(p.x,p.y)&&valid(p.x,p.y-9)&&[[0,8],[8,0],[-8,0]].some(([dx,dy])=>valid(p.x+dx,p.y+dy));
 return candidates.find(p=>safe(p)&&clear(p))||candidates.find(safe)||anchor;
}
function calebActor(x,y){return {type:'caleb',name:'Caleb',x,y}}
// By the finale he is back at Jake’s, not wherever his run with Blake ended.
function calebBackHome(){return !!(typeof finaleReady==='function'&&finaleReady()||foundItems.finaleComplete)}
function calebWorldEntities(list){
 if(!calebRide)return area===CALEB_SPOT.area?[...list,calebActor(CALEB_SPOT.x,CALEB_SPOT.y)]:list;
 if(calebRide.phase==='completed'){const f=!calebBackHome()&&calebRide.finish&&scenes[calebRide.finish.area]?calebRide.finish:CALEB_SPOT;if(f.area!==area)return list;if(f===CALEB_SPOT)return [...list,calebActor(f.x,f.y)];const spot=calebOpenSpot(f,list);return [...list,calebActor(spot.x,spot.y)]}
 if(calebRide.phase==='waiting'){if(calebRide.trail==='juniors'&&area==='flatheadUpper')return [...list,calebActor(320,168)];if(calebRide.trail==='jamies'&&area==='redsSummit'){const p=[{x:72,y:120},{x:68,y:128},{x:82,y:114}].find(p=>valid(p.x,p.y));if(p)return [...list,calebActor(p.x,p.y)]}return list;}
 if(area==='chair'||!scenes[area])return list;
 if(!calebFollower||calebFollower.area!==area||Math.hypot(calebFollower.x-player.x,calebFollower.y-player.y)>38){const off=player.facing==='u'?[0,17]:player.facing==='d'?[0,-17]:player.facing==='l'?[17,0]:[-17,0];const q=[{x:player.x+off[0],y:player.y+off[1]},{x:player.x-17,y:player.y},{x:player.x+17,y:player.y}].find(p=>valid(p.x,p.y))||{x:player.x,y:player.y};calebFollower={...calebActor(q.x,q.y),area}}
 else leashBehind(calebFollower,17);
 return [...list,calebFollower];
}
// Ski Utah students hanging out around Caleb. Scenery only: no talk, no collision.
const calebStudents=typeof Image!=='undefined'?[['ski-kid1',-34,-5],['ski-kid2',30,-7],['ski-kid3',-19,-27],['ski-kid4',-3,-33]].map(([n,dx,dy])=>{const img=new Image();img.src='assets/world/'+n+'.png';return{img,dx,dy}}):[];
function drawCalebStudents(p){for(const k of calebStudents){if(!readyImage(k.img))continue;const h=21,w=Math.round(h*k.img.naturalWidth/k.img.naturalHeight);ctx.imageSmoothingEnabled=false;ctx.drawImage(k.img,Math.round(p.x+k.dx-w/2),Math.round(p.y+k.dy-h),w,h)}}
function drawCaleb(p){if(!readyImage(calebArt))return;if(area===CALEB_SPOT.area&&calebShift<3&&!calebRide)drawCalebStudents(p);ctx.imageSmoothingEnabled=false;
 // On snow he stands on his own red skis with both poles, the same art he uses when he follows Blake.
 const ski=followerSideArt[FOLLOWER_NATIVE_ATLAS]||(followerSideArt[FOLLOWER_NATIVE_ATLAS]=Object.assign(new Image(),{src:FOLLOWER_NATIVE_ATLAS}));
 const snow=area===CALEB_SPOT.area||followerOnSnow('caleb');
 if(snow&&readyImage(ski)){const r=followerNativeRect('caleb-ski',0);ctx.drawImage(ski,r.x,r.y,r.w,r.h,Math.round(p.x*2)/2-r.anchor/2,Math.round(p.y*2)/2-r.h/2,r.w/2,r.h/2);return}
 const h=30,w=Math.round(h*calebArt.naturalWidth/calebArt.naturalHeight);ctx.drawImage(calebArt,Math.round(p.x-w/2),Math.round(p.y-h),w,h)}

// One page per click; choices only on the last page. B leaves at any point.
function calebPages(lines,choices,done=close){const page=i=>{const last=i===lines.length-1;say([lines[i]],last?choices:[],false,last?(choices.length?null:done):()=>page(i+1),close)};page(0)}
function calebSave(next){const before=calebShift;calebShift=next;if(saveProgress())return true;calebShift=before;say(['Could not save. Try again.'],[],false,close,close);return false}

function calebRideStatusLine(){return 'Caleb: '+(calebRide.phase==='waiting'?'There you are! ':'')+'Let’s ride '+CALEB_TRAILS[calebRide.trail].name+'.'}
function calebTalk(){
 if(calebShift===0)return calebPages([...CALEB_LINES.hello,'Blake: '+CALEB_LINES.cover],[],calebOffer);
 if(calebShift===1)return calebPages([CALEB_LINES.tell],[]);
 if(calebShift===2){const reward=SUNDANCE_ECONOMY.calebShiftReward;const before=coins;coins+=reward;if(!calebSave(3)){coins=before;return}ding('quest-complete');queueNotice('Quest Completed: Cover Caleb’s Shift','+'+reward+' coins','coin');return calebPages(CALEB_LINES.thanks,calebRunChoices())}
 if(calebRide?.phase==='completed'){const justFinished=calebGreetingRide===calebRide&&area===calebRide.finish?.area;calebGreetingRide=null;if(foundItems.calebHelicopterTaught)return calebPages([calebRewardLine('after','How’s that Helicopter coming along?')],[]);return calebPages([...(justFinished?[calebRewardLine('greet','Nice run, Blake!')]:[]),calebRewardLine('offer','Let me teach you a trick.'),calebRewardLine('lesson','The Helicopter.')],[{label:calebRewardLine('accept','Show me.'),action:teachCalebHelicopter},{label:calebRewardLine('later','Maybe later.'),keep:true,action:close}]);}
 if(calebRide)return calebPages([calebRideStatusLine()],[{label:calebRide.phase==='waiting'?'Ride together':'Keep riding',action:calebRide.phase==='waiting'?calebResumeRide:close},{label:'Stop riding together',action:calebStopRide}]);
 if(typeof banterChat==='function'&&banterChat('caleb',calebTalk))return;
 calebPages([CALEB_LINES.thanks[1]],calebRunChoices());
}
function calebStopRide(){if(!calebRide||calebRide.phase==='completed')return false;const old=calebRide,flag=foundItems.calebRideStopped;calebRide=null;foundItems.calebRideStopped=true;if(!saveProgress()){calebRide=old;if(flag===undefined)delete foundItems.calebRideStopped;else foundItems.calebRideStopped=flag;say(['Could not save. Try again.'],[],false,close,close);return false}calebFollower=null;say([crewLine('caleb','leave')],[],false,close,close);return true}
function calebRewardLine(key,fallback){const id='caleb.helicopter.'+key;return typeof sundanceDialogueRows!=='undefined'&&typeof sundanceDialogueRows[id]==='string'?dialogueText(id):fallback}
function teachCalebHelicopter(){if(calebShift!==3||calebRide?.phase!=='completed'||foundItems.calebHelicopterTaught)return false;const old=JSON.parse(JSON.stringify(downhillProgress));foundItems.calebHelicopterTaught=true;normalizeDownhillSlots();if(!saveProgress()){downhillProgress=old;delete foundItems.calebHelicopterTaught;say(['Could not save. Talk to Caleb to try again.']);return false}ding('quest-complete');queueNotice('Quest Completed: Ride with Caleb','Helicopter learned','star');ding('trick-learned');queueNotice('New Trick: Helicopter','Trick Log · Equip in one of four slots','star');calebPages([calebRewardLine('taught','Caleb: All yours, man.')],[]);return true}
function calebRunChoices(){return [{label:'Jamie’s',action:()=>chooseCalebRun('jamies')},{label:'Junior’s',action:()=>chooseCalebRun('juniors')},{label:'Maybe later.',keep:true,action:close}]}
function chooseCalebRun(trail){if(calebShift!==3||calebRide||!Object.hasOwn(CALEB_TRAILS,trail))return false;const wasStopped=foundItems.calebRideStopped;delete foundItems.calebRideStopped;if(!calebRideSave({trail,phase:'following',finish:null})){if(wasStopped!==undefined)foundItems.calebRideStopped=wasStopped;say(['Could not save. Try again.']);return false}calebFollower=null;if(!wasStopped)ding('quest-new');queueNotice((wasStopped?'Quest Updated: ':'New Quest: ')+'Ride with Caleb',CALEB_TRAILS[trail].name,'star');calebPages(['Caleb: Let’s go!','Caleb: '+CALEB_TRAILS[trail].directions],[]);return true}
function calebOffer(){say(['Caleb: '+CALEB_LINES.really],[],false,()=>say([CALEB_LINES.tell],[{label:CALEB_LINES.deal,action:calebAccept},{label:CALEB_LINES.later,keep:true,action:close}],false,null,close),close)}
function calebAccept(){if(calebShift!==0||!calebSave(1))return;ding('quest-new');queueNotice('New Quest: Cover Caleb’s Shift','From Caleb','star');close()}

function calebShopOptions(){return calebShift===1?[{label:'Cover Caleb’s shift',said:CALEB_LINES.shiftReply,action:calebShopExplain}]:calebShift>=3?[{label:'Sort rentals again',action:calebReplayRentals}]:[]}
function calebReplayRentals(){if(calebShift<3||area!=='rentals')return false;close();screen='replay-list';cursor=0;const ok=startReplay('rental-sort',shopTalk);if(!ok)shopTalk();return ok}
function calebShopExplain(){calebPages(CALEB_LINES.shop,[{label:CALEB_LINES.start,action:startRentalSort},{label:CALEB_LINES.notYet,action:close}])}

function calebQuestRows(){const rows=calebShift?[{giver:'Caleb',title:'Cover Caleb’s Shift',desc:'Cover Caleb’s shift.',requirement:calebShift===1?'':calebShift===2?'':'Rentals sorted',reward:'+'+SUNDANCE_ECONOMY.calebShiftReward+' coins',status:calebShift===3?'Completed':'Active'}]:[];if(calebRide){const t=CALEB_TRAILS[calebRide.trail];rows.push({giver:'Caleb',title:'Ride with Caleb',desc:'Take a run with Caleb.',requirement:calebRide.phase==='completed'?(foundItems.calebHelicopterTaught?'Helicopter learned':''):'Ride '+t.name+' together',reward:foundItems.calebHelicopterTaught?'Helicopter':'',status:calebRide.phase==='completed'&&foundItems.calebHelicopterTaught?'Completed':'Active'})}else if(foundItems.calebRideStopped)rows.push({giver:'Caleb',title:'Ride with Caleb',desc:'Ride with Caleb again.',requirement:'',reward:foundItems.calebHelicopterTaught?'Helicopter':'',status:'Active'});return rows}

function sendRentalSort(m){calebSession?.frame?.contentWindow?.postMessage({...m,session:calebSession.session},typeof location!=='undefined'?location.origin:'*')}
function startRentalSort(){
 if(area!=='rentals'||calebShift!==1||calebSession)return false;clear();close();
 const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Rental Sort';frame.src='rental-sort/?embedded=1&v=344';frame.setAttribute?.('aria-label','Rental Sort');
 calebSession={frame,session:'rental-'+Date.now()+'-'+(++calebSequence),ready:false};screen='rental-sort';overlay.hidden=true;document.querySelector('.screen').append(frame);saveLocation();render();return true}
function finishRentalSort(outcome,lines){
 const s=calebSession;if(!s||!['goal','complete','quit'].includes(outcome))return false;
 // A legitimate completion is session-bound and reports a possible row count. 'goal' banks the shift while
 // the game keeps running; 'complete' banks it if needed and closes. Either way it is credited only once.
 if(outcome!=='quit'){
  if(!Number.isInteger(lines)||lines<8||lines>100000)return false;
  if(calebShift===1){calebShift=2;if(!saveProgress()){calebShift=1;sendRentalSort({type:'sundance-rental-save-ack',saved:false});return false}s.credited=true}
  else if(!s.credited)return false;
  if(outcome==='goal')return true;
 }
 clear();calebSession=null;s.frame.remove?.();close();
 if(s.credited)queueNotice('Rentals sorted','','star');
 render();return true
}
function handleRentalSortMessage(e){const s=calebSession,m=e.data;if(!s||e.source!==s.frame.contentWindow||e.origin!==(typeof location!=='undefined'?location.origin:'')||!m||typeof m!=='object')return;
 if(m.type==='sundance-rental-ready'&&!s.ready){s.ready=true;sendRentalSort({type:'sundance-rental-init'});return}
 if(!s.ready||m.session!==s.session||m.type!=='sundance-rental-complete')return;finishRentalSort(m.outcome,m.lines)}
if(typeof window!=='undefined')window.addEventListener('message',handleRentalSortMessage);
