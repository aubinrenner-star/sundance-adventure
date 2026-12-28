'use strict';
const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','dist','assets','kasey-quest.js'),'utf8');
const notices=[],said=[],sent=[];
const c={console,JSON,Date,Number,Object,Array,Set,Math,
 screen:'world',area:'flatheadLower',outside:['schoolApproach','landmarks'],isMountainHub:()=>c.area==='flatheadLower',valid:()=>true,cursor:0,saves:true,health:5,previousKey:'',rjSession:null,downhillSession:null,
 player:{x:300,y:200,facing:'d'},scenes:{},downhillProgress:{learned:['ollie'],slots:['ollie',null,null,null]},
 foundItems:{},purchased:{},basis:{},sold:{},firstAidCharges:0,FIRST_AID_CHARGES:3,FIRST_AID_ID:'first-aid-kit',normalizeDownhillSlots:()=>{const p=c.downhillProgress;if(c.kaseyQuest.stage===2&&c.foundItems.kaseyGifts&&!p.learned.includes('cattrackflap')){p.learned.push('cattrackflap');p.slots[p.slots.indexOf(null)]='cattrackflap'}},
 overlay:{classList:{add(){},remove(){}}},
 saveProgress:()=>c.saves,queueNotice:(t,d)=>notices.push(t+' | '+d),ding:()=>{},clear:()=>{},render:()=>{},
 close:()=>{c.screen='world';c.next=c.cancel=null},sendRun:m=>sent.push(m),resumeRJRun:d=>{d.paused=false;c.screen='downhill'},
 say:(lines,options,trial,next,cancel)=>{said.push(lines[0]);c.responses=options||[];c.next=next;c.cancel=cancel;c.screen=c.responses.length?'choice':'dialog'}};
vm.createContext(c);vm.runInContext(src+'\nvar kaseyQuest=freshKasey();',c);
const run=x=>vm.runInContext(x,c),q=()=>c.kaseyQuest;
const count=t=>notices.filter(n=>n.includes(t)).length;
// Reads to the end of the conversation, always taking the first reply.
const finish=()=>{for(let i=0;i<60;i++){if(c.screen==='choice')c.responses[0].action();else if(c.screen==='dialog'&&c.next)c.next();else return}throw Error('dialogue never ended')};

// Every rumor introduces itself, accepting happens once.
run('kaseyTalk()');finish();
assert.strictEqual(q().stage,1);assert.strictEqual(count('New Quest: Rumor Has It'),1);
run('kaseyAccept()');assert.strictEqual(count('New Quest'),1);
assert.strictEqual(run('kaseyReward()'),false,'no reward before the findings');

// Coffee must be bought at Bearclaw and then drunk.
assert.strictEqual(run('kaseyDrankCoffee()'),false);
c.area='bearclawInterior';run('kaseyBoughtCoffee()');assert.strictEqual(q().coffee,false);
assert.strictEqual(run('kaseyDrankCoffee()'),true);assert.strictEqual(run('kaseyDrankCoffee()'),false);
// Wonderboy counts only from a finished run that used it.
assert.strictEqual(run("kaseyRodeRun(['longhollow'])"),false);
assert.strictEqual(run("kaseyRodeRun(['wonderboy'])"),true);assert.strictEqual(run("kaseyRodeRun(['wonderboy'])"),false);
c.area='giftInterior';c.screen='dialog';run('kaseyClerk()');finish();assert(q().store);

// Grizzly Bowl: leaving a page early still starts Snake, so the run is never stranded.
let started=0;c.kaseyStartSnake=()=>{started++};
const d=c.downhillSession={paused:false};
assert.strictEqual(run("kaseyFoundKids(downhillSession,{segmentId:'longhollow'})"),false);
assert.strictEqual(run("kaseyFoundKids(downhillSession,{segmentId:'grizzly-bowl-after-junction'})"),true);
assert.strictEqual(q().kids,'found');assert(d.paused);c.cancel();assert.strictEqual(started,1);
// Leaving Snake keeps the students waiting; winning starts the escort, not before.
c.r={run:d};run("kaseyFinishSnake(r,'quit')");finish();assert.strictEqual(q().kids,'found');assert.strictEqual(d.paused,false);
assert.strictEqual(run('kaseyFollowers().length'),0);
run("kaseyFinishSnake(r,'rescued')");finish();assert.strictEqual(q().kids,'found','no escort on unproved goal');c.r.snakeBest=8;run("kaseyFinishSnake(r,'rescued')");assert.strictEqual(q().kids,'escort');assert.strictEqual(sent.at(-1).type,'sundance-kasey-joined');
assert.strictEqual(run('kaseyRunState()'),'follow');

// Exactly four followers, in a line, surviving a save and reload.
c.screen='world';c.area='flatheadLower';
let f=run('kaseyFollowers()');assert.strictEqual(f.length,4);assert.strictEqual(new Set(f.map(p=>p.who)).size,4);
c.kaseyQuest=run('sanitizeKasey('+JSON.stringify(q())+')');assert.strictEqual(q().kids,'escort');
assert.strictEqual(run('kaseyFollowers().length'),4);
c.area='chair';assert.strictEqual(run('kaseyFollowers().length'),0);c.area='schoolApproach';
assert.strictEqual(run('kaseyFollowers().length'),4);assert(q().atRays);run('kaseyFollowers()');assert.strictEqual(count('Return the students'),1);
assert.strictEqual(q().stage,1);assert.strictEqual(run('kaseyFound()'),3,'escorting is not yet finished');

// Either instructor accepts them, once.
for(const who of ['kelly','dani']){
 const before=JSON.stringify(q());c.screen='world';
 assert.strictEqual(run("kaseyIntercept({type:'"+who+"',name:'"+who+"'})"),true);finish();
 assert.strictEqual(q().kids,'done');assert.strictEqual(run('kaseyFollowers().length'),0);
 assert.strictEqual(run("kaseyIntercept({type:'"+who+"',name:'x'})"),false);
 if(who==='kelly')c.kaseyQuest=JSON.parse(before);
}
assert.strictEqual(count('Return to Kasey with your findings'),2);

// Reports resume where they stopped; the Cat Track Flap is taught exactly once.
c.saves=false;run('kaseyTalk()');c.saves=true;c.screen='world';
run('kaseyTalk()');finish();
assert.strictEqual(q().stage,2);
assert.strictEqual(c.downhillProgress.learned.filter(x=>x==='cattrackflap').length,1);assert(!c.downhillProgress.learned.includes('front180'),'Dani keeps the Frontside 180');
assert.strictEqual(c.firstAidCharges,3);assert(c.purchased['gift-camera']);
assert.strictEqual(c.downhillProgress.slots.filter(x=>x==='cattrackflap').length,1);
assert.strictEqual(count('Quest Completed'),1);assert.strictEqual(count('New Trick: Cat Track Flap'),1);
assert.strictEqual(run('kaseyReward()'),false);assert.strictEqual(run('kaseyQuestRows()[0].status'),'Completed');

// Old and damaged saves load safely.
assert.strictEqual(run('sanitizeKasey(undefined).stage'),0);
assert.strictEqual(run("sanitizeKasey({stage:9,kids:'escort'}).kids"),'');
assert.strictEqual(run("sanitizeKasey({stage:1,kids:'many',reports:40}).reports"),4);
// Every spoken page fits the box.
for(const s of said)assert(s.length<=66,s);
console.log('PASS kasey quest');

// The class glides behind Blake: small steps on foot must never bunch the line up and send students jumping around.
{c.screen='world';c.area='flatheadLower';c.kaseyQuest={...run('freshKasey()'),stage:1,kids:'escort',atRays:true};
 c.player.x=120;c.player.y=120;c.player.facing='r';run("kaseyTrailArea='';kaseyFollowers()");let before=run('kaseyFollowers()').map(p=>({x:p.x,y:p.y})),most=0;
 const still=JSON.stringify(run('kaseyFollowers()'));assert.strictEqual(JSON.stringify(run('kaseyFollowers()')),still,'students stand still when Blake does');
 for(let i=0;i<400;i++){const turn=Math.floor(i/80)%4;c.player.facing='rdlu'[turn];c.player.x+=[.7,0,-.7,0][turn];c.player.y+=[0,.7,0,-.7][turn];
  const now=run('kaseyFollowers()').map(p=>({x:p.x,y:p.y}));now.forEach((p,n)=>most=Math.max(most,Math.hypot(p.x-before[n].x,p.y-before[n].y)));before=now}
 assert(most<1.5,'students glide, largest step '+most);console.log('PASS students glide behind Blake without jumping.')}
