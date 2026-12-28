const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
const G=require('../dist/gin-rummy/engine.js');
let p=boot(),r=p.run;
r("gotReady=true;bookState=2;coins=10;enter('giftInterior',205,160);close()");
assert.equal(r('valid(205,160)'),true);
assert.equal(r('nearest()?.type'),'aubinIdPickup');
r("select()");assert.equal(r("inventory().filter(i=>i.id==='aubin-id').length"),1);
assert.equal(r("knownQuests().some(q=>q.title==='Find Aubin’s ID')"),false);
r("close();pickAubinId();openGiftBrowse('gifts')");
assert.equal(r("browseList().find(x=>x.id==='gift-playing-cards').price"),6);
r("purchase(browseList().find(x=>x.id==='gift-playing-cards'),null)");
assert.equal(r('coins'),4);assert.equal(r("inventory().some(i=>i.id==='gift-playing-cards')"),true);
r("close();enter('cafe',104,137);startAubinId();kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.kidsSentOff=true;foundItems.ollieSentOff=true;aubinTalk('topics')");
assert.equal(r("responses[0].label"),'Return her ID');
r("select();select()");assert.equal(r('screen'),'bag');r("select();select()");assert.equal(r("knownQuests().find(q=>q.title==='Find Aubin’s ID').status"),'Completed');
assert.equal(r("inventory().some(i=>i.id==='aubin-id')"),false);
r("close();kidsCheck=2;rjState=2;ollieChecked=true;aubinInvite()");assert.doesNotMatch(r("dialogue.join(' ')"),/kids are okay/);assert.match(r("dialogue.join(' ')"),/love to go riding/);assert.doesNotMatch(r("dialogue.join(' ')"),/Gin Rummy/);assert.equal(r('area'),'cafe');r("responses.find(x=>x.label==='Maybe later').action()");
r("close();enter('owlInterior',150,137)");assert.equal(r("aubinEntities(entities).some(e=>e.type==='aubin')"),false,'no Owl Bar scene');
r("close();enter('cafe',104,137);aubinTalk('topics')");assert.ok(!r("responses.some(x=>/Owl Bar|Caleb/.test(x.label))"));r("responses.find(x=>x.label==='Give playing cards').action()");
assert.ok(r('foundItems.aubinCardsGift'));assert.equal(r("inventory().some(i=>i.id==='gift-playing-cards')"),false);
r('select()');assert.equal(r('screen'),'gin-rummy');r('endGin()');assert.equal(r('screen'),'world');
p=boot();r=p.run;assert.ok(r('foundItems.aubinCardsGift'));assert.ok(r('foundItems.aubinIdReturned'));
r("enter('giftInterior',205,160);pickAubinId();openGiftBrowse('gifts')");
assert.equal(r("inventory().some(i=>i.id==='aubin-id')"),false);assert.equal(r("buyAvailable(giftGoodsById['gift-playing-cards'])"),false);
assert.equal(G.best([0,1,2,3,13,26,39,10,11,12]).points,0);
assert.equal(G.best([0,1,2,13,26]).points,2); // overlapping run or set, choose lower deadwood
assert.equal(G.layoff([3,4],[[0,1,2]]),0);
assert.equal(G.discardBest([0,1,2,13,26,39,10,11,12,8,7],7).card!==7,true);
for(let i=0;i<20;i++){const d=G.deal();assert.equal(new Set([...d.hands.flat(),...d.stock,...d.discard]).size,52);assert.equal(d.hands[0].length,10);const x=G.best(d.hands[0]);assert.equal(x.melds.flat().length+x.dead.length,10)}
console.log('PASS ID floor/quest/return, invitation at Creekside, cards transaction and permanent gift, iframe entry/exit and persisted flags, Gin meld selection and layoff.');
assert.equal(G.score([0,1,2,3,13,26,39,10,11,12],[4,5,6,7,8,9,14,15,16,17]).kind,'Gin');
const under=G.score([0,1,2,3,4,12,25,38,51,13],[14,15,16,17,18,19,20,21,22,23]);
assert.equal(under.kind,'Undercut');assert.equal(under.winner,1);

// Storage denial must not show the success dialogue or lose a retry.
r("close();enter('cafe',104,137);foundItems={};bookState=2;var realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error()};aubinIdMissing()");
assert.match(r('dialogue[0]'),/Could not save/);
assert.ok(!r('foundItems.aubinIdQuest'));
r('localStorage.setItem=realSave;aubinIdMissing()');
assert.ok(r('foundItems.aubinIdQuest'));

// Book-first route with no starting balance, no resales and no free quest flags.
cache.clear();
let normal=boot().run;
normal("gotReady=true;saveFlag('sundance-v10-ready');coins=0;enter('cafe',104,137);aubinTalk('topics');select();select();select()");
assert.equal(normal('bookState'),1);
normal("enter('ticketApproach',234,160);player.facing='r';select();cursor=1;select();select()");
assert.ok(normal("foundItems.book && coins===1"));
normal("close();select();cursor=1;select();select();close();enter('cafe',104,137);aubinTalk('topics');select();select()");
if(["bag","item"].includes(normal("screen"))){normal("close();{const a=entities.find(e=>e.type==='aubin');player.x=a.x;player.y=a.y+9;player.facing='u'}giveAubinBook();select()")}assert.equal(normal("dialogue[0]"),normal('dialogueText("bookOffer.line.4")'));
assert.ok(normal('bookState===2 && !foundItems.book && foundItems.aubinIdQuest && coins===6'));
normal("select();close();aubinTalk('topics')");
assert.notEqual(normal("dialogue[0]"),normal('dialogueText("bookOffer.line.4")'));
normal=boot().run;
normal("gotReady=true;bookState=2;enter('giftInterior',205,160);close();select();close();openGiftBrowse('gifts');cursor=browseList().findIndex(i=>i.id==='gift-playing-cards');select();select();select();select();select()");
assert.ok(normal("foundItems['aubin-id'] && purchased['gift-playing-cards'] && coins===5"));
normal("close();enter('cafe',104,137);aubinTalk('topics');responses.find(x=>x.label==='Return her ID').action();responses.find(x=>x.label==='Here you go!').action();select();select();close()");
assert.ok(normal("area==='cafe' && foundItems.aubinIdReturned"));
normal=boot().run;
const upTo=label=>{for(let i=0;i<30&&!(normal('responses.some(x=>x.label==='+JSON.stringify(label)+')')&&!normal('dialogueMore()'));i++)normal('select()');normal('responses.find(x=>x.label==='+JSON.stringify(label)+').action()')};
normal("enter('cafe',104,137);kidsCheck=2;rjState=2;ollieChecked=true;saveProgress()");
normal("close();aubinTalk('topics');responses.find(x=>x.label==='Give playing cards').action();select()");
assert.equal(normal('screen'),'gin-rummy');
normal('endGin()');
normal=boot().run;
normal("enter('cafe',104,137);aubinTalk('topics');responses.find(x=>x.label==='Play Gin Rummy').action()");
assert.ok(normal("screen==='gin-rummy' && coins===5 && !purchased['gift-playing-cards'] && foundItems.aubinCardsGift"));
console.log('PASS zero-coin book-first route, car and book fund deck, ID quest, gift and replay after reload');

// Telling Aubin the kids are safe must not cancel an unrelated outing with Ollie or invent an unrescued RJ.
cache.clear();let k=boot().run;
k("gotReady=true;enter('cafe',104,137);kidsCheck=1;ollieChecked=true;ollieWormStage=4;ollieCompanion=true;foundItems.ollieShadowStage=2;rjState=2;rjDeparted=true;saveWritesPaused=false;aubinKidsReport();close()");
assert.equal(k('kidsCheck'),2);assert.equal(k('ollieCompanion'),true,'active outing stays with Blake');assert.equal(k('foundItems.ollieShadowStage'),2);assert.equal(k("kidsWithMom().join()"),'rj');
cache.clear();k=boot().run;
k("gotReady=true;enter('cafe',104,137);kidsCheck=1;ollieChecked=true;ollieWormStage=4;rjState=0;rjDeparted=false;saveWritesPaused=false;aubinKidsReport();close()");
assert.equal(k('kidsCheck'),1);assert.ok(!k("kidsWithMom().includes('rj')"),'RJ has never been rescued');
console.log('PASS kids stay with Aubin without touching other outings');
