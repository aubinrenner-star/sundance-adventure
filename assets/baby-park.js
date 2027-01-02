'use strict';
// Independent Rollers park. No Brett/Maverick ledger, coin awards or crew mutations.
const BABY_MOVES=['quadcork1800grab','laidoutwildcat'];
const BABY_MOON='fullmoon';
const BABY_NAMES={'quadcork1800grab':'Quadruple Cork','laidoutwildcat':'Laid-out Wildcat',fullmoon:'Full Moon'};
let babySession=null,babySequence=0;
function babyProgress(){const b=foundItems.babyPark||{};const clean=BABY_MOVES.filter(k=>Array.isArray(b.clean)&&b.clean.includes(k));return {found:b.found===true,accepted:b.accepted===true,join:b.join==='join'?'join':'meet',clean,done:b.accepted===true&&b.done===true&&clean.length===2,moonAccepted:b.accepted===true&&b.done===true&&clean.length===2&&b.moonAccepted===true,moonDone:b.accepted===true&&b.done===true&&clean.length===2&&b.moonAccepted===true&&b.moonDone===true}}
function babyEligible(){return bookState===2&&!!foundItems.aubinIdReturned&&aubinKidsSafe()}
function babySave(next,roster=null){const prior=foundItems.babyPark,priorRoster=foundItems.crewIds,old=JSON.parse(JSON.stringify(downhillProgress));foundItems.babyPark=next;if(roster)foundItems.crewIds=roster;
 for(const id of BABY_MOVES.filter(k=>next.clean?.includes(k)))if(!downhillProgress.learned.includes(id))downhillProgress.learned.push(id);
 if(next.moonDone&&!downhillProgress.learned.includes(BABY_MOON))downhillProgress.learned.push(BABY_MOON);
 if(saveProgress())return true;
 if(prior===undefined)delete foundItems.babyPark;else foundItems.babyPark=prior;if(roster){if(priorRoster===undefined)delete foundItems.crewIds;else foundItems.crewIds=priorRoster}downhillProgress=old;return false}
function babyQuestRows(){const b=babyProgress();return b.accepted?[{giver:'Aubin',title:'Teach Aubin a Bunny Hop',desc:'Ride with Aubin to Baby Park off Rollers, show her a bunny hop, and cleanly land both tricks she teaches you.',requirement:b.clean.length+'/2 clean landings',reward:'Quadruple Cork · Laid-out Wildcat',status:b.done?'Completed':'Active'},...(b.moonAccepted?[{giver:'Aubin',title:'Learn another trick',desc:'Ride with Aubin to Baby Park off Rollers and land her next trick cleanly.',requirement:b.moonDone?'1/1 clean landing':'0/1 clean landing',status:b.moonDone?'Completed':'Active'}]:[])]:[]}
function babyAubinAlong(){return crewIds().includes('aubin')}
function babyOutingPending(){const b=babyProgress();return babyAubinAlong()&&babyEligible()&&b.accepted&&(!b.done||b.moonAccepted&&!b.moonDone)}
function babyAubinOptions(){const b=babyProgress();return [...(babyEligible()&&!b.done&&area==='cafe'&&(!babyAubinAlong()||!b.accepted)?[{label:'Do a run with Aubin',action:()=>babyAubinOffer()}]:[]),...(babyEligible()&&b.done&&!b.moonDone?[{label:'Learn another trick',action:()=>babyMoonInvite(null)}]:[])]}
function babyAubinOffer(){if(!babyEligible()||area!=='cafe')return false;const b=babyProgress();if(b.done||b.accepted&&babyAubinAlong())return false;
 const decline=()=>{const old=foundItems.babyLessonDeclined;foundItems.babyLessonDeclined=true;if(!saveProgress()){if(old===undefined)delete foundItems.babyLessonDeclined;else foundItems.babyLessonDeclined=old;return say(['Could not save your choice. Try again.'])}close()};
 if(b.accepted){say(['Aubin: Still up for the Baby Park?'],[{label:'Let’s go together',action:()=>babyAccept('join')},{label:'Maybe later.',keep:true,action:decline}],false,null,close);return true}
 const pitch=()=>say(['Aubin: What’s the Baby Park?','Blake: It’s beginner terrain off Rollers. I’ll help you.','Blake: Do you need a pillow for your butt?'],[{label:'Let’s go',action:()=>babyAccept('join')},{label:'Maybe later.',keep:true,action:decline}],false,null,decline);
 say(['Aubin: Will you give me a few pointers?','Aubin: Can you teach me a bunny hop?'],[{label:'Let’s go to the Baby Park.',action:pitch},{label:'Of course!',action:pitch},{label:'Maybe later.',keep:true,action:decline}],false,null,close);return true
}
function babyAccept(join){if(!babyEligible()||area!=='cafe')return false;const b=babyProgress(),fresh=!b.accepted;if(b.done||b.accepted&&babyAubinAlong())return false;
 // Agreeing to ride together uses the existing optional crew system, so she
 // walks, rides the lift and reaches Rollers normally. No children move.
 join='join';const roster=[...new Set([...crewRoster(),'aubin'])];
 if(!babySave({...b,accepted:true,join},roster)){say(['Could not save the quest. Try again.']);return false}
 if(fresh)queueNotice('New Quest: Teach Aubin a Bunny Hop','Aubin · Off Rollers','q-bunny');
 say(['Aubin: I’ll follow you.',...(typeof aubinKidsWaitLines==='function'?aubinKidsWaitLines():[])],[],false,close,close);return true
}
function babyRideCrew(d,ids){return ids} // Normal crew movement is authoritative.
// Only genuine admitted followers. The nested run's active scripted companions
// are kept, without granting an invite or changing a quest/children's state.
function parkRideCrew(d=null){
 const ids=crewRunIds({}),waiting=new Set(hikeWaiting());
 const active=[d?.companionCam&&'cam',d?.companionCaleb&&d.calebFollowing&&'caleb',kelsieIsFollowing()&&'kelsie',brettIsFollowing()&&'brett',ollieWormStage===4&&ollieCompanion&&'ollie'];
 return [...new Set([...ids,...active.filter(Boolean)])].filter(id=>!waiting.has(id));
}
function babySend(m){const s=babySession;s?.frame.contentWindow?.postMessage({...m,runId:s.id},location.origin)}
function babyResume(d){if(d!==downhillSession)return false;clear();d.paused=false;d.frame.hidden=false;overlay.classList.remove('downhill-choice');screen='downhill';overlay.hidden=true;sendRun({type:'sundance-baby-resume',runId:d.id,health});render();return true}
function babyOffer(d,m){if(d!==downhillSession||d.clinic||d.finale||!d.started||d.paid||d.paused||d.babyOffered||d.segmentAt!=='rollers'||m.segmentId!=='rollers'||!d.route.segments.some(x=>x.id==='rollers'))return false;
 if(screen!=='downhill'||babySession||parkSession||(typeof calebSession!=='undefined'&&calebSession))return false;
 d.babyOffered=true;clear();d.paused=true;sendRun({type:'sundance-run-pause',paused:true});d.frame.hidden=true;overlay.classList.add('downhill-choice');
 // Current downhill frame already displayed the shared arrow fork. Its
 // selected gate enters this exact park; retain old-frame compatibility.
 if(m.gate===true){const entered=babyFound(d);render();return entered}
 say(['BABY PARK — Beginner terrain for new snowboarders practicing their bunny hops.'],[{label:'Enter Baby Park',action:()=>babyFound(d)},{label:'Continue Rollers',action:()=>babyResume(d)}],false,null,()=>babyResume(d));render();return true}
function babyFound(d){if(!d||d!==downhillSession||!d.paused||d.segmentAt!=='rollers'||!d.babyOffered||babySession||parkSession)return false;const b=babyProgress();if(!b.found&&!babySave({...b,found:true})){say(['Could not save discovery. Try again.'],[{label:'Enter Baby Park',action:()=>babyFound(d)},{label:'Continue Rollers',action:()=>babyResume(d)}],false,null,()=>babyResume(d));return false}
 const task=babyAubinAlong()&&babyEligible()&&b.accepted&&!b.done;const encore=babyAubinAlong()&&babyEligible()&&b.done&&b.moonAccepted&&!b.moonDone;if((task||encore)&&hasSkis()){say(['Aubin: These tricks need a snowboard.'],[{label:'Continue Rollers',action:()=>babyResume(d)},{label:'I’ll change gear later',action:()=>babyResume(d)},{label:'Practice on skis',action:()=>startBabyPark(d,false)}],false,null,()=>babyResume(d));return false}
 if(task){say(['Blake: All right. I’ll show you how to do a bunny hop.'],[{label:'Show her a bunny hop',action:()=>startBabyPark(d,true)},{label:'Ride Baby Park without the lesson',action:()=>startBabyPark(d,false)},{label:'Maybe later.',keep:true,action:()=>babyResume(d)}],false,null,()=>babyResume(d));return true}
 if(encore&&!hasSkis()){say(['Aubin: Ready to learn another trick?'],[{label:'Let’s do it',action:()=>startBabyPark(d,'moon')},{label:'Ride Baby Park without the lesson',action:()=>startBabyPark(d,false)},{label:'Maybe later.',keep:true,action:()=>babyResume(d)}],false,null,()=>babyResume(d));return true}
 // The optional encore is offered at the end of her lesson or when Blake explicitly talks to Aubin. Ordinary later park entry never launches or offers a scripted lesson.
 return startBabyPark(d,false)
}
function babyMoonInvite(){const b=babyProgress();if(!babyEligible()||!b.done||b.moonDone)return false;
 say(['Aubin: I have one more trick. Want to go back to Baby Park?'],[{label:'Let’s go',action:()=>{const next=babyProgress();if(!babySave({...next,moonAccepted:true,join:'join'},[...new Set([...crewRoster(),'aubin'])])){say(['Could not save your lesson. Try again.']);return false}say(['Aubin: I’ll follow you to Rollers.',...aubinKidsWaitLines()],[],false,close,close);return true}},{label:'Maybe later.',keep:true,action:close}],false,null,close);return true}
function babyCanReachRollers(route,from){const seen=new Set();function visit(id){if(!id||seen.has(id))return false;if(id==='rollers')return true;seen.add(id);const x=route.segments.find(q=>q.id===id);return !!x&&[x.next,x.physicalFork?.left,x.physicalFork?.right,...(x.fork?.options||[]).map(o=>o.target)].some(visit)}return visit(from)}
function babyWrongWay(d,segmentId){if(d!==downhillSession||d.clinic||d.finale||d.paused||!d.started||d.paid||d.babyOffered||d.aubinWrongWay||!babyOutingPending()||babyCanReachRollers(d.route,segmentId))return false;d.aubinWrongWay=true;clear();d.paused=true;sendRun({type:'sundance-run-pause',paused:true});d.frame.hidden=true;overlay.classList.add('downhill-choice');say([['Aubin: This doesn’t seem like the Baby Park.','Aubin: Where are we going, babe?','Aubin: I thought we were heading to the Baby Park.'][babyWrongWayCount++%3]],[],false,()=>resumeAubinRun(d),()=>resumeAubinRun(d));render();return true}
function resumeAubinRun(d){if(d!==downhillSession)return false;clear();d.paused=false;d.frame.hidden=false;overlay.classList.remove('downhill-choice');screen='downhill';overlay.hidden=true;sendRun({type:'sundance-run-pause',paused:false});render();return true}
let babyWrongWayCount=0;
function startBabyPark(d=null,lesson=false,returnTo=null){
 const b=babyProgress();if(babySession||parkSession||chaseSession||health<=0||!b.found||d&&d!==downhillSession||!d&&downhillSession)return false;
 if(!ridingCheck())return false;if(lesson&&(!d||d.segmentAt!=='rollers'||!babyAubinAlong()||!b.accepted||!babyEligible()||hasSkis()||(lesson==='moon'?(!b.done||!b.moonAccepted||b.moonDone):b.done)))return false;
 clear();const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Baby Park';frame.src='terrain-park/baby-park.html?embed=1&v=359-final';frame.setAttribute?.('aria-label','Baby Park');
 if(d)d.frame.hidden=true;overlay.classList.remove('downhill-choice');babySession={id:'baby-'+Date.now()+'-'+(++babySequence),frame,run:d,lesson:!!lesson,moonLesson:lesson==='moon',moonOffer:false,ready:false,practiceReplay:!d,localHealth:!d?5:health,returnTo,lines:new Set(),seen:new Set(),lastLine:0,origin:{area,x:player.x,y:player.y,facing:player.facing},sport:hasSkis()?'ski':'snowboard'};
 screen='baby-park';overlay.hidden=true;document.querySelector('.screen').append(frame);saveLocation();render();return true
}
function finishBabyPark(reason){const p=babySession;if(!p)return false;babySession=null;if(typeof currentAudioScene!=='undefined')currentAudioScene='';p.frame.remove?.();clear();
 if(p.run===downhillSession&&p.run){if(reason==='rescue'){detachDownhill();patrolReturn();return true}return babyResume(p.run)}
 if(p.returnTo)p.returnTo();else close();saveLocation();render();return true
}
function babyLineValid(p,m){const q=m.result;return Number.isSafeInteger(m.lineRunId)&&m.lineRunId>0&&p.lines.has(m.lineRunId)&&!p.seen.has(m.lineRunId)&&m.lineRunId===p.lastLine&&q&&q.difficulty===(p.sport==='ski'?'ski':'board')&&Number.isInteger(q.health)&&q.health>0&&q.health<=5&&q.health===(p.practiceReplay?p.localHealth:health)&&Number.isInteger(q.total)&&q.total>=0&&q.total<=100000&&Number.isInteger(q.passes)&&q.passes>=0&&q.passes<=5&&Number.isInteger(q.clean)&&q.clean>=0&&q.clean<=q.passes&&q.coins===0&&Array.isArray(q.cleanMoves)&&q.cleanMoves.length<=q.clean&&new Set(q.cleanMoves.map(v=>v?.featureId)).size===q.cleanMoves.length&&q.cleanMoves.every(v=>Number.isInteger(v?.featureId)&&v.featureId>=0&&v.featureId<5&&typeof v.id==='string'&&q.tricks&&Number.isInteger(q.tricks[v.id])&&q.tricks[v.id]>0)}
function handleBabyMessage(e){const p=babySession,m=e.data;if(!p||e.source!==p.frame.contentWindow||e.origin!==location.origin||!m||typeof m!=='object')return false;
 if(m.type==='sundance-baby-ready'&&!p.ready){p.ready=true;p.packReady=!!equipped.avalanche_pack_kit&&!p.run?.packUsed;const b=babyProgress(),learned=downhillProgress.learned.filter(k=>(!BABY_MOVES.includes(k)||b.clean.includes(k))&&(k!==BABY_MOON||b.moonDone)),temp=[];babySend({type:'sundance-baby-init',pack:p.packReady,lesson:p.lesson,lessonClean:b.clean,moonLesson:p.moonLesson,sport:p.sport,ollieLines:typeof ollieAlong==='function'&&ollieAlong()?[...OLLIE_TOO_HARD,OLLIE_DOUBLE]:null,crew:parkRideCrew(p.run),learned:[...new Set([...learned,...temp,...(p.lesson?['ollie']:[])])],slots:downhillProgress.slots,health:p.localHealth,equipment:gearLook(Object.fromEntries(wornIds().map(id=>[id,true]))),skiFrames:p.sport==='ski'?globalThis.SundanceSkiTricks?.frames(gearLook(equipped)):null});return true}
 if(!p.ready||m.runId!==p.id)return false;
 if(['sundance-baby-lesson-attempt','sundance-baby-lesson-step'].includes(m.type)&&p.lesson&&p.sport==='snowboard'&&babyEligible()){
 const b=babyProgress(),expected=p.moonLesson?(b.done&&b.moonAccepted&&!b.moonDone?BABY_MOON:null):BABY_MOVES.find(k=>!b.clean.includes(k)),feature=expected===BABY_MOON?4:expected===BABY_MOVES[0]?2:3;
 if(!expected||m.move!==expected||m.feature!==feature||!Number.isSafeInteger(m.attempt)||m.attempt<1)return false;
 if(m.type==='sundance-baby-lesson-attempt'){if(m.attempt<=(p.lastLessonAttempt||0))return false;p.lastLessonAttempt=m.attempt;p.lessonAttempt={move:expected,feature,attempt:m.attempt};return true}
 if(m.clean!==true||p.lessonAttempt?.move!==expected||p.lessonAttempt.attempt!==m.attempt)return false;p.lessonAttempt=null;
 const clean=p.moonLesson?b.clean:[...b.clean,expected],done=clean.length===2,ok=babySave({...b,clean,done,moonDone:p.moonLesson?true:b.moonDone});const offer=ok&&!p.moonLesson&&done&&!b.moonDone;
 if(offer)p.moonOffer=true;if(ok){ding('trick-learned');if(!p.moonLesson&&done&&!b.done)queueNotice('Quest Completed: Teach Aubin a Bunny Hop','','q-bunny')}babySend({type:'sundance-baby-lesson-saved',move:m.move,ok,offer});return ok}
 if(m.type==='sundance-baby-moon-choice'&&p.moonOffer&&p.sport==='snowboard'&&typeof m.accept==='boolean'){const b=babyProgress();if(!b.done||b.moonDone||!babyEligible())return false;if(!m.accept){p.moonOffer=false;babySend({type:'sundance-baby-moon-declined'});return true}if(!babySave({...b,moonAccepted:true})){babySend({type:'sundance-baby-moon-error'});return false}p.moonOffer=false;p.moonLesson=true;p.lessonAttempt=null;babySend({type:'sundance-baby-moon-start'});return true}
 if(m.type==='sundance-baby-line-start'&&Number.isSafeInteger(m.lineRunId)&&m.lineRunId===p.lastLine+1){p.lastLine=m.lineRunId;p.lines.add(m.lineRunId);return true}
 if(m.type==='sundance-baby-health'&&p.lines.has(m.lineRunId)&&m.lineRunId===p.lastLine){if(!Number.isInteger(m.health)||m.health<0||m.health>p.localHealth)return false;p.localHealth=m.health;if(!p.practiceReplay)applyRunHealth(m.health);return true}
 // Baby Park shares the parent downhill run's one-use avalanche-pack protection.
 if(m.type==='sundance-baby-pack'&&p.packReady){p.packReady=false;if(p.run&&p.run===downhillSession&&!p.run.packUsed){p.run.packUsed=true;sendRun({type:'sundance-run-pack-used'})}return true}
 if(m.type==='sundance-baby-hint'&&typeof m.text==='string'){p.hint=m.text.slice(0,120);return true}
 if(m.type==='sundance-baby-exit'&&['leave','continue','rescue'].includes(m.reason)){if(m.reason==='rescue'&&(p.practiceReplay?p.localHealth:health)!==0)return false;return finishBabyPark(m.reason)}
 if(m.type!=='sundance-baby-complete'||!babyLineValid(p,m)||health<=0)return false;
 // Ordinary free-ride results never grant lesson moves. Only the authenticated
 // sequential one-jump practice receipt above can unlock the current trick.
 p.seen.add(m.lineRunId);return true
}
if(typeof window!=='undefined')window.addEventListener('message',handleBabyMessage);
