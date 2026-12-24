'use strict';
// Kenzie's quest, "Getting the Gang Together". State (kenzieQuest) lives in the main save:
// stage 0 not accepted · 1 accepted · 2 complete (2160 Grab taught).
// Spoilers: the availability table and answer are below. docs/KENZIE-QUEST.md explains them.
const KENZIE_TITLE='Getting the Gang Together';
const KENZIE_YEAR=2017,KENZIE_ANSWER=9;
const KENZIE_ASK='When are you free for Targhee?',KENZIE_ASK_AGAIN='When are you free for Targhee again?';

// One place for every date. Pages are spoken in order; "Name: line" marks the speaker.
// Exactly one date is shared by everyone (tests/kenzie-quest.cjs checks it).
const KENZIE_FRIENDS={
 brett:{name:'Brett',dates:[4,9,21],where:'Bearclaw Cabin deck',ask:'What days work for Targhee?',
  lines:['Brett: The 4th, the 9th, or the 21st.','Brett: As long as we’re actually riding and not spending half the trip deciding where to eat.'],after:'Finally. That only took forever.'},
 cam:{name:'Cam',dates:[9,2,31],where:'Fire pit by Ray’s Lift',
  lines:['Cam: In January? I could do the 9th, the 2nd, or the 31st.','Cam: Just tell me when we’re going.'],after:'So we’re actually doing this?'},
 tom:{name:'Tom',dates:[6,9,25],where:'Ray’s Summit',
  lines:['Tom: The 6th, the 9th, or the 18th.','Tom: Actually, scratch the 18th. Make that the 25th.'],after:'Everybody better be ready when it’s time to leave.'},
 kasey:{name:'Kasey',dates:[2,9,23],where:'Flathead Lower Station',
  lines:['Kasey: January? Let me think.','Kasey: The 2nd, the 9th, or the 23rd. One of those.'],after:'Targhee’s on! I’m in.'},
 rob:{name:'Rob',dates:[9,18,30],where:'Flathead Upper Station, village parking lot, or Ray’s Summit for the race',
  lines:['Rob: Targhee? The 18th, the 30th, or the 9th.','Rob: The 21st would... no. Not the 21st.'],after:'The 9th. Got it. Probably.'},
 caleb:{name:'Caleb',dates:[8,9,23,30],where:'Jake’s Upper Station',
  lines:['Caleb: I could do the 8th. Or sometime in February.','Blake: We’re going in January.','Caleb: Oh. Then I could make the 9th work. Maybe the 23rd or 30th, too.'],after:'Wait, what day did we decide on again?'},
 aubin:{name:'Aubin',dates:[20,21,9],where:'Creekside Cafe',ask:'When can we go to Targhee?',
  lines:['Aubin: If I can find someone to watch the kids, we could do the 20th, the 21st, or the 9th.'],
  askAgain:'When can we go to Targhee again?',replies:[['Check with everyone','I’ll see what everyone else says.','Aubin: Good. Let me know before the sitters book up.'],['Mention the kids','Should we just bring the kids?','Aubin: Then who’s going to carry all the snacks?'],['Reminisce','Remember when we could just leave?','Aubin: Barely. I think it was a Tuesday.']],after:'Great. Now I just need a babysitter.'},
 kelsie:{name:'Kelsie',dates:[4,20,9],where:'Jake’s Lower Station',
  lines:['Kelsie: The 4th, the 20th, or the 9th.','Kelsie: Pencil me in. Lightly.'],after:'Targhee in January. Don’t let anyone flake.'}
};
// Aubin's kids want to come, but they aren't going: they never count toward the date.
const KENZIE_KIDS={
 rj:['RJ: Targhee? I want to go!','Blake: Sorry, bud. Grown-ups only this time.'],
 ollie:['Ollie: I wanna go to Targhee!','Blake: Not this trip, Ollie. Grown-ups only.']
};
const KENZIE_IDS=Object.keys(KENZIE_FRIENDS);
function kenzieCommonDates(friends=KENZIE_FRIENDS){const lists=Object.values(friends).map(f=>f.dates);return lists[0].filter(d=>lists.every(l=>l.includes(d)))}

const KENZIE_DIALOGUE_KEYS={
  "Brett: The 4th, the 9th, or the 21st.": "kenzie.quest.001",
  "Brett: As long as we’re actually riding and not spending half the trip deciding where to eat.": "kenzie.quest.002",
  "Brett: Finally. That only took forever.": "kenzie.quest.003",
  "Brett: Hey, Blake.": "kenzie.quest.004",
  "Brett: Hey, Blake!": "kenzie.quest.005",
  "What days work for Targhee?": "kenzie.quest.006",
  "Blake: What days work for Targhee?": "kenzie.quest.007",
  "Cam: In January? I could do the 9th, the 2nd, or the 31st.": "kenzie.quest.008",
  "Cam: Just tell me when we’re going.": "kenzie.quest.009",
  "Cam: So we’re actually doing this?": "kenzie.quest.010",
  "Cam: Hey, Blake.": "kenzie.quest.011",
  "Cam: Hey, Blake!": "kenzie.quest.012",
  "When are you free for Targhee?": "kenzie.quest.013",
  "Blake: When are you free for Targhee?": "kenzie.quest.014",
  "Tom: The 6th, the 9th, or the 18th.": "kenzie.quest.015",
  "Tom: Actually, scratch the 18th. Make that the 25th.": "kenzie.quest.016",
  "Tom: Everybody better be ready when it’s time to leave.": "kenzie.quest.017",
  "Tom: Hey, Blake.": "kenzie.quest.018",
  "Tom: Hey, Blake!": "kenzie.quest.019",
  "Kasey: January? Let me think.": "kenzie.quest.020",
  "Kasey: The 2nd, the 9th, or the 23rd. One of those.": "kenzie.quest.021",
  "Kasey: Targhee’s on! I’m in.": "kenzie.quest.022",
  "Kasey: Hey, Blake.": "kenzie.quest.023",
  "Kasey: Hey, Blake!": "kenzie.quest.024",
  "Rob: Targhee? The 18th, the 30th, or the 9th.": "kenzie.quest.025",
  "Rob: The 21st would... no. Not the 21st.": "kenzie.quest.026",
  "Rob: The 9th. Got it. Probably.": "kenzie.quest.027",
  "Rob: Hey, Blake.": "kenzie.quest.028",
  "Rob: Hey, Blake!": "kenzie.quest.029",
  "Caleb: I could do the 8th. Or sometime in February.": "kenzie.quest.030",
  "Blake: We’re going in January.": "kenzie.quest.031",
  "Caleb: Oh. Then I could make the 9th work. Maybe the 23rd or 30th, too.": "kenzie.quest.032",
  "Caleb: Wait, what day did we decide on again?": "kenzie.quest.033",
  "Caleb: Hey, Blake.": "kenzie.quest.034",
  "Caleb: Hey, Blake!": "kenzie.quest.035",
  "Aubin: If I can find someone to watch the kids, we could do the 20th, the 21st, or the 9th.": "kenzie.quest.036",
  "Aubin: Great. Now I just need a babysitter.": "kenzie.quest.037",
  "Aubin: Hey, Blake.": "kenzie.quest.038",
  "Aubin: Hey, Blake!": "kenzie.quest.039",
  "When can we go to Targhee?": "kenzie.quest.040",
  "Blake: When can we go to Targhee?": "kenzie.quest.041",
  "I’ll see what everyone else says.": "kenzie.quest.042",
  "Aubin: Good. Let me know before the sitters book up.": "kenzie.quest.043",
  "Should we just bring the kids?": "kenzie.quest.044",
  "Aubin: Then who’s going to carry all the snacks?": "kenzie.quest.045",
  "Remember when we could just leave?": "kenzie.quest.046",
  "Aubin: Barely. I think it was a Tuesday.": "kenzie.quest.047",
  "Kelsie: The 4th, the 20th, or the 9th.": "kenzie.quest.048",
  "Kelsie: Pencil me in. Lightly.": "kenzie.quest.049",
  "Kelsie: Targhee in January. Don’t let anyone flake.": "kenzie.quest.050",
  "Kelsie: Hey, Blake.": "kenzie.quest.051",
  "Kelsie: Hey, Blake!": "kenzie.quest.052",
  "RJ: Targhee? I want to go!": "kenzie.quest.053",
  "Blake: Sorry, bud. Grown-ups only this time.": "kenzie.quest.054",
  "Ollie: I wanna go to Targhee!": "kenzie.quest.055",
  "Blake: Not this trip, Ollie. Grown-ups only.": "kenzie.quest.056",
  "RJ: Hi, Blake!": "kenzie.quest.057",
  "Ollie: Hi, Blake!": "kenzie.quest.058",
  "Kenzie: January 9th. Nobody’s allowed to change their mind.": "kenzie.quest.059",
  "Blake: Phew. I think I finally found a date that works for everyone.": "kenzie.quest.060",
  "Blake: When did we all become grownups?": "kenzie.quest.061",
  "Kenzie: Seriously. Planning the trip is harder than riding the mountain.": "kenzie.quest.062",
  "Kenzie: Okay, what’s the date?": "kenzie.quest.063",
  "Blake: Hey, what’s going on?": "kenzie.quest.064",
  "Kenzie: I’m trying to plan our next Targhee trip, but getting everyone to agree on a date is turning into a nightmare.": "kenzie.quest.065",
  "Kenzie: Apparently we’re all adults with responsibilities now.": "kenzie.quest.066",
  "Kenzie: We’re going in January. I just need to find one day that works for everybody. Think you could help?": "kenzie.quest.067",
  "Kenzie: No worries. At this rate, we’ll be planning next January’s trip anyway.": "kenzie.quest.068",
  "Kenzie: Have you ever tried getting this group to make a decision in a group text?": "kenzie.quest.069",
  "Kenzie: Seriously? That would be amazing.": "kenzie.quest.070",
  "Kenzie: Find a date that works for everyone, and I’ll teach you my favorite trick. The 2160.": "kenzie.quest.071",
  "Blake: Deal.": "kenzie.quest.072",
  "Kenzie: Nope. Somebody can’t make that one.": "kenzie.quest.073",
  "Kenzie: Better check with everyone again.": "kenzie.quest.074",
  "Kenzie: Wait. January 9th actually works for everybody?": "kenzie.quest.075",
  "Blake: Somehow.": "kenzie.quest.076",
  "Kenzie: It’s a miracle.": "kenzie.quest.077",
  "Kenzie: Alright, I owe you a 2160.": "kenzie.quest.078",
  "Blake: That was harder than learning the trick is going to be.": "kenzie.quest.079",
  "Yeah, I’m on it.": "kenzie.quest.080",
  "Isn’t that what group texts are for?": "kenzie.quest.081",
  "Not right now.": "kenzie.quest.082",
  "Fair point. I’ll help.": "kenzie.quest.083",
  "Good luck with that.": "kenzie.quest.084",
  "We’re planning Targhee.": "kenzie.quest.085",
  "Talk about something else.": "kenzie.quest.086",
  "Bye.": "kenzie.quest.087",
  "That’s the date.": "kenzie.quest.088",
  "Let me think.": "kenzie.quest.089",
  "Just saying hi.": "kenzie.quest.090",
  "Kenzie: Any luck? You still need to ask {1}.": "kenzie.quest.091",
  "January {1}?": "kenzie.quest.092"
};
function kzText(t,...args){const k=KENZIE_DIALOGUE_KEYS[t];if(k&&typeof dialogueText==='function')try{return dialogueText(k,...args)}catch{}return t.replace(/\{([1-9][0-9]*)\}/g,(_,n)=>String(args[Number(n)-1]??''))}
function kzSay(lines,choices=[],...rest){say(lines.map(t=>kzText(t)),choices.map(q=>({...q,label:kzText(q.label)})),...rest)}

const freshKenzie=()=>({offered:false,stage:0,asked:[],heard:[],date:null});
function sanitizeKenzie(v){
 const q=freshKenzie();if(!v||typeof v!=='object')return q;
 const ids=a=>Array.isArray(a)?[...new Set(a.filter(k=>Object.hasOwn(KENZIE_FRIENDS,k)))]:[];
 q.stage=[1,2].includes(v.stage)?v.stage:0;q.offered=!!v.offered||q.stage>0;
 if(q.stage){q.asked=ids(v.asked);q.heard=q.stage===2?ids(v.heard):[]}
 if(q.stage===2&&q.asked.length===KENZIE_IDS.length&&v.date===KENZIE_ANSWER)q.date=KENZIE_ANSWER;else if(q.stage===2){q.stage=1;q.heard=[]}return q;
}
const kenzieMissing=()=>KENZIE_IDS.filter(k=>!kenzieQuest.asked.includes(k));
const kenzieNames=ids=>ids.map(k=>KENZIE_FRIENDS[k].name).join(', ');
function kenzieSave(next){const old=kenzieQuest;kenzieQuest=next;if(saveProgress())return true;kenzieQuest=old;kzSay(['Could not save. Try again.'],[],false,close,close);return false}
function kenziePages(lines,choices=[],done=close){const page=i=>{const last=i===lines.length-1;kzSay([lines[i]],last?choices:[],false,last?(choices.length?null:done):()=>page(i+1),close)};page(0)}

// --- Kenzie ---
function kenzieTalk(){
 if(kenzieQuest.stage===2&&typeof banterChat==='function'&&banterChat('kenzie',kenzieTalk))return;
 if(kenzieQuest.stage===2)return kenziePages(['Kenzie: January 9th. Nobody’s allowed to change their mind.']);
 if(kenzieQuest.stage===1){
  const left=kenzieMissing();
  if(left.length)return kenziePages([kzText('Kenzie: Any luck? You still need to ask {1}.',kenzieNames(left))]);
  return kenziePages(['Blake: Phew. I think I finally found a date that works for everyone.','Blake: When did we all become grownups?','Kenzie: Seriously. Planning the trip is harder than riding the mountain.','Kenzie: Okay, what’s the date?'],[],openKenzieCalendar);
 }
 if(!kenzieQuest.offered&&!kenzieSave({...kenzieQuest,offered:true}))return;
 kenziePages(['Blake: Hey, what’s going on?','Kenzie: I’m trying to plan our next Targhee trip, but getting everyone to agree on a date is turning into a nightmare.','Kenzie: Apparently we’re all adults with responsibilities now.','Kenzie: We’re going in January. I just need to find one day that works for everybody. Think you could help?'],
  [{label:'Yeah, I’m on it.',action:kenzieAccept},{label:'Joke about group texts',said:'Isn’t that what group texts are for?',action:kenzieGroupText},{label:'Not right now.',action:()=>kenziePages(['Kenzie: No worries. At this rate, we’ll be planning next January’s trip anyway.'])}]);
}
function kenzieGroupText(){kenziePages(['Kenzie: Have you ever tried getting this group to make a decision in a group text?'],[{label:'Fair point. I’ll help.',action:kenzieAccept},{label:'Good luck with that.',action:close}])}
function kenzieAccept(){
 if(kenzieQuest.stage!==0||!kenzieSave({...kenzieQuest,offered:true,stage:1,asked:[]}))return;
 queueNotice('New Quest: '+KENZIE_TITLE,'Find a January date that works for everyone.','star');
 kenziePages(['Kenzie: Seriously? That would be amazing.','Kenzie: Find a date that works for everyone, and I’ll teach you my favorite trick. The 2160.','Blake: Deal.']);
}

// --- Friends ---
// Which friend (if any) an entity is. Rob's three spots and both Kelsie forms are one person.
function kenzieFriendOf(e){
 if(e.type==='kq-friend')return e.who;
 return {tom:'tom',kasey:'kasey',cam:'cam',brett:'brett',aubin:'aubin',caleb:'caleb',kelsie:'kelsie','kelsie-follower':'kelsie','rob-hide':'rob','rob-parking':'rob','rob-race':'rob','ollie-kid':'ollie','rj-mom':'rj'}[e.type]||null;
}
let kenziePassThrough=false;
function kenzieNormalTalk(e){
 if(e.type==='kq-friend')return kenziePages([KENZIE_FRIENDS[e.who].name+': Hey, Blake!']);
 close();kenziePassThrough=true;try{talk(e,true)}finally{kenziePassThrough=false}
}
// Returns true when the quest handled the conversation; existing dialogue stays one choice away.
let kenziePending=null;
// Friends with nothing else to say (kq-friend) go straight to the question.
function kenzieAfter(e,question,label,action){
 const offer=()=>kzSay([question],[{label,action},{label:'Not now',action:close}],false,null,close);
 if(e.type==='kq-friend'){offer();return true}
 kenzieNormalTalk(e);kenziePending={area,offer,frames:0};return true;
}
function kenzieOfferAfterTalk(){
 const p=kenziePending;if(!p)return;
 if(screen==='dialog'||screen==='choice'){p.frames=0;return}
 if(screen!=='world'||area!==p.area||kenzieQuest.stage!==1||pendingTravel){kenziePending=null;return}
 if(++p.frames<3)return;
 kenziePending=null;p.offer();
}
function kenzieIntercept(e){
 if(kenziePassThrough)return false;
 if(e.type==='kenzie'){kenzieTalk();return true}
 const id=kenzieFriendOf(e);if(!id)return false;
 if(Object.hasOwn(KENZIE_KIDS,id)){
  if(kenzieQuest.stage!==1||foundItems['targheeTold-'+id])return false;
  return kenzieAfter(e,'Mention Targhee to '+e.name+'?','Mention Targhee',()=>{const key='targheeTold-'+id;foundItems[key]=true;if(!saveProgress()){delete foundItems[key];say(['Could not save. Try again.']);return}kenziePages(KENZIE_KIDS[id])});
 }
 const f=KENZIE_FRIENDS[id];
 if(kenzieQuest.stage===1){
  const again=kenzieQuest.asked.includes(id);
  return kenzieAfter(e,'Ask '+f.name+' about Targhee'+(again?' again':'')+'?',again?'Ask about Targhee again':'Ask about Targhee',()=>kenzieAsk(id));
 }
 // Each friend reacts to the finished plan once, then goes back to their own dialogue.
 if(kenzieQuest.stage===2){
  if(!kenzieQuest.heard.includes(id)){if(kenzieSave({...kenzieQuest,heard:[...kenzieQuest.heard,id]}))kenziePages([f.name+': '+f.after],[],()=>kenzieNormalTalk(e));return true}
  if(e.type==='kq-friend'){kenziePages([f.name+': '+f.after]);return true}
 }
 return false;
}
function kenzieAsk(id){
 const f=KENZIE_FRIENDS[id],again=kenzieQuest.asked.includes(id);
 if(!again){
  if(!kenzieSave({...kenzieQuest,asked:[...kenzieQuest.asked,id]}))return;
  if(!kenzieMissing().length)queueNotice('Quest Updated: '+KENZIE_TITLE,'Return to Kenzie with a date.','star');
 }
 const replies=f.replies?f.replies.map(([label,line,answer])=>({label,action:()=>kenziePages(['Blake: '+kzText(line),answer])})):[];
 kenziePages(['Blake: '+kzText(again?f.askAgain||KENZIE_ASK_AGAIN:f.ask||KENZIE_ASK),...f.lines],replies);
}

// --- Friends with no spot of their own right now (only while the quest is running) ---
function kenzieSpot(who,x,y){return {type:'kq-friend',who,name:KENZIE_FRIENDS[who].name,x,y}}
function kenzieWorldEntities(list){
 KENZIE_FRIENDS.aubin.where=typeof foundItems!=='undefined'&&foundItems.aubinOwlVisit?'Owl Bar':'Creekside Cafe';
 // Use real encounters first, including the permanent Build 210 Tom/Kasey.
 // If a separate quest has temporarily moved someone, a Targhee-only check-in
 // at their normal home keeps the puzzle completable even mid-quest.
 if(kenzieQuest.stage!==1)return list;const out=[...list];
 const add=(id,x,y)=>{if(!out.some(e=>kenzieFriendOf(e)===id)&&!kenzieQuest.asked.includes(id))out.push(kenzieSpot(id,x,y))};
 if(area==='bearclawDeck')add('brett',103,117);
 if(area==='schoolApproach'){const cam=scenes.schoolApproach.entities.find(e=>e.type==='cam');if(cam)add('cam',cam.x,cam.y)}
 if(area==='flatheadUpper')add('rob',robSummitHide.x,robSummitHide.y);
 if(area==='jakesUpper'&&typeof CALEB_SPOT!=='undefined')add('caleb',CALEB_SPOT.x,CALEB_SPOT.y);
 if(area==='jakesLower')add('kelsie',264,193);
 return out;
}
const kenzieArt={};
if(typeof Image!=='undefined')for(const [id,file] of Object.entries({kenzie:'kenzie-standing.png',tom:'tom-standing.png',kasey:'kasey-standing.png',caleb:'caleb-standing.png',brett:'brett.png',cam:'cam.png',rob:'rob-standing.png',kelsie:'kelsie-standing.png'})){kenzieArt[id]=new Image();kenzieArt[id].src='assets/characters/standing/'+file}
function drawKenzieActor(p){const id=p.type==='kenzie'?'kenzie':p.who,art=kenzieArt[id];if(!readyImage(art))return;const h=30,w=Math.round(h*art.naturalWidth/art.naturalHeight);ctx.imageSmoothingEnabled=false;ctx.drawImage(art,Math.round(p.x-w/2),Math.round(p.y-h),w,h)}

// --- Calendar ---
function openKenzieCalendar(){if(kenzieQuest.stage!==1||kenzieMissing().length)return false;screen='kcal';cursor=0;return true}
function kenzieCalendarMove(k){const step={l:-1,r:1,u:-7,d:7}[k];if(!step)return;const n=cursor+step;if(n<0||n>30)return;cursor=n;audioFx('menu-move')}
function kenzieCalendarHTML(){
 const first=new Date(KENZIE_YEAR,0,1).getDay(),cell='min-width:0;height:clamp(18px,4.7vw,27px);padding:0;text-align:center;line-height:1.1;';
 const head=['S','M','T','W','T','F','S'].map(d=>'<b style="'+cell+'">'+d+'</b>').join('');
 const days=Array.from({length:31},(_,i)=>'<button type="button" data-day="'+(i+1)+'" aria-label="January '+(i+1)+'"'+(cursor===i?' aria-current="true"':'')+' style="'+cell+'font:inherit;border:2px solid #243752;border-radius:0;cursor:pointer;background:'+(cursor===i?'#243752':'#fffdf1')+';color:'+(cursor===i?'#fffdf1':'#243752')+'">'+(i+1)+'</button>').join('');
 return full(heading('JANUARY '+KENZIE_YEAR)+'<div class="kenzie-calendar" style="pointer-events:auto;font-size:17px;display:grid;grid-template-columns:repeat(7,1fr);gap:2px">'+head+'<span></span>'.repeat(first)+days+'</div><div class="bottom secondary" style="font-size:16px">D-pad Move · A Pick · B Cancel</div>');
}
function kenzieCalendarPick(day){
 if(screen!=='kcal'||!Number.isInteger(day)||!(day>=1&&day<=31))return;
 kzSay([kzText('January {1}?',day)],[{label:'That’s the date.',action:()=>kenzieSubmit(day)},{label:'Let me think.',action:()=>{openKenzieCalendar();cursor=day-1}}],false,null,()=>{openKenzieCalendar();cursor=day-1});
}
function kenzieSubmit(day){
 if(area!=='deliInterior'||kenzieQuest.stage!==1||kenzieMissing().length||!Number.isInteger(day)||day<1||day>31)return false;
 if(day!==KENZIE_ANSWER){kenziePages(['Kenzie: Nope. Somebody can’t make that one.','Kenzie: Better check with everyone again.']);return false}
 const progress=JSON.parse(JSON.stringify(downhillProgress)),old=kenzieQuest;
 kenzieQuest={...old,stage:2,date:day,heard:[]};normalizeDownhillSlots();
 if(!saveProgress()){downhillProgress=progress;kenzieQuest=old;kzSay(['Could not save. Try again.']);return false}
 queueNotice('Quest Completed: '+KENZIE_TITLE,'Targhee trip scheduled!','star');
 kenziePages(['Kenzie: Wait. January 9th actually works for everybody?','Blake: Somehow.','Kenzie: It’s a miracle.','Kenzie: Alright, I owe you a 2160.','Blake: That was harder than learning the trick is going to be.'],[],()=>{close()});
 ding('trick-learned');queueNotice('New Trick: 2160 Grab','Trick Log · Equip in one of four slots','star');
 return true;
}

function kenzieQuestRows(){
 if(!kenzieQuest.stage)return [];const done=kenzieQuest.stage===2,left=kenzieMissing();
 const objective=done?'Targhee trip scheduled!':left.length?'Find a January date that works for everyone.':'Return to Kenzie with a date.';
 return [{giver:'Kenzie',title:KENZIE_TITLE,desc:objective,requirement:'Friends consulted: '+kenzieQuest.asked.length+'/'+KENZIE_IDS.length,reward:'2160 Grab',status:done?'Completed':'Active',
  checklist:KENZIE_IDS.map(k=>({label:KENZIE_FRIENDS[k].name,done:kenzieQuest.asked.includes(k)})),hint:!done&&left.length?KENZIE_FRIENDS[left[0]].name+': '+KENZIE_FRIENDS[left[0]].where:''}];
}
function kenzieDetailHTML(q){
 return full(heading(q.title)+'<div style="font-size:17px;line-height:1.05;display:flex;flex-direction:column;gap:2px"><p>From '+htmlEscape(q.giver)+' · '+htmlEscape(q.status)+'</p><p>'+htmlEscape(q.desc)+'</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px 4px">'+q.checklist.map(c=>'<span>'+(c.done?'✓':'○')+' '+htmlEscape(c.label)+'</span>').join('')+'</div><p>'+htmlEscape(q.requirement)+'</p>'+(q.hint?'<p>Next: '+htmlEscape(q.hint)+'</p>':'')+'<p>Reward: '+htmlEscape(q.reward)+'</p></div><div class="bottom secondary">B Back</div>');
}
