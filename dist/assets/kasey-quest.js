'use strict';
// Kasey's quest, "Rumor Has It". State (kaseyQuest) lives in the main save.
// stage 0 not accepted · 1 investigating · 2 complete.
// foundItems.kaseyGifts: her thank-you (Cat Track Flap, First Aid Kit, camera) has been handed over. Older saves finished
// the quest for the Frontside 180; they keep it and get the thank-you the next time they talk to her.
// kids: '' not found · 'found' · 'escort' (following Blake) · 'done' (returned to Kelly or Dani).
const KASEY_TITLE='Rumor Has It';
// Kasey uses the existing permanent Flathead Lower friend spot.
const freshKasey=()=>({offered:false,stage:0,store:false,wonder:false,coffee:false,cups:0,kids:'',atRays:false,reports:0,after:0});
function sanitizeKasey(v){
 const q=freshKasey();if(!v||typeof v!=='object')return q;
 q.stage=[1,2].includes(v.stage)?v.stage:0;q.offered=!!v.offered||q.stage>0;
 if(q.stage===1){q.store=!!v.store;q.wonder=!!v.wonder;q.coffee=!!v.coffee;q.cups=Number.isInteger(v.cups)&&v.cups>0?Math.min(99,v.cups):0;q.kids=['found','escort','done'].includes(v.kids)?v.kids:'';q.atRays=q.kids==='escort'&&!!v.atRays;q.reports=Number.isInteger(v.reports)?Math.min(4,Math.max(0,v.reports)):0}
 if(q.stage===2)Object.assign(q,{store:true,wonder:true,coffee:true,kids:'done',reports:4,after:v.after===1?1:0});
 return q;
}
const kaseyFound=(q=kaseyQuest)=>[q.store,q.wonder,q.coffee,q.kids==='done'].filter(Boolean).length;
function kaseySave(changes){const old=kaseyQuest;kaseyQuest={...old,...changes};if(saveProgress())return true;kaseyQuest=old;say(['Could not save. Try again.'],[],false,close,close);return false}
const kaseyUpdate=detail=>queueNotice('Quest Updated: '+KASEY_TITLE,detail,'magnifier');
// Marks one investigation done, exactly once.
function kaseyFinding(changes,detail){
 if(kaseyQuest.stage!==1||!kaseySave(changes))return false;
 kaseyUpdate(detail);if(kaseyFound()===4)kaseyUpdate('Return to Kasey with your findings.');return true;
}

// Dialogue pages hold about two lines; longer speech becomes more pages under the same name.
// '|' marks a chosen page break.
function kaseySplit(line,max=62){
 const m=/^([A-Za-z]+): /.exec(line),name=m?m[0]:'',parts=line.slice(name.length).split('|');
 if(parts.length>1)return parts.flatMap(p=>kaseySplit(name+p,max));
 let text=parts[0];const out=[];
 while(name.length+text.length>max){
  const room=max-name.length,head=text.slice(0,room+1);let cut=-1;
  for(const mark of head.matchAll(/[.!?…] /g))if(mark.index>12)cut=mark.index+mark[0].length-1;
  if(cut<0)cut=head.lastIndexOf(' ');if(cut<1)break;
  out.push(name+text.slice(0,cut));text=text.slice(cut+1);
 }
 out.push(name+text);return out;
}
function kaseyPages(lines,choices=[],done=close,cancel=close){
 const all=lines.flatMap(l=>kaseySplit(l));
 const page=i=>{const last=i===all.length-1;say([all[i]],last?choices:[],false,last?(choices.length?null:done):()=>page(i+1),cancel)};page(0);
}
// A line with Blake's replies: each answer is a label and what follows it.
const kaseyAsk=(lines,answers)=>kaseyPages(lines,answers.map(([label,after])=>({label,action:after})));
const kaseyReply=(answer,next)=>()=>answer?kaseyPages([answer],[],next):next();

// --- Kasey ---
function kaseyTalk(){
 const q=kaseyQuest;
 if(q.stage===2){
  if(!foundItems.kaseyGifts)return kaseyLateThanks();
  if(typeof banterChat==='function'&&banterChat('kasey',kaseyTalk))return;
  if(!kaseySave({after:q.after?0:1}))return;
  const opts=(typeof localReplayOptions==='function'?localReplayOptions(['ski-utah']):[]);return q.after?kaseyPages(['Kasey: You’re still my favorite investigator.','Blake: Am I your only investigator?','Kasey: You’re still my favorite.'],opts):kaseyPages(['Kasey: I told everyone how helpful you were.','Kasey: Good news travels fast. I drive it myself.'],opts);
 }
 if(q.stage===1){
  if(kaseyFound()===4)return q.reports>=4?kaseyThanks():kaseyReport();
  return kaseyAsk(['Kasey: Well? Any findings?'],[['Still investigating.',()=>kaseyPages(['Kasey: Take your time.|And drink some water, okay?'])],['What was I checking?',()=>kaseyPages(kaseyReminders())]]);
 }
 if(q.offered)return kaseyAsk(['Kasey: Hi again!|I’ve still got four things to check.'],kaseyAnswers());
 const small=kaseyReply,then=kaseyRumorsOpen;
 kaseyAsk(['Kasey: Hey! How are you doing?'],[
  ['Good to be back.',small('Kasey: It’s good to have you back!',then)],
  ['What a crazy year.',small('Kasey: It really was. I’m so glad you’re here.',then)],
  ['Ready to ride.',small('Kasey: Love that. Same.',then)]]);
}
function kaseyRumorsOpen(){
 const then=()=>kaseyPages(['Kasey: Only the good ones. I throw the rest back.'],[],kaseyNiceCam);
 kaseyAsk(['Kasey: It’s only the first day!|I’ve already heard so many rumors.'],[['Rumors?',then],['Good ones?',then],['What have you heard?',then]]);
}
// Nice things she has heard about the friend group.
function kaseyNiceCam(){const n=kaseyNiceBrett;kaseyAsk(['Kasey: Cam is a level nine black belt!|He never even told us. So humble.'],[['That explains a lot.',kaseyReply('Kasey: Right? The posture alone.',n)],['Level nine?',kaseyReply('Kasey: I didn’t know they went that high either.',n)],['What else?',kaseyReply('Kasey: Oh, it gets sweeter.',n)]])}
function kaseyNiceBrett(){const n=kaseyNiceTom;kaseyAsk(['Kasey: And Brett finally met the Wizard!|I’m so happy for him I cried a little.'],[['Good for Brett.',kaseyReply('Kasey: So good for him.',n)],['What wizard?',kaseyReply('Kasey: THE Wizard, Blake.',n)],['You cried?',kaseyReply('Kasey: A little. I also cried at a snowplow today.',n)]])}
function kaseyNiceTom(){const n=kaseyOffer;kaseyAsk(['Kasey: And Tom let somebody else go first.|On purpose. I’m so proud of him.'],[['Absolutely no way.',kaseyReply('Kasey: People grow, Blake.',n)],['I refuse to believe that.',kaseyReply('Kasey: Okay, he was tying his boot. I still clapped.',n)],['How do you know this?',kaseyReply('Kasey: He told me. Twice. He was so excited.',n)]])}
function kaseyOffer(){
 if(!kaseyQuest.offered&&!kaseySave({offered:true}))return;
 const then=()=>kaseyAsk(['Kasey: I want everybody to be okay.|Also, I’m so curious.','Kasey: Help me find out if they’re true?'],kaseyAnswers());
 kaseyAsk(['Kasey: Four of them are still on my mind.'],[['Go on.',then],['Should I be worried?',then],['What do you need?',then]]);
}
function kaseyAnswers(){return [['Yeah, sure.',kaseyAccept],['Not right now.',()=>kaseyPages(['Kasey: That’s okay! Go have fun.|I’ll be right here.'])],['Maybe later.',()=>kaseyPages(['Kasey: No rush. I packed snacks.'])]].map(a=>a)}
function kaseyAccept(){
 if(kaseyQuest.stage!==0||!kaseySave({offered:true,stage:1}))return;
 queueNotice('New Quest: '+KASEY_TITLE,'Check on four rumors for Kasey.','magnifier');
 const reply=(lines,answers,next)=>()=>kaseyAsk(lines,answers.map(label=>[label,next]));
 const kids=reply(['Kasey: Ski Utah kids are loose on Grizzly Bowl!','Kasey: They’re wreaking havoc.|I hope somebody packed them lunch.'],['Where’s their instructor?','That sounds about right.','I’ll go find them.'],close);
 const coffee=reply(['Kasey: I heard Bearclaw’s coffee is decaf.|People need to know.'],['That’s unacceptable.','I’ll investigate personally.','That’s a serious allegation.'],kids);
 const wonder=reply(['Kasey: I heard Wonderboy isn’t very stable.|Poor guy.','Kasey: Wear your helmet. Please.'],['Sounds promising.','I’ll check it out.','What could possibly go wrong?'],coffee);
 const store=reply(['Kasey: Is the store selling Sundance underwear?'],['Finally.','Why?','I’ll investigate.'],wonder);
 kaseyPages(['Kasey: Perfect. Here’s what I’ve heard.'],[],store);
}
function kaseyReminders(){const q=kaseyQuest;return [!q.store&&'Kasey: Are they really selling Sundance underwear?',!q.wonder&&'Kasey: Is Wonderboy safe? Be careful finding out.',!q.coffee&&'Kasey: Is the Bearclaw coffee decaf?',q.kids!=='done'&&'Kasey: And are those Ski Utah kids okay?'].filter(Boolean)}

// --- Reporting. Every answer is correct. ---
const KASEY_REPORTS=[
 ['Kasey: Okay. First things first. Are they actually selling Sundance underwear?',['Yep. It’s real.','Nope. Completely made up.','I bought the whole collection.']],
 ['Kasey: And Wonderboy? Is it safe?',['Seemed safe to me.','Total death trap.','I barely made it out alive.']],
 ['Kasey: What about the coffee at Bearclaw?|Is it decaf?',['Nope. Definitely caffeinated.','It’s absolutely decaf.','I think I can hear colors now.']],
 ['Kasey: And the Ski Utah kids?|Were they really wreaking havoc?',['Yep. I had to bring them back.','Didn’t see a single kid.','They’re running the mountain now.']]
];
function kaseyReport(){
 const i=kaseyQuest.reports;if(i>=4)return kaseyFinalWord();
 const [question,labels]=KASEY_REPORTS[i];
 kaseyAsk([question],labels.map(label=>[label,()=>{if(kaseyQuest.reports!==i||!kaseySave({reports:i+1}))return;kaseyPages([['Kasey: I knew it! I love knowing things.','Kasey: Thank you for being brave.','Kasey: Wow. You did that for me?','Kasey: Aw. I hope they had fun.'][i]],[],kaseyReport)}]));
}
function kaseyFinalWord(){
 kaseyAsk(['Kasey: You checked every single one!'],[
  ['You knew all of those?',kaseyReply('Kasey: I had a feeling. Four feelings.',kaseyThanks)],
  ['Glad I could help.',kaseyReply('Kasey: You’re a natural.',kaseyThanks)],
  ['Anything for you, Kasey.',kaseyReply('Kasey: Stop it. I’ll cry in my goggles again.',kaseyThanks)]]);
}
// What she packed. Anything Blake already owns is left out, so nothing is ever doubled.
const kaseyHasAid=()=>firstAidCharges>0,kaseyHasCamera=()=>!!purchased['gift-camera']&&!sold['gift-camera'];
function kaseyGiftLines(){
 return [kaseyHasAid()?'Kasey: You already carry a First Aid Kit?|I worry so much less now.':'Kasey: Here, take a First Aid Kit.|I heard you scream coming off Far East from over here.',
  kaseyHasCamera()?'Kasey: And you already have a Polaroid camera!|Take one of us, okay?':'Kasey: And a Polaroid camera.|Get everybody. Even the blinkers.',
  'Kasey: Last thing, and it’s a secret.|The Cat Track Flap.','Kasey: You flap your arms and you go faster.|I don’t know why. It’s just joy.'];
}
function kaseyThanks(){
 kaseyAsk(['Kasey: Thank you for checking on all that.','Kasey: I packed you a little something.'],['You didn’t have to.','Is it snacks?','Aw, Kasey.'].map(label=>[label,()=>kaseyPages(kaseyGiftLines(),[],kaseyReward)]));
}
// Finished before her thank-you existed.
function kaseyLateThanks(){kaseyAsk(['Kasey: Wait! I never gave you your thank-you.|I’ve been carrying it all day.'],['You didn’t have to.','Is it snacks?','Aw, Kasey.'].map(label=>[label,()=>kaseyPages(kaseyGiftLines(),[],kaseyReward)]))}
function kaseyReward(){
 const late=kaseyQuest.stage===2;if(foundItems.kaseyGifts||!late&&(kaseyQuest.stage!==1||kaseyFound()!==4)){close();return false}
 const before={progress:JSON.parse(JSON.stringify(downhillProgress)),quest:kaseyQuest,charges:firstAidCharges,purchased:{...purchased},basis:{...basis},sold:{...sold}},aid=!kaseyHasAid(),camera=!kaseyHasCamera();
 normalizeDownhillSlots();// an older finished save keeps its Frontside 180
 kaseyQuest=late?kaseyQuest:sanitizeKasey({stage:2});foundItems.kaseyGifts=true;
 if(aid)firstAidCharges=FIRST_AID_CHARGES;
 if(camera){purchased['gift-camera']=true;basis['gift-camera']=0;delete sold['gift-camera']}
 normalizeDownhillSlots();
 if(!saveProgress()){kaseyQuest=before.quest;delete foundItems.kaseyGifts;firstAidCharges=before.charges;purchased=before.purchased;basis=before.basis;sold=before.sold;downhillProgress=before.progress;say(['Could not save. Try again.'],[],false,close,close);return false}
 close();if(!late){ding('quest-complete');queueNotice('Quest Completed: '+KASEY_TITLE,'Four rumors checked.','magnifier')}
 if(aid)queueNotice('First Aid Kit added to Bag','From Kasey',FIRST_AID_ID);
 if(camera)queueNotice('Polaroid Camera added to Bag','From Kasey','gift-camera');
 ding('trick-learned');queueNotice('New Trick: Cat Track Flap',downhillProgress.slots.includes('cattrackflap')?'Added to your trick slots':'Equip it in the Trick Picker','star');
 return true;
}

// --- Investigations and drop-off. Existing conversations stay one choice away. ---
let kaseyPassThrough=false;
function kaseyNormalTalk(e){close();kaseyPassThrough=true;try{talk(e)}finally{kaseyPassThrough=false}}
function kaseyIntercept(e){
 if(e.type==='kasey'){kaseyTalk();return true}
 if(kaseyPassThrough||kaseyQuest.stage!==1)return false;
 const menu=(label,action)=>{say([e.name+': Hey, Blake.'],[{label,action},{label:e.type==='dani'?'Ask about the clinic':'Let’s talk about lessons.',action:()=>kaseyNormalTalk(e)},{label:'See you on the hill!',action:close}],false,null,close);return true};

 if((e.type==='kelly'||e.type==='dani')&&kaseyQuest.kids==='escort')return menu('Are these yours?',()=>kaseyDropOff(e.type));
 return false;
}
function kaseyClerk(){if(area!=='giftInterior'||kaseyQuest?.stage!==1||kaseyQuest.store)return close();if(typeof underwearScene!=='undefined')underwearScene=true;kaseyPages(['Blake: I heard you guys are selling|Sundance underwear now.','Clerk: How did you find out about that?','Clerk: Hold on…','Clerk: Want to buy some and try them on for me?','Blake: What the…'],[],()=>{close();if(kaseyFinding({store:true},'General Store investigated.')&&typeof openGiftBrowse==='function')openGiftBrowse('underwear-special')})}
function kaseyDropOff(who){
 const lines=who==='kelly'?['Kelly: Oh, good. We were wondering where they went.','Blake: Found them terrorizing Grizzly Bowl.','Kelly: Who left you guys up there?','Students: Berkley!','Kelly: All four came back? That’s a school record.']:['Dani: There they are!','Blake: Found them terrorizing Grizzly Bowl.','Dani: Who left you guys up there?','Students: Berkley!','Dani: Did they behave? Don’t answer that.'];
 kaseyPages(['Blake: Are these yours?',...lines],[],()=>{close();if(kaseyQuest.kids==='escort')kaseyFinding({kids:'done',atRays:false},'Grizzly Bowl investigated.')});
}
function kaseyRodeRun(visited){if(kaseyQuest.stage!==1||kaseyQuest.wonder||!Array.isArray(visited)||!visited.includes('wonderboy'))return false;if(!kaseyFinding({wonder:true},'Wonderboy investigated.'))return false;kaseyRunThought='Blake: Well, I survived.';return true}
let kaseyRunThought='';
function kaseyAfterRun(){const line=kaseyRunThought;kaseyRunThought='';if(line&&screen==='world')say([line])}
function kaseyBoughtCoffee(){if(kaseyQuest.stage===1&&!kaseyQuest.coffee&&area==='bearclawInterior')kaseySave({cups:Math.min(99,kaseyQuest.cups+1)})}
function kaseyDrankCoffee(){
 if(kaseyQuest.stage!==1||kaseyQuest.coffee||!kaseyQuest.cups)return false;
 if(!kaseyFinding({coffee:true,cups:0},'Bearclaw coffee investigated.'))return false;
 kaseyPages(['Blake: Yep. That’s definitely not decaf.'],[],()=>{screen='bag';cursor=0});return true;
}

// --- Grizzly Bowl: the run pauses, then the existing Snake game opens over it. ---
// Only after Kasey's quest is accepted. After the drop-off the class still turns up: play again, then ride on, no second escort.
const kaseyRunState=()=>!(kaseyQuest?.stage>=1)?null:kaseyQuest.kids==='escort'?'follow':'wait';
function kaseyFoundKids(d,m){
 if(!d||d!==downhillSession||d.paid||d.clinic||d.kaseyOffered||health<=0||kaseyRunState()!=='wait'||m.segmentId!=='grizzly-bowl-after-junction'||(d.route&&!d.route.segments?.some(s=>s.id===m.segmentId)))return false;
 d.kaseyOffered=true;const first=kaseyQuest.kids==='',again=kaseyQuest.kids==='done';
 if(first){const old=kaseyQuest;kaseyQuest={...old,kids:'found'};if(!saveProgress()){kaseyQuest=old;d.kaseyOffered=false;sendRun({type:'sundance-run-pause',paused:false});return false}kaseyUpdate('Help the Ski Utah students.')}
 clear();d.paused=true;sendRun({type:'sundance-run-pause',paused:true});overlay.classList.add('downhill-choice');previousKey='';
 const play=()=>kaseyStartSnake(d),lines=again?['Blake: You guys again?','Student: One more game!']:first?['Blake: Uh… where’s your instructor?','Student: We don’t know.','Blake: Okay. Who left you stranded up here?','Student 1: Berkley.','Student 2: Berkley.','Student 3: Berkley.','Student 4: Berkley!','Blake: So it was Berkley.','Blake: Alright. Everybody follow me.']:['Student: You came back!','Blake: Alright. Everybody follow me.|For real this time.'];
 kaseyPages(lines,[],play,play);render();return true;
}
function kaseyStartSnake(d){
 if(!d||d!==downhillSession||rjSession||!d.kaseyOffered||!d.paused||!(kaseyQuest?.stage>=1)||!['found','done'].includes(kaseyQuest.kids))return false;
 clear();d.frame.hidden=true;overlay.classList.remove('downhill-choice');const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Ski Utah: round up the students';frame.src='ski-utah/index.html?embedded=1&v=345';frame.setAttribute?.('aria-label',frame.title);
 rjSession={frame,run:d,session:'ski-utah-'+Date.now()+'-'+(++kaseySessionSequence),ready:false,snake:true};screen='rj-rescue';overlay.hidden=true;document.querySelector('.screen').append(frame);render();return true;
}
function kaseyFinishSnake(r,outcome){
 const d=r.run,resume=()=>resumeRJRun(d);
 if(kaseyQuest.kids==='done')return resume();
 if(outcome==='rescued'&&kaseyQuest.stage===1&&kaseyQuest.kids==='found'){
  if(!kaseySave({kids:'escort'}))return resume();
  kaseyUpdate('Get the students back.');sendRun({type:'sundance-kasey-joined',runId:d.id});return resume();
 }
 kaseyPages(['Student: We’ll… wait here.'],[],resume,resume);render();return true;
}

// --- People and merchandise placed by this quest. ---
function kaseyWorldEntities(list){return list} // The secret shop scene is initiated at the counter only.
const kaseyArt={};
if(typeof Image!=='undefined'){
 const load=(id,src)=>{kaseyArt[id]=new Image();kaseyArt[id].src=src};
 load('kasey','assets/characters/standing/kasey-standing.png');load('display','assets/items/underwear_display.png');
 for(let i=1;i<=4;i++)for(const dir of ['up','down','left','right'])load(i+dir,'ski-utah/assets/student-'+i+'-'+dir+'.png');
}
// The escort glides along Blake's own path at an even spacing, so it turns where he turns and can't snag on scenery.
// Trail points carry the distance Blake has walked. The students move only when he does.
let kaseyTrail=[],kaseySpots=[],kaseyTrailArea='',kaseySessionSequence=0;
const KASEY_GAP=13;
function kaseyTrailAt(back){
 const want=kaseyTrail[0].d-back;
 for(let i=1;i<kaseyTrail.length;i++){const a=kaseyTrail[i],b=kaseyTrail[i-1];if(a.d<=want){const f=(want-a.d)/((b.d-a.d)||1);return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,facing:b.facing}}}
 return kaseyTrail.at(-1);
}
function kaseyFollowers(occupied=[]){
 if(kaseyQuest?.stage!==1||kaseyQuest.kids!=='escort')return [];
 // The students wait outside while Blake enters shops, the bar or staff rooms.
 // Escort state is persistent; this only changes their visible placement.
 if(!(outside.includes(area)||isMountainHub()||area==='bearclawDeck')){kaseyTrailArea='';kaseyTrail=[];return []}
 if(area==='schoolApproach'&&!kaseyQuest.atRays&&screen==='world'){const old=kaseyQuest;kaseyQuest={...old,atRays:true};if(saveProgress())kaseyUpdate('Return the students to Kelly or Dani.');else kaseyQuest=old}
 // Riding crew walk on either side. A quest companion walks right behind Blake, ahead of the students.
 const ahead=Math.min(2,occupied.filter(p=>p.motionId&&p.type!=='crew').length),place=n=>(ahead+n)*KASEY_GAP,head=kaseyTrail[0],moved=head?Math.hypot(head.x-player.x,head.y-player.y):0;
 if(kaseyTrailArea!==area||!head||moved>24||kaseySpots.length!==4){
  const back={u:[0,1],d:[0,-1],l:[1,0],r:[-1,0]}[player.facing]||[0,-1];kaseyTrailArea=area;
  kaseyTrail=[0,place(5)].map(i=>({x:player.x+back[0]*i,y:player.y+back[1]*i,d:-i,facing:player.facing}));
  kaseyArrange(occupied,place);
 }else if(moved>.01){
  kaseyTrail.unshift({x:player.x,y:player.y,d:head.d+moved,facing:player.facing});
  while(kaseyTrail.length>2&&kaseyTrail.at(-2).d<=kaseyTrail[0].d-place(5))kaseyTrail.pop();
  kaseySpots=kaseySpots.map((s,i)=>{
   const p=kaseyTrailAt(place(i+1)),dist=Math.hypot(p.x-s.x,p.y-s.y);
   // Just arrived beside a wall: wait there until the line behind Blake is on open snow.
   if(dist>1&&!valid(p.x,p.y))return s;
   const f=dist?Math.min(1,moved*1.6/dist):1;return {x:s.x+(p.x-s.x)*f,y:s.y+(p.y-s.y)*f,facing:p.facing};
  });
 }
 return kaseySpots.map((s,i)=>({type:'kq-student',npc:true,who:i+1,...s,walk:0}));
}
// Arrival only: put the students on open snow near Blake, clear of everyone else.
function kaseyArrange(occupied,place){
 const separation=11;kaseySpots=[];
 const open=p=>valid(p.x,p.y)&&Math.hypot(p.x-player.x,p.y-player.y)>=separation,clear=p=>open(p)&&[...occupied,...kaseySpots].every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=separation);
 for(let n=1;n<=4;n++){
  const p=kaseyTrailAt(place(n)),candidates=[];
  const add=(x,y)=>candidates.push({x:Math.round(x),y:Math.round(y)});
  add(p.x,p.y);
  for(const base of [p,player])for(let rad=13;rad<=72;rad+=13)for(let i=0;i<12;i++){const angle=(i+n*3)*Math.PI/6;add(base.x+Math.cos(angle)*rad,base.y+Math.sin(angle)*rad)}
  kaseySpots.push({...(candidates.find(clear)||candidates.find(open)||{x:player.x,y:player.y}),facing:p.facing});
 }
}
function drawKaseyActor(p){
 const student=p.type==='kq-student',art=kaseyArt[student?p.who+({u:'up',d:'down',l:'left',r:'right'}[p.facing]||'down'):'kasey'];
 if(!readyImage(art))return;const h=student?23:30,w=Math.round(h*art.naturalWidth/art.naturalHeight);ctx.imageSmoothingEnabled=false;ctx.drawImage(art,Math.round(p.x-w/2),Math.round(p.y-h+(student?2:0)),w,h);
}
function drawKaseyDisplay(){/* Underwear is shown only in its special purchase scene, never on ordinary shelves. */}

function kaseyQuestRows(){
 const q=kaseyQuest;if(!q.stage)return [];const done=q.stage===2;
 const checklist=[['Are they really selling Sundance underwear?',q.store],['Is Wonderboy safe?',q.wonder],['Is the coffee at Bearclaw decaf?',q.coffee],['Are Ski Utah kids wreaking havoc on Grizzly Bowl?',q.kids==='done']].map(([label,d])=>({label,done:done||d}));
 return [{giver:'Kasey',title:KASEY_TITLE,desc:done?'Every rumor checked.':q.kids==='escort'?'Get the students back.':q.kids==='found'?'Help the students.':'Find out if the rumors are true.',requirement:'',reward:!done?'':foundItems.kaseyGifts?'Cat Track Flap':'Frontside 180',status:done?'Completed':'Active',checklist,columns:1,hint:''}];
}
