const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000,writeFailure=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(writeFailure&&k==='sundance-v10-progress')throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=200;equipped.board=true;equipped.bindings=true;saveGear();saveProgress();enter('deliInterior',128,165);openBrowse('deli')");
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
assert.match(shop('shopWall()'),/class="cursor">▶<\/span>.*?<span>Buy back: Yard Sale Special · 3 coins<\/span>/);
assert.match(shop('shopWall()'),/<span>Skis \+ Ski Boots · 18 coins<\/span>/);
