'use strict';
// Reactive small talk. Add a line here; no NPC code needs to change.
// An entry is a string (object/counter/idle text) or {id,say,when,once,first,choices}.
//   when  : ()=>boolean, read from real game state only
//   lines : use instead of say when the speaker talks for more than one box
//   once  : shown a single time per save
//   first : jumps the queue the first time it is eligible
// choices : [{label, said, reply}]  "said" is Blake's full line when the label is only a summary.
// Memory lives in foundItems.banter so it follows the player's save. No coins, items or quest flags.

const banterHurt=()=>typeof health==='number'&&typeof MAX_HEARTS==='number'&&health<MAX_HEARTS&&health>0;
const banterBroke=()=>typeof coins==='number'&&coins<3;
const banterWears=id=>typeof equipped!=='undefined'&&!!equipped[id];

// Ambient lines. banterLine() shows the game's existing line first, then rotates these.
const BANTER_LINES={
 shop:[
  'Back again. Buying or selling?',
  'Gear in, gear out. What’ll it be?',
  {id:'shop-broke',say:'Looking’s free.',when:banterBroke},
  {id:'shop-jacket',say:'That jacket. No, I can’t make an offer.',when:()=>banterWears('jacket'),once:true}],
 gift:[
  'Still open. Still overpriced.',
  'Take your time. It’s the only store up here.',
  {id:'gift-broke',say:'The postcards are free to look at.',when:banterBroke}],
 owl:[
  'Owl Bar’s open. What can I get you?',
  'Back so soon?',
  {id:'owl-hurt',say:'You look like you found a tree. What’ll it be?',when:banterHurt}],
 deli:[
  'What’s it going to be?',
  'You again. Hungry work, standing around.',
  {id:'deli-hurt',say:'Eat something. You look rough.',when:banterHurt}],
 ticket:[
  'What’ll it be?',
  'You work here and you keep ending up at my window.'],
 yurt:[
  'Have you eaten anything that wasn’t ramen?',
  {id:'yurt-hurt',say:'Sit down a second. You’re walking funny.',when:banterHurt},
  {id:'yurt-reds',say:'Red pants look good. Keep them that way.',when:()=>banterWears('pants')}],
 kid:[
  'I’m warm now. My socks are not.',
  'Can you tell them I was very brave?'],
 locker:[
  'Still not my locker.',
  'One glove. Probably smells incredible.',
  'Somebody’s lunch. From a different season.'],
 fire:[
  'Ooh. Toasty.',
  'Smells like wet liners and victory.',
  'Five more minutes. Maybe ten.'],
 car:[
  'Coffee cups and an old receipt. Nothing for me.',
  'Ski rack. No skis. Bold.',
  'Just a very cold french fry.'],
 aid:[
  'First aid station. Nothing wrong with you that a run won’t fix.',
  'First aid station. You’re fine. Suspiciously fine.'],
 tom:['Tom: Hey, man! How’s the snow treating you?','Tom: Dude. Fresh snow. Booyah.'],
 kasey:['Kasey: Hey, you! I’m so glad you’re here.','Kasey: Have you had water today? Just checking.'],
 kenzie:['Kenzie: Hey, Blake! Still alive? Love that.','Kenzie: I’m busy. Kidding. What’s up?']
};

// Short exchanges with replies, shown at most once per cooldown before the normal menu.
const BANTER_CHATS={
 liftie:[
  {id:'jacket',say:'Liftie: That jacket’s so bright I can see you from the summit!',when:()=>banterWears('jacket')&&!foundItems.liftieJacketSeen,first:true,once:true,choices:[
   {label:'That’s the idea.',said:'That’s the idea.',reply:['Liftie: Well, it’s working!']},
   {label:'It’s my lucky jacket.',said:'It’s my lucky jacket.',reply:['Liftie: Then you better keep it!']},
   {label:'You jealous?',said:'You jealous?',reply:['Liftie: Of the confidence? Maybe. Of the jacket? No.']}]},
  {id:'hurt',say:'Liftie: You look like you caught an edge.',when:banterHurt,first:true,choices:[
   {label:'The edge started it.',reply:['Liftie: They usually do.']},
   {label:'I’m fine.',reply:['Liftie: Sure. Aid station’s there if you’re not.']}]},
  {id:'landing',say:'Liftie: Saw that landing.',when:()=>typeof downhillProgress!=='undefined'&&downhillProgress.total>0,choices:[
   {label:'No, you didn’t.',reply:['Liftie: Saw it twice. Replayed it in my head.']},
   {label:'Still working on it.',reply:['Liftie: Keep working.']},
   {label:'That was on purpose.',reply:['Liftie: All of it? Even the arms?']}]},
  {id:'again',say:'Liftie: You again?',choices:[
   {label:'Me again.',reply:['Liftie: Love that for us.']},
   {label:'One more run.',reply:['Liftie: That’s what you said last run.']}]},
  {id:'oldguy',say:'Liftie: Not bad for an old guy.',once:true,choices:[
   {label:'Old?',reply:['Liftie: Experienced. Sorry. Experienced.']},
   {label:'Thanks, I think.',reply:['Liftie: Don’t think about it too hard.']}]},
  {id:'skis',say:'Liftie: They still make those bindings?',when:()=>banterWears('bindings')&&(typeof k2Noticed==='undefined'||!k2Noticed),once:true,choices:[
   {label:'They’re the future.',reply:['Liftie: Cool. Tell the future to sit down, chair’s coming.']},
   {label:'Don’t need to.',said:'They don’t need to. I’ve got mine.',reply:['Liftie: Guard them with your life.']}]},
  {id:'first-chair',say:'Liftie: Bit early for that face.',choices:[
   {label:'Haven’t had coffee.',reply:['Liftie: Nobody has. Machine’s broke.']},
   {label:'This is my good face.',reply:['Liftie: Oh. Sorry to hear it.']}]}],
 kelly:[
  {id:'ski-utah',once:true,lines:['Kelly: Oh, and Ski Utah is here today.','Blake: Oh boy.','Kelly: Yeah, I know.'],choices:[]}],
 // Friends, once their own quest is finished. See the voice notes in the quest approval book.
 tom:[
  {id:'tom-discman',lines:['Tom: Remember riding with a Discman?','Tom: Mine skipped on every bump.'],choices:[{label:'Free remixes.',reply:['Tom: Exactly, bro.']},{label:'Classic.',reply:['Tom: Thank you. Somebody gets it.']}]},
  {id:'tom-first',lines:['Tom: I’ll go first.'],choices:[{label:'Shocking.',reply:['Tom: Somebody’s gotta check the snow, man.']},{label:'Let me go first.',reply:['Tom: Ha! Good one.']}]},
  {id:'tom-ninety',lines:['Tom: Bro. Remember when this whole hill was all that?'],choices:[{label:'It still is.',reply:['Tom: And a bag of chips.']},{label:'Nobody says that.',reply:['Tom: I’m saying it. Right now.']}]}],
 caleb:[
  {id:'caleb-ride',lines:['Caleb: Blake! You riding? I’m riding.'],choices:[{label:'One run.',reply:['Caleb: Sick. One run. Like five times.']},{label:'In a bit.',reply:['Caleb: Cool. I’ll be the guy asking again.']}]},
  {id:'caleb-dnd',lines:['Caleb: Dude, imagine rolling so bad.','Caleb: Your wizard sets the inn on fire.'],choices:[{label:'On purpose?',reply:['Caleb: He says no. The dice say no. I have doubts.']},{label:'Rough.',reply:['Caleb: Guess we live in the woods now. Come ride.']}]},
  {id:'caleb-crew',lines:['Caleb: Who else is around? We should get everybody.'],choices:[{label:'Good idea.',reply:['Caleb: Right? Better with a crew.']},{label:'Just us today.',reply:['Caleb: That works too, man.']}]}],
 rob:[
  {id:'rob-coffee-math',lines:['Rob: Dude, remember our coffee math?'],first:true,once:true,choices:[{label:'Arguing over scoops?',said:'You mean arguing over how many scoops to put in?',reply:['Rob: It’s not arguing if I’m right.']},{label:'We still disagree.',reply:['Rob: That’s because you still make it wrong, dude.']}]},
  {id:'rob-breakfast',lines:['Rob: Dude. Did you have second breakfast?'],choices:[{label:'Is that a thing?',reply:['Rob: Is that a thing. Who raised you?']},{label:'Coffee and ramen.',reply:['Rob: That’s elevenses at best.']}]},
  {id:'rob-drink',lines:['Rob: I’m working on a new drink, dude.','Rob: It’s called The Balrog. It’s mostly cinnamon.'],choices:[{label:'Sounds rough.',reply:['Rob: You shall not pass on it. Not allowed.']},{label:'After the lifts close.',reply:['Rob: Responsible. Very Samwise of you.']}]},
  {id:'rob-simply',lines:['Rob: One does not simply ride one run, dude.'],choices:[{label:'One does not.',reply:['Rob: Knew I liked you.']},{label:'Watch me.',reply:['Rob: Bold words from a hobbit.']}]}],
 brett:[
  {id:'brett-jacket',lines:['Brett: Oh, the jacket is back. She refuses to retire.'],when:()=>banterWears('jacket'),first:true,once:true,choices:[{label:'She’s vintage.',reply:['Brett: Honey, she’s a historical site.']},{label:'You love it.',reply:['Brett: I love you. She and I are working on it.']}]},
  {id:'brett-reds',lines:['Brett: Staff reds? Okay, queen. Uniform.'],when:()=>banterWears('pants'),choices:[{label:'It’s mandatory.',reply:['Brett: So is serving, and yet.']},{label:'Thank you.',reply:['Brett: Don’t get used to it.']}]},
  {id:'brett-party',lines:['Brett: Babe, tell me you’re coming out later.'],choices:[{label:'Maybe.',reply:['Brett: “Maybe” is a yes wearing sweatpants.']},{label:'I’m tired.',reply:['Brett: You’re a legend, not a nap. Hydrate.']}]},
  {id:'brett-form',lines:['Brett: I watched you ride. Very brave choices.'],choices:[{label:'Good brave?',reply:['Brett: Gorgeous. Unhinged. Ten out of ten.']},{label:'Don’t start.',reply:['Brett: I started when you strapped in, honey.']}]}],
 kasey:[
  {id:'kasey-happy',lines:['Kasey: I’m really happy you’re back up here.'],first:true,once:true,choices:[{label:'Me too.',reply:['Kasey: Good. It feels right with you around.']},{label:'You’re sweet.',reply:['Kasey: Don’t tell anyone. Actually, tell everyone.']}]},
  {id:'kasey-water',lines:['Kasey: Have you had any water today?'],choices:[{label:'Does snow count?',reply:['Kasey: Sweetie, no. Please go find a cup.']},{label:'I’m good, thanks!',reply:['Kasey: Okay. I’m still going to ask later.']}]},
  {id:'kasey-rough',lines:['Kasey: That looked like it hurt. Are you okay?'],when:banterHurt,first:true,choices:[{label:'I’m okay.',reply:['Kasey: Okay. Take it easy on the next one.']},{label:'Been better.',reply:['Kasey: First aid, then snacks. In that order.']}]}],
 kenzie:[
  {id:'kenzie-butt',lines:['Kenzie: My butt is frozen solid.','Kenzie: I fell getting off the lift. We’re not discussing it.'],choices:[{label:'Discuss it.',reply:['Kenzie: Nope. Boundary.']},{label:'Ouch.',reply:['Kenzie: Thank you. Correct response.']}]},
  {id:'kenzie-lotr',lines:['Kenzie: I’m doing the extended editions again.'],choices:[{label:'All of them?',reply:['Kenzie: All of them. Don’t text me for twelve hours.']},{label:'Again?',reply:['Kenzie: Say “again” like that and you’re uninvited.']}]},
  {id:'kenzie-favor',lines:['Kenzie: Before you ask: no, I’m not carrying your stuff.'],choices:[{label:'I didn’t ask.',reply:['Kenzie: You had the face.']},{label:'Just one glove?',reply:['Kenzie: Absolutely not. Love you. No.']}]}],
 kelsie:[
  {id:'kelsie-boot',lines:['Kelsie: Somebody left one boot on the rental bench. One!','Kelsie: Where is the other foot, Blake?'],choices:[{label:'Not me.',reply:['Kelsie: I know. I’m still mad at you a little.']},{label:'I’ll keep an eye out.',reply:['Kelsie: See, this is why I talk to you.']}]},
  {id:'kelsie-snow',lines:['Kelsie: Do you see that snow? Somebody sideslipped my whole run.'],choices:[{label:'Unbelievable.',reply:['Kelsie: Thank you! Finally.']},{label:'It’s just snow.',reply:['Kelsie: Just snow. Wow. Walk it off.']}]},
  {id:'kelsie-coffee',lines:['Kelsie: The coffee machine is broken. Again.','Kelsie: I’ve been awake for five hours on vibes.'],choices:[{label:'I’m sorry.',reply:['Kelsie: It’s not your fault. Still furious.']},{label:'Try tea.',reply:['Kelsie: I’m going to pretend I didn’t hear that.']}]}],
 cam:[
  {id:'cam-beacon',lines:['Cam: Quick thing. When did you last check your beacon batteries?','Cam: Because people assume they’re fine, and batteries don’t care what people assume.','Cam: I tell my students: test it, then test your partner’s.'],choices:[{label:'Checking now.',reply:['Cam: Love it. Range check too. I’ll show you.']},{label:'Is there a quiz?',reply:['Cam: There’s always a quiz. The mountain grades it.']}]},
  {id:'cam-crystals',lines:['Cam: See how this snow won’t pack? That’s the crystal shape.','Cam: Cold, dry air. They stack loose, like a bowl of tiny chopsticks.','Cam: I could go on.'],choices:[{label:'Please don’t.',reply:['Cam: Too late. I’m going to mention density.']},{label:'Go on.',reply:['Cam: Finally! Okay. So. Weak layers.']}]},
  {id:'cam-split',lines:['Cam: New splitboard clips came out. Way less fiddly.','Cam: I watched a video. Then nine more videos.'],choices:[{label:'Are yours broken?',reply:['Cam: No. That’s not really the point of new gear.']},{label:'Show me later.',reply:['Cam: I have a slideshow. Kind of.']}]},
  {id:'cam-back',lines:['Cam: Nobody goes out the back alone. Partner, beacon, shovel, probe.'],choices:[{label:'Every time.',reply:['Cam: Every time. Gold star.']},{label:'I know, I know.',reply:['Cam: Great. Then say it back to me.']}]}],
 nadia:[
  {id:'nadia-knees',lines:['Nadia: Your knees are straight like tourist.','Nadia: Bend. I say this with love.'],choices:[{label:'With love?',reply:['Nadia: Much love. Still bad knees.']},{label:'Bending.',reply:['Nadia: Better. Almost good.']}]},
  {id:'nadia-helmet',lines:['Nadia: This is bicycle helmet.'],when:()=>banterWears('helmet'),first:true,once:true,choices:[{label:'It has vents.',reply:['Nadia: So does broken window.']},{label:'It works.',reply:['Nadia: Buy real one. I like your head.']}]},
  {id:'nadia-tea',lines:['Nadia: You look cold. You dress like it is April.'],choices:[{label:'I’m fine.',reply:['Nadia: You are not fine. Drink something hot.']},{label:'Kind of cold.',reply:['Nadia: Good. Honesty. Now zip jacket.']}]}]
};

const BANTER_COOLDOWN=240; // seconds of play between chats at the same kind of stop


// Stable editable dialogue keys keep the master workbook authoritative.
const banterWord=(key,fallback)=>typeof sundanceDialogueRows!=='undefined'&&typeof sundanceDialogueRows[key]==='string'?dialogueText(key):fallback;
const ambientKey=(pool,e)=>'banter.ambient.'+pool+'.'+e.id;
const chatKey=(pool,e)=>'banter.chat.'+pool+'.'+e.id;

function banterMemory(){const m=foundItems.banter;if(!m||typeof m!=='object'||Array.isArray(m))foundItems.banter={n:{},last:{},at:{},seen:{}};for(const k of ['n','last','at','seen'])if(!foundItems.banter[k]||typeof foundItems.banter[k]!=='object'||Array.isArray(foundItems.banter[k]))foundItems.banter[k]={};return foundItems.banter}
function banterEntry(e,i,pool){return typeof e==='string'?{id:pool+'-'+i,say:e}:e}
function banterPick(pool,list,m){
 const ok=list.map((e,i)=>banterEntry(e,i,pool)).filter(e=>(!e.when||e.when())&&!(e.once&&m.seen[e.id]));
 const fresh=ok.filter(e=>e.id!==m.last[pool]);
 const from=fresh.length?fresh:ok;
 if(!from.length)return null;
 const due=from.find(e=>e.first&&!m.seen[e.id]);
 // Least-shown wins, in list order, so nothing repeats until the others have had a turn.
 return due||from.reduce((a,b)=>(m.seen[b.id]||0)<(m.seen[a.id]||0)?b:a);
}
function banterUse(pool,e,m){if(pool==='liftie'&&e.id==='jacket')foundItems.liftieJacketSeen=true;m.last[pool]=e.id;m.seen[e.id]=(m.seen[e.id]||0)+1;saveProgress()}

// Returns the line to show. The first visit always gets the game's existing line.
function banterLine(pool,original){
 const list=BANTER_LINES[pool];if(!list)return original;
 const m=banterMemory();
 if(!m.n[pool]){m.n[pool]=1;saveProgress();return original}
 const e=banterPick(pool,list,m);if(!e)return original;
 banterUse(pool,e,m);return banterWord(ambientKey(pool,e),e.say);
}

// Offer the actual subject, never a second generic Talk/Catch up prompt.
const BANTER_TOPICS=Object.freeze({
 'tom-discman':'Discman memories','tom-first':'Who goes first?','tom-ninety':'The old days',
 'caleb-ride':'Another run','caleb-dnd':'D&D','caleb-crew':'Get everyone together',
 'rob-coffee-math':'Coffee math','rob-breakfast':'Second breakfast','rob-drink':'Rob’s new drink','rob-simply':'One more run',
 'brett-jacket':'The vintage jacket','brett-reds':'Staff reds','brett-party':'Tonight’s plans','brett-form':'Riding style',
 'kasey-happy':'Being back at Sundance','kasey-water':'Water break','kasey-rough':'That fall',
 'kenzie-butt':'The cold','kenzie-lotr':'Lord of the Rings','kenzie-favor':'Carrying gear',
 'kelsie-boot':'The missing boot','kelsie-snow':'Snow conditions','kelsie-coffee':'Coffee machine',
 'cam-beacon':'Beacon batteries','cam-crystals':'Snow crystals','cam-split':'Splitboard clips','cam-back':'Backcountry safety'
});
function banterTopicOption(pool,next){
 const list=BANTER_CHATS[pool];if(!list)return null;
 const m=banterMemory(),now=typeof playSeconds==='number'?playSeconds:0;
 if(m.at[pool]!==undefined&&now>=m.at[pool]&&now-m.at[pool]<BANTER_COOLDOWN)return null;
 const e=banterPick(pool,list,m),label=e&&BANTER_TOPICS[e.id];if(!label)return null;
 return {label,action:()=>{if(!banterChat(pool,next,e.id))next()}};
}
// Shows one exchange, then calls next. Returns false when there is nothing to say right now.
function banterChat(pool,next,wanted=null){
 if(typeof npcBusinessDepth==='number'&&npcBusinessDepth>0)return false;
 const list=BANTER_CHATS[pool];if(!list)return false;
 const m=banterMemory(),now=typeof playSeconds==='number'?playSeconds:0;
 if(m.at[pool]!==undefined&&now>=m.at[pool]&&now-m.at[pool]<BANTER_COOLDOWN)return false;
 const e=banterPick(pool,list,m);if(!e||wanted&&wanted!==e.id)return false;
 m.at[pool]=now;banterUse(pool,e,m);
 const k=chatKey(pool,e);say((e.lines||[e.say]).map((line,i)=>banterWord(k+'.line.'+(i+1),line)),e.choices.map((c,i)=>({label:banterWord(k+'.choice.'+(i+1),c.label),action:()=>say([...(c.said?['Blake: '+banterWord(k+'.said.'+(i+1),c.said)]:[]),...c.reply.map((v,j)=>banterWord(k+'.reply.'+(i+1)+'.'+(j+1),v))],[],false,next,close)})),false,e.choices.length?null:next,close);
 return true;
}

// Riding crew: each friend joins, leaves and checks in like themselves.
const CREW_VOICE=Object.freeze({
 ollie:{join:'Yay! Let’s ride!',leave:'Bye, Dad! I’m getting cocoa.',up:'Can we do another run?'},
 rj:{join:'Okay, Dad! Let’s go.',leave:'See you later!',up:'What run are we doing next?'},
 aubin:{join:'Finally! Let’s go.',leave:'See you later, babe.',up:'You having fun?'},
 tom:{join:'All right! Let’s get a run in, man.',leave:'Peace out. Save me a run.',up:'What’s up, man? That snow’s looking good.'},
 kasey:{join:'Yay! I was hoping you’d ask.',leave:'That was so fun. Stay warm, okay?',up:'Hey, you. You doing okay?'},
 kenzie:{join:'Yes! I love riding with you. Let’s go!',leave:'Go on. Make good choices without me.',up:'What’s up? How’s your day going?'},
 caleb:{join:'Yes! I’ve been waiting all day.',leave:'One more later. You basically promised.',up:'What’s up? One more run?'},
 rob:{join:'Dude. Absolutely. Drinks after.',leave:'Later, man. I’ll save you a stool.',up:'What’s up, dude? Thirsty already?'},
 brett:{join:'Ooh, a ride-along. Try to keep up, queen.',leave:'Okay, bye, gorgeous. Miss me loudly.',up:'Yes, babe? I’m listening. And looking fabulous.'},
 kelsie:{join:'Fine. This snow isn’t getting any better.',leave:'Good. My boot’s killing me anyway.',up:'I’ve been keeping busy on the mountain. Glad the snow shaped up.'},
 cam:{join:'Sweet. Goggles clean, bindings tight. Let’s go.',leave:'Later! Check your bindings before the next one.',up:'What’s up? I was just thinking about wax temperatures.'}
});
// Short exchanges when both friends are riding with Blake.
const CREW_PAIRS=Object.freeze([
 ['tom','brett',['Blake: Who’s going first?','Tom: Me.','Brett: Shocking.']],
 ['caleb','rob',['Caleb: D and D tonight?','Rob: Only if my ranger can drink.']],
 ['kenzie','rob',['Rob: This run’s very Mines of Moria.','Kenzie: It’s very you-fall-first.']],
 ['kasey','kelsie',['Kasey: Pretty day, isn’t it?','Kelsie: It’s bright. I’m squinting. It’s a whole thing.']],
 ['cam','caleb',['Cam: So, these new splitboard bindings.','Caleb: Is this the short version?','Cam: There isn’t one.']]
]);
// Only Cam hikes Mandan. Everyone else turns it down.
const HIKE_NO=Object.freeze({
 ollie:'Dad, my legs are too little.',
 rj:'No way! That’s so far up.',
 aubin:'Nope. I love you, but nope.',
 tom:'I go first on the way down. Not up.',
 kasey:'I’m not up for it. Be safe, okay?',
 kenzie:'Walk uphill? On purpose? No.',
 caleb:'Dude. Way too hard.',
 rob:'One does not simply walk up Mandan.',
 brett:'Hike? In this outfit? No, queen.',
 kelsie:'I can’t. My boot’s already killing me.'
});
function crewHikeNo(id){return CREW_NAMES[id]+': '+banterWord('banter.hike.'+id,HIKE_NO[id])}
function crewLine(id,kind){return CREW_NAMES[id]+': '+banterWord('banter.crew.'+id+'.'+kind,CREW_VOICE[id][kind])}
// First check-in is the friend's own line; after that it takes turns with any group exchange.
function crewTalkLines(id,ids){
 const pairs=CREW_PAIRS.filter(p=>(p[0]===id||p[1]===id)&&ids.includes(p[0])&&ids.includes(p[1]));
 const m=banterMemory(),key='crew:'+id,n=m.n[key]||0;m.n[key]=n+1;saveProgress();
 return pairs.length&&n%2?pairs[(n>>1)%pairs.length][2].map((v,i)=>{const pair=pairs[(n>>1)%pairs.length];return banterWord('banter.pair.'+pair[0]+'.'+pair[1]+'.'+(i+1),v)}):[crewLine(id,'up')];
}

// Name tab for Brett, Cam and Aubin lines that are written without a "Name:" prefix.
let voiceMap=null;
const REPLY_VOICES={"Thanks for fixing the snow. That means a lot.":"Kelsie","I’ll teach you a Tripod!":"Kelsie","Nice! You’ve got it!":"Dani","Hey, Blake!":"Caleb","Let me teach you a trick.":"Caleb","The Helicopter.":"Caleb","Want to take a run?":"Caleb","I’m teaching Ski Utah. I still have to sort the rentals.":"Caleb","I’ll finish this lesson, you finish that shift, and then we can do a run. I’ll show you a new trick I’m working on.":"Caleb","Thanks, Blake!":"Caleb","Want to ride Jamie’s or Junior’s together?":"Caleb","Nice run, Blake!":"Caleb","How’s that Helicopter coming along?":"Caleb","I’ll wait at Jamie’s.":"Caleb","I’ll wait at Junior’s.":"Caleb","Let’s ride Jamie’s.":"Caleb","Let’s ride Junior’s.":"Caleb","I want to ride the lift!":"Ollie","And get some hot chocolate!":"Ollie","Perfect. I’ll head down.":"Rob","Don’t make eye contact with Ski Patrol.":"Rob","That’s pretty much it.":"Liftie","Sunnyside takes you back to the front mountain.":"Liftie","Let’s get out of here!":"Cam","I’m pretty sure I left it in the car.":"Aubin","Two groups are waiting. Go grab a lesson.":"Kelly","Go for it. Go grab a student.":"Kelly","Check back later. No students are waiting.":"Kelly","Yeah, that’s what it costs to ski and snowboard these days.":"Ticket clerk","All yours. See you up there.":"Ticket clerk","Staff? Then your pass comes from Ski School. Go check in with Kelly.":"Ticket clerk","The green yurt across from Creekside. Ask for Kelly.":"Ticket clerk","Meet me in the parking lot with a bottle of prickly pear margarita.":"Rob","Meet me in the parking lot and find out.":"Rob","You made it! I was starting to think you’d gone home.":"Rob","That would completely defeat the purpose of a surprise, Blake.":"Rob","Let’s drink. The grill’s hot, and I found sausages.":"Rob","Okay, Blake. I’m definitely faster than you.":"Rob","Race me to the bottom. If you beat me, I’ll teach you one of my tricks.":"Rob","I’ll see you at the top. Don’t let the mountain spin off without you.":"Rob","Okay, Blake. Ready? Beat me to the bottom!":"Rob","You got me! I owe you a trick, man.":"Rob","Tom’s got the Baileys. We still need that prickly pear margarita.":"Rob","Tom is bringing the Baileys.":"Rob","Can you find a bottle of prickly pear margarita?":"Rob","One sealed bottle of prickly pear margarita.":"Bartender","It’ll cost ya a pretty penny.":"Bartender","The ski school yurt ran out again? I have a tin of hot chocolate mix. It’s 3 coins.":"Shopkeeper","Thanks! Stay warm out there!":"Shopkeeper","Давай! Try it on the next run!":"Nadia","Oh, hi Blake! Have you learned your Nose Press yet?":"Nadia","Давай, давай! Доворачивай до конца!":"Nadia","Sweet! What do you want to practice?":"Dani","She’s over by the mugs. Can you ask for extra marshmallows?":"Kid","Thanks. My socks are still making squishy noises.":"Kid","Any luck? My toes are still cold.":"Kid","You found it! My toes are saved!":"Kid","That hit the spot. Thanks again!":"Kid","I wiped out and got snow down my jacket. Can you find me some hot chocolate?":"Kid","Thank you, honey. That poor kid’s thawing out one toe at a time.":"Yurt Mom","That’s all right. I’ll keep the kettle on.":"Yurt Mom","No luck yet? That poor kid’s still thawing.":"Yurt Mom","We’re out of hot chocolate. On the first day! Think you could find us some?":"Yurt Mom","You saved the first day, honey. Here’s a Sun Dollar for your trouble.":"Yurt Mom","If you’ve got the mix, hand it here and I’ll make him a cup.":"Yurt Mom","Whatever you say. Stay inside the ropes.":"Ski Patrol","There you go. Come back when you’re ready.":"Cam","You’ve already got a pack. Come back when you’re ready.":"Cam","I only had that one spare.":"Cam","I have an extra avalanche pack you can have. Here, take it.":"Cam","You’ll need a splitboard and avalanche gear before we go.":"Cam","Want to splitboard Mandan together?":"Cam","You left me! Ready to go again?":"Cam","Have you caught up with RJ yet?":"Aubin","Any luck finding Ollie or RJ?":"Aubin","Hey, could you check in with Ollie and catch up with RJ? Come tell me how they’re doing.":"Aubin","Thanks! Let me buy you a beer.":"Aubin","Here. Grab a beer if you want. I’ll pay.":"Aubin"};
const VOICE_KEYS=[
 [/^brett\.tamedog\.|^outfit\.brett$/,'Brett'],[/^cam\.trip\.|^camFire\.(?:invite|gear|offer|received|already|claimed|no)$|^outfit\.cam$/,'Cam'],[/^aubin\.|^outfit\.aubin$|^aubinTalk\.line\.3$|^bookOffer\.line\.[246]$/,'Aubin'],
 [/^outfit\.kelly(?:\.noPass)?$/,'Kelly'],[/^outfit\.rob$|^rob\.(psst|delivered|race\.lost)$/,'Rob'],[/^outfit\.tom$/,'Tom'],[/^outfit\.caleb$/,'Caleb'],[/^outfit\.kenzie$/,'Kenzie'],
 [/^outfit\.dani$|^dani\.clinic\.(greeting|gear|learned|retry)$/,'Dani'],[/^outfit\.nadia$/,'Nadia'],
 [/^outfit\.kelsie$|^kelsie\.(snow|patches|report|wait|groom|cat|thanks)$/,'Kelsie'],[/^kelsie\.(hello|fixed|stump)$|^giveMug\.line\.2$|^talk\.gift\.cocoa\.ask$|^rob\.(hey|baileys)$/,'Blake'],
 [/^outfit\.ticket$|^ticket\.(line\.[1-4]|undressed)$|^dayOffer\.line\.1$|^staffPickup\.line\.1$|^buyTicket\.line\.1$|^confirmTicket\.line\.1$|^ticketMenu\.line\.1$|^banter\.ambient\.ticket\./,'Ticket clerk'],
 [/^outfit\.(lift)$|^lifty\.pass\.(ask|missing|valid)$|^liftie\.slope\.warn$|^summitLiftie\./,'Liftie'],[/^outfit\.patrol\.(stop|fine|noCoins)$/,'Ski Patrol'],
 [/^outfit\.yurtMom$|^yurtMom\.line\.|^yurtMomOffer\.(line|story\.line)\.|^banter\.ambient\.yurt\./,'Yurt Mom'],[/^warmKid\.line\.|^giveMug\.line\.3$|^banter\.ambient\.kid\./,'Kid'],
 [/^shopTalk\.line\.|^banter\.ambient\.(shop|gift)\./,'Shopkeeper'],[/^rob\.bottle\.offer$|^talk\.owl\.line\.1$|^banter\.ambient\.owl\./,'Bartender'],
];
const NAMED_LINES={"Caleb":["Want to take a run?","I’m teaching Ski Utah. I still have to sort the rentals.","I’ll finish this lesson, you finish that shift, and then we can do a run. I’ll show you a new trick I’m working on.","Want to ride Jamie’s or Junior’s together?","Meet me at Junior’s at Flathead Upper Station.","Head toward Bishop’s Bowl. Take the Far East ridge until Jamie’s.","Nice run, Blake!","Let me teach you a trick.","It’s a Helicopter. Arms out, one full spin.","How’s that Helicopter coming along?"],"Kelsie":["The snow sucks this year.","The snow was shit!","Someone should cover the dirt patches with a snow machine.","Let me know when it’s fixed.","Have you fixed both No Excuse and Snow Stake yet?","Thanks for fixing the snow. That means a lot.","I’ll teach you a Tripod!","Ugh. I bet the snow isn’t even groomed, is it?","I’m going to wait until the snowcat goes out."],"Aubin":["Hey! How was your lesson?","Hey! How was your run?","I’m pretty sure I left my book in the car. Would you go grab it for me?","I’m pretty sure I left it in the car." ],"Ollie":["I want to ride the lift!"]};
function voiceOf(line){
 if(!voiceMap){
  voiceMap=new Map();
  const add=(key,text)=>{
   const who=(VOICE_KEYS.find(([rule])=>rule.test(key))||[])[1]||'';
   if(!who||/lessonComplete$/.test(key))return;
   for(const t of [text,...(String(text).match(/[^.!?]+(?:[.!?]+|$)/g)||[])]){const k=t.trim();if(k.length<=7||/^[A-Z][A-Za-z ]{1,14}: /.test(k))continue;/* shared by two people: no guess */voiceMap.set(k,voiceMap.has(k)&&voiceMap.get(k)!==who?'':who)}
  };
  for(const rows of [typeof brettExtraLines!=='undefined'&&brettExtraLines,typeof camTripLines!=='undefined'&&camTripLines,typeof aubinLines!=='undefined'&&aubinLines,typeof sundanceDialogueRows!=='undefined'&&sundanceDialogueRows])
   if(rows)for(const [k,v] of Object.entries(rows))add(k,v);
 }
 return voiceMap.get(line)||REPLY_VOICES[line]||Object.keys(NAMED_LINES).find(who=>NAMED_LINES[who].includes(line))||'';
}

function banterEditableRows(){
 const rows=[],add=(key,area,type,text)=>rows.push([key,area,type,text,'']);
 for(const [pool,list] of Object.entries(BANTER_LINES))list.forEach((entry,i)=>{const e=banterEntry(entry,i,pool);add(ambientKey(pool,e),'Ambient · '+pool,'Dialogue',e.say)});
 for(const [pool,list] of Object.entries(BANTER_CHATS))for(const e of list){
  const k=chatKey(pool,e);(e.lines||[e.say]).forEach((v,i)=>add(k+'.line.'+(i+1),pool,'Dialogue',v));
  e.choices.forEach((c,i)=>{add(k+'.choice.'+(i+1),'Blake · '+pool,'Reply',c.label);if(c.said)add(k+'.said.'+(i+1),'Blake · '+pool,'Dialogue',c.said);c.reply.forEach((v,j)=>add(k+'.reply.'+(i+1)+'.'+(j+1),pool,'Dialogue',v))});
 }
 for(const [id,voice] of Object.entries(CREW_VOICE))for(const [k,v] of Object.entries(voice))add('banter.crew.'+id+'.'+k,'Riding crew · '+id,'Dialogue',v);
 for(const [a,b,lines] of CREW_PAIRS)lines.forEach((v,i)=>add('banter.pair.'+a+'.'+b+'.'+(i+1),'Riding crew · '+a+' and '+b,'Dialogue',v));
 return rows;
}
if(typeof module!=='undefined'&&module.exports)module.exports={banterEditableRows};
