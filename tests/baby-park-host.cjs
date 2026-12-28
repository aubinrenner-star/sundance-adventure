const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;enter('cafe',190,90);close()");
assert.equal(r('babyEligible()'),false);assert.equal(r("babyAccept('join')"),false);assert.equal(r('babyAubinOptions().length'),0);
r("bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;ollieChecked=true;delete foundItems.aubinGinWon;delete foundItems.aubinCardsGift;saveProgress()");
assert.equal(r('babyEligible()'),true);
for(const expr of ['bookState','foundItems.aubinIdReturned','kidsCheck','rjState','ollieChecked']){const old=r(expr);r(expr+'=false');assert.equal(r('babyEligible()'),false,expr);r(expr+'='+JSON.stringify(old))}
assert.equal(r("knownQuests().some(q=>q.title==='Beat Aubin at Gin Rummy')"),false);
function choose(label){const j=JSON.stringify(label);if(!r('responses.some(q=>q.label==='+j+')')&&r("dialogue.topicHubView==='root'"))r("responses.find(q=>q.label==='Talk').action()");for(let i=0;i<20&&!r('responses.some(q=>q.label==='+j+')');i++)r('revealUntil=0;select()');assert.ok(r('responses.some(q=>q.label==='+j+')'),label);r('responses.find(q=>q.label==='+j+').action()')}
r('aubinTalk()');assert.equal(r('dialogue[0]'),'Aubin: Hey, babe!');assert.equal(r("responses.some(x=>x.label==='Ride together')"),true);choose('Ride together');assert.match(r('dialogue.join(" ")'),/Can you teach me a bunny hop/);choose('Maybe later.');assert.equal(r('babyProgress().accepted'),false);assert.equal(r("crewIds().includes('aubin')"),false);assert.equal(r('foundItems.babyLessonDeclined'),true);r('close();aubinTalk()');assert.ok(r("responses.some(x=>x.label==='Ride together')"));r('close()');
r("let acceptOldSet=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");assert.equal(r("babyAccept('join')"),false);r('localStorage.setItem=acceptOldSet;close()');assert.equal(r('babyProgress().accepted'),false);assert.equal(r("crewIds().includes('aubin')"),false);
r("enter('raySummit',212,152);close()");assert.equal(r('babyAubinOffer()'),false);assert.equal(r("babyAubinOptions().some(x=>x.label==='Do a run with Aubin')"),false);r("enter('cafe',190,90);close();aubinTalk()");choose('Teach Aubin a bunny hop');choose('Let’s go to the Baby Park.');assert.match(r('dialogue.join(" ")'),/Baby Park/);choose('Let’s go');assert.match(r('dialogue.join(" ")'),/wait here with your hot chocolate/);assert.deepEqual(JSON.parse(r('JSON.stringify(kidsWithMom())')),['rj','ollie']);assert.equal(r("crewIds().includes('aubin')"),true);assert.equal(r("foundItems.aubinGinWon"),undefined);assert.equal(r("foundItems.aubinCardsGift"),undefined);assert.equal(r('babyProgress().accepted'),true);assert.equal(r("babyQuestRows()[0].status"),'Active');assert.equal(r("babyAubinOptions().some(x=>x.label==='Do a run with Aubin')"),false,'no repeating lesson invite once she joins');assert.equal(r("babyQuestRows()[0].title"),'Teach Aubin a Bunny Hop');assert.equal(r("questMeta(babyQuestRows()[0].title).icon"),'q-bunny');
r("close();crewJoin('ollie');close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sent=[];downhillSession.frame.contentWindow={postMessage:m=>sent.push(m)};");
r("let d=downhillSession, dm=(m)=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'})");
assert.equal(r("sent.find(x=>x.type==='sundance-run-init').babyParkEnabled"),true);assert.equal(r("sent.find(x=>x.type==='sundance-run-init').crew.includes('aubin')"),true);
r("dm({type:'sundance-baby-park',runId:'wrong',segmentId:'rollers'})");assert.equal(r('d.babyOffered'),undefined);
r("dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true})");assert.equal(r('d.paused'),true);assert.ok(r("responses.some(x=>x.label==='Show her a bunny hop')"));assert.equal(r('babyProgress().found'),true);
r("responses.find(x=>x.label==='Show her a bunny hop').action()");
assert.equal(r('screen'),'baby-park');assert.equal(r('babySession.lesson'),true);
r("let bs=babySession;bs.frame.contentWindow={postMessage:m=>sent.push(m)};let bm=(m)=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'})");
assert.ok(!r("sent.find(x=>x.type==='sundance-baby-init').learned.includes('quadcork1800grab')"));assert.ok(r("sent.find(x=>x.type==='sundance-baby-init').crew.includes('ollie')"));assert.ok(r("sent.find(x=>x.type==='sundance-baby-init').ollieLines.length>1"));assert.equal(r("sent.find(x=>x.type==='sundance-baby-init').crew.filter(id=>id==='aubin').length"),1,'lesson keeps Aubin in the roster once; demo hides the crowd');
const slots=r("JSON.stringify(downhillProgress.slots)"),coins=r('coins'),brett=r("JSON.stringify(brettQuest)");
r("let attempt=(move,feature,attempt,type='attempt')=>bm({type:'sundance-baby-lesson-'+type,runId:bs.id,move,feature,attempt,clean:true})");
assert.equal(r("attempt('quadcork1800grab',2,1,'step')"),false);
assert.equal(r("attempt('laidoutwildcat',3,1)"),false);
assert.equal(r("attempt('quadcork1800grab',2,1)"),true);
r("let oldSave=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};attempt('quadcork1800grab',2,1,'step');localStorage.setItem=oldSave");
assert.equal(r("downhillProgress.learned.includes('quadcork1800grab')"),false);
assert.equal(r("attempt('quadcork1800grab',2,2)"),true);
assert.equal(r("attempt('quadcork1800grab',2,2,'step')"),true);
assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&!downhillProgress.learned.includes('laidoutwildcat')"));
assert.equal(r('babyProgress().done'),false);
assert.equal(r("attempt('quadcork1800grab',2,2,'step')"),false);
assert.equal(r("attempt('laidoutwildcat',3,3)"),true);assert.equal(r("attempt('laidoutwildcat',3,3,'step')"),true);
assert.equal(r('babyProgress().done'),true);assert.equal(r("babyQuestRows()[0].status"),'Completed');assert.ok(r("notices.some(n=>n.title==='Quest Completed: Teach Aubin a Bunny Hop')"));assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));assert.equal(r("JSON.stringify(downhillProgress.slots)"),slots);assert.equal(r('coins'),coins);assert.equal(r("JSON.stringify(brettQuest)"),brett);assert.ok(r("sent.some(x=>x.type==='sundance-baby-lesson-saved'&&x.offer)"));assert.equal(r("downhillProgress.learned.includes('fullmoon')"),false);
r("bm({type:'sundance-baby-moon-choice',runId:bs.id,accept:false})");assert.ok(r("sent.some(x=>x.type==='sundance-baby-moon-declined')"));assert.equal(r('babyProgress().moonAccepted'),false);
r("bm({type:'sundance-baby-exit',runId:bs.id,reason:'continue'})");assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.paused'),false);assert.equal(r('babySession'),null);
r("leaveDownhill();close();enter('cafe',190,90);close();normalizeDownhillSlots();saveProgress()");assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));
assert.equal(r("babyAubinOptions().some(x=>x.label==='Practice Baby Park')"),false);
assert.equal(r("startBabyPark(null,false)"),true);assert.equal(r('babySession.lesson'),false);r("finishBabyPark('leave')");assert.equal(r('area'),'cafe');assert.equal(r('coins'),coins);
// Optional encore is still available after declining; it cannot change the
// original quest completion and is never granted by a nonlesson or missed jump.
assert.equal(r("babyAubinOptions().some(x=>x.label==='Learn another trick')"),true);
r('babyMoonInvite(null)');assert.match(r('dialogue.join(" ")'),/I have one more trick. Want to go back to Baby Park/);choose('Let’s go');assert.match(r('dialogue.join(" ")'),/I’ll follow you to Rollers/);assert.equal(r('babyProgress().moonAccepted'),true);assert.equal(r('babySession'),null,'encore does not teleport');assert.ok(r("crewIds().includes('aubin')"));r("close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);d=downhillSession;d.frame.contentWindow={postMessage:m=>sent.push(m)};dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers'});responses.find(x=>x.label==='Enter Baby Park').action()");choose('Let’s do it');
assert.equal(r('babySession.moonLesson'),true);
r("var ms=babySession;ms.frame.contentWindow={postMessage:m=>sent.push(m)};var mm=(m)=>handleBabyMessage({source:ms.frame.contentWindow,origin:location.origin,data:m});mm({type:'sundance-baby-ready'})");
assert.ok(r("sent.at(-1).moonLesson"));assert.ok(!r("sent.at(-1).learned.includes('fullmoon')"));
r("mm({type:'sundance-baby-line-start',runId:ms.id,lineRunId:1});var moonReceipt={type:'sundance-baby-complete',runId:ms.id,lineRunId:1,result:{difficulty:'board',health:5,total:400,passes:1,clean:1,coins:0,tricks:{fullmoon:1},cleanMoves:[{id:'fullmoon',featureId:4}]}};mm(moonReceipt)");
assert.equal(r('babyProgress().moonDone'),false,'ordinary line cannot award a lesson trick');
r("let moonAttempt=(attempt,type='attempt')=>mm({type:'sundance-baby-lesson-'+type,runId:ms.id,move:'fullmoon',feature:4,attempt,clean:true});moonAttempt(1);let prevSet=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};moonAttempt(1,'step');localStorage.setItem=prevSet");
assert.equal(r('babyProgress().moonDone'),false);assert.equal(r("downhillProgress.learned.includes('fullmoon')"),false);
r("moonAttempt(2);moonAttempt(2,'step');moonAttempt(2,'step');normalizeDownhillSlots();saveProgress()");assert.equal(r('babyProgress().moonDone'),true);assert.ok(r("downhillProgress.learned.includes('fullmoon')"));assert.equal(r("downhillProgress.learned.filter(k=>k==='fullmoon').length"),1);assert.equal(r('coins'),coins);r("finishBabyPark('leave')");
const reload=boot().run;assert.equal(reload('babyProgress().moonDone'),true);assert.ok(reload("downhillProgress.learned.includes('fullmoon')"));assert.equal(reload('babyProgress().done'),true);assert.ok(reload("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));
console.log('PASS exact eligibility without Gin or gift cards, optional accept/find, authenticated Rollers host, two lesson slots, transactional save rollback, no coins or Brett state changes, continue and practice replay, persistent learned IDs');

console.log('PASS optional Full Moon offer, decline/retry, isolated temporary slot, failed landing/save rollback, authenticated clean landing, persistent single unlock and no currency change');

// Later choice-point entrance must never trigger a scripted lesson just
// because the saved quest has been completed or the optional encore declined.
// Discover early, before the children's quests, after eligibility but before
// acceptance, and after both possible completion states. Real Rollers event.
for(const [label,state,eligible,pending] of [
 ['early',null,false,false],['eligible not accepted',null,true,false],
 ['accepted unfinished',{accepted:true,join:'meet',clean:[],done:false},true,true],
 ['completed core, moon declined',{accepted:true,clean:['quadcork1800grab','laidoutwildcat'],done:true},true,false],
 ['completed core, accepted encore unfinished',{accepted:true,clean:['quadcork1800grab','laidoutwildcat'],done:true,moonAccepted:true},true,false],
 ['all complete',{accepted:true,clean:['quadcork1800grab','laidoutwildcat'],done:true,moonAccepted:true,moonDone:true},true,false]
]){
 cache.clear();const h=boot().run;
 h("gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;close()");
 if(eligible)h("bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;ollieChecked=true");
 if(state)h('foundItems.babyPark='+JSON.stringify({...state,found:true}));if(pending)h("foundItems.crewIds=['aubin']");
 h("enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let received=[];let d=downhillSession;d.frame.contentWindow={postMessage:m=>received.push(m)};let dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true})");
 if(pending){assert.equal(h('babySession'),null,label);assert.ok(h("responses.some(q=>q.label==='Show her a bunny hop')"));h("responses.find(q=>q.label==='Ride Baby Park without the lesson').action()")}
 assert.equal(h('screen'),'baby-park',label);assert.equal(h('babySession.lesson'),false,label);assert.equal(h('babySession.moonLesson'),false,label);
 h("let b=babySession;b.frame.contentWindow={postMessage:m=>received.push(m)};handleBabyMessage({source:b.frame.contentWindow,origin:location.origin,data:{type:'sundance-baby-ready'}})");
 assert.equal(h("received.find(m=>m.type==='sundance-baby-init').lesson"),false,label);
 assert.equal(h("received.find(m=>m.type==='sundance-baby-init').moonLesson"),false,label);
 assert.equal(h('babyProgress().accepted'),!!state?.accepted,label);
 assert.equal(h('babyProgress().moonDone'),!!state?.moonDone,label);
}
console.log('PASS six actual Rollers entry states; no accidental Aubin or Full Moon demo; unfinished accepted lesson explicitly optional; ordinary picker retains learned tricks');

// Fresh actual accepted outing: persistent companion, wrong route hint, no
// teleport, explicit dismissal/rejoin and valid Rollers entry only.
cache.clear();const v=boot().run;
v("gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;ollieChecked=true;enter('cafe',190,90);close()");
assert.equal(v("babyAubinOffer()"),true);assert.match(v('dialogue.join(" ")'),/bunny hop/i);v("babyAccept('join');close()");assert.ok(v("crewIds().includes('aubin')"));assert.equal(v('babySession'),null);assert.equal(v("startBabyPark(null,true)"),false);
v("enter('midway',64,82);close();launchDownhill('','stampede',null,true);let msgs=[];let d=downhillSession;d.frame.contentWindow={postMessage:m=>msgs.push(m)};let dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});");
assert.equal(v('d.paused'),true);assert.match(v('dialogue.join(" ")'),/Baby Park|Where are we going/);assert.ok(v("crewIds().includes('aubin')"));
v("resumeAubinRun(d);leaveDownhill();close();");assert.ok(v("crewIds().includes('aubin')"));assert.equal(v('babyProgress().done'),false);
v("crewLeave('aubin');close();");assert.equal(v("crewIds().includes('aubin')"),false);assert.equal(v('babyProgress().accepted'),true);assert.equal(v("startBabyPark(null,true)"),false);
v("enter('cafe',190,90);close();babyAccept('join');close();enter('raySummit',212,152);close();launchDownhill('','navajo-blue',null,true);d=downhillSession;d.frame.contentWindow={postMessage:m=>msgs.push(m)};dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});");
if(v('d.paused'))v('resumeAubinRun(d)');v("dm({type:'sundance-run-segment',runId:d.id,segmentId:'navajo-blue'})");
assert.ok(v("msgs.some(m=>m.type==='sundance-run-init'&&m.aubinAlong===true&&m.crew.includes('aubin'))"));
assert.equal(v("handleAubinRefusal(d,{request:1,segmentId:'navajo-blue',target:'cotton-mouth',hasSafe:true})"),true);assert.match(v('dialogue.join(" ")'),/Aubin:/);assert.equal(v('d.paused'),true);assert.ok(v("responses.some(q=>q.label==='Stop riding together')"));v("responses.find(q=>q.label==='Stay with me. We’ll take an easier run.').action()");assert.ok(v("crewIds().includes('aubin')"));assert.equal(v('d.paused'),false);
v("leaveDownhill();close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);d=downhillSession;d.frame.contentWindow={postMessage:m=>msgs.push(m)};dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true});responses.find(x=>x.label==='Show her a bunny hop').action()");
assert.ok(v('babySession.lesson&&babySession.run===d'));assert.equal(v('babyProgress().done'),false);
console.log('PASS physical Aubin lesson route, wrong turn dialogue and resume, persisted follower/dismiss/rejoin, black refusal, actual Rollers lesson gate');
// A separate Caleb outing waiting on Jamie’s must not hijack a Rollers fork.
cache.clear();const z=boot().run;
z("gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;calebShift=3;calebRide={trail:'jamies',phase:'following',finish:null};enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sent=[];let d=downhillSession;d.frame.contentWindow={postMessage:m=>sent.push(m)};let dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'})");
z("dm({type:'sundance-caleb-waiting',runId:d.id,segmentId:'rollers'})");
assert.equal(z('calebRide.phase'),'waiting');
z("dm({type:'sundance-baby-park',runId:d.id,segmentId:'jamies',gate:true})");assert.equal(z('babySession'),null);
z("dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true})");
assert.equal(z('screen'),'baby-park');assert.equal(z('babySession.lesson'),false);assert.equal(z('calebSession'),null);assert.match(z('babySession.frame.src'),/terrain-park\/baby-park\.html/);
assert.equal(z('babySession.run===d'),true);z("let first=babySession;dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true})");assert.equal(z('babySession===first'),true);
z("finishBabyPark('leave')");assert.equal(z('screen'),'downhill');assert.equal(z('d.segmentAt'),'rollers');assert.equal(z('d.paused'),false);assert.equal(z('calebRide.phase'),'waiting');
console.log('PASS selected Rollers fork remains Baby Park with an active Caleb outing, stale/wrong gates rejected and original Rollers run restored.');

cache.clear();const ski=boot(),sk=ski.run;
sk("gotReady=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;ollieChecked=true;hasPass=true;wornPass='pass';equipped.skis=true;equipped.loanerboots=true;equipped.board=false;equipped.bindings=false;skisOwned=true;equipped.jacket=true;equipped.blackpants=true;enter('cafe',190,90);close()");
assert.equal(sk("babyAccept('join')"),true);sk("close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sd=downhillSession;sd.frame.contentWindow={postMessage:()=>{}};let sm=m=>handleDownhillMessage({source:sd.frame.contentWindow,origin:location.origin,data:m});sm({type:'sundance-run-ready'});sm({type:'sundance-run-start',runId:sd.id});sm({type:'sundance-run-segment',runId:sd.id,segmentId:'rollers'});sm({type:'sundance-baby-park',runId:sd.id,segmentId:'rollers',gate:true});");
assert.match(sk("dialogue.join(' ')"),/These tricks need a snowboard/);assert.ok(sk("responses.some(q=>q.label==='Continue Rollers')"));assert.equal(sk("babySession"),null);sk("responses.find(q=>q.label==='Continue Rollers').action()");assert.equal(sk("downhillSession.paused"),false);assert.ok(sk("crewIds().includes('aubin')"));assert.equal(sk("babyProgress().done"),false);assert.equal(sk("downhillProgress.learned.includes('quadcork1800grab')"),false);
console.log('PASS skis: Aubin explicitly defers both snowboard lessons, no unlock, Rollers resumes and Aubin remains a companion.');

// Decline first lesson, invite Aubin just to ride, then accept the actual lesson at Creekside without dismissing her.
cache.clear();const w=boot().run;
w("gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;enter('cafe',190,90);close()");
w("aubinTalk();responses.find(x=>x.label==='Ride together').action();responses.find(x=>x.label==='Maybe later.').action()");
w("close();aubinTalk();responses.find(x=>x.label==='Ride together').action();close()");
assert.equal(w('babyProgress().accepted'),false);assert.ok(w("crewIds().includes('aubin')"));
w("enter('raySummit',212,152);close()");assert.equal(w('babyAubinOffer()'),false);assert.equal(w("babyAccept('join')"),false);
w("enter('cafe',190,90);close();aubinTalk()");
assert.ok(w("responses.some(x=>x.label==='Stop riding together')"));w("responses.find(q=>q.label==='Talk').action()");assert.ok(w("responses.some(x=>x.label==='Teach Aubin a bunny hop')"));
w("responses.find(x=>x.label==='Teach Aubin a bunny hop').action();responses.find(x=>x.label==='Let’s go to the Baby Park.').action();responses.find(x=>x.label==='Let’s go').action()");
assert.equal(w('babyProgress().accepted'),true);assert.equal(w('area'),'cafe');assert.equal(w('babySession'),null);
assert.equal(w("crewRoster().filter(x=>x==='aubin').length"),1);assert.ok(!w("babyAubinOptions().some(x=>x.label==='Do a run with Aubin')"));
console.log('PASS decline then ordinary ride then explicit lesson at Creekside without dismissal, no teleport, no double follower or lesson invite.');
