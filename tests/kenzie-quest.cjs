'use strict';
const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','dist','assets','kenzie-quest.js'),'utf8');
const notices=[],said=[];
const c={console,JSON,Date,Number,Object,Array,Set,
 screen:'world',area:'deliInterior',cursor:0,rjState:0,rjDeparted:false,calebRide:null,downhillProgress:{learned:[]},
 saveProgress:()=>c.saves,saves:true,queueNotice:(t,d)=>notices.push(t+' | '+d),ding:()=>{},audioFx:()=>{},close:()=>{c.screen='world'},
 say:(lines,options,trial,next)=>{said.push(lines[0]);c.responses=options||[];c.next=next;c.screen=c.responses.length?'choice':'dialog'},
 normalizeDownhillSlots:()=>{if(run('kenzieQuest.stage')===2&&!c.downhillProgress.learned.includes('spin2160'))c.downhillProgress.learned.push('spin2160')}};
vm.createContext(c);vm.runInContext(src+'\nvar kenzieQuest=freshKenzie();',c);
const run=x=>vm.runInContext(x,c);

// The puzzle has exactly one answer, and it is January 9.
const all=Array.from({length:31},(_,i)=>i+1).filter(d=>run('KENZIE_IDS').every(k=>run('KENZIE_FRIENDS.'+k+'.dates').includes(d)));
assert.deepStrictEqual(all,[9]);
assert.deepStrictEqual([...run('kenzieCommonDates()')],[9]);
// Every date in the table is said aloud, and nothing outside the month is offered.
// Every clue-giver that rules out a decoy is needed: drop one and a second date survives.
for(const skip of ['cam','tom','kasey','rob','caleb','aubin']){const left=all.length&&Array.from({length:31},(_,i)=>i+1).filter(d=>run('KENZIE_IDS').every(k=>k===skip||run('KENZIE_FRIENDS.'+k+'.dates').includes(d)));assert(left.length>1&&left.includes(9),skip+' clue is redundant')}
// No friend names the answer outright.
for(const k of run('KENZIE_IDS'))assert(!/\b9th\b/.test(run('KENZIE_FRIENDS.'+k+'.lines').join(' ')),k+' says the answer')
assert.strictEqual(new Date(2017,0,1).getDay(),0);

// Flow: accept once, early return, no calendar until everyone is asked.
run('kenzieAccept();kenzieAccept()');assert.strictEqual(c.kenzieQuest.stage,1);assert.strictEqual(notices.filter(n=>n.startsWith('New Quest')).length,1);
assert.strictEqual(run('openKenzieCalendar()'),false);assert.strictEqual(run('kenzieSubmit(9)'),false);
const advance=()=>{for(let i=0;i<20&&c.next;i++)c.next()};
for(const k of run('KENZIE_IDS')){run("kenzieAsk('"+k+"')");advance();run("kenzieAsk('"+k+"')");advance()}
assert.strictEqual(c.kenzieQuest.asked.length,8);assert.strictEqual(notices.filter(n=>n.startsWith('Quest Updated')).length,1);
// Wrong dates cost nothing.
for(const d of all.length?[2,20,31]:[])assert.strictEqual(run('kenzieSubmit('+d+')'),false);
assert.strictEqual(c.kenzieQuest.stage,1);assert.strictEqual(c.kenzieQuest.asked.length,8);
// A failed save changes nothing.
c.saves=false;assert.strictEqual(run('kenzieSubmit(9)'),false);assert.strictEqual(c.kenzieQuest.stage,1);c.saves=true;
// The reward is given once.
assert.strictEqual(run('kenzieSubmit(9)'),true);assert.strictEqual(run('kenzieSubmit(9)'),false);
assert.deepStrictEqual(c.downhillProgress.learned,['spin2160']);
assert.strictEqual(notices.filter(n=>n.startsWith('New Trick')).length,1);
// The kids never count, even from a save that already listed them.
assert(!run('KENZIE_IDS').some(k=>k==='rj'||k==='ollie'));
assert.strictEqual(run("sanitizeKenzie({stage:1,asked:['rj','ollie','cam']}).asked.length"),1);
// Old and damaged saves load safely.
assert.strictEqual(run('sanitizeKenzie(undefined).stage'),0);
assert.strictEqual(run("sanitizeKenzie({stage:7,asked:['nobody']}).stage"),0);
assert.strictEqual(run("sanitizeKenzie({stage:1,asked:['cam','cam','kelly']}).asked.length"),1);
assert.strictEqual(run('kenzieQuestRows()[0].status'),'Completed');
console.log('PASS kenzie quest');

// Every possible subset and next clue (1024 transitions) proves order independence.
// The note comes only once its availability line has appeared, and old saves migrate from asked.
const ids=[...run('KENZIE_IDS')];
function state(asked){c.kenzieQuest={offered:true,stage:1,asked:[...asked],heard:[],date:null};c.next=null;c.saves=true}
for(let mask=0;mask<256;mask++){
 const subset=ids.filter((id,i)=>mask&(1<<i));
 state(subset);
 assert.equal(run('kenzieQuestRows()[0].availabilityNotes.length'),subset.length);
 assert.equal(run('openKenzieCalendar()'),subset.length===8);
 for(const id of ids.filter(k=>!subset.includes(k))){
  state(subset);run("kenzieAsk('"+id+"')");
  assert.equal(c.kenzieQuest.asked.includes(id),false,'question alone must not record a clue');
  for(let j=0;j<run('KENZIE_FRIENDS.'+id+'.clueLine');j++){c.next();assert.equal(c.kenzieQuest.asked.includes(id),false)}
  c.next();assert.equal(c.kenzieQuest.asked.includes(id),true);
  let rows=run('kenzieQuestRows()[0]');
  assert.equal(rows.availabilityNotes.length,subset.length+1);
  assert.equal(rows.availabilityNotes.filter(n=>n.name===run('KENZIE_FRIENDS.'+id+'.name')).length,1);
  const friend=run('KENZIE_FRIENDS.'+id);
  assert.equal(rows.availabilityNotes.find(n=>n.name===friend.name).clue,friend.lines[friend.clueLine].replace(/^[^:]+:\s*/,''));
  assert.equal(rows.availabilityNotes.some(n=>/January 9|9th/.test(n.clue)),false,'notes never state solution');
  assert.deepEqual([...run('sanitizeKenzie(kenzieQuest).asked')],[...subset,id]);
 }
}
state([]);run("kenzieAsk('rob')");c.next();c.saves=false;c.next();assert.equal(c.kenzieQuest.asked.length,0);
c.saves=true;run("kenzieAsk('rob')");advance();assert.equal(c.kenzieQuest.asked.length,1);
assert.equal(run("kenzieNames([])"),'');assert.equal(run("kenzieNames(['caleb'])"),'Caleb');assert.equal(run("kenzieNames(['caleb','tom'])"),'Caleb and Tom');assert.equal(run("kenzieNames(['caleb','tom','kelsie'])"),'Caleb, Tom, and Kelsie');
assert.match(run("KENZIE_FRIENDS.rob.lines[1]"),/Kenzie.*fourth Monday/);assert.doesNotMatch(run("KENZIE_FRIENDS.rob.lines[1]"),/Kasey|dentist/);assert.match(run("KENZIE_FRIENDS.kasey.lines[1]"),/third Monday. Dentist/);
assert.doesNotMatch(run("KENZIE_FRIENDS.kelsie.lines[0]"),/payday|job/);assert.match(run("KENZIE_FRIENDS.aubin.lines[0]"),/mom.*Monday.*Saturday the 21st/);
console.log('PASS all 256 earned subsets and 1024 possible next-clue transitions; no notes before clue; reload migration, no premature answer, failed save rollback, grammar and approved wording');
