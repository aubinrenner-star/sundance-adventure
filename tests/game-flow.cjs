const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map(),visibilityHandlers=[];
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:(k,fn)=>{if(k==='visibilitychange')visibilityHandlers.push(fn)}};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}
assert.equal(run('screen'),'dress');assert.equal(run('inventory().length'),8);assert.equal(run('Object.values(equipped).some(Boolean)'),false);assert.equal(run('hasBrochure'),false);
run('renderOverlay()');assert.match(overlay.innerHTML,/role="button" aria-label="Hit the Slopes" class="dress-done">　Hit the Slopes/);
run('cursor=dressItems().length;renderOverlay()');assert.match(overlay.innerHTML,/class="dress-done selected">▶ Hit the Slopes/);
run('cursor=0;renderOverlay()');
run("select();select()");assert.equal(run('equipped.jacket'),true);
run("cursor=dressItems().findIndex(i=>i.id==='blackpants');select()");assert.equal(run('dressPick'),0);run("select()");assert.equal(run('equipped.blackpants'),true);assert.equal(run('equipped.pants'),false);
for(const id of ["gloves","board","boots","bindings"])run("cursor=dressItems().findIndex(i=>i.id==="+JSON.stringify(id)+");select();select()");run("back()");assert.equal(run('screen'),'world');assert.equal(run('area'),'ticketApproach');assert.equal(run('player.x'),234);
for(let [key,x,y,axis,sign] of [['u',60,15,'y',-1],['d',60,105,'y',1],['l',15,60,'x',-1],['r',105,60,'x',1]]){
 run('close();player.x=180;player.y=192;clear()');
 let start=run('player.'+axis);nav.onpointerdown(event(x,y));let tapped=run('player.'+axis);assert.equal(Math.sign(tapped-start),sign,key+' tap');
 nav.onpointerup(event(x,y));let stopped=run('player.'+axis);for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),stopped,key+' tap release');
 nav.onpointerdown(event(x,y));let heldStart=run('player.'+axis);for(let i=0;i<8;i++)frame();let heldEnd=run('player.'+axis);assert.equal(Math.sign(heldEnd-heldStart),sign,key+' hold');assert.ok(Math.abs(heldEnd-heldStart)>5,key+' hold distance');
 nav.onpointerup(event(x,y));for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),heldEnd,key+' hold release');
}
run('close();player.x=180;player.y=192');nav.onpointerdown(event(105,60));frame();nav.onpointercancel(event(105,60));let pos=run('player.x');frame();assert.equal(run('player.x'),pos);

// Walk using collision-aware BFS, then interact via the same select() as A.
function walkTo(type){
 if(type==='cafe'){walkToPoint(103,310);run("player.facing='u';select()");assert.equal(run('area'),'cafe');return}
 const target=run('entities.find(e=>e.type==='+JSON.stringify(type)+')');assert.ok(target,type);
 const path=run(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i],e=nearestAt(x,y);if(e&&e.type===${JSON.stringify(type)}){end=[x,y];break}
 for(let [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)&&!(area==='schoolApproach'&&dx<0&&entities.some(e=>['yurt','lockerYurt'].includes(e.type)&&x>=e.x-8&&x<=e.x+6&&y>=e.y-16&&y<=e.y+12))){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse();
 function nearestAt(x,y){return entities.map(e=>({e,d:Math.hypot(e.x-x,e.y-y)})).filter(o=>o.d<=21).sort((a,b)=>a.d-b.d)[0]?.e}})()`);
 assert.ok(path,'reachable '+type+' in '+run('area'));
 for(let [x,y] of path)run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y)/(isMountainHub()&&area!=="mandan"&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1))');
 assert.equal(run('nearest()?.type'),type);run('select()');
}

function travel(side,to){
 let before=run('area');
 const link=run('links[area]['+JSON.stringify(side)+']');assert.equal(link.to,to);side=link.side||side;
 const horizontal=side==='left'||side==='right';
 // Use BFS to find a clear route to a point just inside the portal.
 const dest=run('({x:'+ (horizontal?side==='left'?'20':'scenes[area].w-20':link.at)+',y:'+(horizontal?link.at:side==='up'?'26':'scenes[area].h-15')+'})');
 const path=run(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.abs(x-${dest.x})<=2&&Math.abs(y-${dest.y})<=2){end=[x,y];break}
 for(let [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)&&!(area==='schoolApproach'&&dx<0&&entities.some(e=>['yurt','lockerYurt'].includes(e.type)&&x>=e.x-8&&x<=e.x+6&&y>=e.y-16&&y<=e.y+12))){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);
 assert.ok(path,'reachable portal '+before+' '+side);
 for(let [x,y] of path)run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))');
 let dir={left:'[-1,0]',right:'[1,0]',up:'[0,-1]',down:'[0,1]'}[side];run('for(let i=0;i<15&&area==='+JSON.stringify(before)+';i++)move(...'+dir+',2)');
 run('advanceTravel(performance.now()+300)');assert.equal(run('area'),to);
}
run("enter('ticketApproach',234,160)");assert.equal(run('knownQuests().length'),0);
walkTo('ticket');assert.equal(run('hasPass'),false);assert.equal(run('knownQuests().length'),0);
if(run("screen==='dialog'"))run('select()');
run('cursor=0;select();select();cursor=0;select();select();cursor=0;select()');assert.match(run('dialogue[0]'),/enough coins/);assert.equal(run('coins'),0);assert.equal(run('validPass()'),false);
run('close();coins=100;ticket();cursor=0;select();select();cursor=1;select();select();cursor=0;select();select()');assert.equal(run('coins'),0);assert.equal(run('validPass()'),true);assert.equal(run('hasPass'),false);
run('dayPassDay=0;close();staffPickup();cursor=1;select()');assert.equal(run('staffSent'),true);assert.equal(run('hasPass'),false);assert.equal(run('knownQuests()[0].title'),'Report to Ski School');
 // Remaining old world/transport regressions exercise an existing legacy staff-pass save. Fresh lesson gate tested in batch-ab-host.
run("hasPass=true;saveFlag('sundance-v10-pass');saveProgress();close()");
walkTo('board');run('select()');assert.equal(run('screen'),'map');assert.equal(run('hasBrochure'),false);let boardMarker=run('currentMapMarker()').join(',');for(let i=0;i<4;i++){run('mapRegion='+i+';select()');assert.equal(run('mapMode'),'detail');assert.ok(run('mapLabels().length')>0);run('select();back()');assert.equal(run('mapMode'),'overview');assert.equal(run('mapRegion'),i)}run('back()');assert.equal(run('screen'),'choice');run('cursor=2;select()');assert.equal(run('hasBrochure'),false);walkTo('board');run('cursor=1;select();select();close()');assert.equal(run('hasBrochure'),true);walkTo('board');run('cursor=1;select();close()');
function mapFromBag(){run("screen='bag';bagCategory=categories.indexOf('Items');cursor=bagItems().findIndex(i=>i.id==='map');select()");assert.equal(run('screen'),'item');run('cursor=0;select()');assert.equal(run('screen'),'map');return run('currentMapMarker()').join(',')}
let baseMarker=mapFromBag();run('select();back();back()');assert.equal(run('screen'),'bag');assert.equal(run('bagItems()[cursor].id'),'map');run('close()');
for(let id of ['car1','car1','car3']){run("inspectCar(entities.find(e=>e.id==='"+id+"'));close()")}assert.equal(run('coins'),2);
// Ordinary cars auto-collect once on inspection. They no longer offer a search or bag confirmation.
run("talk(entities.find(e=>e.id==='car2'))");assert.equal(run('foundItems.pole'),true);assert.equal(run('responses.length'),0);
const poleCount=run("lostFindCount('pole')");assert.equal(poleCount,1);
run("close();talk(entities.find(e=>e.id==='car2'))");assert.equal(run("lostFindCount('pole')"),poleCount);assert.equal(run('responses.length'),0);
run("close();talk(entities.find(e=>e.id==='car4'))");assert.equal(run('foundItems.mitten'),true);assert.equal(run('responses.length'),0);
run("close();talk(entities.find(e=>e.type==='sunDollar'))");assert.equal(run('responses.length'),2);assert.equal(run('!!foundItems.sundollar'),false);run('select()');assert.equal(run('foundItems.mitten&&foundItems.sundollar'),true);assert.match(run('dialogue[0]'),/working hard at Sundance/);run('select();select();select()');assert.equal(run('sunTutorialSeen'),true);assert.equal(run('coins'),2);assert.equal(run('Object.keys(carChecked).length'),4);
run('ticket();cursor=1;select();back()');assert.equal(run('responses[1].label'),'Buddy Pass 50');assert.equal(run('responses[1].coin'),true);run('cursor=1;select();select()');assert.match(run('dialogue[0]'),/enough coins/);run('select();cursor=3;select()');assert.equal(run('coins'),2);
run('coins=52;ticket();cursor=1;select();select();select()');assert.equal(run('coins'),2);assert.equal(run('buddyPassCount'),1);assert.ok(run("inventory().some(x=>x.id==='buddy')"));

// Navigate to each real approved piece and door. Return route saves all items.
run("enter('ticketApproach',234,160);player.facing='r';select();select()");assert.equal(run('screen'),'dress');assert.equal(run('coins'),2);assert.equal(run('hasPass'),true);assert.equal(run('hasBrochure'),true);assert.equal(run('equipped.board'),true);run('back()');
travel('up','schoolApproach');assert.equal(run('player.x'),24);assert.equal(run('knownQuests()[0].status'),'Active');assert.equal(run('down("r")'),false);run('move(0,0,0)');assert.equal(run('area'),'schoolApproach');travel('left','ticketApproach');assert.equal(run('hasPass&&hasBrochure&&foundItems.sundollar'),true);assert.equal(run('coins'),2);travel('up','schoolApproach');
for(let t of ['cafe','yurt']){run("var e=entities.find(e=>e.type==='"+t+"');player.x=e.x+"+(t==='cafe'?0:12)+";player.y=e.y+"+(t==='cafe'?12:0)+";move("+(t==='cafe'?'0,-1':'-1,0')+",20)");assert.equal(run('area'),t);run('move(0,-1,8)');assert.equal(run('area'),t);run('move(0,1,45)');assert.equal(run('area'),'schoolApproach');}
walkTo('cafe');assert.equal(run('area'),'cafe');walkTo('stairs');assert.equal(run('area'),'rentals');walkTo('changing');assert.equal(run('screen'),'dress');run('back()');assert.equal(run('area'),'rentals');
walkTo('rentalStaff');run('close()');walkTo('exit');assert.equal(run('area'),'cafe');walkTo('exit');assert.equal(run('area'),'schoolApproach');
walkTo('kelly');assert.equal(run('coins'),3);assert.equal(run('reportDone'),true);assert.equal(run('pendingKelly'),0);assert.match(run('dialogue[0]'),/Welcome back|Hey/);run('close()');
walkTo('kelly');run('select();close()');assert.equal(run('pantsLearned'),true);
walkTo('lockerYurt');walkTo('locker');run('select()');assert.equal(run('pantsOwned'),false);run("close();lockerUnlocked=true;lockerTake('pants');lockerTake('skis');lockerTake('photo');close()");assert.equal(run('pantsOwned'),true);assert.equal(run('equipped.pants'),false);
run("openWardrobe();cursor=dressItems().findIndex(i=>i.id==='pants');select();select();back()");assert.equal(run('equipped.pants'),true);assert.equal(run('equipped.blackpants'),false);
walkTo('otherLocker');run('select()');assert.equal(run('foundItems.yurtDollar'),true);assert.equal(run('coins'),3);walkTo('exit');walkTo('yurt');walkTo('roster');run('close()');walkTo('warmKid');assert.equal(run('responses.length'),2);run('select()');assert.match(run('dialogue[0]'),/marshmallows/);run('select()');walkTo('warmKid');run('cursor=1;select()');assert.match(run('dialogue[0]'),/squishy/);run('select()');walkTo('warmKid');run('back()');assert.equal(run('cocoaState'),0);walkTo('yurtMom');run('back();select()');assert.equal(run('cocoaState'),0);
walkTo('exit');walkTo('kelly');for(let i=0;i<12&&!/grab a student/.test(run('dialogue.join(" ")'));i++)run('select()');assert.match(run('dialogue.join(" ")'),/grab a student/);assert.equal(run('lessonKnown'),true);assert.equal(run('lessonCleared'),true);run('close()');
function walkToPoint(x,y){let path=run(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.abs(x-${x})<=2&&Math.abs(y-${y})<=2){end=[x,y];break}for(let [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)&&!(area==='schoolApproach'&&dx<0&&entities.some(e=>['yurt','lockerYurt'].includes(e.type)&&x>=e.x-8&&x<=e.x+6&&y>=e.y-16&&y<=e.y+12))){seen.set(k,[x,y]);q.push([a,b])}}}if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);assert.ok(path,'reachable '+x+','+y);for(let [x,y] of path)run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))')}
walkToPoint(121,73);assert.equal(run("nearest().sport"),'ski');run('select()');assert.match(run('dialogue[0]'),/try snowboarding/);run('close()');
walkToPoint(121,139);assert.equal(run("nearest().sport"),'snowboard');run('select()');assert.equal(run('responses[0].label'),'One-on-one');run('cursor=1;select();back();cursor=0;select();back();cursor=0;select();select()');assert.equal(run('coins'),3);run('advanceTravel(performance.now()+300)');assert.equal(run('area'),'bunnyLesson');assert.equal(run('activeLesson.n'),1);
run('lessonHud()');assert.equal(uiElements.get('.lesson-hud').classList.contains('staging'),true);
function runFrames(n){for(let i=0;i<n;i++)frame()}
function rideLesson(group=false){
 let initial=run('player.y');runFrames(30);assert.equal(run('player.y'),initial,'wait for input');
 run("setHeld('test','r')");runFrames(12);run("release('test')");assert.ok(run('player.x')>80);
 if(group){for(let i=0;i<360&&!run('activeLesson.kids.some(k=>k.behind)');i++)frame();assert.ok(run('activeLesson.kids.some(k=>k.behind)'),'kid stops');
  let stuck=run('activeLesson.kids.find(k=>k.behind).y');runFrames(40);assert.equal(run('activeLesson.kids.find(k=>k.behind).y'),stuck,'kid waits');
  run("setHeld('test','u')");for(let i=0;i<450&&!run('activeLesson.kids.some(k=>k.behind&&Math.hypot(k.x-player.x,k.y-player.y)<21)');i++)frame();run("release('test');select()");assert.ok(run('activeLesson.cue.includes("got you")'),'manual rejoin');
  run("setHeld('test','d')");runFrames(30);run("release('test')");
 }
 let falls=run('activeLesson.falls');
 for(let i=0;i<1800&&!run('activeLesson.finishing');i++){if(run('activeLesson.kids.some(k=>k.behind)')){run("setHeld('test','u')");for(let j=0;j<400&&!run('activeLesson.kids.some(k=>k.behind&&Math.hypot(k.x-player.x,k.y-player.y)<21)');j++)frame();run("release('test');select()");}frame()}
 assert.equal(run('activeLesson.finishing'),true);assert.equal(uiElements.get('.confetti').hidden,false);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).lessonDone,true);assert.ok(run("scenes[area].signs.find(z=>z.text==='FINISH').y-5 > player.y"));
 for(const key of ['m','a','b','u','m'])run("setHeld('rapid','"+key+"');release('rapid')");
 assert.equal(run("screen"),'world');assert.equal(run('activeLesson.finishing'),true);
 let committedPay=run('coins'),pay=run('activeLesson.result.pay');for(let i=0;i<500&&run("area==='bunnyLesson'||area==='bunnyLong'||pendingTravel");i++)frame();assert.equal(run('area'),'schoolApproach');for(let i=0;i<200&&!uiElements.get('.confetti').hidden;i++)frame();assert.equal(uiElements.get('.confetti').hidden,true);assert.equal(run('coins'),committedPay);return {falls,pay}}
assert.equal(run('activeLesson.plan.gates.length'),2);assert.equal(run('activeLesson.level'),0);let beforeExit=run('coins');
run("back();advanceTravel(performance.now()+300)");
assert.equal(run('area'),'schoolApproach');
assert.equal(run('activeLesson'),null);
assert.equal(run('coins'),beforeExit);
assert.equal(run('studentsUsed.snowboard'),0);
assert.equal(run('lessonCount'),0);
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'schoolApproach');
run("beginLesson('snowboard',1);advanceTravel(performance.now()+300)");
let solo=rideLesson();assert.equal(run('lessonDone'),true);assert.equal(run('lessonCount'),1);let firstPay=run('coins');assert.ok(firstPay>=4&&firstPay<=5);assert.equal(run('studentsUsed.snowboard'),1);
assert.equal(run('knownQuests().filter(q=>q.title==="Teach One Lesson"&&q.status==="Completed").length'),1);
walkTo('kelly');assert.match(run('dialogue.join(" ")'),/pass|Blake|student/i);run('cursor=0;select();close()');
walkToPoint(121,139);run('select()');assert.ok(!run("responses.some(q=>q.label.includes('Group lesson'))"),'no partial groups after a solo lesson');run('close()');
walkTo('kelly');run('close();updateStudentReturns(Date.now()+31000)');assert.equal(run('studentsUsed.snowboard'),0,'normal returning student restores full group');
walkToPoint(121,139);run('select()');assert.equal(run('responses[1].label'),'Group lesson (4)');run('cursor=1;select()');assert.match(run('dialogue.join(" ")'),/Earn 4 coins/);run('select();advanceTravel(performance.now()+300)');assert.equal(run('activeLesson.n'),4);assert.equal(run('coins'),firstPay);
assert.equal(run('activeLesson.level'),0);assert.equal(run('activeLesson.plan.gates.length'),2);let group=rideLesson();assert.equal(group.pay,4);assert.equal(group.falls,0);assert.equal(run('lessonPayout(4,23,25,100)'),6);assert.equal(run('lessonPayout(4,23,25,0)'),0);assert.equal(run('lessonPayout(3,1,3,6)'),2);assert.equal(run('lessonPayout(4,0,2,0)'),4);assert.deepEqual(JSON.parse(cache.get('sundance-v10-progress')).lessonProgress,{solo:1,group:1});assert.equal(run('lessonPlan(1).gates.length'),3);assert.ok(run('lessonPlan(1).gates[0][0]!==lessonPlan(1).gates[1][0]'));assert.ok(run('lessonPlan(2).end>lessonPlan(1).end'));assert.ok(run('lessonPlan(2).gates[0][2]<lessonPlan(1).gates[0][2]'));assert.equal(run('lessonCount'),2);assert.equal(run('coins'),firstPay+group.pay);assert.equal(run('studentsUsed.snowboard'),4);assert.equal(run('knownQuests().filter(q=>q.title!==OLD_RENTAL_QUEST).length'),2);assert.ok(run('[...notices,activeNotice].filter(Boolean).filter(x=>x.title==="Quest Completed: Teach One Lesson").length')<=1);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).lessonDone,true);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,firstPay+group.pay);
console.log('PASS solo and group lesson, fall/catch-up, automatic finish and atomic payouts',solo,group);
run("studentsUsed.snowboard=0;beginLesson('snowboard',4);advanceTravel(performance.now()+300)");
assert.equal(run('activeLesson.level'),1);assert.equal(run("area"),'bunnyLong');
let repeat=rideLesson(true);assert.ok(repeat.falls>0);assert.ok(repeat.pay>=0&&repeat.pay<=9);
assert.deepEqual(JSON.parse(cache.get('sundance-v10-progress')).lessonProgress,{solo:1,group:2});
let finalCoins=run('coins');
run("screen='quests';questView=0;cursor=0");assert.equal(run('groupedQuests().length'),1);run("change('r')");assert.equal(run('groupedQuests().length'),2);run("cursor=1;select()");assert.equal(run('screen'),'questDetail');run('back()');assert.equal(run('cursor'),1);run('close()');
travel('eastVillage','landmarks');for(let dest of ['owl','deli','gift']){if(dest==='owl')run('foundItems.owlIdShown=true');walkTo(dest);run('close()');assert.equal(run('area'),dest+'Interior');run('move(0,1,30)');assert.equal(run('area'),'landmarks')}travel('left','schoolApproach');
assert.equal(run('links.schoolApproach.up'),undefined);run("enter('rayBase',24,132)");run("toggleGear(starterItems[1])");assert.equal(run('equipped.pants'),false);
walkTo('lift');assert.doesNotMatch(run('dialogue.join(" ")'),/bike helmet/i);run('back()');run("toggleGear(starterItems[6])");walkTo('lift');assert.match(run('dialogue.join(" ")'),/snowboard/);run('close();toggleGear(starterItems[6])');
run("screen='bag';bagCategory=categories.indexOf('Accessories');cursor=bagItems().findIndex(x=>x.id==='helmet');select();select();back();back();close()");assert.equal(run('equipped.helmet'),true);
walkTo('lift');assert.match(run('dialogue.join(" ")'),/Is that a bike helmet/);run('back()');walkTo('lift');assert.doesNotMatch(run('dialogue.join(" ")'),/bike helmet/i);run('back()');
run("screen='bag';bagCategory=3;cursor=bagItems().findIndex(x=>x.id==='bindings');select();select()");assert.equal(run('equipped.bindings'),true);assert.match(run('dialogue[0]'),/Can’t swap gear here/);run("close();enter('lockerYurt',118,62);toggleGear(ownedGear().find(it=>it.id==='bindings'));enter('rayBase',24,132);close()");assert.equal(run('equipped.bindings'),false);
walkTo('lift');assert.match(run('dialogue.join(" ")'),/bindings/);run('close()');walkTo('practice');assert.match(run('dialogue.join(" ")'),/bindings/);run('close()');
run("toggleGear(starterItems[8])");walkTo('practice');run('select();close()');assert.equal(run('area'),'run');walkTo('finish');assert.match(run('dialogue[0]'),/Practice lap complete/);run('close()');
walkTo('lift');let liftLocation=mapFromBag();assert.notEqual(liftLocation,baseMarker);run('back();close()');walkTo('lift');run('select();close()');assert.equal(run('area'),'chair');let chairMarker=mapFromBag();assert.notEqual(chairMarker,liftLocation);run('back();close();select()');assert.equal(run('chairPhase'),'midway');assert.equal(run('responses[0].label'),'Get off here');run('select()');assert.equal(run('area'),'midway');let midwayMarker=mapFromBag();assert.notEqual(midwayMarker,chairMarker);run('back();close();exitBuilding();close()');
travel('left','schoolApproach');travel('left','ticketApproach');assert.equal(run('coins'),finalCoins);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,finalCoins);
console.log('PASS v11: approved village, map zoom/caller/marker, students, café, categories and exclusive pants; touch controls; no spawn quest; day pass low funds and purchase; staff check-in and one-time reward; completed quests; parking coins; reversible paths and walk-through doors; wardrobe return, map, rentals, lift and lesson gates.');
// Cocoa quest: two distinct kid replies were tested above; item use is contextual and one-time.
const cocoaSunBefore=run('sunTotal()');
travel('up','schoolApproach');walkTo('yurt');walkTo('yurtMom');run('select();select()');assert.equal(run('cocoaState'),1);
walkTo('warmKid');assert.equal(run('dialogue[0]'),'Kid: Hello!');assert.match(run('dialogue.join(" ")'),/toes/);run('select()');walkTo('exit');travel('eastVillage','landmarks');walkTo('gift');walkTo('giftStaff');assert.ok(!run("responses.some(x=>/cocoa/i.test(x.label))"));run("responses.find(x=>x.label==='View store items').action();cursor=browseList().findIndex(i=>i.id==='cocoa');select();select()");assert.match(run('responses[0].label'),/3 coins/);run('select();select()');assert.equal(run('cocoaState'),1);assert.equal(run('food.cocoa'),1);run('leaveGift()');
run("screen='bag';bagCategory=categories.indexOf('Items');cursor=bagItems().findIndex(i=>i.id==='cocoa');select();select()");assert.equal(run('cocoaState'),1);assert.equal(run('screen'),'item');run('close()');
travel('left','schoolApproach');walkTo('yurt');walkTo('warmKid');assert.equal(run('dialogue[0]'),'Kid: Hello!');assert.match(run('dialogue.join(" ")'),/found it/);run('select()');walkTo('yurtMom');assert.equal(run('responses[0].label'),'Talk');assert.equal(run('responses[1].label'),'Use item');run('select()');assert.match(run('dialogue[0]'),/hand it here/);run('select()');
run("screen='bag';bagCategory=categories.indexOf('Items');cursor=bagItems().findIndex(i=>i.id==='cocoa');select();select();back()");assert.equal(run('cocoaState'),1);assert.equal(run('screen'),'item');run('select();select();select()');assert.equal(run('cocoaState'),3);assert.equal(run('sunTotal()'),cocoaSunBefore+1);assert.equal(run('foundItems.cocoaQuestDollar'),true);assert.equal(run('coins'),finalCoins-3);run('cursor=responses.findIndex(x=>x.label==="No, thanks.");select();select()');
walkTo('warmKid');assert.equal(run('dialogue[0]'),'Kid: Hello!');assert.match(run('dialogue.join(" ")'),/marshmallows/);run('select()');walkTo('yurtMom');for(let j=0;j<6;j++){assert.equal(run('screen'),'choice');assert.ok(run('dialogue').includes(run('dialogueText("yurtMomOffer.story.line.'+(j+1)+'")')));assert.deepEqual(Array.from(run('responses.map(x=>x.label)')),j===0||j===5?['Uh-huh.','Sure.','No, thanks.']:['Uh-huh.','Sure.']);assert.equal(run('cocoaStory'),false);run('cursor='+(j%2)+';select()')}assert.equal(run('cocoaStory'),true);walkTo('yurtMom');assert.match(run('dialogue.join(" ")'),/Stay warm/);run('select();close()');assert.equal(run('coins'),finalCoins-3);
run('openMenu();newGameFromMenu(false)');assert.equal(run('cursor'),0);assert.equal(run('responses.map(o=>o.label).join()'),'Start new game');run('back();back();saveLocation()');
let resumedContext=vm.createContext({document:{...document,addEventListener:noop},localStorage:((copy)=>({getItem:k=>copy.get(k)??null,setItem:(k,v)=>copy.set(k,v),removeItem:k=>copy.delete(k)}))(new Map(cache)),requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});vm.runInContext(source,resumedContext);const resume=s=>vm.runInContext(s,resumedContext);
assert.equal(resume('screen'),'world');assert.equal(resume('area'),'yurt');assert.equal(resume('player.x'),run('player.x'));assert.equal(resume('coins'),finalCoins-3);assert.equal(resume('pantsOwned'),true);assert.equal(resume('cocoaState'),3);assert.equal(resume('sunTotal()'),cocoaSunBefore+1);assert.equal(resume('lessonDone'),true);
console.log('PASS cocoa quest, no duplicate payouts, contextual item use, both kid replies, story, restart default, normal reload.');
// Creekside new slice: early book, precise transactions, stock and retained progress.
run('close()');walkTo('exit');travel('left','ticketApproach');
let bookCar=run("entities.find(e=>e.id==='car1')");for(let [x,y,f] of [[259,131,'d'],[259,164,'u'],[235,150,'r'],[282,150,'l']]){run("player.x="+x+";player.y="+y+";player.facing='"+f+"'");assert.equal(run('nearest()?.id'),'car1');run('select();close()')}
run("inspectCar(entities.find(e=>e.id==='car1'));select()");assert.equal(run('foundItems.book'),true);let beforeBook=run('coins');
travel('up','schoolApproach');walkTo('cafe');walkTo('aubin');run("responses.find(q=>q.label==='Talk')?.action();responses.find(q=>q.label==='Talk about your day').action();select();select()");assert.equal(run('responses[0].label'),'Already on top of it.');
const handInPages=['Thanks! Let me buy you a beer.','Oh no, I forgot my ID.','Here. Grab a beer if you want. I’ll pay.'];
run('select();if(screen==="bag")select()');assert.equal(run('screen'),'item');for(const page of handInPages){run('select()');assert.equal(run('dialogue[0]'),page)}run('select()');assert.equal(run('screen'),'world');
assert.equal(run('bookState'),2);assert.equal(run('coins'),beforeBook+10);assert.equal(run('foundItems.book'),false);assert.equal(run('food.beer'),undefined);
walkTo('aubin');
// First greet, then explicitly tell Aubin about the unfinished ID before the gag.
for(let i=0;i<30&&run("screen==='dialog'");i++)run('revealUntil=0;select()');
assert.equal(run('screen'),'choice');assert.equal(run('coins'),beforeBook+10);
run("responses.find(q=>q.label==='Talk')?.action();responses.find(q=>q.label==='About your ID').action()");assert.notEqual(run('screen'),'moon');
run("responses.find(q=>q.label==='Not yet').action()");assert.match(run('dialogue[0]'),/Blake: Not yet/);
for(let i=0;i<30&&run("screen==='dialog'");i++)run('revealUntil=0;select()');
assert.equal(run('screen'),'moon');run('aubinMoonEnd()');assert.equal(run('responses[0].label'),'What was that?');run('back()');
walkTo('aubin');assert.ok(run("dialogue.topicHubView==='topics'||responses.some(q=>q.label==='Talk')"));
run("responses.find(q=>q.label==='Talk')?.action();close()");assert.equal(run('coins'),beforeBook+10);
// Late 1984 route: accept, return empty-handed, then hand in after finding the book.
const lateCache=new Map(),lateContext=vm.createContext({document,localStorage:{getItem:k=>lateCache.get(k),setItem:(k,v)=>lateCache.set(k,v)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,lateContext);const late=s=>vm.runInContext(s,lateContext);
late("aubinTalk('topics');responses.find(q=>q.label==='Talk about your day').action();select();select()");assert.equal(late('responses[0].label'),'I’ll grab it');
late('select()');assert.equal(late('bookState'),1);assert.equal(late('coins'),0);
late("aubinTalk('topics');responses.find(q=>q.label==='About your book').action()");assert.equal(late('dialogue[0]'),'Aubin: Did you find my book?');assert.equal(late('dialogue[1]'),'Blake: Not yet.');assert.match(late('dialogue.at(-1)'),/I think it’s in the van/);late("for(let i=0;i<10&&screen==='dialog';i++)select()");assert.equal(late("foundItems['aubinNag-book']"),true);
late("close();enter('cafe',120,120);{const a=entities.find(e=>e.type==='aubin');player.x=a.x;player.y=a.y+14;player.facing='u'}foundItems.book=true;aubinTalk('topics');responses.find(q=>q.label==='Return her book').action()");assert.equal(late('responses[0].label'),'Already on top of it.');
late('select();if(screen==="bag")select()');assert.equal(late('screen'),'item');for(const page of handInPages){late('select()');assert.equal(late('dialogue[0]'),page)}late('select()');assert.equal(late('screen'),'world');
late("aubinTalk('topics')");assert.equal(late('bookState'),2);assert.equal(late('coins'),10);assert.equal(late('foundItems.book'),false);assert.equal(late('food.beer'),undefined);

walkTo('cafeStaff');run('select();cursor=1;select();select();select()');assert.equal(run('food.hotcocoa'),1);assert.equal(run('coins'),beforeBook+7);run('back();close()');
walkTo('stairs');assert.equal(run('area'),'rentals');walkTo('rentalStaff');run('coins=0;select();cursor=0;select();openBuy(null);cursor=0;select();cursor=0;select()');assert.equal(run('purchased.ski_helmet'),undefined);run('close()');
run('coins=30;openBrowse("buy");cursor=0;select();select();cursor=0;select()');assert.equal(run('purchased.ski_helmet'),true);assert.equal(run('coins'),15);assert.equal(run('equipped.ski_helmet'),false);
run('toggleGear(ownedGear().find(i=>i.id==="ski_helmet"));assertDummy=0');assert.equal(run('equipped.ski_helmet'),true);assert.equal(run('equipped.helmet'),false);assert.equal(run('sellList().some(x=>x.id==="ski_helmet")'),true);
run('toggleGear(ownedGear().find(i=>i.id==="ski_helmet"));openBrowse("sell");cursor=browseList().findIndex(i=>i.id==="ski_helmet");select();select();cursor=0;select()');assert.equal(run('coins'),22);assert.equal(run('purchased.ski_helmet'),undefined);
run('openBrowse("buy");cursor=browseList().findIndex(i=>i.id==="all_mountain_snowboard");select();select();cursor=1;select();cursor=responses.findIndex(x=>x.label.includes("The Bike Helmet"));select();cursor=0;select()');assert.equal(run('coins'),2);assert.equal(run('sold.helmet'),true);assert.equal(run('purchased.all_mountain_snowboard'),true);assert.equal(run('equipped.all_mountain_snowboard'),false);
run('close()');walkTo('exit');assert.equal(run('area'),'cafe');walkTo('exit');assert.equal(run('area'),'schoolApproach');walkTo('yurt');walkTo('warmKid');run('close()'); // already cocoa-complete; no duplicate gift
assert.equal(run('food.hotcocoa'),1);
console.log('PASS Creekside: car facing, 1984 turn-in once, food purchase, stock, insufficient balance, equip/sell, trade-in, return upstairs.');
// Only the explicit current New Game entry archives and starts clean; old demo links redirect.
const seeded=new Map(cache);seeded.set('sundance-v10-equipment','{"jacket":true,"pants":true,"bindings":true}');seeded.set('sundance-v10-ready','yes');seeded.set('sundance-v10-pass','yes');seeded.set('sundance-v10-trail-brochure','yes');let replaced=false;
const cleanContext=vm.createContext({document,localStorage:{getItem:k=>seeded.has(k)?seeded.get(k):null,setItem:(k,v)=>seeded.set(k,v),removeItem:k=>seeded.delete(k),get length(){return seeded.size},key:i=>[...seeded.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},history:{replaceState:()=>replaced=true},console});
const openingSource=source.replace('const explicitNewGame=false;','const explicitNewGame=true;');
vm.runInContext(openingSource,cleanContext);const fresh=s=>vm.runInContext(s,cleanContext);
assert.equal(fresh('screen'),'dress');assert.equal(fresh('Object.values(equipped).some(Boolean)'),false);assert.equal(fresh('coins'),0);assert.equal(fresh('inventory().length'),8);assert.equal(fresh('knownQuests().length'),0);assert.equal(fresh('hasBrochure'),false);assert.ok(replaced);assert.ok(JSON.parse(seeded.get('sundance-recovery-index-v1')).length);
console.log('PASS fresh-start URL clears populated save and returns to undressed Get Ready.');
// Build 14: all three wardrobe entry points preserve the originating position and save.
assert.equal(fresh('wardrobeOpening'),true);fresh('select();select();back()');assert.equal(fresh('area'),'ticketApproach');assert.equal(fresh('equipped.jacket'),true);
run('close()');walkTo('exit');walkTo('lockerYurt');walkTo('locker');assert.ok(!run("responses.some(x=>/Change outfit/.test(x.label))"));run('close()');walkTo('changing');let lockerLocation=run('JSON.stringify([area,player.x,player.y,player.facing,coins,bookState,lessonDone,inventory().map(i=>i.id)])');
assert.equal(run('screen'),'dress');assert.equal(run('wardrobeOpening'),false);run('back()');assert.equal(run('JSON.stringify([area,player.x,player.y,player.facing,coins,bookState,lessonDone,inventory().map(i=>i.id)])'),lockerLocation);
walkTo('exit');walkTo('cafe');walkTo('stairs');walkTo('changing');let shopLocation=run('JSON.stringify([area,player.x,player.y,player.facing,coins,bookState,lessonDone,inventory().map(i=>i.id)])');
assert.equal(run('screen'),'dress');assert.equal(run('wardrobeOpening'),false);run("cursor=dressItems().findIndex(i=>i.id==='jacket');select();select();back()");assert.equal(run('JSON.stringify([area,player.x,player.y,player.facing,coins,bookState,lessonDone,inventory().map(i=>i.id)])'),shopLocation);
assert.equal(run('equipped.jacket'),false);run('restoreLocation()');assert.equal(run('area'),'rentals');assert.equal(run('equipped.jacket'),false);
assert.deepEqual(Array.from(run("SundanceSprites.visible('s-idle',{jacket:true,board:true,bindings:true,skis:true,ski_poles:true})")),['base','ski-swap-jacket']);
assert.deepEqual(Array.from(run("SundanceSprites.visible('snowboard-glide',{board:true,bindings:true,skis:true,ski_poles:true,helmet:true})")),['yard-sale-special','base','k2-step-ins','bike-helmet']);
assert.deepEqual(Array.from(run("SundanceSprites.visible('ski-glide',{board:true,bindings:true,skis:true,ski_poles:true,ski_helmet:true})")),['staff-loaner-skis','ski-poles','base','ski-helmet']);
assert.equal(run('Object.keys(SundanceSprites.poses).length'),20);
console.log('PASS v14: startup, locker, shop Get Ready return and save integrity; mode-specific layer composition and 20 pose mapping.');

// The actual shop curtain can be reached beside and below the bench.
run("enter('rentals',108,224); close(); move(-1,0,66)");
assert.equal(run('player.x'),42);assert.equal(run('player.y'),224);
assert.equal(run('screen'),'world','walking along the bench is not an accidental entry');
run("move(0,-1,6)");assert.equal(run('screen'),'dress','push up into the curtain from the bench aisle');
run("back()");assert.equal(run('area'),'rentals');
run("enter('rentals',108,193); close(); move(-1,0,53)");
assert.equal(run('screen'),'dress','approach the curtain from the right');
run("back()");assert.equal(run('area'),'rentals');
// The visible bench and curtain remain solid; the open strips aren't.
assert.equal(run('valid(75,212)'),false);
assert.equal(run('valid(71,224)'),true);
run("enter('lockerYurt',104,135);close();move(-1,0,32);move(0,-1,87)");
assert.equal(Math.round(run('player.x')),72); assert.equal(Math.round(run('player.y')),48);
assert.equal(run('nearest().type'),'otherLocker');
console.log('PASS walking around both benches, both shop curtain approaches, and interaction at yurt lockers.');
// World display inspection uses A, rotates lines, and never spends coins.
run("enter('schoolApproach',144,93);player.facing='u';select()");
assert.match(run('dialogue[0]'),/Sick skis/);
run("close();select()");assert.match(run('dialogue[0]'),/groomer/);
run("enter('schoolApproach',144,159);player.facing='u';select()");
assert.match(run('dialogue[0]'),/board looks fun/);
run("enter('rentals',63,156);player.facing='u';purchased.splitboard=false;select()");
assert.match(run('dialogue[0]'),/splitboard! I wonder how much/);
let beforeInspectCoins=run('coins');
run("close();select()");assert.match(run('dialogue[0]'),/Cam would talk/);
assert.equal(run('coins'),beforeInspectCoins);
run("close();purchased.splitboard=true;select()");
assert.doesNotMatch(run('dialogue[0]'),/splitboard|Cam would/);
run("enter('rentals',38,82);player.facing='u';purchased.ski_helmet=false;purchased.riding_gloves=false;select()");
assert.match(run('dialogue[0]'),/actual ski helmet/);
run("close();select()");assert.match(run('dialogue[0]'),/Those look warm/);
run("enter('rentals',128,100);player.facing='u';select()");
if(run('screen')==='dialog'&&/Hey, Blake!|Shopkeeper: Hello!/.test(run('dialogue[0]')))run('select()');if(run('dialogue[0]').includes('underdressed'))run('select()');else if(run('dialogue[0]').includes('forgot your jacket'))run('select();select()');assert.match(run('dialogue.join(" ")'),/buying or selling/);
console.log('PASS rack and shelf A reactions, rotation, purchased stock, and counter priority.');

// Resell ordinary gear, including equipped jacket, uniform and lodge loaners; keep the unique flight helmet.
run("enter('rentals',128,100);close();pantsOwned=true;skisOwned=true;oldRentals=1;emergencyLoaned={};purchased.ski_helmet=true;sold={};toggleGear(ownedGear().find(it=>it.id==='jacket'));equipped.jacket=true");
const sellTypes=run("ownedGear().filter(it=>it.id!==FLIGHT_HELMET).every(it=>sellList().includes(it))");assert.equal(sellTypes,true);assert.ok(run("ownedGear().some(it=>it.id===FLIGHT_HELMET)&&!sellList().some(it=>it.id===FLIGHT_HELMET)"));
run("openBrowse('sell');cursor=browseList().findIndex(it=>it.id==='jacket');select();select()");
assert.match(run('dialogue[0]'),/unequipped/);
run("cursor=1;select()");assert.equal(run("equipped.jacket&&ownedGear().some(it=>it.id==='jacket')"),true);
const jacketStart=run('coins');
run("select();cursor=0;select()");
assert.equal(run("equipped.jacket||ownedGear().some(it=>it.id==='jacket')"),false);
assert.equal(run('coins'),jacketStart+2);
assert.equal(run("sellOffer(starterItems.find(it=>it.id==='jacket'))"),null);
run("openBrowse('buy');cursor=browseList().findIndex(it=>it.id==='jacket'&&it.buyback);select();select();cursor=0;select()");
assert.equal(run('coins'),jacketStart);
assert.equal(run("ownedGear().some(it=>it.id==='jacket')"),true);
run("wouldStrand=()=>false; const sellAllTest=ownedGear().filter(it=>it.id!==FLIGHT_HELMET); for(const it of sellAllTest){if(!commitSell(it)&&!sold[it.id])throw Error(it.id)}");
assert.deepEqual(Array.from(run('ownedGear().map(it=>it.id)')),Array.from(run('[FLIGHT_HELMET]')));
assert.equal(run('Object.values(equipped).some(Boolean)'),false);
assert.ok(run("buybackItems().some(it=>it.id==='pants') && !buybackItems().some(it=>it.id==='skis'||it.id==='loanerboots')"));
assert.equal(run("sellList().some(it=>['book','cocoa','pass'].includes(it.id))"),false);
console.log('PASS equipped sale confirmation, auto-unequip, all gear resale, and no-profit buyback.');

// A sheet-originated wording change actually propagates to a populated box.
const testLine='Sheet-edit test: a different splitboard line.';
const fromSheet=source.replace('Ooh, a splitboard! I wonder how much that is.',testLine);
assert.notEqual(fromSheet,source);
const wordingVM=vm.createContext({document,localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(fromSheet,wordingVM);
assert.equal(vm.runInContext("reactToGear('splitboard'); dialogue[0]",wordingVM),testLine);
assert.match(run("dialogueText('confirmTicket.line.2','Day Pass',100)"),/Day Pass.*100/);
console.log('PASS updated sheet wording reaches a real dialogue box, including live substitution.');

// Walk the approved exterior without teleporting onto the deck or into the clearing.
run("delete sold.jacket;delete sold.blackpants;equipped.jacket=true;equipped.blackpants=true;enter('schoolApproach',59,218);close();move(1,0,45)");
assert.equal(run('area'),'schoolApproach','passing on the village path is not an entry');
run("move(-1,0,45);move(0,1,32);move(1,0,26)");
assert.equal(run('area'),'schoolApproach','walking alongside the lodge stays outside');
run("move(0,1,12)");assert.equal(run('area'),'cafe','lodge north wall now enters Creekside');run('exitBuilding();move(0,1,5)');walkToPoint(103,310);run("move(0,-1,12)");assert.equal(run('area'),'cafe','visible south door also enters Creekside');
run("player.x=128;player.y=223;move(0,1,12)");
assert.equal(run('area'),'schoolApproach');assert.equal(run('valid(player.x,player.y)'),true);assert.equal(run('player.x'),103);assert.ok(run('player.y')>=309);
walkToPoint(272,221);walkToPoint(272,251);
for(const [dx,dy] of [[0,-21],[-20,-15],[-20,0],[-18,15],[0,20],[18,15],[20,0],[18,-12],[0,-21]])walkToPoint(272+dx,281+dy);
assert.equal(run('area'),'schoolApproach','full fire-pit loop remains outdoors');
assert.equal(run('valid(272,281)'),false,'fire itself remains solid');
walkToPoint(272,266);run("player.facing='d';select()");
assert.match(run('dialogue[0]'),/toasty/);run('close()');
walkTo('cam');assert.match(run('dialogue[0]'),/Come warm up/);
run("select();cursor=1;select()");assert.equal(run('!!purchased.avalanche_pack_kit'),false);
run("close();camFire();select();select();select()");assert.match(run('dialogue[0]'),/extra avalanche pack/);
run("select()");assert.equal(run('camPackClaimed&&purchased.avalanche_pack_kit'),true);assert.match(run('dialogue[0]'),/Come back when you’re ready/);
assert.equal(run("!!inventory().find(it=>it.id==='avalanche_pack_kit')"),true);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).camPackClaimed,true);
run("close();camFire();select();select();select()");assert.match(run('dialogue[0]'),/already got a pack.*Come back when you’re ready/);
run("delete purchased.avalanche_pack_kit; close();camFire();select();select();select()");assert.match(run('dialogue[0]'),/one spare/);
console.log('PASS path-facing entry, safe exit, full fire-pit loop, both interactions, and Cam’s one-time pack.');

// Sun Dollars are a separate balance. Pickup persists; spending never respawns it.
run("enter('schoolApproach',262,310);close();foundItems.sundollar=true;foundItems.yurtDollar=true;foundItems.fireDollar=false;delete foundItems.cocoaQuestDollar;sunSpent=0;sunGoods={deli_treat:1};food={}");
assert.equal(run('nearest()?.sunId'),'fireDollar');
run("select();select()");assert.equal(run('sunTotal()'),3);assert.notEqual(run('nearest()?.sunId'),'fireDollar');
const sunCoins=run('coins');
run("selected='sundollar';screen='item';select();renderOverlay()");
assert.equal(run('screen'),'sunCard');assert.match(overlay.innerHTML,/Quantity: 3/);assert.match(overlay.innerHTML,/7 = Day Pass/);run('back()');assert.equal(run('screen'),'item');
run("enter('landmarks',228,133);close();select();move(0,-1,100);select();cursor=1;select();select()");assert.equal(run('sunTotal()'),3);
run("cursor=1;select()");assert.equal(run('sunTotal()'),3,'cancel is free');
run("cursor=0;select();cursor=0;select()");assert.equal(run('sunTotal()'),2);assert.equal(run('coins'),sunCoins);assert.equal(run('food.cookie'),1);
assert.equal(run("inventory().find(it=>it.id==='deli_treat').name"),'Deli Treat ×1');
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).sunSpent,1);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).foundItems.fireDollar,true);
run("close();openSunExchange('cafe',close);select();select()");assert.equal(run('food.hotcocoa'),1);assert.equal(run('sunTotal()'),1);
run("close();openSunExchange('gift',close);select()");assert.match(run('dialogue[0]'),/need 2 Sun Dollars/);
run("close();openSunExchange('ticket',close)");assert.ok(!run("responses.some(x=>/Buddy Pass/.test(x.label))"));
assert.equal(run('sunTotal()'),1);
// Synthetic large balances exercise future tiers without adding free pickups to the live map.
const richSun=new Map(cache);richSun.set('sundance-v10-progress',JSON.stringify({...JSON.parse(cache.get('sundance-v10-progress')),dayPassDay:0}));
const sunVM=vm.createContext({document,localStorage:{getItem:k=>richSun.get(k),setItem:(k,v)=>richSun.set(k,v)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source.replace('const sunFound=()=>sunIds.reduce((n,id)=>n+Number(!!foundItems[id]),0)+Object.keys(runSunAwards).filter(k=>runSunAwards[k]===true).length+sunCount(\'sunReturned\');','const sunFound=()=>29;'),sunVM);
const sunRun=s=>vm.runInContext(s,sunVM);
const beforeBuddy=sunRun('buddyPassCount');
sunRun("openSunExchange('bearclaw',close);select();select();close();openSunExchange('gift',close);select();select();close()");
assert.equal(sunRun('food.chili'),1);assert.equal(sunRun('sunGoods.summit_postcard'),1);assert.equal(sunRun('buddyPassCount'),beforeBuddy);
sunRun("hasPass=false;openSunExchange('ticket',close);cursor=0;select();select()");assert.equal(sunRun('dayPassDay'),sunRun('day'));
assert.equal(sunRun('sunTotal()'),17);assert.equal(sunRun('coins'),sunCoins);
sunRun("close();openSunExchange('ticket',close);cursor=0;select()");assert.match(sunRun('dialogue[0]'),/already have a Day Pass/);
assert.equal(sunRun('sunTotal()'),17);
console.log('PASS fireside discovery, Bag card, cancel, insufficient funds, all exchange tiers, and separate balances.');
run("openMenu();cursor=mainItems.indexOf('Map');select()");
assert.equal(run('screen'),'map');
assert.equal(run('mapCaller'),'menu');
run('back()');assert.equal(run('screen'),'menu');
run("enter('run',50,255);rideMode='ray';talk(entities.find(e=>e.type==='finish'));openMap('menu')");
assert.equal(run('runMarks.ray'),true);
assert.match(run('mapHTML()'),/✓ Ray’s run/);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).runMarks.ray,true);
run("openMenu();cursor=mainItems.indexOf('Save Game');select();coins=17;saveNamedSlot('Blake');coins=40;saveNamedSlot('RJ')");
assert.equal(run('namedSlots().length'),2);
assert.equal(run("namedSlots().find(x=>x.name==='Blake').coins"),17);
assert.equal(run("namedSlots().find(x=>x.name==='RJ').coins"),40);
run("saveNamedSlot('Blake')");assert.equal(run('screen'),'choice');run("cursor=responses.findIndex(x=>x.label==='Cancel');select()");
assert.equal(run("namedSlots().find(x=>x.name==='Blake').coins"),17);
// Real named-load reloads the document; isolate the replacement probe so
// the original VM is not a deliberately stale tab for unrelated later tests.
const namedCopy=new Map(cache),namedVM=vm.createContext({document:{...document,addEventListener:noop},localStorage:{getItem:k=>namedCopy.get(k),setItem:(k,v)=>namedCopy.set(k,v),removeItem:k=>namedCopy.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,namedVM);const namedRun=s=>vm.runInContext(s,namedVM);
namedRun("restoreNamedSlot(namedSlots().findIndex(x=>x.name==='Blake'),false)");
assert.equal(JSON.parse(namedCopy.get('sundance-v10-progress')).coins,17);
assert.equal(JSON.parse(namedCopy.get('sundance-v10-progress')).runMarks.ray,true);
assert.equal(namedRun('namedSlots().length'),2);
run("foundItems.pole=true;delete sold.pole;openBrowse('sell');cursor=browseList().findIndex(x=>x.id==='pole');select();renderOverlay()");
assert.match(overlay.innerHTML,/Loose Ski Pole.*trade-body.*trade-footer.*data-trade-action>▶ Sell/);
assert.equal(run("scenes.schoolApproach.entities.find(e=>e.type==='lift').y"),78);
assert.equal(run("scenes.schoolApproach.entities.find(e=>e.type==='lift').x"),344);
run("enter('schoolApproach',344,119);close();move(0,-1,50)");
assert.equal(run("area"),'schoolApproach');
assert.equal(run("nearest()?.type"),'lift');
assert.ok(run("player.y>=68&&player.y<88"),'walking uphill meets the terminal apron');
run("hasPass=false;dayPassDay=0;equipped.board=true;equipped.bindings=true;equipped.boots=true;select();cursor=0;select()");
assert.match(run("dialogue.join(' ')"),/pass/i,'no free boarding shortcut');
assert.equal(run("scenes.schoolApproach.signs.some(s=>s.text==='OWL BAR ›')"),false);
run("close();hasPass=true;wornPass='';player.x=344;player.y=80;player.facing='u';select()");
assert.equal(run('responses[0].label'),'Bag');
run("select();select();select()");
assert.equal(run("wornPass"),"pass");
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).wornPass,'pass');
assert.equal(run('responses[0].label'),'Show pass');
run("back()");assert.equal(run('screen'),'world');
run("select();cursor=0;select()");assert.match(run('dialogue[0]'),/good/i);
run("select()");assert.ok(run("responses.some(r=>r.label==='Board lift')"));
run("cursor=responses.findIndex(r=>r.label==='Board lift');select()");assert.equal(run('area'),'chair');
run("chairView(performance.now()+500);finishChair()");
assert.equal(run('chairPhase'),'midway');run('cursor=1;select();finishChair()');assert.equal(run('chairPhase'),'summit');assert.equal(run('area'),'chair');assert.equal(run('responses[0].label'),'Get off here');run('cursor=0;select()');assert.equal(run('area'),'raySummit');
assert.equal(run("scenes.schoolApproach.entities.some(e=>e.type==='practice')"),false);
assert.equal(run("villageArt.some(e=>e[0]==='rays-lift-sign.svg'&&e[1]===581)"),true);
assert.equal(run("scenes.schoolApproach.signs.some(e=>/RAY’S LIFT/.test(e.text))"),false,"sprite lettering has no floating UI overlay");
assert.equal(run('links.schoolApproach.right.at'),200);
console.log('PASS named saves, run checks, liftie pass needed, shown, and working lift boarding.');

assert.equal(run('PACKED_SNOW'),'#deedf8');assert.equal(run("winterPaths.toString().includes('ctx.fillRect(x-2,y,w+4,h)')"),true,'packed snow preserves path extent without a transverse cap');assert.equal(run("winterPaths.toString().includes('#c1dbee')"),false,'no mismatched blue path edging');

assert.equal(run("lessonPlan(0).hazards.length"),0);
assert.equal(run("lessonPlan(0).gates.length"),2);
for(let level=1;level<12;level++){
 assert.ok(run(`lessonPlan(${level}).end>lessonPlan(${level-1}).end`));
 assert.ok(run(`lessonPlan(${level}).gates.length>lessonPlan(${level-1}).gates.length`));
 assert.ok(run(`lessonPlan(${level}).hazards.length>lessonPlan(${level-1}).hazards.length`));
 assert.ok(run(`lessonPlan(${level}).hazards.every(h=>lessonPlan(${level}).gates.every(g=>Math.abs(g[1]-h.y)>12))`));
}
assert.notEqual(run("JSON.stringify(lessonPlan(2).gates.map(g=>g[0]))"),run("JSON.stringify(lessonPlan(3).gates.slice(0,4).map(g=>g[0]))"));
run("pendingTravel=null;hasPass=true;reportDone=true;lessonKnown=true;lessonCleared=true;equipped.pants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;studentsUsed.snowboard=0;lessonProgress.solo=3;enter('schoolApproach',121,144);beginLesson('snowboard',1);advanceTravel(performance.now()+300);var hazard=activeLesson.plan.hazards[0];player.x=hazard.x;player.y=hazard.y-5;activeLesson.started=true;activeLesson.vy=61;rideTick(.03,performance.now(),0,0)");
assert.equal(run("activeLesson.lastHazard"),run("hazard.y"));
assert.ok(run("activeLesson.vy<35"));
assert.equal(run("activeLesson.finishing"),false);
console.log('PASS beginner and progressively longer lesson layouts, seeded obstacle placement, gate clearance, and obstacle slowdown.');

assert.equal(run('CHAIR_RIDE_MS'),10000);
assert.ok(run('CHAIR_TREE_MS_PER_PIXEL>=100 && CHAIR_SKIER_MS_PER_PIXEL>=50'));
run("activeLesson=null;pendingTravel=null;close();hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;enter('schoolApproach',344,90);startRun('ray');var rideAt=chairStarted;tick(rideAt+5000)");
assert.equal(run('area'),'chair','ride does not end after the previous 4.6 seconds');
run("tick(rideAt+CHAIR_RIDE_MS)");
assert.equal(run('chairPhase'),'midway','first ride reaches Midway automatically');assert.equal(run('screen'),'choice');run('cursor=1;select()');assert.equal(run('chairPhase'),'continue');var topAt=run('chairStarted');run('tick('+topAt+'+CHAIR_RIDE_MS)');assert.equal(run('chairPhase'),'summit');assert.equal(run('area'),'chair');run('select()');assert.equal(run('area'),'raySummit');
run("close();enter('schoolApproach',344,90);startRun('ray');select()");
assert.equal(run('chairPhase'),'midway','A skips to Midway rather than bypassing the decision');run('cursor=0;select()');assert.equal(run('area'),'midway');
console.log('PASS 10-second chair animation, automatic arrival and skip.');

run("activeLesson=null;pendingTravel=null;close();hasPass=true;wornPass='';screen='item';selected='pass';renderOverlay()");
assert.match(overlay.innerHTML,/Unequipped/);
run("select();renderOverlay()");
assert.equal(run('wornPass'),'pass');
assert.match(overlay.innerHTML,/Equipped/);
assert.doesNotMatch(overlay.innerHTML,/Unequipped/);
run("select();renderOverlay()");
assert.match(overlay.innerHTML,/Unequipped/);
run("close();enter('schoolApproach',250,200);studentsUsed.snowboard=4;studentReturnAt.snowboard=0;var waitAt=Date.now();updateStudentReturns(waitAt)");
assert.equal(run("availableStudents('snowboard')"),0);
run("updateStudentReturns(waitAt+30000)");assert.equal(run("availableStudents('snowboard')"),1);
run("updateStudentReturns(waitAt+45000)");assert.equal(run("availableStudents('snowboard')"),2);
run("updateStudentReturns(waitAt+60000)");assert.equal(run("availableStudents('snowboard')"),4);
run("studentsUsed.ski=3;studentReturnAt.ski=waitAt+30000;enter('cafe',128,214);enter('schoolApproach',250,200)");
assert.equal(run("availableStudents('ski')"),1,'leaving village cannot bypass the countdown');
run("updateStudentReturns(waitAt+60000)");assert.equal(run("availableStudents('ski')"),4);
run("enter('schoolApproach',56,346);foundItems.baileys=true;baileysUsed=false;baileysUntil=0;selected='baileys';screen='item';renderOverlay()");
assert.match(overlay.innerHTML,/Drink/);
run("select();cursor=1;select()");
assert.equal(run('baileysUsed'),false);
run("select();cursor=0;select()");
assert.equal(run('baileysUsed'),true);
assert.equal(run("inventory().some(it=>it.id==='baileys')"),true);
assert.equal(run("woozy()"),true);
assert.equal(run("woozy(Date.now()+900000)"),true);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).baileysUsed,true);
run("close();enter('schoolApproach',250,200);var oldx=player.x;move(1,0,10)");
assert.ok(run("player.x-oldx<8"),'walking speed reduced');
run("baileysUntil=0;enter('schoolApproach',250,200);oldx=player.x;move(1,0,10)");
assert.ok(run("player.x-oldx>=9"),'normal speed restored');
console.log('PASS manual pass rendering, timer-based gradual student returns, reusable Baileys, persistent saved handicap.');
run("close();hasPass=true;reportDone=true;lessonKnown=true;lessonCleared=true;equipped.pants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;studentsUsed.snowboard=0;lessonProgress.solo=0;beginLesson('snowboard',1);advanceTravel(performance.now()+300);var t=performance.now();baileysUntil=Date.now()+45000;activeLesson.vx=0;activeLesson.vy=20;rideTick(.1,t,1,0)");
let wobblyVx=run("activeLesson.vx");
run("baileysUntil=0;activeLesson.vx=0;activeLesson.vy=20;rideTick(.1,t,1,0)");
assert.ok(run("activeLesson.vx")>wobblyVx,'woozy steering responds slower during a lesson as well');
console.log('PASS reduced steering response while riding; normal response restored.');

run("activeLesson=null;pendingTravel=null;close();baileysUsed=true;baileysUntil=0;foundItems.baileys=true;enter('schoolApproach',56,346);screen='item';selected='baileys';cursor=0;select();cursor=0;select()");
assert.equal(run('woozy()'),true);
assert.equal(run("inventory().some(it=>it.id==='baileys')"),true,'existing consumed saves regain access');
run("close();baileysUntil=0;enter('schoolApproach',250,200);var cam=entities.find(e=>e.type==='cam');player.x=cam.x;player.y=cam.y+8;screen='item';selected='baileys';cursor=0;renderOverlay()");
assert.match(overlay.innerHTML,/Share with Cam/);
run("change('d');select()");
assert.match(run('dialogue[0]'),/Cam: No thanks/);
assert.equal(run("npcDizzyUntil['schoolApproach:cam']"),undefined);
assert.equal(run("declinesBaileys({type:'kasey'})&&declinesBaileys({type:'kelsie'})"),true);
run("close();enter('cafe',104,146);screen='item';selected='baileys';cursor=0;renderOverlay()");
assert.match(overlay.innerHTML,/Share with Aubin/);
run("change('d');select();cursor=0;select()");
assert.ok(run("npcDizzyUntil['cafe:aubin']>Date.now()"));
assert.equal(run('woozy()'),false,'sharing alone does not affect Blake');
assert.equal(run("inventory().some(it=>it.id==='baileys')"),true);
run("close();enter('schoolApproach',250,200);var child=entities.find(e=>e.type==='student');player.x=child.x;player.y=child.y;screen='item';selected='baileys';cursor=0;renderOverlay()");
assert.doesNotMatch(overlay.innerHTML,/Share with/);
assert.equal(run('shareBaileys(child)'),false);
run("close();var liftie=entities.find(e=>e.type==='lift');player.x=liftie.x;player.y=liftie.y;screen='item';selected='baileys';cursor=0;renderOverlay()");
assert.doesNotMatch(overlay.innerHTML,/Share with/);
assert.equal(run('shareBaileys(liftie)'),false);
run("close();enter('yurt',108,58);var kid=entities.find(e=>e.type==='warmKid')");
assert.equal(run('shareBaileys(kid)'),false);
assert.equal(run('nearestAdult()'),null);
let pixels=0,largest=0;c2d.fillRect=(x,y,w,h)=>{pixels++;largest=Math.max(largest,w,h)};
assert.equal(run('drawDizzySign(80,30,100,100)'),false);
assert.equal(pixels,0);
assert.equal(run('drawDizzySign(80,30,200,100)'),true);
assert.equal(pixels,9);assert.ok(largest<=3,'no boxed spiral backdrop');
c2d.fillRect=noop;
assert.ok(JSON.parse(cache.get('sundance-v10-progress')).npcDizzyUntil['cafe:aubin']>0);
console.log('PASS reusable bottle, adult-only independent share, children and liftie denied, and small unboxed stars and expiration.');

// v35: main wallet owns reward; duplicate completion cannot mint anything.
run("close();hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.skis=false;equipped.shop_skis=false;enter('schoolApproach',344,90);startRun('ray');finishChair();cursor=0;select()");
assert.equal(run("area"),'midway');assert.equal(run("launchDownhill()"),true);assert.equal(run("screen"),'downhill');
const cash=run('coins'),suns=run('sunTotal()');
run("bankDownhill({routeId:'stampede',score:360,coins:3,sunEligible:true,stats:{visited:['stampede-upper','center-aisle','lower-stampede','rays-run']},progress:{slots:['ollie','front180','nosepress','tailpress'],landings:{ollie:2},learned:[],total:2,best:360}})");
assert.equal(run('coins'),cash+3);assert.equal(run('sunTotal()'),suns+1);
assert.equal(run("bankDownhill({routeId:'stampede',score:360,coins:3,sunEligible:true})"),false);
assert.equal(run('coins'),cash+3);assert.equal(run("runMarks['center-aisle']"),true);
run("leaveDownhill();enter('midway',64,82);launchDownhill();bankDownhill({routeId:'stampede',score:360,coins:2,sunEligible:true})");
assert.equal(run('coins'),cash+5);assert.equal(run('sunTotal()'),suns+1);assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).runSunAwards.stampede"),true);
run("leaveDownhill();enter('midway',64,82);launchDownhill();leaveDownhill()");assert.equal(run('coins'),cash+5);
console.log('PASS Midway, actual route handoff, capped one-time reward, shared wallet and abort.');

// v36: landing is its own board-accessible room and requires moving to entrance.
run("close();enter('schoolApproach',344,90);hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;startRun('ray');finishChair();cursor=0;select()");
assert.equal(run('area'),'midway');assert.equal(run('player.x'),128);assert.equal(run('downhillSession'),null);
assert.equal(run("scenes.midway.entities.filter(e=>e.type==='board').length"),1);
assert.equal(run("checkDoor(0,1)"),false);
run("player.x=112;player.y=76;talk(entities.find(e=>e.type==='board'));select()");
assert.equal(run("screen"),'map');run("back();back();close()");
run("player.x=306;player.y=94;checkDoor(1,0);select()");assert.equal(run("screen"),'downhill');run("leaveDownhill()");
run("enter('schoolApproach',344,90);startRun('ray');finishChair();cursor=1;select();finishChair()");
assert.equal(run('area'),'chair');assert.equal(run('chairPhase'),'summit');assert.equal(run('responses[0].label'),'Get off here');run('cursor=0;select()');
assert.equal(run('area'),'raySummit');assert.equal(run("entities.some(e=>/return|onward/i.test(e.type))"),false);
run("launchDownhill('','navajo')");assert.equal(run('downhillSession.route.id'),'navajo-cat-track');
run("bankDownhill({routeId:'navajo-cat-track',score:0,coins:0,sunEligible:false,stats:{visited:['navajo-cat-track','outlaw-trail','stampede-main','lower-stampede','rays-run']}});leaveDownhill()");
assert.equal(run('area'),'schoolApproach');
run("runMarks['center-aisle']=true;openMap('menu');mapSelectRegion(2)");
assert.match(run('mapHTML()'),/Center Aisle.*trail-done-inline/);
assert.match(run('mapHTML()'),/Center Aisle completed/);
console.log('PASS Midway map board + entrance, linked Navajo downhill return, and map passport per trail.');

run("close();enter('schoolApproach',369,95);move(1,0,4)");
assert.equal(run("player.x"),369);assert.match(run("dialogue[0]"),/active run/);
run("close();enter('schoolApproach',344,91);move(0,-1,4)");
assert.ok(run("player.y<91"),'still can reach liftie');
run("close();hasPass=true;wornPass='pass';startRun('ray',{id:'cam'})");
assert.equal(run("chairCompanion.id"),'cam');assert.equal(JSON.parse(cache.get('sundance-v10-location')).chairCompanion.id,'cam');
console.log('PASS active slope blocked with live-sheet warning; lift path open; companion seat persistence.');
// Build 37: the full stock is labeled, and wax can be armed, saved, and consumed at run start.
assert.equal(run('catalog.every(it=>!!gearBenefits[it.id])'),true);
run("close();purchased.pocket_wax=true;benchWax()");
assert.equal(run("waxArmed"),true);assert.equal(run("!!purchased.pocket_wax"),false);
assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).waxArmed"),true);
run("close();enter('midway',44,86);hasPass=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.skis=false;equipped.shop_skis=false;launchDownhill()");
assert.equal(run("downhillSession.wax"),true);run("leaveDownhill()");
assert.equal(run("waxArmed"),true,'wax survives cancel before starting');
console.log('PASS 14 catalog stat labels and persistent explicit wax application');
run("enter('midway',44,86);launchDownhill();beginDownhillGear(downhillSession)");
assert.equal(run("waxArmed"),false);assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).waxArmed"),false);
assert.equal(run("beginDownhillGear(downhillSession)"),false);run("leaveDownhill()");
run("openBrowse('buy',catalog.findIndex(e=>e.id==='riding_gloves'));inspectBrowse();renderOverlay()");
assert.match(overlay.innerHTML,/Coin pickup radius \+25%/);
console.log('PASS one-start wax consumption and visible shop stat');
// Build 38: two clean clinic attempts are required, no wallet payouts,
 // Nadia’s optional one-time conversation and post-Stampede disappearance.
run("close();downhillProgress={version:8,slots:[null,null,null,null],learned:[],landings:{},total:0,best:0};clinicLandings={};nadiaDeparted=false;enter('schoolApproach',257,135)");
assert.equal(run("scenes.schoolApproach.entities.some(e=>e.type==='dani')"),true);
run("daniTalk()");assert.match(run('dialogue[0]'),/^Hey Blake! Are you here for my clinic\?$/);
run("select();select()");assert.match(run('responses[0].label'),/Ollie/);run("select()");
// The newly approved first-clinic explanation precedes the existing trick setup.
assert.equal(run('downhillSession'),null);assert.match(run('dialogue.join(" ")'),/left and right on the D-pad to carve/);assert.match(run('dialogue.join(" ")'),/Hold B or Down to go faster/);
for(let i=0;i<12&&run("screen==='dialog'");i++)run('revealUntil=0;select()');
assert.equal(run('foundItems.daniCarveLesson'),true);assert.equal(run('downhillSession.clinic'),'ollie');assert.match(run("itemIcon('star')"),/<svg.*aria-label="Star"/);let beforeClinicMoney=run('coins'),beforeClinicSun=run('sunTotal()');
run("bankDownhill({routeId:'clinic-ollie',clinicMove:'ollie',clinicLandings:1});leaveDownhill();close()");
assert.equal(run("clinicLandings.ollie"),1);assert.equal(run("downhillProgress.learned.includes('ollie')"),false);
run("launchClinic('ollie');bankDownhill({routeId:'clinic-ollie',clinicMove:'ollie',clinicLandings:1});leaveDownhill();close()");
assert.equal(run("downhillProgress.learned.includes('ollie')"),true);assert.ok(run("[activeNotice,...notices].some(n=>n?.title==='Ollie unlocked!'&&n.icon==='star')"));assert.equal(run('coins'),beforeClinicMoney);assert.equal(run('sunTotal()'),beforeClinicSun);
run("enter('midway',230,98);nadiaBarked=false;nadiaApproach()");assert.equal(run('screen'),'world','walking up to Nadia opens nothing');run("nadiaTalk()");
assert.match(run('dialogue[0]'),/Давай/);
run("close();nadiaTalk();cursor=1;select()");assert.equal(run("downhillProgress.learned.includes('nosepress')"),false);
run("nadiaTalk();cursor=0;select();select();close()");assert.equal(run("downhillProgress.learned.includes('nosepress')"),true);assert.ok(run("[activeNotice,...notices].some(n=>n?.title==='Nose Press unlocked!'&&n.icon==='star')"));
run("launchDownhill();bankDownhill({routeId:'stampede',score:100,coins:0,sunEligible:false});leaveDownhill();enter('midway',230,81)");
assert.equal(run('nadiaDeparted'),true);assert.equal(run("nearest()?.type==='nadia'"),false);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).nadiaDeparted,true);
console.log('PASS Dani clinic earned move, Nadia Russian optional tutorial, and persisted departure');
run("{const p=downhillProgress,q=clinicLandings,n=nadiaDeparted,b=brettQuest;brettQuest={phase:'return',wins:['green','blue','black']};downhillProgress={version:8,slots:['ollie','front180','nosepress','tailpress'],learned:['ollie','front180','nosepress','tailpress','tamedog'],landings:{}};clinicLandings={};normalizeDownhillSlots();if(downhillProgress.slots.length!==4||!downhillProgress.learned.includes('tamedog'))throw Error('fifth learned trick missing');downhillProgress={version:8,slots:['ollie'],learned:['ollie'],landings:{}};clinicLandings={nollie:2,tailpress:1};nadiaDeparted=true;normalizeDownhillSlots();if(!downhillProgress.learned.includes('front180')||downhillProgress.learned.includes('tailpress')||nadiaDeparted)throw Error('earned trick recovery or Nadia recovery incorrect');downhillProgress=p;clinicLandings=q;nadiaDeparted=n;brettQuest=b}");
console.log('PASS four slots, fifth learned trick retained, saved clinic credit recovered, Nadia remains available before learning');
run("{const old={downhillProgress,clinicLandings,brettQuest,nadiaDeparted,camTrickTaught};downhillProgress={version:8,slots:['ollie',null,null,null],learned:['ollie'],landings:{nosepress:1,nollie:3}};clinicLandings={tailpress:1};brettQuest={...brettQuest,phase:'active',wins:[],outcome:null};camTrickTaught=false;normalizeDownhillSlots();if(downhillProgress.slots.filter(Boolean).length!==3||downhillProgress.learned.includes('tamedog')||!downhillProgress.learned.includes('front180')||downhillProgress.learned.includes('tailpress'))throw Error('verified history recovery failed');({downhillProgress,clinicLandings,brettQuest,nadiaDeparted,camTrickTaught}=old)}");
console.log('PASS saved earned landing history and accepted Brett quest recover missing learned tricks, partial clinic still locked');
run("close();enter('schoolApproach',257,179)");walkTo('dani');assert.match(run('dialogue[0]'),/^Hey Blake! Are you here for my clinic\?$/);
console.log('PASS new instructor reachable from village path');
// Midway has two reachable exits, one reward per completed route; no extra merge payout.
run("close();enter('schoolApproach',344,90);hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;startRun('ray');finishChair();cursor=0;select()");
assert.equal(run('player.x'),128);assert.equal(run('scenes.midway.w'),256);
assert.equal(run("scenes.midway.entities.some(e=>e.type==='trailPost')"),true);
run("player.x=14;player.y=94;checkDoor(-1,0);select()");assert.equal(run('downhillSession.route.id'),'outlaw-trail');
let beforeOutlaw=run('coins'),beforeOutlawSun=run('sunTotal()');
run("bankDownhill({routeId:'outlaw-trail',score:375,coins:9,sunEligible:true,stats:{visited:['outlaw-trail','stampede-merge','center-aisle','lower-stampede','rays-run']}})");
assert.equal(run('coins'),beforeOutlaw+3);assert.equal(run('sunTotal()'),beforeOutlawSun+1);
assert.equal(run("runMarks['outlaw-trail']"),true);assert.match(run('runCheckHTML()'),/Outlaw Trail/);
run("leaveDownhill();enter('midway',128,96);player.x=14;checkDoor(-1,0);select();bankDownhill({routeId:'outlaw-trail',score:375,coins:0,sunEligible:true});leaveDownhill()");
assert.equal(run('sunTotal()'),beforeOutlawSun+1);
console.log('PASS centered Midway, left and right exits, and Outlaw one-time completion/reward');
run("close();enter('midway',128,96);for(let i=0;i<150&&screen==='world';i++)move(-1,0,5);select()");
assert.equal(run('downhillSession.route.id'),'outlaw-trail');run("leaveDownhill();enter('midway',128,96);for(let i=0;i<150&&screen==='world';i++)move(1,0,5);select()");
assert.equal(run('downhillSession.route.id'),'stampede');run('leaveDownhill()');
console.log('PASS actual scooting path from the central spawn to both runs');

// Build 41: hearts, Ski Shop first aid, named snapshots and terminal Ski Patrol rescue.
assert.equal(run('health'),5,'old/current saves without a heart field default to five');
assert.equal(run("inventory().some(it=>it.id===FIRST_AID_ID)"),false);
run("close();enter('rentals',129,87);coins=20;shopTalk();openBuy(null)");
assert.equal(run("browseList().filter(it=>it.id===FIRST_AID_ID).length"),1);
assert.equal(run('firstAidShelfVisible()'),true);assert.equal(run('firstAidStoreItem.price'),6);
run("cursor=browseList().findIndex(it=>it.id===FIRST_AID_ID);inspectBrowse();confirmBrowse();select()");
assert.equal(run('firstAidCharges'),3);assert.equal(run('coins'),14);assert.equal(run('firstAidShelfVisible()'),true);
assert.equal(run("browseList().some(it=>it.id===FIRST_AID_ID)"),true);
assert.equal(run("sellList().some(it=>it.id===FIRST_AID_ID)"),false);
run("selected=FIRST_AID_ID;screen='item';cursor=0;select()");
assert.equal(run('firstAidCharges'),3,'full hearts never use a charge');assert.match(run('dialogue[0]'),/No first aid used/);
run("select();applyRunHealth(2);select()");
assert.equal(run('health'),5);assert.equal(run('firstAidCharges'),2);
run("select();applyRunHealth(3);select()");
assert.equal(run('health'),5);assert.equal(run('firstAidCharges'),1);
run("select();applyRunHealth(1);select();select()");
assert.equal(run('firstAidCharges'),0);assert.equal(run('health'),5);assert.equal(run('screen'),'bag');assert.equal(run('firstAidShelfVisible()'),true,'kit restocks visually when all charges are consumed');
assert.equal(run("inventory().some(it=>it.id===FIRST_AID_ID)"),false);
assert.equal(run("browseList().some(it=>it.id===FIRST_AID_ID)"),true,'spent kits can be replaced');
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,5);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).firstAidCharges,0);
run("close();applyRunHealth(3);enter('yurt',104,135)");assert.equal(run('firstAidShelfVisible()'),false);
assert.equal(run('health'),3,'ordinary yurt entry preserves health');
walkTo('firstAidStation');assert.equal(run('health'),5);assert.equal(run('area'),'yurt','aid leaves the real yurt intact');run('close()');
run("applyRunHealth(2);aidStation({area:'schoolApproach',x:24,y:192});close()");
assert.equal(run('health'),5);assert.equal(run('area'),'schoolApproach','future doorway service needs no interior');
assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('acceptCamAid()'),false);assert.equal(run('camAidCharges'),3);
const pickAid=()=>run("cursor=responses.findIndex(r=>r.label==='Yeah, probably a good idea.')");
const stop=()=>{run("close();camTripState='lift';foundItems.camDeparted=true;warnTrailRisk(()=>{},()=>close())");for(let i=0;i<20&&run('dialogueMore()');i++)run('select()')};
for(let i=0;i<3;i++){
 run("close();applyRunHealth(1)");stop();assert.ok(pickAid()>=0);run('select()');
 assert.equal(run('health'),3);assert.equal(run('camAidCharges'),2-i);
}
run("close();applyRunHealth(2)");stop();assert.equal(pickAid(),-1);
assert.equal(run('health'),2);assert.equal(run('camAidCharges'),0);
run("close();camTripState='none'");
run("close();firstAidCharges=1;saveNamedSlot('Health A');aidStation();close();firstAidCharges=3;camAidCharges=3;saveNamedSlot('Health B')");
const savedHealth=name=>JSON.parse(JSON.parse(cache.get('sundance-named-saves-v1')).find(x=>x.name===name).data['sundance-v10-progress']);
assert.deepEqual([savedHealth('Health A').health,savedHealth('Health A').firstAidCharges,savedHealth('Health A').camAidCharges],[2,1,0]);
assert.deepEqual([savedHealth('Health B').health,savedHealth('Health B').firstAidCharges,savedHealth('Health B').camAidCharges],[5,3,3]);

// The actual message handler rejects spoofed, stale and increasing health values.
run("close();applyRunHealth(4);enter('midway',44,86);launchDownhill();globalThis.emits=[];downhillSession.frame.contentWindow={postMessage:(m)=>emits.push(m)};globalThis.frameMsg=(data,origin='')=>handleDownhillMessage({source:downhillSession.frame.contentWindow,origin,data:{runId:downhillSession.id,...data}})");
run("frameMsg({type:'sundance-run-ready'})");assert.equal(run('emits[0].health'),4);
run("frameMsg({type:'sundance:health',health:2},'https://foreign.invalid');frameMsg({type:'sundance:health',health:1,runId:'stale'});frameMsg({type:'sundance:health',health:5});frameMsg({type:'sundance:health',health:1.5})");
assert.equal(run('health'),4);
run("frameMsg({type:'sundance:health',health:3});frameMsg({type:'sundance-run-exit',health:2})");
assert.equal(run('health'),2);assert.equal(run('downhillSession'),null);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,2,'normal abort retains injury');

run("close();enter('midway',44,86);launchDownhill();downhillSession.frame.contentWindow={postMessage:(m)=>emits.push(m)};frameMsg({type:'sundance-run-ready'})");
let heartBank=run('coins'),marksBefore=run('JSON.stringify(runMarks)'),sunsBefore=run('sunTotal()');
run("frameMsg({type:'sundance:health',health:0})");
assert.equal(run('health'),0);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,0);
run("toggleDownhillPause();frameMsg({type:'sundance-run-complete',health:5,result:{routeId:'stampede',score:999,coins:3,sunEligible:true}});frameMsg({type:'sundance-run-exit',health:5})");
assert.equal(run('screen'),'downhill');assert.equal(run('downhillSession.paid'),false);
run("frameMsg({type:'sundance:patrol-rescue',health:5,previousHealth:0,routeId:'stampede'})");
assert.equal(run('health'),5);assert.equal(run('downhillSession'),null);assert.equal(run('area'),'schoolApproach');assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('coins'),heartBank);assert.equal(run('JSON.stringify(runMarks)'),marksBefore);assert.equal(run('sunTotal()'),sunsBefore);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,5);
assert.match(run('dialogue[0]'),/Ski Patrol.*Five hearts restored/);
assert.equal(run("document.querySelector('.health-hud').innerHTML.match(/health-heart filled/g).length"),5);
assert.match(run("document.querySelector('.health-hud').innerHTML"),/filling/);

// A closed/reloaded session during rescue still returns to safety, without a payout.
run("close();enter('midway',44,86);applyRunHealth(0);saveLocation()");
const interrupted=vm.createContext({document:{...document,addEventListener:noop},localStorage:((copy)=>({getItem:k=>copy.get(k)??null,setItem:(k,v)=>copy.set(k,v),removeItem:k=>copy.delete(k)}))(new Map(cache)),requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,interrupted);
assert.equal(vm.runInContext('health',interrupted),5);assert.equal(vm.runInContext('area',interrupted),'schoolApproach');
assert.equal(vm.runInContext('coins',interrupted),heartBank);assert.equal(vm.runInContext('JSON.stringify(runMarks)',interrupted),marksBefore);
console.log('PASS five hearts, Ski Shop kit (3 charges), yurt/Cam first aid, independent named slots, authenticated downhill health, no-reward zero-heart rescue and reload recovery.');

// Ray’s summit and Reds transfer: timed held unload, full compact hub, aid, and Trick Log.
run("close();health=5;healthFill=null;enter('schoolApproach',344,90);hasPass=true;wornPass='pass';startRun('ray');finishChair();cursor=1;select();finishChair()");
assert.equal(run('chairPhase'),'summit');assert.equal(run('area'),'chair');
assert.equal(run('JSON.stringify(responses.map(r=>r.label))'),'["Get off here","Stay on Ray’s"]');
run("back();setHeld('summit-menu','m');release('summit-menu')");
assert.equal(run('screen'),'menu','Menu opens at the arrival choice');
run('cursor=0;select()');assert.equal(run('screen'),'bag');run('back();back()');assert.equal(run('screen'),'choice');assert.equal(run('chairPhase'),'summit');assert.equal(run('JSON.stringify(responses.map(r=>r.label))'),'["Get off here","Stay on Ray’s"]');
run("setHeld('summit-menu2','m');release('summit-menu2');cursor=0;select();setHeld('bag-exit','m');release('bag-exit')");assert.equal(run('screen'),'choice');assert.equal(run('chairPhase'),'summit');
const summitSaved=JSON.parse(cache.get('sundance-v10-location'));assert.equal(summitSaved.chairPhase,'summit');
run('cursor=1;select()');assert.equal(run('chairPhase'),'to-reds');assert.equal(run('area'),'chair');
let redsAt=run('chairStarted');run('tick('+redsAt+'+CHAIR_RIDE_MS)');assert.equal(run('chairPhase'),'reds-base');
assert.equal(run('screen'),'world');run('select()');assert.equal(run('area'),'chair');now=run('chairStarted')+1000;run('tick('+now+')');assert.equal(run('area'),'redsBase');assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('entities.some(e=>e.type==="summitPatroller")'),false,'Patrol is at the summit, not Reds');
walkTo('mountainLift');assert.match(run('dialogue[0]'),/Red’s Lift/);run('close()');assert.equal(run('mountainHub().art.find(a=>a.file.endsWith("/map-board.png")).w'),68);
walkTo('board');assert.ok(run('screen==="map"||responses.some(r=>r.label.includes("Map"))'));run('close()');walkTo('summitBench');assert.match(run('dialogue[0]'),/glove|bench/);assert.ok(run("!!foundItems['spot-explore-reds-glove']"));run('close()');assert.equal(run('entities.some(e=>e.type==="redsReturn")'),false);walkTo('mountainLift');assert.ok(!run('responses.some(r=>r.label.includes("Ray’s"))'));run('close();enter("chair",80,90);chairPhase="continue";finishChair()');assert.equal(run('chairPhase'),'summit');
assert.equal(run('responses[0].label'),'Get off here');run('select()');
assert.equal(run('area'),'raySummit');assert.equal(run('scenes.raySummit.w'),384);assert.equal(run('scenes.raySummit.h'),240);
assert.equal(run('player.x'),184);assert.equal(run('player.y'),120);
assert.equal(run("summitPaint.some(p=>/terminal|reds/i.test(p[0]))"),false,'on-foot summit has no lift terminal');assert.equal(run("summitPaint.some(p=>/rays-summit-sign/i.test(p[0]))"),true,'on-foot summit has a readable identifying sign');
assert.equal(run("summitTrails.every(t=>t.art[2]<=54&&t.art[3]<=28)"),true,'compact sign art stays within 54 by 28 logical pixels');assert.equal(run("summitPaint.find(p=>p[0].includes('shared-post')).slice(-2).join('x')"),'62x42');
assert.equal(run("summitPaint.find(p=>p[0].includes('shack')).slice(-2).join('x')"),'58x39');
assert.equal(run("summitPaint.find(p=>p[0]==='map-board.png').slice(-2).join('x')"),'48x37');
assert.equal(run(`(()=>{const r=[...summitPaint.map(p=>p.slice(1)),...summitTrails.map(t=>t.art),[91,72,18,32]];return r.every(([x,y,w,h],i)=>x>=0&&y>=0&&x+w<=384&&y+h<=240&&r.slice(i+1).every(([a,b,c,d])=>x+w<=a||a+c<=x||y+h<=b||b+d<=y))})()`),true,'no major summit art or patroller overlaps');
assert.equal(run('valid(player.x,player.y)'),true);
walkTo('summitDirections');assert.match(run('dialogue[0]'),/Navajo/);run('select()');assert.match(run('dialogue.join(" " )'),/Mandan/);run('close()');
walkTo('board');run('cursor=0;select()');assert.equal(run('screen'),'map');
assert.equal(run('currentMapMarker().join(",")'),run('raySummitAnchor.join(",")'),'Summit board uses summit, not village marker');
assert.notEqual(run('currentMapMarker().join(",")'),run('boardAnchor.join(",")'));
run('mapSelectRegion(2)');assert.match(run('mapHTML()'),/aria-label="You Are Here"/);
assert.match(run('mapHTML()'),/trail-star-mark[^>]*[^>]*Stampede completed, Sun Dollar earned/);
assert.match(run('mapHTML()'),/Center Aisle completed/);run('back();back();close()');
walkTo('summitBench');assert.match(run('dialogue[0]'),/view/);run('close()');
walkTo('summitPatroller');assert.equal(run('dialogue[0]'),'Hey there!');assert.equal(run('responses[0].label'),'Thanks!');run('back()');assert.equal(run('patrolChatterStage'),0);
run("applyRunHealth(2);render()");assert.equal(run("document.querySelector('.health-hud').hidden"),true,'overworld hearts are hidden when no refill');
walkTo('summitPatroller');assert.ok(run('dialogue').includes('You’re beat up. Head inside.'));while(run('dialogueMore()'))run('select()');assert.equal(run('responses[0].label'),'Will do.');run('select()');assert.equal(run('patrolChatterStage'),0);
run("openMenu();renderOverlay()");assert.match(overlay.innerHTML,/Health: 2 of 5/);assert.equal((overlay.innerHTML.match(/health-heart filled/g)||[]).length,2);
run("cursor=mainItems.indexOf('Trick Log');select();renderOverlay()");
assert.match(overlay.innerHTML,/TRICK LOG.*Learned 2.*Locked 16.*Best.*Nose Press.*Ollie.*Locked trick/);
assert.doesNotMatch(overlay.innerHTML,/Frontside 180|Tame Dog/);
run("change('d');change('d');renderOverlay()");
assert.match(overlay.innerHTML,/Keep exploring to unlock more tricks/);
assert.match(overlay.innerHTML,/<strong>Ollie<\/strong>/);assert.doesNotMatch(overlay.innerHTML,/Frontside 180|Tame Dog|Full Moon/);
run("back();close();player.x=summitDoor.x;player.y=summitDoor.y+8;move(0,-1,4);render()");
assert.equal(run('area'),'raySummit');assert.equal(run('screen'),'world','patrol door heals without an interior or dialogue');
assert.equal(run('health'),2);assert.equal(run('player.y'),run('summitDoor.exitY'));assert.equal(run('player.facing'),'d');
assert.equal(run('patrolHeartsAt(performance.now())'),null,'initial pause inside');
run("move(1,0,40);setHeld('fake-menu','m');render()");
assert.equal(run('player.x'),120,'movement locked during treatment');assert.equal(run('screen'),'world','menu locked during treatment');
assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-location')).y"),run('summitDoor.exitY'),'reload uses a safe doorstep');
assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).health"),2,'interrupted treatment never saves partial healing');
let paused=run('patrolTreatment.start+patrolPause'), step=run('patrolHeartStep');
for(let i=0;i<=3;i++){
 now=paused+i*step;run('advancePatrolTreatment(performance.now());render()');
 assert.equal(run('patrolHeartsAt(performance.now())'),2+i,'roof hearts fill individually');
 assert.equal(run('health'),2,'Blake remains inside while roof hearts fill');
 assert.equal(run("document.querySelector('.health-hud').hidden"),true,'patrol healing is not an overworld HUD');
}
now+=run('patrolFullHold');run('advancePatrolTreatment(performance.now());render()');
assert.equal(run('health'),5);assert.equal(run('patrolTreatment'),null);assert.equal(run('player.y'),run('summitDoor.exitY'));
assert.equal(run("JSON.parse(localStorage.getItem('sundance-v10-progress')).health"),5);
for(const [i,line] of ['All better?','Stay inside the ropes.','Watch the resort boundaries.','Have fun!','Have fun!'].entries()){
 walkTo('summitPatroller');assert.ok(run('dialogue').includes(line));while(run('dialogueMore()'))run('select()');
 assert.equal(run('responses.length'),i<3?1:0);
 run('select()');assert.equal(run('patrolChatterStage'),Math.min(i+1,3));
}
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).patrolChatterStage,3);
run("applyRunHealth(4)");walkTo('summitPatroller');assert.ok(run('dialogue').includes('You’re beat up. Head inside.'));while(run('dialogueMore()'))run('select()');
run('select();health=5;saveProgress()');assert.equal(run('patrolChatterStage'),3);
assert.equal(run("scenes.raySummit.entities.some(e=>/return|onward/i.test(e.type))"),false);
run('continueToReds()');assert.equal(run('area'),'raySummit','cannot reboard Ray’s after unloading');
run("player.x=9.5;player.y=152;checkDoor(-1,0)");assert.match(run('dialogue.join(" ")'),/Navajo Cat Track.*Blue/);run('close()');
for(const [id,y,kind] of [['mandan-hike',88,'hike'],['diamondback',136,'blue'],['top-gun',184,'black']]){run("enter('raySummit',184,120);close()");assert.ok(run(`(()=>{const q=[[184,120]],seen=new Set(['184,120']);for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x>=370&&Math.abs(y-${y})<=4)return true;for(const [dx,dy]of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.add(k);q.push([a,b])}}}return false})()`),'walkable '+id);run(`player.x=373;player.y=${y};checkDoor(1,0)`);assert.match(run('dialogue.join(" ")'),id==='mandan-hike'?/Mandan Hike/:id==='diamondback'?/DiamondBack.*Blue/:/Top Gun.*Black/);run('close()')}
run("player.x=373;player.y=184;checkDoor(1,0)");assert.match(run('dialogue.join(" ")'),/Top Gun.*Black/);run('close()');
run("player.x=136;player.y=230;checkDoor(0,1)");assert.match(run('dialogue.join(" ")'),/Beyond the Edge.*Black/);run('close()');
run("enter('raySummit',184,120)");walkTo('summitTrail');run('close()');
run("player.x=9.5;player.y=88;checkDoor(-1,0)");assert.match(run('dialogue.join(" ")'),/Navajo Cat Track.*Green.*Beginner/);
run('select()');assert.equal(run('downhillSession.route.id'),'navajo-cat-track');assert.equal(run('downhillSession.sport'),'snowboard');
run("toggleDownhillPause()");assert.equal(run('responses[1].label'),'Return to trail entrance');run('cursor=1;select()');
assert.equal(run('area'),'raySummit');assert.equal(run('player.x'),9.5);assert.equal(run('player.y'),88);assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('downhillSession'),null);assert.equal(run('health'),5);
run("skisOwned=true;equipped.skis=true;equipped.loanerboots=true;launchDownhill('','navajo');downhillSession.frame.contentWindow={postMessage:(m)=>emits.push(m)};frameMsg({type:'sundance-run-ready'})");
assert.equal(run('downhillSession.sport'),'ski');assert.equal(run('emits.at(-1).sport'),'ski');
const beforeNavajoWallet=run('coins'),beforeNavajoSun=run('sunTotal()');
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'raySummit');
run('applyRunHealth(4);saveLocation()');
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'raySummit');
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,4);
run('healHealth(5)');

run("bankDownhill({routeId:'navajo-cat-track',score:500,coins:20,sunEligible:true,stats:{visited:['navajo-cat-track','outlaw-upper','outlaw-trail','stampede-merge','center-aisle','lower-stampede','rays-run']}})");
assert.equal(run('coins'),beforeNavajoWallet+3);assert.equal(run('sunTotal()'),beforeNavajoSun+1);
assert.match(run('runCheckHTML()'),/Green Navajo Cat Track completed, Sun Dollar earned/);
assert.equal(run('area'),'raySummit');
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'schoolApproach');
run('saveLocation()');
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'schoolApproach');
const paidReload=vm.createContext({document:{...document,addEventListener:noop},localStorage:((copy)=>({getItem:k=>copy.get(k)??null,setItem:(k,v)=>copy.set(k,v),removeItem:k=>copy.delete(k)}))(new Map(cache)),requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,paidReload);
assert.equal(vm.runInContext('area',paidReload),'schoolApproach');
assert.equal(vm.runInContext('coins',paidReload),beforeNavajoWallet+3);
assert.equal(vm.runInContext('sunTotal()',paidReload),beforeNavajoSun+1);
assert.equal(vm.runInContext('valid(player.x,player.y)',paidReload),true);

assert.equal(run("bankDownhill({routeId:'navajo-cat-track',score:900,coins:3,sunEligible:true})"),false);
run('leaveDownhill()');assert.equal(run('area'),'schoolApproach');assert.equal(run('health'),5);
const legacySummit={...JSON.parse(cache.get('sundance-v10-location')),area:'chair',x:80,y:90,chairPhase:'descend',rideMode:'ray'};
run('saveProgress()');const legacyCopy=new Map(cache);legacyCopy.set('sundance-v10-location',JSON.stringify(legacySummit));
const oldSummit=vm.createContext({document:{...document,addEventListener:noop},localStorage:{getItem:k=>legacyCopy.get(k)??null,setItem:(k,v)=>legacyCopy.set(k,v),removeItem:k=>legacyCopy.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,oldSummit);
assert.equal(vm.runInContext('area',oldSummit),'raySummit');assert.equal(vm.runInContext('player.x',oldSummit),184);assert.equal(vm.runInContext('coins',oldSummit),beforeNavajoWallet+3);
assert.equal(vm.runInContext('rideMode',oldSummit),'');
console.log('PASS Summit unload-only, real Red’s transfer, health-reactive patrol and door-only aid, snowboard/ski Navajo descent, no-reward abort, capped payout, legacy save migration and Trick Log.');

// Build 50: all approved new station hubs connected to the same game and save slot.
const hubIds=['redsBase','redsSummit','jakesUpper','jakesLower','flatheadUpper','flatheadLower','mandan','mandanHikeBase'];
for(const id of hubIds){
 run(`{const h=mountainHub('${id}');enter('${id}',h.spawn.x,h.spawn.y);}`);
 assert.equal(run('valid(player.x,player.y)'),true,'safe hub spawn '+id);
 assert.ok(run('currentMapMarker().every(Number.isFinite)'),'map marker '+id);
 for(const e of run('mountainHub().exits'))if(e.route)assert.equal(run(`!!SUNDANCE_TRAIL_ROUTES_V35[${JSON.stringify(e.route)}]`),true,e.route);
}
run("equipped.skis=false;equipped.shop_skis=false;equipped.board=true;equipped.bindings=true;equipped.boots=true;health=5");
for(const [from,key,arr,to] of [['redsBase','reds','reds-arrival','redsSummit'],['jakesLower','jakes','jakes-arrival','jakesUpper'],['flatheadLower','flathead','flathead-arrival','flatheadUpper']]){
 run(`{const h=mountainHub('${from}');enter('${from}',h.spawn.x,h.spawn.y);mountainLiftTalk('${key}');select();}`);
 assert.equal(run('area'),'chair','boarding '+key);
 run('finishChair()');assert.equal(run('chairPhase'),arr);assert.equal(run('screen'),'world');
 const arrivalSave=JSON.parse(cache.get('sundance-v10-location'));assert.equal(arrivalSave.chairPhase,arr);
 const reload=vm.createContext({document:{...document,addEventListener:noop},localStorage:((copy)=>({getItem:k=>copy.get(k)??null,setItem:(k,v)=>copy.set(k,v),removeItem:k=>copy.delete(k)}))(new Map(cache)),requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
 vm.runInContext(source,reload);
 assert.equal(vm.runInContext('chairPhase',reload),arr);
 {
  assert.equal(vm.runInContext('screen',reload),'world');assert.equal(vm.runInContext('isLiftChoice()',reload),false);
  run('select()');assert.equal(run('area'),'chair');now+=999;run('tick('+now+')');assert.equal(run('area'),'chair');now+=1;run('tick('+now+')');
 }
 assert.equal(run('area'),to);assert.equal(run('valid(player.x,player.y)'),true);
}
const bankCases=[['redsBase','long-hollow','flatheadLower'],['redsSummit','bear-claw','redsBase'],['jakesUpper','lone-pine','flatheadLower'],['raySummit','navajo-green','jakesUpper'],['flatheadUpper','juniors','redsBase'],['jakesUpper','outlaw-upper','midway'],['raySummit','wedding-ring','midway'],['raySummit','beyond-edge','midway'],['raySummit','navajo-blue','midway'],['jakesUpper','maverick','jakesLower']];
for(const [from,key,to] of bankCases){
 const hint=run(`(() =>{const h=mountainHub('${from}');enter('${from}',h?.spawn.x||184,h?.spawn.y||120);const route=SUNDANCE_TRAIL_ROUTES_V35['${key}'];const target=route.segments.find(s=>s.destination?.area==='${to}');return {id:route.id,terminal:target.id};})()`);
 assert.equal(run(`launchDownhill('','${key}')`),true);
 let money=run('coins');
 assert.equal(run(`bankDownhill({routeId:'${hint.id}',score:0,coins:1,sunEligible:false,stats:{terminalId:'${hint.terminal}',visited:['${hint.terminal}']}})`),true);
 assert.equal(run('coins'),money+1);
 let saved=JSON.parse(cache.get('sundance-v10-location'));assert.equal(saved.area,to,'banked destination restore '+key);
 run('leaveDownhill()');assert.equal(run('area'),to);assert.equal(run('valid(player.x,player.y)'),true,'arrival '+key);
}

// Consecutive real route handoffs: Ray's summit -> Jake's -> Maverick -> Rollers -> village.
run("enter('raySummit',184,120);launchDownhill('','navajo-green')");
assert.ok(run("bankDownhill({routeId:'navajo-cat-track',score:0,coins:0,sunEligible:false,stats:{terminalId:'jakes-green-arrival',visited:['navajo-green-arrival','jakes-green-arrival']}})"));
run('leaveDownhill()');assert.equal(run('area'),'jakesUpper');
assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'jakesUpper');
assert.ok(run("launchDownhill('','maverick')"));
assert.ok(run("bankDownhill({routeId:'maverick',score:0,coins:0,sunEligible:false,stats:{terminalId:'rays-run',visited:['maverick-upper','rollers-approach','rollers','stampede-low-link','lower-stampede','rays-run']}})"));
run('leaveDownhill()');assert.equal(run('area'),'schoolApproach');assert.equal(run('valid(player.x,player.y)'),true);
run("for(const [key,route] of Object.entries(SUNDANCE_TRAIL_ROUTES_V35)){mountainTrail({route:key});if(dialogue.length!==1||dialogue[0]!==runLabel(route.name,route.difficulty)||!/[●■◆]/.test(dialogue[0])||responses[0].label!=='Start downhill')throw Error('Bad intro '+key+': '+dialogue);close()}");
console.log('PASS exact Ray’s Summit -> Navajo -> Jake’s -> Maverick -> Rollers -> Ray’s Base station sequence');
run("enter('raySummit',184,120);showSummitTrail(summitTrails.find(t=>t.id==='mandan-hike'))");
assert.equal(run('responses[0].label'),'Carry board');assert.equal(run('responses.length'),2);assert.equal(run('responses[1].label'),'Equip splitboard');
run("purchased.splitboard=false;cursor=1;select()");assert.match(run('dialogue[0]'),/don’t have a splitboard/);run('select()');
const hikeHealth=run('health'),hikeMoney=run('coins'),hikeSun=run('JSON.stringify(runSunAwards)');
run("sold.board=false;equipped.board=true;equipped.all_mountain_snowboard=false;equipped.splitboard=false;cursor=0;select()");
assert.equal(run('screen'),'hike');assert.equal(run('area'),'raySummit');assert.equal(run('hikeSession.mode'),'carry');
run("globalThis.hikeEmits=[];hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};globalThis.hikeMsg=(type,origin='')=>handleHikeMessage({source:hikeSession.frame.contentWindow,origin,data:{type}})");
run("hikeMsg('sundance-hike-complete')");assert.equal(run('area'),'raySummit','completion before readiness is ignored');
run("hikeMsg('sundance-hike-ready','https://foreign.invalid')");assert.equal(run('hikeEmits.length'),0);
run("hikeMsg('sundance-hike-ready')");assert.equal(run('hikeEmits[0].mode'),'carry');assert.equal(run('hikeEmits[0].board'),'yard-sale-special');assert.equal(run('Object.keys(hikeEmits[0].frames).length'),3);
run("globalThis.hikeEvent=(data)=>handleHikeMessage({source:hikeSession.frame.contentWindow,origin:'',data});globalThis.reach=(leg)=>hikeEvent({type:'sundance-hike-reached',leg,progress:100});globalThis.hikeScore=(score,leg,exit='stop',progress=100)=>hikeEvent({type:'sundance-hike-score',score,leg,exit,progress})");
run('hikeScore(120,0);reach(1)');assert.equal(run('hikeSession.reached'),-1);assert.equal(run('coins'),hikeMoney);
run("setHeld('hike-test','a');release('hike-test');setHeld('hike-menu','m');release('hike-menu')");assert.equal(run("hikeEmits.filter(m=>m.type==='sundance-hike-key').length"),4);assert.equal(run('hikeEmits.at(-1).key'),'menu');
run('reach(0)');assert.equal(run('hikeSession.safe.name'),'Marmot Gulch');assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'mandan');assert.equal(run('coins'),hikeMoney);
run('reach(1)');assert.equal(run('hikeSession.safe.name'),'Boot Hill');assert.equal(run('coins'),hikeMoney);
run('reach(2)');assert.equal(run('hikeSession.safe.name'),'Roundup');
run("hikeScore(999,2,'terminal',99);hikeScore(999,1,'ride')");assert.equal(run('coins'),hikeMoney);
run("hikeScore(9000,2,'terminal');hikeScore(9500,2,'terminal')");assert.equal(run('coins'),hikeMoney+1);assert.equal(run('hikeRecords.carry'),9000);
run("hikeMsg('sundance-hike-complete')");assert.equal(run('downhillSession.route.id'),'roundup');assert.equal(run('area'),'mandanHikeBase');assert.ok(run('valid(player.x,player.y)'));run('leaveDownhill()');
run("talk(entities[0]);purchased.splitboard=true;sold.splitboard=false;cursor=1;select()");assert.equal(run('equipped.splitboard'),false);assert.match(run('dialogue[0]'),/splitboard.*ready/);run("close();enter('lockerYurt',118,62);toggleGear(ownedGear().find(it=>it.id==='splitboard'));enter('mandanHikeBase',80,85);startMandanHike('tour')");assert.equal(run('equipped.splitboard'),true);assert.equal(run('equipped.board'),false);assert.equal(run('screen'),'hike');run("hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready')");assert.equal(run('hikeSession.mode'),'tour');assert.equal(run('hikeEmits.at(-1).board'),'splitboard');
run('reach(0)');assert.equal(run('hikeSession.safe.name'),'Boot Hill');run('reach(1)');assert.equal(run('hikeSession.safe.name'),'Marmot Gulch');run('reach(2)');assert.equal(run('hikeSession.safe.name'),'Ray’s Summit');
run("hikeScore(9000,2,'terminal');hikeMsg('sundance-hike-complete')");assert.equal(run('area'),'raySummit');assert.ok(run('valid(player.x,player.y)'));assert.equal(run('hikeSession'),null);assert.equal(run('coins'),hikeMoney+2);
// Turn back only at a reached terminal, without duplicate award or a village teleport.
run("startMandanHike('carry');hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);reach(1);reach(2);hikeScore(100,2,'terminal');hikeEvent({type:'sundance-hike-complete',turnback:true,stop:false})");
assert.equal(run('area'),'mandanHikeBase');assert.equal(run('hikeSession.approach'),'roundup');assert.equal(run('downhillSession'),null);assert.equal(run('hikeSession.mode'),'carry');
run("hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);reach(1);reach(2);hikeScore(100,2,'terminal');hikeEvent({type:'sundance-hike-complete',turnback:true,stop:false})");
assert.equal(run('area'),'raySummit');assert.equal(run('hikeSession.approach'),'summit');assert.equal(run('hikeSession.reached'),-1);assert.equal(run('coins'),hikeMoney+2);run("hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');hikeMsg('sundance-hike-quit')");assert.equal(run('area'),'raySummit');
run("showSummitTrail(summitTrails.find(t=>t.id==='mandan-hike'));select();hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);hikeScore(100,0,'ride');hikeMsg('sundance-hike-complete')");
assert.equal(run('downhillSession.route.id'),'marmot-gulch');assert.ok(run('valid(player.x,player.y)'));run('leaveDownhill()');
run("enter('mandanHikeBase',96,88);talk(entities[0]);select();hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);hikeScore(100,0,'ride');hikeMsg('sundance-hike-complete')");
assert.equal(run('downhillSession.route.id'),'boot-hill');assert.ok(run('valid(player.x,player.y)'));run('leaveDownhill()');
run("enter('mandanHikeBase',96,88);talk(entities[0]);select();hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);hikeMsg('sundance-hike-quit')");assert.equal(run('area'),'mandanHikeBase');assert.equal(run('player.x'),96);assert.equal(run('player.y'),88);
run("talk(entities[0]);select();hikeSession.frame.contentWindow={postMessage:m=>hikeEmits.push(m)};hikeMsg('sundance-hike-ready');reach(0);hikeScore(100,0,'stop');hikeMsg('sundance-hike-complete')");assert.equal(run('area'),'mandan');assert.ok(run('valid(player.x,player.y)'));assert.ok(run("entities.some(e=>e.route==='mandan')"));
assert.equal(run('coins'),hikeMoney+2);assert.equal(run('health'),hikeHealth);assert.equal(run('JSON.stringify(runSunAwards)'),hikeSun);
run("enter('mandan',120,88);launchDownhill('','mandan');downhillSession.frame.contentWindow={postMessage:()=>{}};downhillSession.ready=true;beginDownhillGear(downhillSession);offerMarmotEncounter(downhillSession,'marmot-gulch')");
assert.equal(run('chaseSession'),null);assert.equal(run('screen'),'downhill');run("leaveDownhill();enter('mandan',120,88);player.facing='l';launchDownhill('','marmot-gulch',null,true);downhillSession.frame.contentWindow={postMessage:()=>{}};downhillSession.ready=true;beginDownhillGear(downhillSession);offerMarmotEncounter(downhillSession,'marmot-gulch');chaseSession.frame.contentWindow={postMessage:()=>{}}");
const quitMoney=run('coins');run('pauseChase();cursor=1;select()');assert.equal(run('area'),'schoolApproach');assert.equal(run('player.x'),344);assert.equal(run('player.y'),105);assert.equal(run('coins'),quitMoney);assert.equal(run('chasePatrolAtBase'),true);run('close()');
run('startBootHillChase();chaseSession.frame.contentWindow={postMessage:()=>{}}');
const chaseMoney=run('coins'),chaseHealth=run('health');
run("handleChaseMessage({source:chaseSession.frame.contentWindow,origin:'',data:{session:chaseSession.session,type:'sundance-chase-complete',outcome:'caught',stage:1}})");
assert.equal(run('area'),'schoolApproach');assert.equal(run('coins'),chaseMoney);assert.equal(run('health'),chaseHealth);assert.equal(run('chaseSession'),null);
run("close();startBootHillChase();chaseSession.frame.contentWindow={postMessage:()=>{}}");let noFine=run('coins');run("handleChaseMessage({source:chaseSession.frame.contentWindow,origin:'',data:{session:chaseSession.session,type:'sundance-chase-complete',outcome:'escaped',stage:1,mazeCoins:0,totalMazeCoins:0}})");assert.ok(run('chaseSession'));for(const [i,name] of ['Marmot Gulch','Roundup','Stampede','Lower Stampede'].entries())run("handleChaseMessage({source:chaseSession.frame.contentWindow,origin:'',data:{session:chaseSession.session,mazeCoins:0,totalMazeCoins:0,type:'sundance-chase-stage',cleared:"+ (i+1)+",name:"+JSON.stringify(name)+"}})");run("handleChaseMessage({source:chaseSession.frame.contentWindow,origin:'',data:{session:chaseSession.session,type:'sundance-chase-complete',outcome:'escaped',stage:5,mazeCoins:0,totalMazeCoins:0}})");assert.match(run('dialogue[0]'),/Made it through the maze/);assert.equal(run('responses.length'),0);run('select()');assert.equal(run('screen'),'world');assert.equal(run('coins'),noFine);
console.log('PASS expansion: all seven hubs, four lift rides and reloads, station-specific results/saves, both Mandan hike directions, and Boot Hill return without reward duplication.');

// Check every terminal's bank, exact arrival coordinates, collision, and persisted location with
// stale ticket booth return to reproduce the reported teleport and guard future routes.
const allTerminals=run(`JSON.stringify((()=>{const seen=new Map();for(const [key,r] of Object.entries(SUNDANCE_TRAIL_ROUTES_V35))for(const s of r.segments)if(!s.next&&!s.fork&&!s.physicalFork&&s.destination&&!seen.has(s.id))seen.set(s.id,{key,route:r.id,id:s.id,d:s.destination});return [...seen.values()]})())`);
const terminalRows=JSON.parse(allTerminals);
for(const {key,route,id,d} of terminalRows){
 run("enter('raySummit',184,120);villageReturn={area:'ticketApproach',x:64,y:350};healHealth(5)");
 assert.ok(run(`launchDownhill('',${JSON.stringify(key)})`),key);
 assert.ok(run(`bankDownhill({routeId:${JSON.stringify(route)},score:0,coins:0,sunEligible:false,stats:{terminalId:${JSON.stringify(id)},visited:[${JSON.stringify(id)}]}})`),id);
 assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,d.area,id);
 run('leaveDownhill()');assert.equal(run('area'),d.area,id);assert.equal(run('player.x'),d.x,id);assert.equal(run('player.y'),d.y,id);assert.ok(run('valid(player.x,player.y)'),id);
 assert.ok(run('runArrival!==null'),id+' arrival animation');
 assert.ok(run('runArrivalPose().pose.endsWith("glide")'),id+' glide');
 assert.ok(run('Math.hypot(runArrival.from.x-player.x,runArrival.from.y-player.y)>=6'),id+' visible distance');
 // Ray's live slope is closed to walkers but is the lane riders come down; trees and buildings never are.
 assert.ok(run('Array.from({length:12},(_,i)=>runArrivalPose(runArrival.start+i*runArrival.duration/12)).every(p=>p&&(valid(p.x,p.y)||rayActiveSlope(p.x,p.y)&&!obstacles.some(o=>p.x+4>o.x&&p.x-4<o.x+o.w&&p.y>o.y&&p.y-5<o.y+o.h)))'),id+' safe presentation lane');
 assert.ok(run('runArrivalPose(runArrival.start+runArrival.duration*.8).pose.endsWith("brake")'),id+' brake');
 assert.equal(run('runArrivalPose(runArrival.start+runArrival.duration+1)'),null,id+' stop');
 assert.equal(run('player.x'),d.x,id+' canonical x after animation');
 assert.equal(run('player.y'),d.y,id+' canonical y after animation');
}
console.log('PASS all '+terminalRows.length+' explicit terminal arrival locations and reloads, even with stale ticket booth return');
run("enter('jakesLower',200,184);close()");walkTo('ticket');assert.ok(['choice','dialog'].includes(run('screen')));assert.ok(run('valid(player.x,player.y)'));run('close()');
console.log('PASS Jake’s upper-lot ticket booth reachable from lift base, opens existing shared ticket menu');
run("enter('redsSummit',200,120);health=2;saveProgress();close()");run("player.x=271;player.y=59;player.facing='u'");assert.equal(run('nearest()?.type'),'summitPatrolDoor');run('select()');assert.ok(run('patrolTreatment'));assert.equal(run('health'),2);now+=2500;run('advancePatrolTreatment('+now+')');assert.equal(run('health'),5);assert.equal(run('patrolTreatment'),null);assert.ok(run('valid(player.x,player.y)'));assert.equal(run('area'),'redsSummit');console.log('PASS Red’s Summit patrol cabin reached and heals five hearts');



// Lost property uses one authenticated per-descent plan and finite per-save items.
// Exact authentic receipt is the only route to a new Bag entry; sale is separate.
run("lostFindCooldown=0;foundItems['found-ipod-classic']=false;delete sold['found-ipod-classic'];enter('raySummit',184,120);healHealth(5)");
assert.equal(run('lostFindCatalog.length'),17);
assert.ok(run('lostFindCatalog.every(x=>x.kind==="item")'));
assert.equal(run('planLostFind({segments:[{id:"pipeline-upper"}]},()=>0)'),null);
assert.ok(run('planLostFind({segments:[{id:"rays-run"}]},()=>.9)'));
assert.deepEqual(JSON.parse(run('JSON.stringify(planLostFind({segments:[{id:"rays-run"},{id:"lower-stampede"},{id:"pipeline-upper"}]},()=>0).segmentIds)')),['rays-run','lower-stampede']);
assert.ok(run("launchDownhill('','stampede')"));
run("let lostReceipts=[];downhillSession.frame.contentWindow={postMessage:m=>lostReceipts.push(m)};downhillSession.lostFind={itemId:'found-ipod-classic',segmentIds:['lower-stampede'],roll:.2};function lmsg(type,stuff={},bad=false){handleDownhillMessage({source:bad?{}:downhillSession.frame.contentWindow,origin:'',data:{type,runId:downhillSession.id,...stuff}})};lmsg('sundance-run-ready')");
const beforeFind=run('coins');
run("lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'lower-stampede'})");assert.equal(run("!!foundItems['found-ipod-classic']"),false,'must start first');
run("lmsg('sundance-run-start');lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'lower-stampede'},true);lmsg('sundance-run-found',{itemId:'found-bra',segmentId:'lower-stampede'});lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'pipeline-upper'});lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'lower-stampede',runId:'wrong'})");assert.equal(run("!!foundItems['found-ipod-classic']"),false,'invalid source, ID, or segment blocked');assert.equal(run("lostReceipts.filter(m=>m.type==='sundance-run-found-accepted').length"),0);
run("lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'lower-stampede'});lmsg('sundance-run-found',{itemId:'found-ipod-classic',segmentId:'lower-stampede'})");
assert.equal(run("inventory().filter(x=>x.id==='found-ipod-classic').length"),1);assert.equal(run('coins'),beforeFind);assert.equal(run("lostReceipts.filter(m=>m.type==='sundance-run-found-accepted').length"),1);assert.equal(run("lostReceipts.find(m=>m.type==='sundance-run-found-accepted').name"),'iPod Classic');
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).foundItems['found-ipod-classic'],true);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).lostFindCooldown,0);
assert.match(run("itemIcon('found-ipod-classic')"),/lost-found\/ipod-classic.png/);
run('leaveDownhill()');assert.equal(run("inventory().filter(x=>x.id==='found-ipod-classic').length"),1);
assert.ok(run("planLostFind({segments:[{id:'rays-run'}]},()=>0)"));
assert.equal(run("sellOffer(inventory().find(x=>x.id==='found-ipod-classic'))"),null);
assert.equal(run("commitSell(inventory().find(x=>x.id==='found-ipod-classic'))"),false);assert.equal(run('coins'),beforeFind);
assert.equal(run("!!inventory().find(x=>x.id==='found-ipod-classic')"),true);
assert.equal(run("!!sold['found-ipod-classic']"),false);
run("enter('raySummit',184,120);launchDownhill('','stampede');bankDownhill({routeId:downhillSession.route.id,score:0,coins:0,sunEligible:false,stats:{terminalId:'rays-run',visited:['rays-run']}});leaveDownhill()");
assert.equal(run('lostFindCooldown'),0);
assert.notEqual(run("planLostFind({segments:[{id:'rays-run'}]},()=>.34)?.itemId"),'found-ipod-classic');
console.log('PASS guaranteed lost find plan, authentic Bag receipt, one per descent, unique iPod retained, next descent eligible');
// Guarantee a new plan even when last descent found an item and every common
// collectible is already owned. Repeated finds stack and sell one at a time.
run("for(const it of lostFindCatalog){foundItems[it.id]=true;delete sold[it.id]}lastLostFindId='pole';lostFindCooldown=1");
assert.ok(run("planLostFind({segments:[{id:'rays-run'}]},()=>0)"));assert.notEqual(run("planLostFind({segments:[{id:'rays-run'}]},()=>0).itemId"),'pole');
assert.notEqual(run("planLostFind({segments:[{id:'rays-run'}]},()=>.99).itemId"),'found-ipod-classic');
run("var repeatD={started:true,route:{segments:[{id:'rays-run'}]},lostFind:{itemId:'mitten',segmentIds:['rays-run'],roll:.4}};collectLostFind(repeatD,{itemId:'mitten',segmentId:'rays-run'})");
assert.equal(run("lostFindCount('mitten')"),2);assert.match(run("inventory().find(it=>it.id==='mitten').name"),/×2/);
run("collectLostFind(repeatD,{itemId:'mitten',segmentId:'rays-run'})");assert.equal(run("lostFindCount('mitten')"),2);assert.ok(run("commitSell(inventory().find(it=>it.id==='mitten'))"));assert.equal(run("lostFindCount('mitten')"),1);assert.equal(run("!!sold.mitten"),false);
assert.ok(run("commitSell(inventory().find(it=>it.id==='mitten'))"));assert.equal(run("lostFindCount('mitten')"),0);assert.equal(run("!!sold.mitten"),true);
run("var reacquire={started:true,route:{segments:[{id:'rays-run'}]},lostFind:{itemId:'mitten',segmentIds:['rays-run'],roll:.4}};collectLostFind(reacquire,{itemId:'mitten',segmentId:'rays-run'})");
assert.equal(run("lostFindCount('mitten')"),1);assert.equal(run("!!sold.mitten"),false);
console.log('PASS every eligible descent, item variety, all-holding repeat stacks, sale one at a time, reacquire sold common item and deduplicated actual pickup');

// Dispatch to every real visibility listener in registration order, as the browser does.
// Listener order is not a contract: Hailey's shared animation cleanup is registered first.
function visibility(hidden){document.hidden=hidden;for(const handler of visibilityHandlers)handler.call(document,{type:'visibilitychange',target:document})}
run("enter('raySummit',184,120);close();launchDownhill('','stampede');var visibilityPackets=[];downhillSession.frame.contentWindow={postMessage:m=>visibilityPackets.push(m)};downhillSession.started=true;downhillSession.paid=false;screen='downhill'");
const pausePackets=()=>JSON.parse(run("JSON.stringify(visibilityPackets.filter(m=>m.type==='sundance-run-pause').map(m=>m.paused))"));
const beforePause=run('JSON.stringify([coins,health,foundItems,downhillProgress])');
visibility(true);assert.equal(run('downhillSession.paused'),true);assert.equal(run('responses[0].label'),'Resume');assert.equal(run('downhillSession.frame.hidden'),true);assert.deepEqual(pausePackets(),[true]);
visibility(true);assert.equal(run('downhillSession.paused'),true);assert.deepEqual(pausePackets(),[true]);
visibility(false);assert.equal(run('downhillSession.paused'),true);assert.deepEqual(pausePackets(),[true]);
run('cursor=0;while(dialogueMore())select();select()');assert.equal(run('screen'),'downhill');assert.equal(run('downhillSession.paused'),false);assert.equal(run('downhillSession.frame.hidden'),false);assert.deepEqual(pausePackets(),[true,false]);
assert.equal(run('JSON.stringify([coins,health,foundItems,downhillProgress])'),beforePause);
console.log('PASS actual downhill visibility event dispatch, one pause packet, repeated background event, foreground stays paused, Resume restores the frame and sends one resume packet without reward/health changes');
