const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
const G=require('../dist/gin-rummy/engine.js');
let p=boot(),r=p.run;
r("gotReady=true;bookState=2;coins=10;enter('giftInterior',119,111);close()");
assert.equal(r('valid(119,111)'),true);
assert.equal(r('nearest()?.type'),'aubinIdPickup');
r("select()");assert.equal(r("inventory().filter(i=>i.id==='aubin-id').length"),1);
assert.equal(r("knownQuests().some(q=>q.title==='Find Aubin’s ID')"),false);
r("close();pickAubinId();openGiftBrowse('gifts')");
assert.equal(r("browseList().find(x=>x.id==='gift-playing-cards').price"),6);
r("purchase(browseList().find(x=>x.id==='gift-playing-cards'),null)");
assert.equal(r('coins'),4);assert.equal(r("inventory().some(i=>i.id==='gift-playing-cards')"),true);
r("close();enter('cafe',104,137);startAubinId();kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.kidsSentOff=true;foundItems.ollieSentOff=true;aubinTalk()");
assert.equal(r("responses[0].label"),'Return her ID');
r("select()");assert.equal(r('screen'),'bag');r("select();select()");assert.equal(r("knownQuests().find(q=>q.title==='Find Aubin’s ID').status"),'Completed');
assert.equal(r("inventory().some(i=>i.id==='aubin-id')"),false);
r("close();kidsCheck=2;rjState=2;ollieChecked=true;foundItems.kidsSentOff=true;foundItems.ollieCalebHandoff=true;aubinInvite();select()");assert.equal(r('area'),'cafe');r("close();enter('owlInterior',150,137);playSeconds+=999");assert.ok(r('foundItems.aubinOwlVisit'));
r("close();aubinCheers();close();aubinTalk();responses.find(x=>x.label==='Give playing cards').action()");
assert.ok(r('foundItems.aubinCardsGift'));assert.equal(r("inventory().some(i=>i.id==='gift-playing-cards')"),false);
r('select()');assert.equal(r('screen'),'gin-rummy');r('endGin()');assert.equal(r('screen'),'world');
p=boot();r=p.run;assert.ok(r('foundItems.aubinCardsGift'));assert.ok(r('foundItems.aubinIdReturned'));assert.ok(r('foundItems.aubinOwlCheers'));
r("enter('giftInterior',119,111);pickAubinId();openGiftBrowse('gifts')");
assert.equal(r("inventory().some(i=>i.id==='aubin-id')"),false);assert.equal(r("buyAvailable(giftGoodsById['gift-playing-cards'])"),false);
assert.equal(G.best([0,1,2,3,13,26,39,10,11,12]).points,0);
assert.equal(G.best([0,1,2,13,26]).points,2); // overlapping run or set, choose lower deadwood
assert.equal(G.layoff([3,4],[[0,1,2]]),0);
assert.equal(G.discardBest([0,1,2,13,26,39,10,11,12,8,7],7).card!==7,true);
for(let i=0;i<20;i++){const d=G.deal();assert.equal(new Set([...d.hands.flat(),...d.stock,...d.discard]).size,52);assert.equal(d.hands[0].length,10);const x=G.best(d.hands[0]);assert.equal(x.melds.flat().length+x.dead.length,10)}
console.log('PASS ID floor/quest/return, Owl Bar visit, cards transaction and permanent gift, iframe entry/exit and persisted flags, Gin meld selection and layoff.');
assert.equal(G.score([0,1,2,3,13,26,39,10,11,12],[4,5,6,7,8,9,14,15,16,17]).kind,'Gin');
const under=G.score([0,1,2,3,4,12,25,38,51,13],[14,15,16,17,18,19,20,21,22,23]);
assert.equal(under.kind,'Undercut');assert.equal(under.winner,1);

// Storage denial must not show the success dialogue or lose a retry.
r("close();enter('cafe',104,137);foundItems={};bookState=2;var realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error()};aubinIdMissing()");
assert.match(r('dialogue[0]'),/Could not save/);
assert.ok(!r('foundItems.aubinIdQuest'));
r('localStorage.setItem=realSave;aubinIdMissing()');
assert.ok(r('foundItems.aubinIdQuest'));
r("close();enter('owlInterior',150,128);localStorage.setItem=()=>{throw Error()};aubinCheers()");
assert.match(r('dialogue[0]'),/Could not save/);
assert.ok(!r('foundItems.aubinOwlCheers'));
r('localStorage.setItem=realSave;aubinCheers()');
assert.ok(r('foundItems.aubinOwlCheers'));

// Book-first route with no starting balance, no resales and no free quest flags.
cache.clear();
let normal=boot().run;
normal("gotReady=true;saveFlag('sundance-v10-ready');coins=0;enter('cafe',104,137);aubinTalk();select();select();select()");
assert.equal(normal('bookState'),1);
normal("enter('ticketApproach',64,192);talk(entities.find(e=>e.id==='car1'));select()");
assert.ok(normal("foundItems.book && coins===1"));
normal("close();talk(entities.find(e=>e.id==='car1'));close();enter('cafe',104,137);aubinTalk();select();select()");
if(["bag","item"].includes(normal("screen"))){normal("close();{const a=entities.find(e=>e.type==='aubin');player.x=a.x;player.y=a.y+9;player.facing='u'}giveAubinBook();select()")}assert.equal(normal("dialogue[0]"),normal('dialogueText("bookOffer.line.4")'));
assert.ok(normal('bookState===2 && !foundItems.book && foundItems.aubinIdQuest && coins===6'));
normal("select();close();aubinTalk()");
assert.notEqual(normal("dialogue[0]"),normal('dialogueText("bookOffer.line.4")'));
normal=boot().run;
normal("gotReady=true;bookState=2;enter('giftInterior',119,111);close();select();close();openGiftBrowse('gifts');cursor=browseList().findIndex(i=>i.id==='gift-playing-cards');select();select();select();select();select()");
assert.ok(normal("foundItems['aubin-id'] && purchased['gift-playing-cards'] && coins===5"));
normal("close();enter('cafe',104,137);aubinTalk();for(let i=0;i<20&&!(screen==='choice'&&!dialogueMore());i++)select();select();select();select();for(let i=0;i<20&&(!responses.length||dialogueMore());i++)select();cursor=1;select()");
assert.ok(normal("area==='cafe' && foundItems.aubinIdReturned && !foundItems.aubinOwlVisit"));
normal=boot().run;
const upTo=label=>{for(let i=0;i<30&&!(normal('responses.some(x=>x.label==='+JSON.stringify(label)+')')&&!normal('dialogueMore()'));i++)normal('select()');normal('responses.find(x=>x.label==='+JSON.stringify(label)+').action()')};
normal("enter('cafe',104,137);kidsCheck=2;rjState=2;ollieChecked=true;foundItems.kidsSentOff=true;foundItems.ollieCalebHandoff=true;saveProgress();aubinTalk()");upTo('Go to Owl Bar');upTo('Let’s go!');
normal("close();enter('owlInterior',150,124);playSeconds+=999;aubinTalk()");upTo('Have a drink');
assert.ok(normal("area==='owlInterior' && foundItems.aubinOwlCheers"));
normal("close();aubinTalk();responses.find(x=>x.label==='Give playing cards').action();select()");
assert.equal(normal('screen'),'gin-rummy');
normal('endGin()');
normal=boot().run;
normal("enter('cafe',104,137);aubinTalk();responses.find(x=>x.label==='Play Gin Rummy').action()");
assert.ok(normal("screen==='gin-rummy' && coins===5 && !purchased['gift-playing-cards'] && foundItems.aubinCardsGift"));
console.log('PASS zero-coin book-first route, car and book fund deck, ID quest, Later, Owl toast, gift and replay after reload');

// The ID outing must not cancel an unrelated active Shadow Tag quest or send an
// unrescued RJ away simply because only Ollie was present.
cache.clear();let k=boot().run;
k("gotReady=true;enter('cafe',104,137);ollieWormStage=4;ollieCompanion=true;foundItems.ollieShadowStage=2;rjState=2;rjDeparted=true;sendKidsToCaleb(close);for(let i=0;i<20&&screen!=='world';i++)select()");
assert.equal(k('ollieCompanion'),true,'active Shadow Tag must remain with Blake');
assert.equal(k('foundItems.ollieShadowStage'),2);
assert.ok(k('foundItems.kidsSentOff'));
assert.ok(!k('foundItems.ollieSentOff'));
assert.equal(k('kidsLeaving.kids.map(x=>x.name).join()'),'RJ');
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);ollieWormStage=4;ollieCompanion=true;rjState=0;rjDeparted=false;sendKidsToCaleb(close);for(let i=0;i<20&&screen!=='world';i++)select()");
assert.equal(k('ollieCompanion'),false);
assert.ok(k('foundItems.ollieSentOff'));
assert.ok(!k('foundItems.kidsSentOff'),'RJ has never been rescued and should not be sent to Jake’s');
assert.equal(k('kidsLeaving.kids.map(x=>x.name).join()'),'Ollie');
k=boot().run;k("enter('cafe',104,137);rjState=2;rjDeparted=true");
assert.equal(k("rjWorldEntities([]).filter(x=>x.name==='RJ').length"),1,'RJ’s normal post-rescue home is Creekside');
console.log('PASS independent children’s outing states, no interrupted Shadow Tag and no premature RJ relocation');
// Both ordinary companions leave independently and a failed write keeps them.
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);ollieWormStage=4;ollieCompanion=true;rjState=2;rjDeparted=true;var originalStore=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};sendKidsToCaleb(close);for(let i=0;i<20&&!dialogue.some(x=>x.includes('Could not save'))&&screen!=='world';i++)select()");
assert.ok(k('ollieCompanion && !foundItems.kidsSentOff && !foundItems.ollieSentOff && !kidsLeaving'));
k("localStorage.setItem=originalStore;close();sendKidsToCaleb(close);for(let i=0;i<20&&screen!=='world';i++)select()");
assert.ok(k('!ollieCompanion && foundItems.kidsSentOff && foundItems.ollieSentOff'));
assert.equal(k("kidsLeaving.kids.map(x=>x.name).join()"),'Ollie,RJ');
k=boot().run;k("enter('jakesUpper',160,160)");
assert.equal(k("ollieWorldEntities([]).filter(x=>x.name==='Ollie').length"),1);
assert.equal(k("rjWorldEntities([]).filter(x=>x.name==='RJ').length"),1);
// A separate incomplete Burn the Worm quest must not be interrupted.
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);ollieWormStage=3;ollieCompanion=true;rjState=0;rjDeparted=false;sendKidsToCaleb(close)");
assert.equal(k('screen'),'world');assert.ok(k('ollieCompanion && !foundItems.ollieSentOff'));
// Aubin progresses independently through all three map segments, with a unique
// sprite at her current location, not one at her old Creekside table and one at the pub.
cache.clear();k=boot().run;
k("gotReady=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;ollieChecked=true;foundItems.kidsSentOff=true;foundItems.ollieCalebHandoff=true;enter('cafe',104,137);aubinInvite();select();saveProgress()");
assert.ok(k('foundItems.aubinOwlVisit'));
const seen=new Set();
for(let t=0;t<40;t++){
 k('playSeconds=foundItems.aubinWalkAt+'+t);
 const w=JSON.parse(k('JSON.stringify(aubinWalkPosition())'));
 const loc=w?.area||'owlInterior';seen.add(loc);
 for(const a of ['cafe','schoolApproach','landmarks','owlInterior']){
  k('enter('+JSON.stringify(a)+',100,100)');
  assert.equal(k("aubinEntities(entities).filter(x=>x.type==='aubin').length"),a===loc?1:0,'time '+t+' at '+a);
 }
}
assert.deepEqual([...seen],['cafe','schoolApproach','landmarks','owlInterior']);
k('playSeconds=foundItems.aubinWalkAt+5;saveProgress()');
k=boot().run;assert.equal(k('aubinWalkPosition().area'),'schoolApproach');
console.log('PASS simultaneous departure, failure rollback, incomplete quest protection, Aubin three-map walk/unique sprite/elapsed reload and Owl Bar arrival');

// Short choices display their original spoken words; no stale RJ prompt or repeat thank-you.
r("close();bookState=0;rjState=2;aubinOriginalTalk();select()");assert.match(r('dialogue[0]'),/car/);
r("close();bookState=2;kidsCheck=2;foundItems.aubinIdReturned=true;delete foundItems.aubinKidsThanked;aubinOriginalTalk()");assert.match(r('dialogue[0]'),/checking on the kids/i);
r("close();aubinOriginalTalk()");assert.equal(r('dialogue[0]'),'Aubin: Thanks again. Go enjoy your run.');
r("close();hasPass=false;staffSent=false;boothMet=true;dayPassDay=-1;Object.assign(equipped,{jacket:true,blackpants:true});ticket()");assert.equal(r('dialogue[0]'),'Ticket clerk: Back again. What’ll it be?');
r("close();staffSent=true;reportDone=true;ticket()");assert.equal(r('dialogue[0]'),'Ticket clerk: Finish up with Kelly for your Season Pass.');
console.log('PASS no stale RJ question, repeat Aubin and ticket dialogue');

// The child check-in and handoff are mandatory, not just optional follower cleanup.
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);bookState=2;foundItems['aubin-id']=true;returnAubinId();select()");
assert.equal(k("foundItems.aubinIdReturned"),true);assert.equal(k("!!foundItems.aubinOwlVisit"),false);
k("close();aubinTalk()");assert.ok(!k("responses.some(x=>/Owl Bar/.test(x.label))"));
k("close();aubinInvite()");assert.match(k("dialogue[0]"),/kids are okay first/);
k("close();kidsCheck=1;ollieChecked=true;rjState=1;saveProgress();aubinTalk()");assert.ok(!k("responses.some(x=>/Owl Bar/.test(x.label))"));
k("close();rjState=2;rjDeparted=true;ollieWormStage=4;ollieCompanion=true;foundItems.ollieShadowStage=4;foundItems.ollieTag=2;foundItems.aubinOwlVisit=true;foundItems.aubinWalkAt=0;playSeconds=500;saveProgress()");
assert.equal(k("aubinHasDeparted()"),false);assert.equal(k("aubinEntities(entities).filter(x=>x.type==='aubin').length"),1);
k("aubinKidsReport()");assert.equal(k('kidsCheck'),2);for(let i=0;i<30&&!k("responses.some(x=>x.label==='Let’s go!')");i++)k('select()');
assert.ok(k('foundItems.kidsSentOff&&foundItems.ollieCalebHandoff&&!ollieCompanion'));assert.ok(!k('aubinHasDeparted()'));
assert.equal(k("kidsLeaving.kids.map(x=>x.name).join()"),'Ollie,RJ');
k("responses.find(x=>x.label==='Let’s go!').action()");assert.ok(k('aubinHasDeparted()'));
k=boot().run;assert.ok(k('aubinHasDeparted()'));k("playSeconds=foundItems.aubinWalkAt+999;enter('owlInterior',150,124)");assert.equal(k("aubinEntities(entities).filter(x=>x.type==='aubin').length"),1);
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);bookState=2;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;foundItems.aubinIdReturned=true;ollieWormStage=1;aubinInvite()");
assert.match(k('dialogue[0]'),/Handle Tow/);
for(let i=0;i<30&&!k("responses.some(x=>x.label==='Let’s go!')");i++)k('select()');
assert.ok(k('foundItems.ollieCalebHandoff&&foundItems.kidsSentOff&&!foundItems.ollieSentOff'));
k("close();enter('handleTow',104,137)");assert.ok(k("ollieWorldEntities(entities).some(x=>x.type==='ollie-kid')"),'unfinished Wormie remains accessible');
k("close();enter('cafe',104,137);foundItems.ollieCalebHandoff=false;ollieWormStage=4;ollieCompanion=true;foundItems.ollieShadowStage=2;aubinInvite()");
assert.match(k("dialogue[0]"),/Finish what/);assert.ok(k('ollieCompanion&&!aubinHasDeparted()'));
console.log('PASS Owl Bar waits for safe kids and Caleb handoff, old premature departure recovered, incomplete Wormie preserved, active outing not interrupted, persists.');
