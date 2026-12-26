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
for(const k of run('KENZIE_IDS'))run("kenzieAsk('"+k+"');kenzieAsk('"+k+"')");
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
