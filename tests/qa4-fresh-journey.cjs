const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/baby-park.js','utf8')+'\n'+fs.readFileSync('dist/assets/kenzie-quest.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const origin='https://game.local', frames=[], parentPosts=[]; let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();const el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==="iframe"){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);parentPosts.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map(),visibilityHandlers=[];
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:(k,fn)=>{if(k==='visibilitychange')visibilityHandlers.push(fn)}};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},location:{origin,search:'',pathname:'/index.html'},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=run("area")==='chair'?50:16;run('tick('+now+')')}

// All game mutations in this fresh route via the keyboard event handlers.
function tap(key){run('onkeydown({key:'+JSON.stringify(key)+',preventDefault(){}});onkeyup({key:'+JSON.stringify(key)+'})')}
function choose(labels,label){let idx=Array.from(labels).findIndex(x=>x.includes(label));assert.ok(idx>=0,JSON.stringify({labels,label}));for(let i=0;run('cursor')!==idx&&i<100;i++)tap(run('screen')==='dress'?'ArrowRight':run('cursor')>idx?'ArrowUp':'ArrowDown');assert.equal(run('cursor'),idx);tap('Enter')}
function decision(label){for(let i=0;run('screen')==='dialog'&&i<20;i++)tap('Enter');assert.equal(run('screen'),'choice',JSON.stringify(run('dialogue')));let labels=run('responses.map(x=>x.label)');if(!Array.from(labels).some(x=>x.includes(label))&&run("dialogue.topicHubView==='root'")){choose(labels,'Talk');assert.equal(run("dialogue.topicHubView"),'topics');labels=run('responses.map(x=>x.label)')}choose(labels,label)}
function closeDialogue(){for(let i=0;['dialog','choice'].includes(run('screen'))&&i<12;i++)tap('Escape');assert.equal(run('screen'),'world')}
function walkTo(type){
 let route=run('('+String(type=>{
 // nearest() also interpolates followers; restore those transient render fields after the search.
 const savedCrew=JSON.stringify({crewTrail,crewTrailArea,crewSpots,crewSpotKey});
 const from={x:player.x,y:player.y,facing:player.facing};const step=isMountainHub()&&area!=='mandan'&&area!=='mandanHikeBase'&&hasBoard()&&hasBindings()&&!hasSkis()?1.26:2;
 const key=(x,y)=>x+','+y,point=(x,y)=>[from.x+x*step,from.y+y*step];const q=[[0,0]],seen=new Map([['0,0',null]]);let end=null;
 for(let i=0;i<q.length;i++){const [a,b]=q[i],[x,y]=point(a,b);player.x=x;player.y=y;const last=seen.get(key(a,b));if(last)player.facing=last.facing;else player.facing=from.facing;if(typeof type==='object'?Math.hypot(x-type.x,y-type.y)<=1.5:(nearest()?.id===type||nearest()?.type===type||nearest()?.route===type||nearest()?.trail===type)){end=[a,b];break}
 for(const [dx,dy,facing,k] of [[0,-1,'u','ArrowUp'],[0,1,'d','ArrowDown'],[-1,0,'l','ArrowLeft'],[1,0,'r','ArrowRight']]){const [nx,ny]=point(a+dx,b+dy),id=key(a+dx,b+dy);if(!seen.has(id)&&valid(nx,ny)&&valid(nx-.001,ny-.001)&&valid(nx+.001,ny+.001)){seen.set(id,{prev:[a,b],facing,k});q.push([a+dx,b+dy])}}}
 Object.assign(player,from);({crewTrail,crewTrailArea,crewSpots,crewSpotKey}=JSON.parse(savedCrew));if(!end)return null;let keys=[];while(seen.get(key(...end))){const p=seen.get(key(...end));keys.push(p.k);end=p.prev}return keys.reverse()
 })+')('+JSON.stringify(type)+')');
 assert.ok(route,type+' path from '+run('area'));for(const k of route){tap(k);assert.equal(run('screen'),'world','walking to '+type)}if(typeof type==='string'){assert.ok(run('nearest()?.type')===type||run('nearest()?.id')===type||run('nearest()?.route')===type||run('nearest()?.trail')===type);tap('Enter')}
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
walkTo('cafe');for(let i=0;i<45;i++)frame();console.log('cafe entry',run('[area,screen,entities.map(e=>[e.type,e.name,e.x,e.y])]'));
if(run('screen')!=='world')closeDialogue();
walkTo('aubin');console.log('Aubin greet',run('dialogue'),run('responses.map(x=>x.label)'));decision('Talk about your day');decision('Nobody cried');console.log('book offer',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));console.log('book bag',run('[screen,selected, cursor,mainItems]'),run('dialogue'));tap('Enter');console.log('book give',run('[screen,selected,dialogue,responses.map(x=>x.label)]'));
console.log('item options',run('itemMenuRows(inventory().find(it=>it.id===selected))'));choose(run('itemMenuRows(inventory().find(it=>it.id===selected))'),'Give');assert.equal(run('bookState'),2);assert.equal(run('foundItems.book'),false);for(let i=0;i<15&&run('screen')==='dialog';i++)tap('Enter');console.log('after book return',run('[screen,area,foundItems.aubinIdQuest,foundItems.aubinBeerMoney,dialogue,responses.map(x=>x.label)]'));closeDialogue();
walkTo('aubin');console.log('Aubin check kids choices',run('dialogue'),run('responses.map(x=>x.label)'));decision('Check in on the kids');console.log('kids offer',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));assert.equal(run('kidsCheck'),1);if(run('screen')!=='world')closeDialogue();
console.log('PASS fresh book delivered through Bag item action, ID and children quests accepted; no Gin or Baby Park unlocked yet.');assert.equal(run('babyEligible()'),false);
console.log('cafe exits',run('entities.filter(e=>e.type==="exit")'));
walkTo('exit');for(let i=0;i<45;i++)frame();console.log('outside cafe',run('[area,screen,player.x,player.y,links[area]]'));console.log('landmarks exits',run('links.landmarks'));
walkTo({x:391,y:365});for(let i=0;i<15&&!run('pendingTravel')&&run('area')==='schoolApproach';i++)tap('ArrowDown');for(let i=0;i<45;i++)frame();console.log('landmarks arrived',run('[screen,area,player.x,player.y,entities.map(e=>[e.type,e.name,e.x,e.y])]'));assert.equal(run('area'),'landmarks');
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

// Connect the shipped embedded page to the actual host's message handlers.
// All scores/results are emitted by child game code after normal controls.
function childBridge(dir,handler,scripts,globals={}){
 const f=frames.at(-1);assert.ok(f&&f.src.includes(dir),JSON.stringify(f));
 let t=0,raf,childIdx=0,parentIdx=parentPosts.length;const posts=[],listeners={},nodes=new Map();
 const el=id=>{if(!nodes.has(id)){const e=elem();e.getContext=()=>c2d;e.addEventListener=(k,h)=>e[k]=h;nodes.set(id,e)}return nodes.get(id)};
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
 const listen=(k,h)=>{const prior=listeners[k];listeners[k]=prior?e=>{prior(e);h(e)}:h};const win={parent,addEventListener:listen};
 const child=vm.createContext({window:win,parent,location:{origin,search:dir==='terrain-park'?'?embed=1':'?embedded=1'},URLSearchParams,Image:class{constructor(){this.complete=true;this.naturalWidth=96;this.naturalHeight=96}},document:{documentElement:el('html'),getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],createElement:elem,hidden:false,addEventListener:listen},localStorage:{getItem:()=>null,setItem:noop},performance:{now:()=>t},requestAnimationFrame:h=>raf=h,addEventListener:listen,console,...globals});
 if(dir==='terrain-park')child.window=child;
 for(const script of scripts)vm.runInContext(fs.readFileSync('dist/'+dir+'/'+script,'utf8'),child);
 const cr=expr=>vm.runInContext(expr,child);
 const pump=()=>{for(let i=0;i<12;i++){while(childIdx<posts.length){ctx.evt={source:f.contentWindow,origin,data:posts[childIdx++]};run(handler+'(evt)')}while(parentIdx<parentPosts.length){const item=parentPosts[parentIdx++];if(item.frame===f)listeners.message({source:parent,origin,data:item.m})}}};
 const press=k=>{if(dir==='terrain-park'){listeners.keydown({key:k,preventDefault:noop});listeners.keyup({key:k,preventDefault:noop});pump()}else{tap(k);pump()}};const hold=(k,down)=>{run(down?"onkeydown({key:"+JSON.stringify(k)+",preventDefault(){}})":"onkeyup({key:"+JSON.stringify(k)+"})");pump()};
 const tick=(n=1,ms=25)=>{for(let j=0;j<n;j++){t+=ms;raf(t);pump()}};
 const until=(expr,max=2000)=>{for(let i=0;i<max&&!cr(expr);i++)tick();assert.ok(cr(expr),expr)};
 pump();return {cr,press,hold,tick,until,pump,posts,el,frame:f,deliver:(source,data)=>listeners.message({source,origin,data})};
}
decision('Start practice');assert.equal(run('screen'),'ollie-simon');
const Simon=require('../dist/ollie-simon/engine.js');
let simon=childBridge('ollie-simon','handleOllieMessage',['game.js'],{OllieSimon:Simon});
simon.press('Enter');for(let r=0;r<4;r++){simon.until("state.phase==='answer'");const pattern=Array.from(simon.cr('state.rounds[state.round]'));console.log('Simon observed pattern',r+1,pattern.join(''));for(const k of pattern)simon.press(k==='a'?'Enter':'x')}
simon.until("state.phase==='finish'");assert.equal(simon.cr('state.score'),180);simon.press('Enter');assert.equal(run('ollieWormStage'),3);console.log('JOURNEY Simon completed by child game',simon.posts.at(-1),run('[area,screen,player.x,player.y,dialogue,responses.map(x=>x.label),coins]'));
decision('Maybe later');closeDialogue();assert.equal(run('foundItems.ollieWaits'),true);
walkTo('ollie-kid');decision('Let’s go');closeDialogue();assert.equal(run('foundItems.ollieWaits'),undefined);
walkTo({x:11,y:239});for(let i=0;i<12&&!run('pendingTravel')&&run('area')==='handleTow';i++)tap('ArrowLeft');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'schoolApproach');
walkTo('firePit');console.log('burn prompt',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));for(let i=0;i<70;i++)frame();console.log('JOURNEY burn outcome',run('[screen,area,ollieWormStage,coins,dialogue,responses.map(x=>x.label)]'));assert.equal(run('ollieWormStage'),4);
console.log('after burn actors',run('entities.map(e=>[e.type,e.name,e.x,e.y])'));console.log('quest',run('knownQuests().filter(q=>q.giver==="Ollie"||q.giver==="Aubin")'));console.log('pack',run('catalog.find(x=>x.id==="avalanche_pack_kit")'));console.log('lifts',run('entities.filter(e=>e.type.includes("Lift")||e.type.includes("lift"))'));
walkTo('cam');console.log('Cam greeted',run('dialogue'),run('responses.map(x=>x.label)'));decision('Splitboard Mandan');console.log('Cam invitation',run('dialogue'),run('responses.map(x=>x.label)'));decision(run("dialogueText('camFire.yes')"));for(let i=0;i<10&&run('screen')==='dialog';i++)tap('Enter');console.log('Cam pack prompt',run('[screen,dialogue,responses.map(x=>x.label)]'));decision(run('responses[0].label'));closeDialogue();assert.equal(run('ownsAvalancheKit()'),true);console.log('JOURNEY Cam granted avalanche pack in exchange for no coins',run('[coins,camGearQuestStarted,camPackClaimed]'));
walkTo('lift');console.log('lift pass',run('dialogue'),run('responses.map(x=>x.label)'));decision(run('responses[0].label'));for(let i=0;i<10&&run('screen')==='dialog';i++)tap('Enter');console.log('Ray lift',run('[screen,dialogue,responses.map(x=>x.label)]'));
assert.equal(run('bagItems()[cursor].id'),'pass');tap('Enter');console.log('pass item',run('[screen,itemMenuRows(inventory().find(it=>it.id===selected))]'));tap('Enter');console.log('equipped pass',run('[screen,passEquipped(),dialogue,responses.map(x=>x.label)]'));for(let i=0;i<10&&run('screen')==='dialog';i++)tap('Enter');console.log('Ray board choices',run('[screen,dialogue,responses.map(x=>x.label)]'));
if(run("responses.some(q=>q.label==='Show pass')"))decision('Show pass');decision('Board lift');for(let i=0;i<800&&run('screen')==='world';i++)frame();console.log('first Ray arrival',run('[area,screen,chairPhase,dialogue,responses.map(x=>x.label)]'));
decision('Stay on Ray’s');for(let i=0;i<800&&run('screen')==='world';i++)frame();console.log('Ray summit chair',run('[area,screen,chairPhase,dialogue,responses.map(x=>x.label)]'));decision('Stay on Ray’s');for(let i=0;i<1500&&run('area')==='chair';i++)frame();console.log('Reds base',run('[area,screen,player.x,player.y,entities.map(e=>[e.type,e.name,e.x,e.y])]'));
assert.equal(run('area'),'redsBase');walkTo('mountainLift');console.log('Red lift',run('dialogue'),run('responses.map(x=>x.label)'));decision('Board lift');for(let i=0;i<1000&&run('area')==='chair';i++)frame();console.log('Red summit',run('[area,screen,player.x,player.y,dialogue,responses.map(x=>x.label)]'));if(run('area')==='chair'&&run('screen')==='choice'){decision('Get off');for(let i=0;i<70;i++)frame()}
assert.equal(run('area'),'redsSummit');walkTo('bishops-bowl');console.log('Bishops',run('dialogue'),run('responses.map(x=>x.label)'));
decision('Start downhill');assert.equal(run('screen'),'downhill');
const downhill=childBridge('downhill','handleDownhillMessage',['game.js'],{SundanceSprites:{blake:noop}});
console.log('bishop start',downhill.cr('[mode,course.id,health]'));assert.equal(downhill.cr('mode'),'skip-offer');downhill.press('Escape');assert.equal(downhill.cr('mode'),'set');downhill.press('Enter');console.log('after start',downhill.cr('[mode,run?.y,run?.x]'));
function steerUntil(d,stop,max=6000,prefer=["bishop-bowl","maverick-village","sunnyside","rollers"]){
 let heldDir=null;
 for(let i=0;i<max&&!stop();i++){
  if(d.cr("mode==='ride'&&!paused")){
   const next=d.cr(`(()=>{let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<45);if(h)desired=h.x<80?110:40;let delta=desired-run.x,stop=Math.abs(run.vx)**2/700;return Math.abs(delta)>Math.max(2,stop)?delta>0?'ArrowRight':'ArrowLeft':null})()`);
   if(next!==heldDir){if(heldDir)d.hold(heldDir,false);if(next)d.hold(next,true);heldDir=next}
  }else if(heldDir){d.hold(heldDir,false);heldDir=null}
  if(d.cr("mode==='fork'")&&d.cr('performance.now()-forkChoice.opened>=FORK_GUARD_MS')){const opts=Array.from(d.cr('forkChoice.options.map(o=>o.target)'));const idx=Math.max(0,opts.indexOf(prefer.find(o=>opts.includes(o))));const k=d.cr('forkArrows(forkChoice.options.length)['+idx+'][0]');d.press(k==='a'?'Enter':'Arrow'+k[0].toUpperCase()+k.slice(1));console.log('downhill fork',opts,k)}
  d.tick(1,50)
 }
 if(heldDir)d.hold(heldDir,false);
 assert.ok(stop(),JSON.stringify(d.cr('[mode,segment?.id,run?.y,health,paused]')));
}
steerUntil(downhill,()=>run('screen')==='choice');console.log('JOURNEY RJ encountered',run('[screen,rjState,dialogue,responses.map(x=>x.label)]'),downhill.cr('[segment.id,run.y,health]'));
decision('I’ll help you.');decision('I have one');assert.equal(run('screen'),'rj-rescue');
const RJ=require('../dist/rj-rescue/engine.js');
const rescue=childBridge('rj-rescue','handleRJMessage',['game.js'],{RJRescue:RJ,SundanceSprites:{blake:()=>true,composite:()=>true}});
rescue.press('Enter');rescue.until("state.phase==='dig'");
function pathToSnow(s){
 const todo=[{x:s.x,y:s.y,steps:[],cost:0}],seen=new Set();
 while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const p=todo.shift(),key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);
  for(const [d,[dx,dy]] of Object.entries(RJ.DIR)){const x=p.x+dx,y=p.y+dy;if(x<0||y<0||x>=RJ.W||y>=RJ.H)continue;const steps=p.steps.concat(d);if((s.discovered?RJ.target(s,x,y):x===s.goal.x&&y===s.goal.y)&&s.grid[y][x]>0)return steps;todo.push({x,y,steps,cost:p.cost+1+s.grid[y][x]})}
 }
}
for(let n=0;rescue.cr("state.phase==='dig'")&&n<250;n++){
 const state=JSON.parse(rescue.cr('JSON.stringify(state)'));if(state.stun>0){rescue.tick(28);continue}
 const path=pathToSnow(state);assert.ok(path?.length);const d=path[0],key='Arrow'+d[0].toUpperCase()+d.slice(1);rescue.press(key);const [dx,dy]=RJ.DIR[d];if(rescue.cr('state.grid[state.y+'+dy+']?.[state.x+'+dx+']')>0)rescue.press('Enter');rescue.tick(19);
}
rescue.until("state.phase==='finish'");console.log('JOURNEY actual RJ rescue',rescue.cr('[state.scoops,state.bumps,state.time,state.discovered]'));rescue.press('Enter');assert.equal(run('rjState'),2);console.log('JOURNEY rescue host result',run('[rjState,coins,dialogue,screen]'));for(let i=0;i<12&&run('screen')==='dialog';i++)tap('Enter');downhill.pump();console.log('resumed',run('screen'),downhill.cr('[mode,paused,segment.id]'));
// Playtest 2: skip is only available at the station departure. Verify that it
// cannot erase the actual rescue or award its descent credit halfway through.
const rescueWallet=run('coins');tap('m');assert.equal(run('screen'),'choice');assert.ok(!run("responses.some(q=>q.label==='Skip to Bottom')"));decision('Resume');downhill.pump();assert.equal(run('coins'),rescueWallet);assert.equal(run('screen'),'downhill');
steerUntil(downhill,()=>downhill.cr("mode==='pipeline'||mode==='finish'")||run('screen')!=='downhill',6000,['bishop-bowl','flathead-arrival']);
if(downhill.cr("mode==='pipeline'")){
 // Actual nested Pipeline page, initialized and completed with normal inputs.
 const pipeFrame=frames.at(-1),start=parentPosts.length;assert.ok(pipeFrame.src.includes('pipeline/'));let pi=0,di=start,pt=0,raf;const messages=[],listeners={},nodes=new Map();
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);messages.push(m)}};
 const el=id=>nodes.get(id)||nodes.set(id,Object.assign(elem(),{addEventListener:noop})).get(id);
 const window={parent,addEventListener:(k,fn)=>{(listeners[k]??=[]).push(fn)}};
 const pc=vm.createContext({Pipeline:require('../dist/pipeline/engine.js'),document:{getElementById:el,querySelectorAll:()=>[]},window,Image:class{constructor(){this.complete=true;this.naturalWidth=80}},location:{origin,search:'?embedded=1'},URLSearchParams,localStorage:{getItem:()=>null,setItem:noop},performance:{now:()=>pt},requestAnimationFrame:f=>raf=f,console});
 vm.runInContext(fs.readFileSync('dist/pipeline/game.js','utf8'),pc);
 const pr=q=>vm.runInContext(q,pc);
 const pump=()=>{for(let i=0;i<8;i++){while(pi<messages.length)downhill.deliver(pipeFrame.contentWindow,messages[pi++]);while(di<parentPosts.length){const x=parentPosts[di++];if(x.frame===pipeFrame)listeners.message.forEach(fn=>fn({source:parent,origin,data:x.m}))}downhill.pump()}};
 const tapPipe=k=>{downhill.press(k);pump()};pump();assert.ok(pr('parentReady'));tapPipe('Enter');tapPipe('x');assert.equal(pr('state.phase'),'ride');
 for(let i=0;i<5000&&pr("state.phase==='ride'");i++){pt+=50;raf(pt);pump()}
 assert.equal(pr('state.phase'),'finish');tapPipe('Enter');tapPipe('Enter');assert.equal(downhill.cr('mode'),'ride');assert.ok(messages.some(m=>m.type==='sundance-pipeline-complete'));
 console.log('JOURNEY actual Pipeline completed',pr('[state.time,state.health,state.coins.size]'));
}
steerUntil(downhill,()=>downhill.cr("mode==='finish'")||run('screen')!=='downhill',6000,['bishop-bowl','flathead-arrival']);
assert.equal(downhill.cr('mode'),'finish','genuinely finish the rescue descent');const rescueResult=downhill.posts.findLast(x=>x.type==='sundance-run-complete').result;downhill.press('Enter');for(let i=0;i<100;i++)frame();assert.equal(run('rjState'),2);assert.equal(run('coins'),rescueWallet+rescueResult.coins);const afterRescueWallet=run('coins');console.log('JOURNEY complete rescue descent without skip, banked',rescueResult.coins);
closeDialogue();assert.equal(run('rjDeparted'),true);assert.equal(run('area'),'flatheadLower');walkTo('sunnyside');decision('Start downhill');
let sunnyside=childBridge('downhill','handleDownhillMessage',['game.js'],{SundanceSprites:{blake:noop}});assert.equal(sunnyside.cr('mode'),'skip-offer');sunnyside.press('Enter');assert.equal(sunnyside.cr('mode'),'set');sunnyside.press('Enter');
for(let i=0;i<6&&run('screen')==='downhill';i++){
 steerUntil(sunnyside,()=>run('screen')!=='downhill'||sunnyside.cr("mode==='finish'||mode==='rescue'"));
 if(sunnyside.cr("mode==='finish'")){console.log('JOURNEY Sunnyside result',sunnyside.posts.findLast(x=>x.type==='sundance-run-complete'));sunnyside.press('Enter');break}
 if(run('screen')==='choice'){console.log('trail prompt',run('dialogue'),run('responses.map(x=>x.label)'));const label=run('responses.find(q=>/continue|keep riding/i.test(q.label))?.label');assert.ok(label);decision(label);sunnyside.pump()}
}
for(let i=0;i<60;i++)frame();console.log('return village',run('[screen,area,coins,player.x,player.y,health]'));const sunnysideResult=sunnyside.posts.findLast(x=>x.type==='sundance-run-complete').result;assert.equal(run('coins'),afterRescueWallet+sunnysideResult.coins);const beforeFamilyWallet=run('coins');
assert.equal(run('area'),'schoolApproach');walkTo('cafe');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'cafe');if(run('screen')!=='world')closeDialogue();walkTo('aubin');console.log('family report',run('dialogue'),run('responses.map(x=>x.label)'));for(let i=0;i<20&&run('screen')==='dialog';i++)tap('Enter');console.log('family after report',run('[screen,kidsCheck,rjState,ollieChecked,ollieWormStage,coins,dialogue,responses.map(x=>x.label)]'));
decision('Check in on the kids');decision('Maybe later');closeDialogue();assert.equal(run('kidsCheck'),2);assert.equal(run('babyEligible()'),true);assert.equal(run('coins'),beforeFamilyWallet+2);const familyWallet=run('coins');console.log('JOURNEY family safe',run('[kidsCheck,rjState,ollieWormStage,rjDeparted,coins,kidsWithMom(),babyEligible()]'));
walkTo('aubin');console.log('Aubin after kids safe',run('dialogue'),run('responses.map(q=>q.label)'));
decision('Ride together');decision('Maybe later');closeDialogue();assert.equal(run('babyProgress().accepted'),false);walkTo('aubin');decision('Teach Aubin a bunny hop');decision('Let’s go to the Baby Park');decision('Let’s go');closeDialogue();assert.equal(run('babyProgress().accepted'),true);assert.ok(run("crewIds().includes('aubin')"));console.log('JOURNEY Aubin declined then accepted',run('[babyProgress(),crewIds(),kidsWithMom()]'));
walkTo('exit');for(let i=0;i<45;i++)frame();for(let i=0;i<12;i++)tap('ArrowDown');for(let i=0;i<25;i++)tap('ArrowRight');walkTo('lift');if(run("responses.some(q=>q.label==='Show pass')"))decision('Show pass');decision('Board lift');
for(let i=0;i<350&&run('screen')==='world';i++)frame();decision('Stay on Ray’s');for(let i=0;i<350&&run('screen')==='world';i++)frame();decision('Get off here');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'raySummit');assert.ok(run("crewIds().includes('aubin')"));
walkTo('navajo-blue');console.log('Navajo trail',run('dialogue'),run('responses.map(x=>x.label)'));decision('Start downhill');const rollers=childBridge('downhill','handleDownhillMessage',['game.js'],{SundanceSprites:{blake:noop}});rollers.press('Enter');
steerUntil(rollers,()=>run('screen')!=='downhill',6000,['cotton-mouth','flatnose-from-cotton','rollers']);console.log('JOURNEY Rollers offer',run('[screen,dialogue,responses.map(x=>x.label),crewIds()]'),rollers.cr('[mode,segment.id,health]'));
decision('Stay with me');rollers.pump();assert.ok(run("crewIds().includes('aubin')"));steerUntil(rollers,()=>run('screen')!=='downhill',6000,['navajo-blue-west','montoya','flatnose-from-cotton','flatnose','rollers','baby-enter']);console.log('JOURNEY safe Rollers entry',run('[screen,dialogue,responses.map(x=>x.label),crewIds()]'),rollers.cr('[mode,segment.id,health]'));
assert.ok(run("responses.some(q=>q.label==='Show her a bunny hop')"));console.log('Baby lesson choice',run('dialogue'),run('responses.map(q=>q.label)'));decision('Show her a bunny hop');assert.equal(run('screen'),'baby-park');console.log('JOURNEY baby lesson launched',run('[babyProgress(),crewIds(),downhillSession.segmentAt,babySession.lesson]'));
const park=childBridge('terrain-park','handleBabyMessage',['baby-park-course.js','baby-park-engine.js','baby-trick-art.js','baby-park.js']);
park.tick();console.log('PARK initial',park.cr('[s.mode,babyDemo.phase,babyDemo.step.move,babyDemo.pages]'));
const pageBefore=park.cr('babyDemo.page'),msgBefore=parentPosts.length;tap('Enter');park.pump();console.log('PARK parent relay',pageBefore,park.cr('babyDemo.page'),parentPosts.slice(msgBefore).map(x=>x.m),run('[screen,babySession?.ready,held.size,roomPending(),drinkAnimationPhase(),friendDrinkPhase(),patrolTreatment,gameFontsReady,pendingKelly,activeLesson?.finishing,health]'));assert.equal(park.cr('babyDemo.page'),pageBefore+1,'parent A reaches lesson dialogue');
let missed=false,retries=0;const observedSteps=new Set();
for(let i=0;i<4000&&park.cr("['demo','demo-done'].includes(s.mode)");i++){
 const phase=park.cr('babyDemo.phase'),step=park.cr('babyDemo.step.actor+":"+babyDemo.step.move');observedSteps.add(step);
 if(['intro','outro','retry'].includes(phase)){if(phase==='retry'&&step==='blake:quadcork1800grab'&&!retries){retries++;console.log('JOURNEY landing missed; retry offered',step,run('babyProgress().clean'))}park.press('Enter')}
 else if(phase==='ride'&&park.cr('babyDemo.step.interactive')){
  if(park.cr("babyDemo.q.mode==='ride'&&babyDemo.q.run.feature&&!babyDemo.q.run.courseJumpArmed"))park.press('Enter');
  if(park.cr("babyDemo.q.mode==='trick'"))park.press('ArrowUp');
  if(park.cr("babyDemo.q.mode==='land'&&!!babyDemo.q.run.move")){
   const intentional=step==='blake:quadcork1800grab'&&!retries;
   if(intentional){missed=true}
   else if(park.cr("(()=>{const q=babyDemo.q,w=P.landingWindow(q);return q.run.stage>=w.duration*(w.from+w.to)/2})()"))park.press('x');
  }
 }
 park.tick(1,50);
}
console.log('JOURNEY lesson outcome',Array.from(observedSteps),missed,retries,park.cr('[s.mode,babyDemo?.phase]'),run('[babyProgress(),downhillProgress.learned,coins]'));
assert.ok(missed&&retries);assert.ok(run('babyProgress().done'));assert.ok(run("babyProgress().clean.includes('quadcork1800grab')&&babyProgress().clean.includes('laidoutwildcat')"));

assert.equal(run('coins'),familyWallet);
assert.equal(park.cr('s.mode'),'moon-offer');
park.press('x');assert.equal(run('babyProgress().moonAccepted'),false);assert.equal(run('babyProgress().moonDone'),false);
console.log('JOURNEY declined optional Full Moon',run('[babyProgress(),coins]'),park.cr('s.mode'));
tap('m');park.pump();assert.equal(park.cr('s.mode'),'menu');tap('m');park.pump();assert.equal(park.cr('s.mode'),'prepare');
console.log('JOURNEY ordinary prepare pause/resume after optional decline',park.cr('s.mode'));
console.log('PASS QA4 input journey: earned family reunion, Rollers outing, missed landing/retry, core Baby Park and optional moon decline.');

// QA5: the story pause menu's fourth item is Leave Park, not standalone Board or skis.
tap('m');park.pump();park.press('ArrowUp');assert.equal(park.cr('s.menuIndex'),3);park.press('Enter');park.tick();park.pump();rollers.pump();
assert.equal(run('screen'),'downhill');assert.equal(run('babySession'),null);assert.equal(run('coins'),familyWallet);assert.ok(run('babyProgress().done'));
console.log('QA5 actual Leave Park returns to Rollers',run('[screen,coins,crewIds(),babyProgress()]'));
steerUntil(rollers,()=>run('screen')!=='downhill'||rollers.cr("mode==='finish'"),6000,['rollers','navajo-green','maverick-village']);
assert.equal(rollers.cr('mode'),'finish');const rollersEarned=rollers.cr('run.coins');assert.ok(rollersEarned>=0&&rollersEarned<=4);rollers.press('Enter');for(let i=0;i<60;i++)frame();assert.equal(run('area'),'schoolApproach');assert.equal(run('coins'),familyWallet+rollersEarned);
console.log('QA5 Rollers finish',run('[screen,area,coins,health,crewIds()]'));
walkTo('cafe');for(let i=0;i<45;i++)frame();if(run('screen')!=='world')closeDialogue();walkTo('ollie-kid');decision('Come ride with me');closeDialogue();assert.equal(run('ollieShadowStage()'),1);
walkTo('exit');for(let i=0;i<45;i++)frame();for(let i=0;i<12;i++)tap('ArrowDown');for(let i=0;i<25;i++)tap('ArrowRight');walkTo('lift');if(run("responses.some(q=>q.label==='Show pass')"))decision('Show pass');decision('Board lift');for(let i=0;i<350&&run('screen')==='world';i++)frame();
// Replay wrapper uses DOM body and setAttribute. These shims do not manipulate state.
document.body={append:noop};document.createElement=(tag)=>Object.assign(elem(tag),{setAttribute:noop,remove:noop});
decision('Get off here');for(let i=0;i<45;i++)frame();assert.equal(run('area'),'midway');
walkTo({x:run('scenes.midway.w')-17,y:88});for(let i=0;i<12&&run('screen')==='world';i++)tap('ArrowRight');decision('Start downhill');
const ollieRun=childBridge('downhill','handleDownhillMessage',['game.js'],{SundanceSprites:{blake:noop}});
// Ordinary downhill uses trick assignment after legendary unlocks: B starts from set.
assert.equal(ollieRun.cr('mode'),'set');ollieRun.press('x');
steerUntil(ollieRun,()=>run('screen')!=='downhill'||ollieRun.cr("mode==='finish'"));assert.equal(run('foundItems.ollieTag'),1);
decision('Yes, okay');assert.equal(run('screen'),'replay');
function runShadowTag(){
 const f=frames.at(-1);assert.ok(f.src.includes('shadow-tag'));let t=0,raf,childIdx=0,parentIdx=parentPosts.length;const posts=[],listeners={};
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
 const listen=(k,h)=>{const prior=listeners[k];listeners[k]=prior?e=>{prior(e);h(e)}:h};
 const shadowElem=()=>Object.assign(elem(),{addEventListener:noop,width:320,height:288});
 const vmwin={parent,dispatchEvent:noop};const child=vm.createContext({window:vmwin,location:{origin,search:'?replay=1&embedded=1'},URLSearchParams,Image:class{constructor(){this.complete=false}},CustomEvent:class{},document:{getElementById:shadowElem,querySelector:shadowElem,querySelectorAll:()=>[],addEventListener:listen,createElement:shadowElem,fonts:{load:()=>({finally:fn=>fn()})}},performance:{now:()=>t},requestAnimationFrame:h=>raf=h,addEventListener:listen,console});
 vm.runInContext(fs.readFileSync('dist/shadow-tag/js/game.js','utf8'),child);
 const cr=e=>vm.runInContext(e,child);
 const pump=()=>{for(let i=0;i<12;i++){while(childIdx<posts.length){ctx.evt={source:f.contentWindow,origin,data:posts[childIdx++]};run('handleReplayMessage(evt)')}while(parentIdx<parentPosts.length){const item=parentPosts[parentIdx++];if(item.frame===f)listeners.message({source:parent,origin,data:item.m})}}};
 const press=k=>{listeners.keydown({key:k,preventDefault:noop});listeners.keyup({key:k,preventDefault:noop});pump()};
 pump();assert.equal(cr('mode'),'card');press('Enter');for(let i=0;i<800&&cr("mode!=='end'");i++){t+=50;raf(t);pump()}
 assert.equal(cr('mode'),'end');press('Enter');assert.equal(cr('mode'),'final');press('Enter');assert.equal(run('foundItems.ollieTag'),2);console.log('QA5 actual shadow tag result',posts.at(-1),run('[screen,foundItems.ollieTag,coins]'));
}
runShadowTag();ollieRun.pump();assert.equal(run('screen'),'downhill');
steerUntil(ollieRun,()=>run('screen')!=='downhill'||ollieRun.cr("mode==='finish'"),6000,['stampede-main','lower-stampede','rays-run']);assert.equal(ollieRun.cr('mode'),'finish');
ollieRun.press('Enter');for(let i=0;i<60;i++)frame();assert.ok(run('ollieOutingDone()'));assert.equal(run('ollieShadowStage()'),4);assert.equal(run('foundItems.ollieTag'),2);
console.log('QA5 Ollie outing complete',run('[screen,area,ollieOutingDone(),coins,crewIds(),kidsWithMom()]'));
closeDialogue();walkTo('cafe');for(let i=0;i<45;i++)frame();if(run('screen')!=='world')closeDialogue();walkTo('ollie-kid');decision('Ride together');closeDialogue();walkTo('rj-mom');decision('Ride together');closeDialogue();
assert.deepEqual(Array.from(run('crewIds()')).sort(),['aubin','ollie','rj']);assert.equal(run('kidsWithMom().length'),0);
const finalWallet=run('coins');const reloadCache=new Map(cache),reloadCtx=vm.createContext({document,localStorage:{getItem:k=>reloadCache.get(k),setItem:(k,v)=>reloadCache.set(k,v),removeItem:k=>reloadCache.delete(k)},requestAnimationFrame:noop,navigator:{},location:{origin,search:'',pathname:'/index.html'},performance:{now:()=>now},console});
vm.runInContext(source,reloadCtx);const restored=e=>vm.runInContext(e,reloadCtx);
assert.equal(restored('screen'),'world');assert.equal(restored('area'),'cafe');assert.equal(restored('coins'),finalWallet);assert.equal(restored('health'),5);assert.ok(restored('ollieOutingDone()&&babyProgress().done'));assert.deepEqual(Array.from(restored('crewIds()')).sort(),['aubin','ollie','rj']);
if(process.env.QA_EARNED_SAVE_OUT)fs.writeFileSync(process.env.QA_EARNED_SAVE_OUT,JSON.stringify(Object.fromEntries(cache),null,2));
console.log('PASS QA5 earned three-person family crew and fresh VM reload',restored('[screen,area,coins,health,crewIds(),ollieOutingDone(),babyProgress()]'));
