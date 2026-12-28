const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

function choose(label){assert.ok(run("responses.some(x=>x.label==="+JSON.stringify(label)+")"),label);run("cursor=responses.findIndex(x=>x.label==="+JSON.stringify(label)+");select()")}
run("gotReady=true;saveFlag('sundance-v10-ready');equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('ticketApproach',64,350);close()");
run('ticket()');assert.deepEqual(JSON.parse(run('JSON.stringify(responses.map(x=>x.label))')),['Ask about passes','I’m a staff member.','Ask for directions']);choose('Ask about passes');assert.equal(run('dialogue[0]'),'Blake: How much is a pass?');run('select()');choose('Are you kidding me?');run('select()');choose('But I’m staff');assert.equal(run('staffSent'),true);assert.equal(run('hasPass'),false);assert.equal(run('validPass()'),false);assert.match(run('dialogue[0]'),/Ski School/);run('select()');
assert.ok(run("knownQuests().some(q=>q.title==='Report to Ski School'&&q.status==='Active')"));
run("enter('schoolApproach',24,192);instructorGreeting()");assert.equal(run('reportDone'),true);assert.equal(run('coins'),1);assert.equal(run('lessonKnown'),true);assert.equal(run('pendingKelly'),0);assert.equal(run('hasPass'),false);
assert.ok(run("knownQuests().some(q=>q.title==='Teach One Lesson'&&q.status==='Active')"));
run("close();instructorGreeting();close()");assert.equal(run('coins'),1);assert.equal(run('ridingCheck()'),false);
run("close();enter('schoolApproach',577,135);launchClinic('ollie')");assert.equal(run('downhillSession?.clinic'),'ollie');run('leaveDownhill();close()');assert.equal(run('hasPass'),false);
run("close();enter('lockerYurt',118,62);lockerUnlocked=true;lockerTake('pants');lockerTake('skis');lockerTake('photo')");assert.equal(run('pantsOwned&&skisOwned'),true);assert.equal(run("!!foundItems['aubin-polaroid']"),true);assert.equal(run("!!foundItems['family-photo']"),false);
assert.ok(run("inventory().some(x=>x.id==='skis'&&x.name==='Loaner Skis')"));
run("toggleGear(ownedGear().find(it=>it.id==='pants'));close();enter('schoolApproach',121,144);teach();close()");
assert.equal(run('lessonEligibility("snowboard")'),true);assert.equal(run('hasPass'),false);assert.equal(run('ridingCheck()'),false);run("close();equipped.boots=false");assert.equal(run('lessonEligibility("snowboard")'),false);run("equipped.boots=true;close();beginLesson('snowboard',1);advanceTravel(performance.now()+300)");
assert.ok(run('activeLesson'));run("setHeld('test','d')");for(let i=0;i<100;i++)frame();run("release('test')");
for(let i=0;i<2500&&!run('activeLesson?.finishing');i++)frame();
assert.equal(run('lessonDone'),true);assert.equal(run('hasPass'),false);assert.ok(run("knownQuests().some(q=>q.title==='Teach One Lesson'&&q.status==='Active')"));for(let i=0;i<500&&run("area==='bunnyLesson'||area==='bunnyLong'||pendingTravel");i++)frame();
run("instructorGreeting()"); // loaner reminder may precede other dialogue for legacy state
assert.equal(run('hasPass'),true);assert.ok(run("inventory().some(it=>it.id==='pass')"));assert.ok(run("knownQuests().some(q=>q.title==='Teach One Lesson'&&q.status==='Completed')"));assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).lessonDone"),true);
run("close();instructorGreeting()");assert.equal(run('hasPass'),true);assert.equal(run("inventory().filter(it=>it.id==='pass').length"),1);
console.log('PASS ticket choices, staff referral, check-in once, lesson before pass, real downhill lesson finish, delayed Season Pass once, no-boot gate, locker pickups');
run("close();enter('schoolApproach',121,144);equipped.pants=true;useGear(ownedGear().find(it=>it.id==='pants'))");assert.match(run('dialogue[0]'),/icicles/);assert.equal(run('equipped.pants'),true);run("close();useGear(ownedGear().find(it=>it.id==='board'))");assert.match(run('dialogue[0]'),/Can’t swap gear here/);assert.equal(run('equipped.board'),true);
run("close();enter('lockerYurt',118,62);searchSpot('wetBoot','Empty')");assert.equal(run("lostFindCount('found-loose-glove')"),1);run("close();searchSpot('wetBoot','Empty')");assert.equal(run("lostFindCount('found-loose-glove')"),1);
run("close();enter('rentals',128,120);coins=0;commitSell(ownedGear().find(it=>it.id==='skis'))");assert.equal(run('coins'),-2);assert.equal(run('loanerOwed'),0);assert.match(run('dialogue[0]'),/last year/);assert.equal(run("ownedGear().some(it=>it.id==='skis')"),false);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,-2);
run("close();coins=20;purchased.pocket_wax=false;openTuneWork('wax')");assert.match(run('dialogue[0]'),/wax/);run("close();purchased.pocket_wax=true;openTuneWork('wax')");for(let i=0;i<4;i++)run('performTuneWork()');assert.equal(run('waxArmed'),true);assert.equal(run('!!purchased.pocket_wax'),false);assert.equal(run('coins'),20);
console.log('PASS location-based gear rules, loot once, old rental sale fine, wax must be owned and used at bench');
run("close();bagSeen=null;bagDirty=true;renderNotice(1000);notices.length=0;activeNotice=null;queueNotice('New Quest: Getting the Gang Together','','star');renderNotice(performance.now())");assert.match(uiElements.get('.pickup-toast').innerHTML,/Gather the gang/);assert.doesNotMatch(uiElements.get('.pickup-toast').innerHTML,/New Quest/);assert.match(run('noticeHTML(activeNotice,true)'),/New Quest/);assert.ok(run('noticeUntil')>=now+4500);run("setHeld('a','a');release('a')");assert.match(run('activeNotice.title'),/Getting the Gang Together/);assert.equal(run('screen'),'world');
run("activeNotice=null;queueNotice('New Quest: Teach One Lesson','','pass');renderNotice(performance.now());setHeld('b','b');release('b')");assert.match(run('activeNotice.title'),/Teach One Lesson/);assert.equal(run('screen'),'world');
run("close();screen='bag';bagCategory=0;cursor=0;render()");assert.equal((overlay.innerHTML.match(/data-pocket=/g)||[]).length,6);overlay.onclick({target:{closest:s=>s==='[data-pocket]'?{dataset:{pocket:'4'}}:null}});assert.equal(run('bagCategory'),4);
console.log('PASS compact passive quest banners and B boost, no accidental talk, six tappable Bag pockets');
