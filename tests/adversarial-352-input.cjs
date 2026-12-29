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

// All game mutations in this fresh route via the keyboard event handlers.
function tap(key){run('onkeydown({key:'+JSON.stringify(key)+',preventDefault(){}});onkeyup({key:'+JSON.stringify(key)+'})')}
function choose(labels,label){let idx=Array.from(labels).findIndex(x=>x.includes(label));assert.ok(idx>=0,JSON.stringify({labels,label}));for(let i=0;run('cursor')!==idx&&i<100;i++)tap(run('screen')==='dress'?'ArrowRight':run('cursor')>idx?'ArrowUp':'ArrowDown');assert.equal(run('cursor'),idx);tap('Enter')}
function decision(label){for(let i=0;run('screen')==='dialog'&&i<20;i++)tap('Enter');assert.equal(run('screen'),'choice',JSON.stringify(run('dialogue')));let labels=run('responses.map(x=>x.label)');if(!Array.from(labels).some(x=>x.includes(label))&&run("dialogue.topicHubView==='root'")){choose(labels,'Talk');assert.equal(run("dialogue.topicHubView"),'topics');labels=run('responses.map(x=>x.label)')}choose(labels,label)}
function closeDialogue(){for(let i=0;['dialog','choice'].includes(run('screen'))&&i<12;i++)tap('Escape');assert.equal(run('screen'),'world')}
function walkTo(type){
 let route=run('('+String(type=>{
 const from={x:player.x,y:player.y,facing:player.facing};const step=isMountainHub()&&area!=='mandan'&&area!=='mandanHikeBase'&&hasBoard()&&hasBindings()&&!hasSkis()?1.26:2;
 const key=(x,y)=>x+','+y,point=(x,y)=>[from.x+x*step,from.y+y*step];const q=[[0,0]],seen=new Map([['0,0',null]]);let end=null;
 for(let i=0;i<q.length;i++){const [a,b]=q[i],[x,y]=point(a,b);player.x=x;player.y=y;const last=seen.get(key(a,b));if(last)player.facing=last.facing;else player.facing=from.facing;if(typeof type==='object'?Math.hypot(x-type.x,y-type.y)<=1.5:(nearest()?.id===type||nearest()?.type===type)){end=[a,b];break}
 for(const [dx,dy,facing,k] of [[0,-1,'u','ArrowUp'],[0,1,'d','ArrowDown'],[-1,0,'l','ArrowLeft'],[1,0,'r','ArrowRight']]){const [nx,ny]=point(a+dx,b+dy),id=key(a+dx,b+dy);if(!seen.has(id)&&valid(nx,ny)&&valid(nx-.001,ny-.001)&&valid(nx+.001,ny+.001)){seen.set(id,{prev:[a,b],facing,k});q.push([a+dx,b+dy])}}}
 Object.assign(player,from);if(!end)return null;let keys=[];while(seen.get(key(...end))){const p=seen.get(key(...end));keys.push(p.k);end=p.prev}return keys.reverse()
 })+')('+JSON.stringify(type)+')');
 assert.ok(route,type+' path from '+run('area'));for(const k of route){tap(k);assert.equal(run('screen'),'world','walking to '+type)}if(typeof type==='string'){assert.ok(run('nearest()?.type')===type||run('nearest()?.id')===type);tap('Enter')}
}
assert.equal(run('screen'),'dress');
for(const id of ['jacket','blackpants','gloves','board','boots','bindings']){
 const ids=run('dressItems().map(i=>i.id)');choose(ids,id);tap('Enter');
}
tap('Escape');assert.equal(run('area'),'ticketApproach');assert.equal(run('screen'),'world');assert.equal(run('coins'),0);assert.equal(run('validPass()'),false);

walkTo('car1');decision('Search');
decision('Add to Bag');closeDialogue();assert.equal(run("foundItems.book"),true);const wallet=run('coins');walkTo('car1');decision('Search');console.log('repeat van',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));closeDialogue();assert.equal(run('coins'),wallet);assert.equal(run("inventory().filter(x=>x.id==='book').length"),1);
walkTo('ticket');console.log('ticket',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));
decision('Ask for directions');decision('Take a trail map');closeDialogue();assert.equal(run('hasBrochure'),true);assert.equal(run('coins'),wallet);
walkTo('ticket');decision('Ask for directions');assert.match(run('dialogue[0]'),/Brochure/);closeDialogue();assert.equal(run("inventory().filter(x=>x.id==='map').length"),1);
walkTo('shuttle');console.log('shuttle',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));decision('Jake');console.log('pending',run('pendingTravel?.to'));for(let i=0;i<350;i++)frame();assert.equal(run('area'),'jakesLower');assert.equal(run('validPass()'),false);assert.equal(run('coins'),wallet);assert.equal(run('reportDone'),false);console.log('arrived',run('[player.x,player.y]'),run('entities.map(e=>[e.type,e.id,e.name])'));
walkTo('jakesLiftie');console.log('lifty',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));
// leave without buying, instead try lift boarding directly.
closeDialogue();walkTo('mountainLift');console.log('lift boarding',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));decision('Board lift');assert.equal(run('area'),'jakesLower');assert.match(run('dialogue.join(" ")'),/pass|ticket/i);closeDialogue();
walkTo('shuttle');decision('Ticket booth');for(let i=0;i<40;i++)frame();assert.equal(run('area'),'ticketApproach');assert.equal(run('coins'),wallet);assert.equal(run('validPass()'),false);
console.log('PASS normal key inputs only: fresh no-pass/zero-coin gear, one-time Van book, free single map, free Jake’s shuttle without school, lift boarding denies no pass, free parking return.');

// Continue through normal staff check-in from the fresh playthrough.
walkTo('ticket');console.log('staff choices',run('responses.map(x=>x.label)'));
decision('staff member');console.log('staff offer',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));
closeDialogue();assert.equal(run('staffSent'),true);assert.equal(run('reportDone'),false);
walkTo({x:163,y:28});for(let i=0;i<8&&!run('pendingTravel');i++)tap('ArrowUp');for(let i=0;i<40;i++)frame();assert.equal(run('area'),'schoolApproach');
walkTo('kelly');console.log('kelly',run('screen'),run('dialogue'),run('responses.map(x=>x.label)'));assert.equal(run('reportDone'),true);assert.equal(run('validPass()'),false);assert.equal(run('lessonKnown'),true);closeDialogue();
console.log('PASS unusual order: staff quest accepted after free Jake’s visit, real parking north exit and Kelly check-in, lesson still required for staff pass.');
console.log('school entities',run('entities.map(e=>[e.type,e.id,e.name,e.x,e.y,e.sport])'));
walkTo('kelly');decision('ready');console.log('uniform dialogue',run('dialogue'));closeDialogue();
console.log('target locker',run('entities.filter(e=>e.type==="lockerYurt")'));
walkTo('lockerYurt');console.log('locker arrival',run('[screen,area,pendingTravel?.to,dialogue]'));for(let i=0;i<45;i++)frame();console.log('locker current',run('[screen,area,entities.map(e=>[e.type,e.id,e.name,e.x,e.y]) ]'));
walkTo('locker');for(let i=0;i<8&&run('screen')==='dialog';i++)tap('Enter');assert.equal(run('screen'),'combo');
tap('Enter');assert.equal(run('lockerUI.misses'),1);console.log('wrong lock code',run('lockerUI.msg'));
for(const [i,n] of [1,4,2,3].entries()){for(let j=0;j<n;j++)tap('ArrowUp');if(i!==3)tap('ArrowRight')}
tap('Enter');for(let i=0;i<8&&run('screen')==='dialog';i++)tap('Enter');assert.equal(run('screen'),'locker');console.log('opened locker',run('lockerUI'),run('lockerThingIds()'));
for(let i=0;i<8&&run('lockerUI.sel')!=='pants';i++)tap('ArrowRight');
assert.equal(run('lockerUI.sel'),'pants');tap('Enter');console.log('pants menu',run('lockerUI'),run('lockerChoices(lockerUI)'));tap('Enter');assert.equal(run('equipped.pants'),true);
for(let i=0;i<8&&run('lockerUI.sel')!=='photo';i++)tap('ArrowRight');
if(run('lockerUI.sel')==='photo'){tap('Enter');tap('ArrowRight');tap('Enter');assert.equal(run("foundItems['aubin-polaroid']"),true)}
tap('Escape');assert.equal(run('screen'),'world');walkTo('exit');for(let i=0;i<45;i++)frame();console.log('exit',run('[screen,area,player.x,player.y]'));assert.equal(run('area'),'schoolApproach');
walkTo('kelly');console.log('kelly uniform',run('dialogue'),run('responses.map(x=>x.label)'));for(let i=0;i<12&&run('screen')==='dialog';i++)tap('Enter');if(run('screen')==='choice')decision('ready');closeDialogue();assert.equal(run('lessonCleared'),true);console.log('cleared for lesson');
walkTo({x:121,y:145});console.log('snow line target',run('nearest()'));tap('Enter');console.log('student menu',run('dialogue'),run('responses.map(x=>x.label)'));
decision('One-on-one');console.log('confirm lesson',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));for(let i=0;i<45;i++)frame();assert.equal(run('area'),'bunnyLesson');console.log('lesson staged',run('[screen,player.x,player.y,activeLesson.plan]'));
if(run('screen')==='dialog')closeDialogue();
tap('ArrowLeft');for(let i=0;i<3000&&run('activeLesson');i++)frame();
console.log('lesson outcome',run('[screen,area,lessonDone,hasPass,coins,activeLesson?.stop,player.x,player.y]'));assert.equal(run('lessonDone'),true);assert.equal(run('activeLesson'),null);for(let i=0;i<40;i++)frame();if(run('screen')==='dialog')closeDialogue();assert.equal(run('area'),'schoolApproach');walkTo('kelly');console.log('staff pass award',run('dialogue'));assert.equal(run('hasPass'),true);closeDialogue();
console.log('PASS fresh real inputs: wrong locker code retry, uniform and photo pickup, lesson teaching, first staff pass without synthetic completion flags.');console.log('gear',run('equipped'),run('inventory().map(a=>a.id)'));
vm.runInContext(fs.readFileSync('dist/assets/baby-park.js','utf8'),ctx);
walkTo('cafe');for(let i=0;i<45;i++)frame();console.log('cafe entry',run('[area,screen,entities.map(e=>[e.type,e.name,e.x,e.y])]'));
if(run('screen')!=='world')closeDialogue();
walkTo('aubin');console.log('Aubin greet',run('dialogue'),run('responses.map(x=>x.label)'));decision('Talk about your day');decision('Nobody cried');console.log('book offer',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));console.log('book bag',run('[screen,selected, cursor,mainItems]'),run('dialogue'));tap('Enter');console.log('book give',run('[screen,selected,dialogue,responses.map(x=>x.label)]'));
console.log('item options',run('itemMenuRows(inventory().find(it=>it.id===selected))'));choose(run('itemMenuRows(inventory().find(it=>it.id===selected))'),'Give');assert.equal(run('bookState'),2);assert.equal(run('foundItems.book'),false);for(let i=0;i<15&&run('screen')==='dialog';i++)tap('Enter');console.log('after book return',run('[screen,area,foundItems.aubinIdQuest,foundItems.aubinBeerMoney,dialogue,responses.map(x=>x.label)]'));closeDialogue();
walkTo('aubin');console.log('Aubin check kids choices',run('dialogue'),run('responses.map(x=>x.label)'));decision('Check in on the kids');console.log('kids offer',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));assert.equal(run('kidsCheck'),1);if(run('screen')!=='world')closeDialogue();
console.log('PASS fresh book delivered through Bag item action, ID and children quests accepted; no Gin or Baby Park unlocked yet.');assert.equal(run('babyEligible()'),false);
console.log('cafe exits',run('entities.filter(e=>e.type==="exit")'));
walkTo('exit');for(let i=0;i<45;i++)frame();console.log('outside cafe',run('[area,screen,player.x,player.y,links[area]]'));console.log('landmarks exits',run('links.landmarks'));
walkTo({x:400,y:326});for(let i=0;i<15&&!run('pendingTravel')&&run('area')==='schoolApproach';i++)tap('ArrowRight');for(let i=0;i<45;i++)frame();console.log('landmarks arrived',run('[screen,area,player.x,player.y,entities.map(e=>[e.type,e.name,e.x,e.y])]'));assert.equal(run('area'),'landmarks');
walkTo('gift');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'giftInterior');console.log('gift store',run('entities.map(e=>[e.type,e.id,e.name,e.x,e.y])'));
walkTo('aubinIdPickup');console.log('ID found',run('dialogue'),run('responses.map(x=>x.label)'));for(let i=0;i<10&&run('screen')==='dialog';i++)tap('Enter');if(run('screen')==='choice')decision('Add to Bag');if(run('screen')!=='world')closeDialogue();assert.equal(run("foundItems['aubin-id']"),true);
walkTo('giftExit');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'landmarks');walkTo({x:15,y:305});for(let i=0;i<12&&!run('pendingTravel')&&run('area')==='landmarks';i++)tap('ArrowLeft');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'schoolApproach');
walkTo('cafe');for(let i=0;i<45;i++)frame();if(run('screen')!=='world')closeDialogue();walkTo('aubin');decision('Return her ID');decision('Here you go!');tap('Enter');console.log('ID item',run('itemMenuRows(inventory().find(it=>it.id===selected))'));choose(run('itemMenuRows(inventory().find(it=>it.id===selected))'),'Give');assert.equal(run('foundItems.aubinIdReturned'),true);assert.equal(run("foundItems['aubin-id']"),undefined);
console.log('ID returned with children not safe',run('dialogue'));for(let i=0;i<15&&run('screen')==='dialog';i++)tap('Enter');console.log('next family branch',run('[screen,dialogue,responses.map(x=>x.label),babyEligible()]'));assert.equal(run('babyEligible()'),false);assert.equal(run("crewIds().includes('aubin')"),false);
console.log('PASS real movement through General Store and ID return; premature crew/lesson unavailable with no children safety.');
closeDialogue();walkTo('exit');for(let i=0;i<45;i++)frame();
console.log('school exits',run('links.schoolApproach'),run('scenes.schoolApproach.w'),run('scenes.schoolApproach.h'),run('entities.map(e=>[e.type,e.id,e.x,e.y])'));
console.log('before walk',run('[area,player.x,player.y,pendingTravel]'));for(let i=0;i<12;i++)tap('ArrowDown');for(let i=0;i<25;i++)tap('ArrowRight');walkTo({x:405,y:200});for(let i=0;i<12&&!run('pendingTravel')&&run('area')==='schoolApproach';i++)tap('ArrowRight');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'handleTow');console.log('handle tow',run('links.handleTow'),run('entities.map(e=>[e.type,e.name,e.x,e.y])'));walkTo('ollie-kid');console.log('Ollie actual',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));closeDialogue();console.log('Ollie quest',run('[ollieChecked,ollieWormStage,coins,area,links[area],scenes[area].w,scenes[area].h]'));
walkTo({x:11,y:239});for(let i=0;i<12&&!run('pendingTravel')&&run('area')==='handleTow';i++)tap('ArrowLeft');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'schoolApproach');walkTo('cafe');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'cafe');if(run('screen')!=='world')closeDialogue();walkTo('stairs');for(let i=0;i<45;i++)frame();console.log('ski shop',run('[area,screen,entities.map(e=>[e.type,e.name,e.x,e.y])]'));
walkTo('rentalStaff');console.log('shop greeting',run('dialogue'),run('responses.map(x=>x.label)'));decision('Buy');decision('More');decision('Miscellaneous');console.log('browse',run('[screen,browseList().map(x=>[x.id,x.name]),cursor]'));
tap('ArrowRight');assert.equal(run('browseList()[cursor].id'),'wormie');tap('Enter');console.log('purchase prompt',run('[screen,dialogue,responses.map(x=>x.label)]'));
tap('Enter');decision('Buy for 3 coins');console.log('bought',run('[screen,dialogue,responses.map(x=>x.label),coins,purchased.wormie]'));assert.equal(run('purchased.wormie'),true);
for(let i=0;i<10&&run('screen')!=='world';i++)tap('Escape');assert.equal(run('screen'),'world');walkTo('exit');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'cafe');walkTo('exit');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'schoolApproach');for(let i=0;i<12;i++)tap('ArrowDown');for(let i=0;i<25;i++)tap('ArrowRight');walkTo({x:405,y:200});for(let i=0;i<12&&!run('pendingTravel')&&run('area')==='schoolApproach';i++)tap('ArrowRight');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'handleTow');walkTo('ollie-kid');console.log('wormie handoff',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));assert.equal(run('ollieWormStage'),2);assert.equal(run('purchased.wormie'),undefined);console.log('PASS fresh shop 3 coin purchase and actual wormie handoff',run('[coins,ollieWormStage,ollieChecked,dialogue]'));
closeDialogue();walkTo('ollie-kid');console.log('tow invite',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));for(let i=0;i<250;i++)frame();console.log('tow arrival',run('[screen,area,player.x,player.y,dialogue,responses.map(x=>x.label),handleTowPhase]'));
assert.equal(run('area'),'handleTow');assert.equal(run('screen'),'choice');assert.ok(run("responses.some(r=>r.label==='Start practice')"));assert.equal(run('ollieWormStage'),2);console.log('PASS real Handle Tow ascent and optional practice prompt');
