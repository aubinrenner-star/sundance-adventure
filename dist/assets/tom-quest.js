'use strict';
// Tom's quest, "Lost iPod", leading into the five-level Tom Goes First. State (tomQuest) lives in the main save.
// stage 0 not accepted · 1 find the iPod · 2 returned and borrowed, ride with Tom · 3 complete.
const TOM_TITLE='Lost iPod';
const TOM_BASE=Object.freeze({area:'schoolApproach',tom:{x:361,y:112},blake:{x:352,y:112}});
const freshTom=()=>({stage:0,rode:false});
function sanitizeTom(v){const q=freshTom();if(!v||typeof v!=='object')return q;q.stage=[1,2,3].includes(v.stage)?v.stage:0;q.rode=q.stage===3||q.stage===2&&!!v.rode;return q}
// The two pickups exist only while Blake has no iPod and Tom has not already had it back.
const tomIpodOut=()=>tomQuest.stage<2&&!ownsIpod();
function tomSave(changes){const old=tomQuest;tomQuest={...old,...changes};if(saveProgress())return true;tomQuest=old;say(['Could not save. Try again.'],[],false,close,close);return false}

function tomCollectIpod(){
 if(!tomIpodOut())return false;
 const before=foundItems[ipodID],wasSold=sold[ipodID];foundItems[ipodID]=true;delete sold[ipodID];
 if(!saveProgress()){if(before===undefined)delete foundItems[ipodID];else foundItems[ipodID]=before;if(wasSold)sold[ipodID]=wasSold;return false}
 audioFx('ipod-found');queueNotice('Found: iPod Classic','Added to Bag','lost-found/ipod-classic');
 if(tomQuest.stage===1)queueNotice('Quest Updated: '+TOM_TITLE,'','lost-found/ipod-classic');
 if(typeof downhillSession!=='undefined'&&downhillSession)sendRun({type:'sundance-run-ipod-gone'});
 return true;
}

// --- Conversations. '|' starts a new page under the same speaker. ---
function tomPages(lines,choices=[],done=close){
 const all=lines.flatMap(l=>{const name=/^([A-Za-z]+): /.exec(l)?.[0]||'';return l.slice(name.length).split('|').map(t=>name+t)});
 const page=i=>{const last=i===all.length-1;say([all[i]],last?choices:[],false,last?(choices.length?null:done):()=>page(i+1),close)};page(0);
}
const tomAsk=(lines,answers)=>tomPages(lines,answers.map(([label,action])=>({label,action})));
function tomTalk(){
 const q=tomQuest;
 if(q.stage===3&&!foundItems.tomIndyTaught)return tomIndyLesson();
 if(q.stage===3&&typeof banterChat==='function'&&banterChat('tom',tomTalk))return;
 if(q.stage===3)return tomPages(['Tom: Next time,|I’m going first again.'],[...tomLoanOptions().map(([label,action])=>({label,action})),...(typeof localReplayOptions==='function'?localReplayOptions(['tom-goes-first'],tomTalk):[])]);
 if(q.stage===2)return tomRideOffer(['Tom: Ready for that run?','Tom: I’ll go first.']);
 if(q.stage===1){
  if(ownsIpod())return tomAsk(['Tom: Hey, man. Any luck?'],[['Found your iPod.',tomReturn],['Not yet.',()=>tomPages(['Tom: All good. Keep an eye out.'])]]);
  return tomAsk(['Tom: Hey, man. Any luck?'],[['Still looking.',()=>tomPages(['Tom: All good. Keep an eye out.'])],['Any idea where?',()=>tomPages(['Tom: I don’t remember which run.|I was going first. It’s a blur.'])]]);
 }
 tomAsk(['Tom: Hey, man. Good to see you.'],[['Good to be back.',tomLost],['How’s the riding?',()=>tomPages(['Tom: Pretty good. I’ve been going first.'],[],tomLost)]]);
}
function tomLost(){
 const ask=()=>tomAsk(['Tom: No idea where it is.','Tom: If you find it, can you please|bring it back to me?'],ownsIpod()?tomHaveIt():[['Yeah, sure.',()=>tomAccept()],['Any idea where?',tomWhere],['No, thanks.',tomDecline]]);
 tomPages(['Tom: I lost my iPod on a run.'],[],ask);
}
const tomHaveIt=()=>[['Found your iPod.',()=>{if(tomAccept(true))tomReturn()}],['No, thanks.',tomDecline]];
function tomWhere(){tomAsk(['Tom: I don’t remember|which run I lost it on.'],[['Yeah, sure.',()=>tomAccept()],['No, thanks.',tomDecline]])}
function tomDecline(){tomPages(['Tom: No worries, man.'])}
function tomAccept(quiet){
 if(tomQuest.stage!==0||!tomSave({stage:1}))return false;
 queueNotice('New Quest: '+TOM_TITLE,'Find Tom’s missing iPod.','lost-found/ipod-classic');
 if(!quiet)tomPages(['Tom: Thanks, man.']);return true;
}
function tomReturn(){
 if(tomQuest.stage!==1||!ownsIpod()||!tomSave({stage:2}))return;
 // The same iPod is already in the Bag. The successful handoff turns it
 // into Tom’s loan now, not a second reward on completion of the race.
 queueNotice('Quest Updated: '+TOM_TITLE,'Borrowed iPod','lost-found/ipod-classic');
 const next=()=>tomRideOffer(['Tom: Let’s do one more run together.','Tom: I’ll go first.']);
 tomPages(['Tom: Thanks, man.','Tom: I’m about done up here.|Gotta rest up for night skiing.','Tom: Here, you keep it for now.|Look through some of the songs.'],[{label:'Seriously? Thanks.',action:next},{label:'Nice. Appreciate it.',action:next}]);
}
function nearTomLoan(){const e=nearest();return !!e&&(e.type==='tom'||(e.type==='crew'&&e.who==='tom'))}
function canReturnTomLoan(){return tomQuest.stage>=2&&!!foundItems[ipodID]&&!sold[ipodID]&&nearTomLoan()}
function returnTomLoan(){
 if(!canReturnTomLoan())return false;
 const prior={...foundItems};delete foundItems[ipodID];foundItems.tomIpodReturnedLoan=true;
 if(!saveProgress()){foundItems=prior;say(['Could not save. The iPod is still in your Bag.']);return false}
 if(typeof audioApi==='function')audioApi()?.stopIpod?.();
 queueNotice('iPod returned to Tom','','lost-found/ipod-classic');tomPages(['Tom: Thanks, man. Hope you|found some good tunes.']);return true
}
function borrowTomLoan(){
 if(tomQuest.stage<2||ownsIpod()||!nearTomLoan())return false;
 const prior={...foundItems},prevSold=sold[ipodID];foundItems[ipodID]=true;delete foundItems.tomIpodReturnedLoan;delete sold[ipodID];
 if(!saveProgress()){foundItems=prior;if(prevSold===undefined)delete sold[ipodID];else sold[ipodID]=prevSold;say(['Could not save. Try again.']);return false}
 queueNotice('Borrowed Tom’s iPod','Return it when you’re done.','lost-found/ipod-classic');tomPages(['Tom: Sure, man.|Use it for your runs today.']);return true
}
function tomLoanOptions(){return tomQuest.stage<2?[]:ownsIpod()?[['Return iPod',returnTomLoan]]:[['Borrow iPod',borrowTomLoan]]}
function tomRideOffer(lines){tomAsk(lines,[['Lead the way.',tomStartRace],['What could possibly go wrong?',tomStartRace],...tomLoanOptions(),['Maybe later',()=>tomPages(['Tom: Sure. I’m not going anywhere.|Except first.'])]])}

// --- The existing five-level game, opened over the world. ---
// Only Blake’s own, actually worn K2s can break. Rental gear, skis,
// other binding models and a stale equipped flag do not qualify.
function tomK2Equipped(){return !hasSkis()&&!equipped.jib_saw&&equipped.bindings===true&&!rental?.worn.includes('bindings')&&ownedGear().some(it=>it.id==='bindings')&&!foundItems.tomK2Broken}

let tomSequence=0;
function tomStartRace(){
 if(tomQuest.stage!==2||rjSession||health<=0||!ridingCheck('Tom')||!tomSave({rode:true}))return false;
 clear();close();const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Tom Goes First';frame.src='tom-goes-first/index.html?embedded=1&v=346';frame.setAttribute?.('aria-label',frame.title);
 rjSession={frame,run:null,session:'tom-'+Date.now()+'-'+(++tomSequence),ready:false,tom:true,k2BreakEligible:tomK2Equipped(),won:false};screen='rj-rescue';overlay.hidden=true;document.querySelector('.screen').append(frame);render();return true;
}
// Save the earned gear and conditional break together with quest completion.
function tomWin(session=null){
 if(tomQuest.stage!==2)return false;
 const before={replay:foundItems.tomReplay,k2Broken:foundItems.tomK2Broken,quest:tomQuest,purchased:{...purchased},sold:{...sold},basis:{...basis},equipped:{...equipped},rental:rental?JSON.parse(JSON.stringify(rental)):null};
 tomQuest={stage:3,rode:true};foundItems.tomReplay=true;
 const skiing=equipped.skis||equipped.shop_skis;
 purchased.jib_saw=true;basis.jib_saw=0;delete sold.jib_saw;
 // Broken bindings are permanently unavailable, not sold inventory.
 // Confirm the actual equipment even if the minigame's session claimed eligibility.
 const breakK2=tomK2Equipped()&&(!session||session.k2BreakEligible===true);
 if(breakK2){foundItems.tomK2Broken=true;equipped.bindings=false}

 if(!skiing){
  // The earned Jib Saw has its own attached bindings. Remove the rental
  // pair atomically while keeping rental boots/helmet until they are returned.
  if(rental&&globalThis.SundanceRentals)for(const id of [...rental.worn])if(['Board','Bindings'].includes(SundanceRentals.SLOT[id]))SundanceRentals.unwear(rental,equipped,id);
  for(const it of allGear)if(['Board','Bindings'].includes(it.slot))equipped[it.id]=false;
  equipped.jib_saw=true;globalThis.SundanceGear?.sync(equipped);
 }
 if(!saveProgress()||!saveGear()){tomQuest=before.quest;if(before.replay===undefined)delete foundItems.tomReplay;else foundItems.tomReplay=before.replay;if(before.k2Broken===undefined)delete foundItems.tomK2Broken;else foundItems.tomK2Broken=before.k2Broken;purchased=before.purchased;sold=before.sold;basis=before.basis;rental=before.rental;Object.assign(equipped,before.equipped);saveProgress();saveGear();return false}
 ding('quest-complete');queueNotice('New Gear: Rossignol Jib Saw',skiing?'Bindings included · In your Bag':'Bindings included · Equipped','jib_saw');queueNotice('Quest Completed: '+TOM_TITLE,'Rossignol Jib Saw','lost-found/ipod-classic');
 return true;
}
function tomFinishRace(r,outcome){
 rjSession=null;r.frame.remove?.();previousKey='';
 if(outcome==='rescued'&&tomQuest.stage===2){screen='world';say(['Could not save the finish. Ride it again.'],[],false,close,close);render();return false}
 if(tomQuest.stage!==3){close();render();return true}
 enter(TOM_BASE.area,TOM_BASE.blake.x,TOM_BASE.blake.y);player.facing='r';saveLocation();
 tomPages(['Tom: Nice run, man.',...(foundItems.tomK2Broken?['Tom: Those K2s are toast.']:[]),'Tom: Oh, you need an upgrade.','Tom: Take my Rossignol Jib Saw.|Bindings are on it.'],[],tomIndyLesson);render();return true;
}

// Tom's parting gift. Talking to him again covers saves that finished before this, or a closed app.
function tomIndyLesson(){
 if(tomQuest.stage!==3||foundItems.tomIndyTaught){close();return}
 tomPages(['Tom: One more thing, man.','Tom: You earned this one.|The suitcase grab.'],[],tomTeachIndy);
}
function tomTeachIndy(){
 if(tomQuest.stage!==3||foundItems.tomIndyTaught){close();return false}
 const before=JSON.parse(JSON.stringify(downhillProgress));foundItems.tomIndyTaught=true;normalizeDownhillSlots();
 if(!saveProgress()){delete foundItems.tomIndyTaught;downhillProgress=before;say(['Could not save the trick. Talk to Tom to try again.'],[],false,close,close);return false}
 ding('trick-learned');queueNotice('New Trick: Suitcase Grab','Pick it before your next run','star');close();return true;
}

// --- Tom in the world ---
function tomWorldEntities(list){
 if(tomQuest.stage!==3)return list;
 const out=list.filter(e=>e.type!=='tom');
 if(area===TOM_BASE.area)out.push({type:'tom',name:'Tom',x:TOM_BASE.tom.x,y:TOM_BASE.tom.y});
 return out;
}
const tomBoardArt=typeof Image==='undefined'?null:new Image();if(tomBoardArt)tomBoardArt.src='assets/items/all_mountain_snowboard.png';
function drawTomBoard(p){if(readyImage(tomBoardArt)){ctx.imageSmoothingEnabled=false;ctx.drawImage(tomBoardArt,Math.round(p.x+1),Math.round(p.y-24),24,24)}}

function tomQuestRows(){
 const q=tomQuest;if(!q.stage)return [];const done=q.stage===3,has=q.stage>=2||ownsIpod();
 const checklist=[['Find Tom’s iPod.',has],['Return the iPod to Tom.',q.stage>=2],['Ride with Tom.',q.rode],['Keep up with Tom.',done]].map(([label,d])=>({label,done:!!(done||d)}));
 return [{giver:'Tom',title:TOM_TITLE,desc:done?'You rode with Tom and earned a Jib Saw.':q.stage===2?(ownsIpod()?'Borrowed iPod. Ride with Tom.':'Ride with Tom.'):has?'Return the iPod to Tom.':'Help Tom find his iPod.',requirement:done?'Five levels survived':'',reward:done?'Rossignol Jib Saw · Suitcase Grab':'',status:done?'Completed':'Active',checklist,columns:1,hint:''}];
}
