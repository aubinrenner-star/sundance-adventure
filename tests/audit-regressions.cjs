const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000,writeFailure=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(writeFailure&&k==='sundance-v10-progress')throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=200;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();saveProgress();enter('deliInterior',128,165);openBrowse('deli')");
const initial=JSON.parse(cache.get('sundance-v10-progress'));writeFailure=true;
assert.equal(r('purchase(DELI_MENU[2])'),false);assert.equal(r('coins'),200);assert.equal(r('food.deli_sandwich'),undefined);
r("enter('rentals',128,128);openBrowse('sell')");
assert.equal(r('commitSell(inventory().find(x=>x.id==="board"))'),false);assert.equal(r('equipped.board'),true);assert.equal(r('coins'),200);assert.equal(r('sold.board'),undefined);
r("enter('ticketApproach',64,192)");assert.equal(r('buyTicket("day",close)'),false);assert.equal(r('coins'),200);assert.notEqual(r('dayPassDay'),r('day'));
r("enter('midway',224,96);launchDownhill();beginDownhillGear(downhillSession)");assert.equal(r('bankDownhill({routeId:"stampede",score:400,coins:3,sunEligible:true,health:5})'),false);assert.equal(r('coins'),200);assert.equal(r('downhillSession.paid'),false);assert.equal(r('runSunAwards.stampede'),undefined);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,initial.coins);
assert.equal(r('bankDownhill({routeId:"stampede",score:400,coins:-3,sunEligible:true,health:5})'),false);
assert.equal(r('bankDownhill({routeId:"stampede",score:NaN,coins:3,sunEligible:true,health:5})'),false);
assert.equal(r('coins'),200);
writeFailure=false;assert.equal(r('bankDownhill({routeId:"stampede",score:400,coins:3,sunEligible:true,health:5})'),true);assert.equal(r('coins'),203);assert.equal(r('runSunAwards.stampede'),true);r('leaveDownhill()');
r("buyTicket('day',close)");assert.equal(r('coins'),103);assert.equal(r('buyTicket("day",close)'),false);assert.equal(r('coins'),103);
r("bookState=1;foundItems.book=true;bookOffer()");writeFailure=true;r('select()');assert.equal(r('bookState'),1);assert.equal(r('foundItems.book'),true);assert.equal(r('coins'),103);
r("kidsCheck=1;rjState=2;ollieChecked=true;aubinKidsReport()");assert.equal(r('kidsCheck'),1);assert.equal(r('coins'),103);
writeFailure=false;
r("bookState=0;foundItems.book=false;notices.length=0;bookOffer();select();bookOffer();select()");assert.equal(r('notices.filter(x=>x.title==="New Quest: Fetch Aubin’s Book").length'),1);
assert.equal(r('trailMarkKey("Marmott Gulch")'),'marmot-gulch');assert.equal(r('trailMarkKey("Boot Hill Exp.")'),'boot-hill');assert.equal(r('trailMarkKey("Tango")'),'jango');
r("runMarks['navajo-blue']=true;runSunAwards['navajo-blue']=true");assert.equal(r('trailCompleted({kind:"trail",name:"Navajo Cat Track"})'),true);assert.equal(r('trailStar("navajo-cat-track")'),true);
r("enter('chair',80,90);chairPhase='approach';chairStarted=1000");const a=JSON.parse(r('JSON.stringify(currentMapMarker())'));now=6000;const b=JSON.parse(r('JSON.stringify(currentMapMarker())'));assert.notDeepEqual(a,b);r("enter('deliInterior',128,165)");const deli=JSON.parse(r('JSON.stringify(currentMapMarker())'));r("enter('owlInterior',128,165)");assert.notDeepEqual(deli,JSON.parse(r('JSON.stringify(currentMapMarker())')));
console.log('PASS storage-failure rollback for Deli purchase, equipped sale, day ticket and downhill reward; repeat day purchase denied; repeat Aubin notice suppressed; trail aliases, moving chair marker and interior marker distinct');

// Exercise the visible confirmations. Calling commitSell directly bypasses the error return.
cache.clear();
const shop=boot().run;
shop("gotReady=true;saveFlag('sundance-v10-ready');coins=30;equipped.board=true;saveGear();enter('rentals',128,128);saveProgress()");
function inspect(mode,id){
 shop('wouldStrand=()=>false'); // this test sells every piece; the last-ride guard has its own test
 shop("openBrowse('"+mode+"');cursor=browseList().findIndex(x=>x.id==='"+id+"')");
 assert.ok(shop('cursor')>=0,id);
 shop('select();select()');
 assert.equal(shop('screen'),'choice');
}
function chooseTrade(item,credit){
 inspect('buy',item);
 shop("cursor=1;select();cursor=sellList().findIndex(x=>x.id==='"+credit+"')");
 assert.ok(shop('cursor')>=0);
 shop('select()');
}
inspect('sell','board');
writeFailure=true;
shop('select()');
assert.equal(shop('screen'),'dialog','the player must see why the sale failed');
assert.match(shop('dialogue[0]'),/could not save/i);
assert.ok(shop('coins===30 && equipped.board && !sold.board'));
shop('back()');
assert.equal(shop('screen'),'browse');
assert.equal(shop('browseList()[cursor].id'),'board');
writeFailure=false;
inspect('sell','helmet');
shop('select()');
assert.equal(shop('coins'),31);
chooseTrade('helmet','board');
assert.doesNotMatch(shop('dialogue.join(" ")'),/-2/);
assert.match(shop('dialogue.join(" ")'),/2 coins back/i);
shop('back()');
assert.ok(shop("screen==='browseDetail' && coins===31 && equipped.board && sold.helmet"));
chooseTrade('helmet','goggles');
assert.match(shop('dialogue.join(" ")'),/even trade/i);
shop('cursor=1;select()');
assert.equal(shop('coins'),31);
chooseTrade('helmet','board');
writeFailure=true;
shop('select()');
assert.ok(shop("screen==='dialog' && coins===31 && equipped.board && !sold.board && sold.helmet"));
shop('select()');
assert.equal(shop('browseList()[cursor].id'),'helmet');
writeFailure=false;
chooseTrade('helmet','board');
shop('var sameTrade=responses[0].action; select();sameTrade()');
assert.ok(shop("screen==='browse' && coins===33 && !equipped.board && sold.board && !sold.helmet"));
assert.match(shop("notices.at(-1).detail"),/2 coins back/);
assert.ok(boot().run("coins===33 && sold.board && !sold.helmet && !equipped.board"));
chooseTrade('first-aid-kit','jacket');
assert.match(shop('dialogue.join(" ")'),/4 coins/);
shop('coins=3;select()');
assert.ok(shop("coins===3 && !sold.jacket && firstAidCharges===0"));
shop("coins=4");
chooseTrade('first-aid-kit','jacket');
shop('select()');
assert.ok(shop('coins===0 && sold.jacket && firstAidCharges===3'));
assert.ok(boot().run('coins===0 && sold.jacket && firstAidCharges===3'));
console.log('PASS visible failed sale and retry, trade surplus, even and short funds, cancel, repeat, equipped rollback, receipt and reload');
assert.match(shop('shopWall()'),/<span class="wall-tag">3<\/span><span class="wall-label">Buy back: Yard Sale Special<\/span>/);
assert.match(shop('shopWall()'),/<span class="wall-tag">27<\/span><span class="wall-label">Skis \+ Boots<\/span>/);

// Revisit the same counters on a single save. Only the approaches are staged.
cache.clear();
let visit=boot().run;
function wallet(coins,dollars,cookies){
 assert.deepEqual(Array.from(visit('[coins,sunTotal(),food.cookie||0]')),[coins,dollars,cookies]);
 const data=JSON.parse(cache.get('sundance-v10-progress'));
 assert.equal(data.coins,coins);
 assert.equal(data.sunSpent,2-dollars);
 assert.equal(data.food.cookie||0,cookies);
}
visit("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;equipped.boots=true;saveGear();coins=11;sunTutorialSeen=true;collectSunDollar('sundollar');collectSunDollar('yurtDollar');enter('cafe',152,87);close();cafeCounter();select();select();select();select()");
wallet(9,2,1);
visit("close();enter('landmarks',228,133);move(0,-1,22);move(0,-1,100);select();select()");
assert.equal(visit('browseMode'),'deli');
visit("cursor=2;select();select();back();back()");
assert.ok(visit("screen==='browse' && cursor===2"));
wallet(9,2,1);
writeFailure=true;
visit('select();select();select()');
assert.ok(visit("screen==='dialog' && !food.deli_sandwich"));
wallet(9,2,1);
visit('back()');
assert.ok(visit("screen==='browse' && cursor===2"));
writeFailure=false;
visit("cursor=0;select();select();var payCookie=responses[0].action;select();payCookie()");
wallet(8,2,2);
visit("back();cursor=1;select();select();back()");
wallet(8,2,2);
visit('select()');
writeFailure=true;
visit('select()');
assert.match(visit('dialogue[0]'),/could not save/i);
wallet(8,2,2);
writeFailure=false;
visit('back();select();var redeemCookie=responses[0].action;select();redeemCookie()');
wallet(8,1,3);
visit("close();saveLocation()");
visit=boot().run;
assert.ok(visit("restoreLocation() && area==='deliInterior'"));
wallet(8,1,3);
assert.equal(visit("inventory().filter(i=>i.id==='cookie').length"),1);
assert.equal(visit("collectSunDollar('sundollar')"),false);
visit("close();move(0,1,120)");
assert.equal(visit('area'),'landmarks');
visit("enter('rentals',129,100);openBrowse('buy');cursor=browseList().findIndex(i=>i.id===FIRST_AID_ID);select();select();select()");
wallet(2,1,3);
assert.equal(visit('firstAidCharges'),3);
visit("close();enter('landmarks',228,133);move(0,-1,22);move(0,-1,100);select();select();cursor=2;select();select();select()");
assert.equal(visit('dialogue[0]'),'You don’t have enough coins.');
visit("back()");
assert.ok(visit("screen==='browse' && cursor===2"),'B must return to the sandwich row after insufficient funds');
wallet(2,1,3);
visit("renderOverlay()");
assert.match(visit('overlay.innerHTML'),/Cookie<br><small>1 coin · In Bag ×3</);
visit('cursor=0;select();select()');
assert.equal(visit('responses[0].label'),'Buy for 1 coin');
visit("back();back();back();cursor=1;select();select()");
assert.match(visit('dialogue[0]'),/Spend 1 Sun Dollar on Cookie/);
visit("back();close();enter('cafe',152,87);cafeCounter();select();renderOverlay()");
assert.match(visit('overlay.innerHTML'),/Cookie<br><small>2 coins · In Bag ×3</);
visit("select();select();select();saveLocation()");
visit=boot().run;
wallet(0,1,4);
assert.ok(visit("firstAidCharges===3 && !food.deli_sandwich"));
assert.equal(visit('inventory().find(it=>it.id==="cookie").name'),'Cookie ×4');
console.log('PASS café, Deli, Sun Dollar cancellation and retry, shop, short funds, shared counts, re-entry and two reloads');
assert.equal(visit("currencyUnits('1 coin · 11 coins · 21 Sun Dollars')"),'1 coin · 11 coins · 21 Sun Dollars');
visit("enter('giftInterior',128,165);openGiftBrowse();cocoaState=2;food.cocoa=1");
assert.equal(visit("counterPrice(browseList().find(it=>it.id==='cocoa'))"),'3 coins · In Bag ×2');

// Hold down into the pictured SHOP arrow. Walk-bys and button entry stay independent.
cache.clear();
let stairs=boot().run;
stairs("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;equipped.boots=true;saveGear();coins=11;saveProgress();enter('cafe',213,132)");
function hold(key,frames){
 stairs("setHeld('pad','"+key+"')");
 for(let i=0;i<frames;i++)stairs('tick('+(now+=16)+')');
 stairs("release('pad')");
 const stopped=stairs('player.y');
 stairs('tick('+(now+=16)+')');
 assert.equal(stairs('player.y'),stopped,'stop on release');
}
hold('d',12);
assert.equal(stairs('area'),'rentals','Down at the SHOP arrow enters downstairs');
assert.ok(stairs("screen==='world' && valid(player.x,player.y) && nearest()?.type==='exit'"));
stairs=boot().run;
assert.ok(stairs("restoreLocation() && area==='rentals' && coins===11"));
stairs('close()');
hold('u',14);
assert.ok(stairs("area==='cafe' && valid(player.x,player.y) && nearest()?.type==='stairs'"));
stairs("setHeld('menu','m');release('menu')");
assert.equal(stairs('screen'),'menu');
stairs("back();enter('cafe',199,150);move(1,0,20)");
assert.equal(stairs('area'),'cafe','passing across the stair tile');
stairs("enter('cafe',201,132);move(0,1,38)");
assert.equal(stairs('area'),'cafe','passing beside the stair tile');
stairs("enter('cafe',213,166);move(0,1,16)");
assert.equal(stairs('area'),'cafe','walk away after coming upstairs');
stairs("enter('cafe',213,150);select()");
assert.equal(stairs('area'),'rentals','A still takes the stairs');
stairs('select()');
assert.equal(stairs('area'),'cafe','A brings Blake back up');
stairs("enter('deliInterior',128,89);openBrowse('deli');render()");
assert.match(stairs('hint.textContent'),/A Inspect/);
stairs('select();render()');
assert.match(stairs('hint.textContent'),/A Confirm/);
assert.match(stairs('overlay.innerHTML'),/11 coins/);
console.log('PASS Creekside stairs hold, release, reload, return, walk-by and A, plus counter controls and wallet label');

// During the village fade, neither input nor interruption may strand the player.
cache.clear();
const crossing=boot().run;
crossing("gotReady=true;saveFlag('sundance-v10-ready');coins=17;saveProgress();enter('ticketApproach',links.ticketApproach.up.at,26)");
function press(key){crossing("setHeld('button','"+key+"');release('button')")}
function advanceFrames(n){for(let i=0;i<n;i++)crossing('tick('+(now+=16)+')')}
function checkCrossing(key,to){
 const from=crossing('area');
 crossing("setHeld('direction','"+key+"')");
 for(let i=0;i<14&&!crossing('pendingTravel');i++)advanceFrames(1);
 assert.ok(crossing('pendingTravel'));
 crossing("release('direction')");
 for(const expected of [from,to]){
  assert.equal(crossing('area'),expected);
  for(const button of ['m','a','b','m'])press(button);
  assert.equal(crossing('screen'),'world');
  const reload=boot().run;
  assert.ok(reload("restoreLocation() && valid(player.x,player.y)"));
  assert.equal(reload('area'),from,'save stays on the last settled side of the crossing');
  advanceFrames(8);
 }
 assert.ok(crossing("!pendingTravel && valid(player.x,player.y) && !held.size && coins===17"));
 const arrived=boot().run;
 assert.ok(arrived('restoreLocation() && valid(player.x,player.y) && coins===17'));
 assert.equal(arrived('area'),to);
 press('m');assert.equal(crossing('screen'),'menu');
 press('b');assert.equal(crossing('screen'),'world');
}
checkCrossing('u','schoolApproach');
checkCrossing('l','ticketApproach');
console.log('PASS Tickets and school both ways, rapid inputs and reload on both halves of each fade');
