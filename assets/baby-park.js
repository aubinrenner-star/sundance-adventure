'use strict';
// Independent Rollers park. No Brett/Maverick ledger, coin awards or crew mutations.
const BABY_MOVES=['quadcork1800grab','laidoutwildcat'];
const BABY_NAMES={'quadcork1800grab':'Quad Cork 1800 Grab','laidoutwildcat':'Laid-out Wildcat'};
let babySession=null,babySequence=0;
function babyProgress(){const b=foundItems.babyPark||{};const clean=BABY_MOVES.filter(k=>Array.isArray(b.clean)&&b.clean.includes(k));return {found:b.found===true,accepted:b.accepted===true,join:b.join==='join'?'join':'meet',clean,done:b.accepted===true&&b.done===true&&clean.length===2}}
function babyEligible(){return bookState===2&&!!foundItems.aubinIdReturned&&aubinKidsSafe()}
function babySave(next,roster=null){const prior=foundItems.babyPark,priorRoster=foundItems.crewIds,old=JSON.parse(JSON.stringify(downhillProgress));foundItems.babyPark=next;if(roster)foundItems.crewIds=roster;
 if(next.done)for(const id of BABY_MOVES)if(!downhillProgress.learned.includes(id))downhillProgress.learned.push(id);
 if(saveProgress())return true;
 if(prior===undefined)delete foundItems.babyPark;else foundItems.babyPark=prior;if(roster){if(priorRoster===undefined)delete foundItems.crewIds;else foundItems.crewIds=priorRoster}downhillProgress=old;return false}
function babyQuestRows(){const b=babyProgress();return b.accepted?[{giver:'Aubin',title:'Baby Park',desc:'Land both of Aubin’s tricks cleanly.',requirement:b.clean.length+'/2 clean landings',reward:'Quad Cork 1800 Grab · Laid-out Wildcat',status:b.done?'Completed':'Active'}]:[]}
function babyAubinOptions(){const b=babyProgress();return [...(babyEligible()&&!b.done?[{label:b.accepted?'Baby Park lesson':'Talk about riding',action:()=>babyAubinOffer()}]:[]),...(b.found?[{label:'Practice Baby Park',action:()=>startBabyPark(null,false)}]:[])]}
function babyAubinOffer(){if(!babyEligible())return false;const b=babyProgress();if(b.done)return false;
 if(b.accepted){say(['Aubin: Still up for the Baby Park?'],[{label:'Let’s go together',action:()=>babyAccept('join')},{label:'Meet you there',action:()=>babyAccept('meet')},{label:'Maybe later.',keep:true,action:close}],false,null,close);return true}
 const pitch=()=>say(['Aubin: What’s the Baby Park?','Blake: Beginner terrain. I’ll help you.','Blake: Do you need a pillow for your butt?'],[{label:'Let’s go',action:()=>babyAccept('join')},{label:'Maybe later.',keep:true,action:close}],false,null,close);
 say(['Aubin: Will you give me a few pointers?','Aubin: I’ve always wanted to learn an Ollie off a jump in the terrain park.'],[{label:'I’ll take you to the Baby Park.',action:pitch},{label:'Maybe later.',keep:true,action:close}],false,null,close);return true
}
function babyAccept(join){if(!babyEligible()||babyProgress().done)return false;const b=babyProgress(),fresh=!b.accepted;
 // Agreeing to ride together uses the existing optional crew system, so she
 // walks, rides the lift and reaches Rollers normally. No children move.
 const roster=join==='join'?[...new Set([...crewRoster(),'aubin'])]:null;
 if(!babySave({...b,accepted:true,join},roster)){say(['Could not save the quest. Try again.']);return false}
 if(fresh)queueNotice('New Quest: Baby Park','Aubin · Off Rollers','star');
 say([fresh&&join==='join'?'Aubin: Haha, let’s go!':join==='join'?'Aubin: Let’s ride down Rollers together.':'Aubin: I’ll meet you at the entrance off Rollers.'],[],false,close,close);return true
}
function babyRideCrew(d,ids){return ids} // Normal crew movement is authoritative.
function babySend(m){const s=babySession;s?.frame.contentWindow?.postMessage({...m,runId:s.id},location.origin)}
function babyResume(d){if(d!==downhillSession)return false;clear();d.paused=false;d.frame.hidden=false;overlay.classList.remove('downhill-choice');screen='downhill';overlay.hidden=true;sendRun({type:'sundance-baby-resume',runId:d.id,health});render();return true}
function babyOffer(d,m){if(d!==downhillSession||d.clinic||d.finale||!d.started||d.paid||d.paused||d.babyOffered||d.segmentAt!=='rollers'||m.segmentId!=='rollers'||!d.route.segments.some(x=>x.id==='rollers'))return false;
 d.babyOffered=true;clear();d.paused=true;sendRun({type:'sundance-run-pause',paused:true});d.frame.hidden=true;overlay.classList.add('downhill-choice');
 say(['BABY PARK — Beginner Terrain','Blake: Those jumps are huge!'],[{label:'Enter Baby Park',action:()=>babyFound(d)},{label:'Continue Rollers',action:()=>babyResume(d)}],false,null,()=>babyResume(d));render();return true}
function babyFound(d){const b=babyProgress();if(!b.found&&!babySave({...b,found:true})){say(['Could not save discovery. Try again.'],[{label:'Enter Baby Park',action:()=>babyFound(d)},{label:'Continue Rollers',action:()=>babyResume(d)}]);return false}
 const task=babyEligible()&&b.accepted&&!b.done;if(task&&hasSkis()){say(['Aubin: These tricks need a snowboard.'],[{label:'Practice on skis',action:()=>startBabyPark(d,false)},{label:'Continue Rollers',action:()=>babyResume(d)}],false,null,()=>babyResume(d));return false}
 if(task){say(['Blake: All right. I’ll show you how to Ollie off a jump.','Aubin: Oh! Like this?'],[{label:'Watch Aubin',action:()=>startBabyPark(d,true)},{label:'Maybe later.',keep:true,action:()=>babyResume(d)}],false,null,()=>babyResume(d));return true}
 return startBabyPark(d,false)
}
function startBabyPark(d=null,lesson=false,returnTo=null){
 const b=babyProgress();if(babySession||parkSession||chaseSession||health<=0||!b.found||d&&d!==downhillSession||!d&&downhillSession)return false;
 if(!ridingCheck())return false;if(lesson&&(!b.accepted||b.done||!babyEligible()||hasSkis()))return false;
 clear();const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Baby Park';frame.src='terrain-park/baby-park.html?embed=1';frame.setAttribute?.('aria-label','Baby Park');
 if(d)d.frame.hidden=true;overlay.classList.remove('downhill-choice');babySession={id:'baby-'+Date.now()+'-'+(++babySequence),frame,run:d,lesson,ready:false,practiceReplay:!d,localHealth:!d?5:health,returnTo,lines:new Set(),seen:new Set(),lastLine:0,origin:{area,x:player.x,y:player.y,facing:player.facing},sport:hasSkis()?'ski':'snowboard'};
 screen='baby-park';overlay.hidden=true;document.querySelector('.screen').append(frame);saveLocation();render();return true
}
function finishBabyPark(reason){const p=babySession;if(!p)return false;babySession=null;p.frame.remove?.();clear();
 if(p.run===downhillSession&&p.run){if(reason==='rescue'){detachDownhill();patrolReturn();return true}return babyResume(p.run)}
 if(p.returnTo)p.returnTo();else close();saveLocation();render();return true
}
function babyLineValid(p,m){const q=m.result;return Number.isSafeInteger(m.lineRunId)&&m.lineRunId>0&&p.lines.has(m.lineRunId)&&!p.seen.has(m.lineRunId)&&m.lineRunId===p.lastLine&&q&&q.difficulty===(p.sport==='ski'?'ski':'board')&&Number.isInteger(q.health)&&q.health>0&&q.health<=5&&q.health===(p.practiceReplay?p.localHealth:health)&&Number.isInteger(q.total)&&q.total>=0&&q.total<=100000&&Number.isInteger(q.passes)&&q.passes>=0&&q.passes<=5&&Number.isInteger(q.clean)&&q.clean>=0&&q.clean<=q.passes&&q.coins===0&&Array.isArray(q.cleanMoves)&&q.cleanMoves.length<=q.clean&&new Set(q.cleanMoves.map(v=>v?.featureId)).size===q.cleanMoves.length&&q.cleanMoves.every(v=>Number.isInteger(v?.featureId)&&v.featureId>=0&&v.featureId<5&&typeof v.id==='string'&&q.tricks&&Number.isInteger(q.tricks[v.id])&&q.tricks[v.id]>0)}
function handleBabyMessage(e){const p=babySession,m=e.data;if(!p||e.source!==p.frame.contentWindow||e.origin!==location.origin||!m||typeof m!=='object')return false;
 if(m.type==='sundance-baby-ready'&&!p.ready){p.ready=true;const b=babyProgress(),learned=downhillProgress.learned.filter(k=>!BABY_MOVES.includes(k)||b.done),temp=p.lesson?BABY_MOVES:[];babySend({type:'sundance-baby-init',lesson:p.lesson,sport:p.sport,learned:[...new Set([...learned,...temp,'ollie'])],slots:p.lesson?[...BABY_MOVES,'ollie',learned.includes('front180')?'front180':null]:downhillProgress.slots,health:p.localHealth,equipment:gearLook(Object.fromEntries(wornIds().map(id=>[id,true]))),skiFrames:p.sport==='ski'?globalThis.SundanceSkiTricks?.frames(gearLook(equipped)):null});return true}
 if(!p.ready||m.runId!==p.id)return false;
 if(m.type==='sundance-baby-line-start'&&Number.isSafeInteger(m.lineRunId)&&m.lineRunId===p.lastLine+1){p.lastLine=m.lineRunId;p.lines.add(m.lineRunId);return true}
 if(m.type==='sundance-baby-health'&&p.lines.has(m.lineRunId)&&m.lineRunId===p.lastLine){if(!Number.isInteger(m.health)||m.health<0||m.health>p.localHealth)return false;p.localHealth=m.health;if(!p.practiceReplay)applyRunHealth(m.health);return true}
 if(m.type==='sundance-baby-hint'&&typeof m.text==='string'){p.hint=m.text.slice(0,120);return true}
 if(m.type==='sundance-baby-exit'&&['leave','continue','rescue'].includes(m.reason)){if(m.reason==='rescue'&&(p.practiceReplay?p.localHealth:health)!==0)return false;return finishBabyPark(m.reason)}
 if(m.type!=='sundance-baby-complete'||!babyLineValid(p,m)||health<=0)return false;
 const b=babyProgress();if(!p.lesson||!b.accepted||b.done||!babyEligible()){p.seen.add(m.lineRunId);return true}
 const verified=m.result.cleanMoves.filter(v=>BABY_MOVES.includes(v.id)&&v.featureId>=2&&m.result.tricks[v.id]>=1).map(v=>v.id);
 const clean=[...new Set([...b.clean,...verified])],done=clean.length===2;
 if(!babySave({...b,clean,done})){queueNotice('Could not save your lesson','Retry this line to record it','star');return false}
 p.seen.add(m.lineRunId);if(done){ding('trick-learned');queueNotice('Quest Complete: Baby Park','Both tricks learned!','star')}else if(clean.length>b.clean.length)queueNotice('Clean landing!',clean.length+'/2 tricks','star');return true
}
if(typeof window!=='undefined')window.addEventListener('message',handleBabyMessage);
