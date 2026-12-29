const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/assets/tom-quest.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
// SMO 2.0 rentals, run against the real master page and the real downhill stat function.
const R=require('../dist/assets/rentals.js');
const fresh=(coins=20)=>run(`close();coins=${coins};rental=null;purchased={};sold={};basis={};pantsOwned=true;skisOwned=false;playSeconds=100;day=1;area='jakesLower';screen='world';hasPass=true;for(const k in equipped)equipped[k]=false;equipped.board=equipped.boots=equipped.bindings=equipped.jacket=equipped.pants=equipped.gloves=true`);
const on=()=>JSON.parse(run('JSON.stringify(Object.keys(equipped).filter(k=>equipped[k]).sort())'));
const start=['bindings','board','boots','gloves','jacket','pants'];
const saved=()=>JSON.parse(cache.get('sundance-v10-progress'));
let n=0;const ok=name=>{n++;console.log('PASS',name)};
// rent a ski setup
fresh();assert.equal(run("rentalRent('showtime','ski')"),'ok');assert.equal(run('coins'),13);assert.deepEqual(on(),['gloves','jacket','pants','shop_skis','ski_boots','ski_helmet','ski_poles']);
assert.equal(run('missingGear().length'),0);assert.equal(saved().rental.package,'showtime');assert.equal(saved().coins,13);ok('rent ski setup: charged once, worn, saved, can ride');
// marked RENTED, never owned, never sellable or duplicated
assert.deepEqual(JSON.parse(run("JSON.stringify(inventory().filter(x=>x.rental).map(x=>x.name))")),['Skis (RENTED)','Ski Boots (RENTED)','Ski Poles (RENTED)','Helmet (RENTED)']);
assert.equal(run("ownedGear().some(x=>['shop_skis','ski_boots','ski_poles','ski_helmet'].includes(x.id))"),false);assert.equal(run('Object.keys(purchased).length'),0);
assert.equal(run("inventory().filter(x=>x.rental).every(x=>sellOffer(x)===null&&!canToss(x))"),true);assert.equal(run("sellList().some(x=>x.rental||['shop_skis','ski_boots','ski_poles','ski_helmet'].includes(x.id))"),false);
assert.equal(run("['shop_skis','ski_boots','ski_helmet','ski_poles'].every(id=>sellOffer({id})===null)"),true);ok('RENTED in Bag; cannot be sold, traded or tossed; not owned');
// repeat transactions
assert.equal(run("rentalRent('cruiser','ski')"),'busy');assert.equal(run("rentalRent('showtime','snowboard')"),'busy');assert.equal(run('coins'),13);ok('second rental refused, no double charge');
// switching owned and rented through the real Bag actions
run("area='rentals';useGear(ownedGear().find(x=>x.id==='board'))");assert.ok(run('equipped.board'));assert.ok(!run('equipped.shop_skis'));assert.ok(!run("rental.worn.includes('shop_skis')"));assert.equal(run('R=undefined,SundanceRentals.active(rental)'),false);
run("useGear(inventory().find(x=>x.id==='rental:shop_skis'))");assert.ok(run('equipped.shop_skis'));assert.ok(!run('equipped.board'));assert.equal(run('SundanceRentals.active(rental)'),true);ok('switch between owned and rented gear');
// reload mid-rental
assert.equal(cache.get('sundance-v10-equipment').includes('"shop_skis":true'),true);
const reload=()=>{const c2=vm.createContext({document,localStorage:ctx.localStorage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});vm.runInContext(source,c2);return s=>vm.runInContext(s,c2)};
let again=reload();assert.equal(again("rental&&rental.package"),'showtime');assert.ok(again('equipped.shop_skis'));assert.equal(again('coins'),13);assert.equal(again("inventory().filter(x=>x.rental).length"),4);ok('reload keeps the rental, outfit and coins');
// return restores exactly the old outfit, no refund
assert.equal(run('rentalReturn()'),true);assert.deepEqual(on(),start);assert.equal(run('rental'),null);assert.equal(run('coins'),13);assert.equal(saved().rental,null);assert.equal(run('rentalReturn()'),false);ok('return restores owned outfit; no refund; second return does nothing');
// funds and failed saves
fresh(2);assert.equal(run("rentalRent('cruiser','snowboard')"),'poor');assert.equal(run('coins'),2);assert.deepEqual(on(),start);assert.equal(run('rental'),null);ok('insufficient funds changes nothing');
const real=ctx.localStorage.setItem;
for(const bad of ['sundance-v10-progress','sundance-v10-equipment']){fresh();ctx.localStorage.setItem=(k,v)=>{if(k===bad)throw new Error('full');return real(k,v)};assert.equal(run("rentalRent('stomp','snowboard')"),'save',bad);ctx.localStorage.setItem=real;assert.equal(run('coins'),20);assert.equal(run('rental'),null);assert.deepEqual(on(),start)}
fresh();run("rentalRent('stomp','ski')");ctx.localStorage.setItem=()=>{throw new Error('full')};assert.equal(run('rentalReturn()'),false);ctx.localStorage.setItem=real;assert.equal(run('rental.package'),'stomp');assert.ok(run('equipped.shop_skis'));ok('failed save rolls rent and return back');
// expiry waits for a base stop
fresh();run("rentalRent('cruiser','ski')");run("playSeconds+=SundanceRentals.SECONDS+1");
for(const busy of ["area='raySummit'","area='jakesLower';rideMode='ray'","rideMode='';downhillSession={}","downhillSession=null;screen='downhill'","screen='world';activeLesson={}"]){run(busy+';rentalTick()');assert.ok(run('rental&&equipped.shop_skis'),busy)}
run("activeLesson=null;rentalTick()");assert.equal(run('rental'),null);assert.deepEqual(on(),start);ok('expired rental is collected only on foot at a base stop');
fresh();run("rentalRent('cruiser','ski');day=2;rentalTick()");assert.equal(run('rental'),null);ok('a new game day also ends it');
// selling the gear he wore before never strands him
fresh();run("rentalRent('cruiser','snowboard');sold.board=true;purchased.all_mountain_snowboard=false;rentalReturn()");assert.ok(!run('equipped.board'));assert.ok(!run('equipped.all_mountain_snowboard'));assert.ok(run('equipped.boots&&equipped.bindings'));ok('a sold board is not brought back');
// only what is missing
fresh();assert.equal(run("rentalRent('basic','snowboard')"),'nothing');assert.equal(run("rentalRent('basic','ski')"),'ok');assert.equal(run('coins'),18);assert.deepEqual(JSON.parse(run('JSON.stringify(rental.pieces)')),['skis','loanerboots']);assert.equal(run('missingGear().length'),0);ok('basic pieces: only what is missing, 1 coin each');
// quests: rentals never count as owning quest gear
fresh();run("rentalRent('showtime','snowboard')");assert.equal(run('ownsCamSplitboard()'),false);assert.equal(run("purchased.all_mountain_snowboard"),undefined);ok('rentals do not satisfy ownership quests');
// owning the same item: rented and owned stay separate
fresh();run("purchased.all_mountain_snowboard=true;basis.all_mountain_snowboard=14;equipped.board=false;equipped.all_mountain_snowboard=true;rentalRent('stomp','snowboard')");assert.equal(run("inventory().filter(x=>x.id.includes('all_mountain_snowboard')).length"),2);run('rentalReturn()');assert.ok(run('purchased.all_mountain_snowboard&&equipped.all_mountain_snowboard'));ok('owned item of the same kind is untouched');
// older saves and damaged data
cache.set('sundance-v10-progress',JSON.stringify({coins:5}));again=reload();assert.equal(again('rental'),null);assert.equal(again('coins'),5);
for(const junk of [1,'x',{package:'gold',sport:'ski'},{package:'cruiser',sport:'ski',pieces:['splitboard'],until:9},{package:'cruiser',sport:'ski',pieces:['shop_skis']}])assert.equal(R.sanitize(junk),null);ok('older saves load; bad rental data is dropped');
// stats: every advertised number reaches the run, and nothing stacks
const game=fs.readFileSync('dist/downhill/game.js','utf8'),src=game.slice(game.indexOf('function ridingStats'),game.indexOf('let gearStats=ridingStats()'));
const stats=vm.runInNewContext('('+src+')');
const all={all_mountain_snowboard:true,snowboard_boots:true,snowboard_bindings:true,riding_gloves:true,ski_helmet:true};
for(const [key,p] of Object.entries(R.PACKAGES)){
 const rent={package:key,active:true,ids:['all_mountain_snowboard','snowboard_boots','snowboard_bindings']};
 const plain=R.ride(stats,all,false,false,{...rent,active:false}),got=R.ride(stats,all,false,false,rent);
 assert.equal(plain.trick,1,'rented board earns no shop bonus');assert.equal(plain.air,1);assert.equal(plain.landing,0);assert.equal(plain.coinRadius,10,'owned gloves still count');
 for(const [k,v] of Object.entries(p.stats))assert.equal(got[k],v,key+' '+k);
 for(const k of Object.keys(got))if(!(k in p.stats))assert.equal(got[k],plain[k],key+' '+k);
 for(const k of Object.keys(p.stats))assert.ok(new RegExp('gearStats\\.'+k+'\\b').test(game),'run code uses '+k);
}
assert.equal(R.ride(stats,{},true,false,{package:'stomp',active:true,ids:[]}).speed,1.1,'wax still counts, never multiplies');
assert.equal(R.ride(stats,{},false,true,{package:'stomp',active:true,ids:[]}).landing,175);
assert.deepEqual(R.ride(stats,all,false,false,null),stats(all,false,false));ok('package stats apply, no stacking, unchanged without a rental');
// counter menu through the real dialogue
fresh();run('rentalCounter()');assert.deepEqual(JSON.parse(run('JSON.stringify(responses.map(r=>r.label))')),['Ski setup','Snowboard setup','Only what I need']);
run('responses[1].action()');assert.equal(run('screen'),'rental-compare');run("change('d');select()");assert.ok(run('dialogue[0]').includes('4 coins'));run('var yes=responses[0].action;yes();yes()');assert.equal(run('coins'),16);assert.equal(run('rental.package'),'treasure');
run('close();rentalCounter()');assert.deepEqual(JSON.parse(run('JSON.stringify(responses.map(r=>r.label))')),['My rental','Return rental']);run('responses[1].action()');assert.equal(run('rental'),null);ok('counter menu: browse, rent once, inspect, return');
console.log(n+' rental checks passed');
// What child games receive includes rented pieces.
{fresh();run("rentalRent('cruiser','ski')");const got=JSON.parse(run('JSON.stringify(wornIds())'));for(const id of ['shop_skis','ski_boots','ski_helmet','ski_poles','jacket'])assert.ok(got.includes(id),id);assert.ok(!got.includes('board'));assert.ok(run('statusHTML()').includes('RENTED'));console.log('PASS rented gear reaches the runs and the status page')}
{const R=require('../dist/assets/rentals.js');assert.deepEqual(Object.keys(R.DESIGNS).sort(),[...Object.keys(R.PACKAGES),'basic'].sort(),'every rental has a look');assert.equal(new Set(Object.values(R.DESIGNS).map(d=>d.ramp.join())).size,5);assert.ok(R.SETUPS.ski.includes('ski_helmet')&&R.SETUPS.snowboard.includes('ski_helmet'));
fresh();run("rentalRent('stomp','snowboard')");assert.ok(run("rental.worn.includes('ski_helmet')"),'helmet worn');run("enter('rentals',128,100);shopTalk()");assert.ok(run("responses.some(q=>q.label==='My rental')"));console.log('PASS every rental has its own look, helmets included, Ski Shop attendant connected')}
fresh();run("equipped.ski_helmet=true;rentalRent('cruiser','ski')");assert.ok(run('equipped.ski_helmet'));assert.ok(!run("rental.worn.includes('ski_helmet')"));assert.equal(run('rentalReturn()'),true);assert.ok(run('equipped.ski_helmet'));console.log('PASS his own ski helmet stays on')
// Real production art overrides preserve source paths, render cache invalidation, and all offline paths.
{
 const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
 const code=fs.readFileSync('dist/assets/rentals.js','utf8');
 const pending=[];
 class TestImage {constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;pending.push(this)}set src(s){this._src=s}get src(){return this._src}}
 const sandbox=vm.createContext({Image:TestImage,Date,document:{currentScript:{src:'https://example.test/assets/rentals.js'},createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(4)}),putImageData(){}})})},localStorage:{getItem:()=>JSON.stringify({rental:{package:'cruiser',sport:'ski',pieces:['shop_skis'],worn:['shop_skis'],until:1800}})}});
 vm.runInContext(code,sandbox);const RR=sandbox.SundanceRentals;
 const board={src:'https://example.test/assets/characters/layers-crew-v27/shop-skis.png',complete:true,naturalWidth:320,naturalHeight:256};
 const oldKey=RR.lookKey();RR.paint('shop_skis',board);
 const im=pending[0];assert.equal(im.src,'https://example.test/assets/rentals/cruiser/layers-crew-v27/shop-skis.png');
 im.complete=true;im.naturalWidth=320;im.naturalHeight=256;im.onload();
 assert.notEqual(RR.lookKey(),oldKey);assert.equal(RR.paint('shop_skis',board),im);
 assert.equal(RR.icon('cruiser','assets/items/shop_skis.png'),'https://example.test/assets/rentals/cruiser/items/shop_skis.png');
 const sw=fs.readFileSync('dist/sw.js','utf8');
 for(const design of ['cruiser','treasure','stomp','showtime']){
  assert.equal(RR.DESIGNS[design].art.length,16);
  for(const end of RR.DESIGNS[design].art){const path='assets/rentals/'+design+'/'+end;assert.ok(fs.existsSync('dist/'+path),path);assert.ok(sw.includes('./'+path),path);}
 }
 console.log('PASS 64 real rental override paths, cache refresh on load, correct item icon, offline precache');
}
for(const hub of ['flatheadLower','redsBase']){fresh();run("rentalRent('cruiser','ski');playSeconds+=SundanceRentals.SECONDS+1;area='"+hub+"';rentalTick()");assert.equal(run('rental'),null,hub)}
console.log('PASS rental expiry at both remote base stations');
// Rental boards include bindings, not a separately rented or separately charged article.
fresh();run("area='rentals';rentalRent('cruiser','snowboard')");
assert.ok(run("equipped.all_mountain_snowboard&&equipped.snowboard_bindings"));
assert.ok(run("inventory().some(x=>x.rental==='all_mountain_snowboard'&&x.name.includes('with bindings'))"));
assert.ok(!run("inventory().some(x=>x.rental==='snowboard_bindings')"));
run("rentalToggle(inventory().find(x=>x.rental==='all_mountain_snowboard'))");
assert.equal(run("equipped.all_mountain_snowboard||equipped.snowboard_bindings"),false);
run("rentalToggle(inventory().find(x=>x.rental==='all_mountain_snowboard'))");
assert.ok(run("equipped.all_mountain_snowboard&&equipped.snowboard_bindings"));
run("useGear(ownedGear().find(x=>x.id==='bindings'))");
assert.ok(run("equipped.bindings&&!equipped.all_mountain_snowboard&&!equipped.snowboard_bindings"));
run("rentalReturn()");assert.deepEqual(on(),start);
fresh();run("sold.bindings=true;equipped.bindings=false;area='rentals'");
assert.deepEqual(JSON.parse(run("JSON.stringify(SundanceRentals.missing('snowboard',rentalOwnedIds()))")),['board','bindings']);
assert.equal(run("rentalRent('basic','snowboard')"),'ok');assert.equal(run('coins'),19);
assert.ok(run("equipped.board&&equipped.bindings"));assert.equal(run("inventory().filter(x=>x.rental).length"),1);
run("rentalReturn()");assert.equal(run('equipped.bindings'),false);
console.log('PASS rental board and attached bindings charged/equipped/toggled together; owning an incomplete board rents the complete setup for one coin');
fresh();run("rentalShelf('snowboard',3)");
assert.equal(run('screen'),'rental-compare');assert.equal(run('cursor'),3);
assert.match(run('rentalCompareHTML()'),/data-rental-row="3" class="rental-card selected"/);
assert.match(run('rentalCompareHTML()'),/assets\/rentals\/showtime\/items\/all_mountain_snowboard.png/);
assert.doesNotMatch(run('rentalCompareHTML()'),/snowboard_bindings.png/);
run("change('u');change('u');change('u')");
assert.equal(run('cursor'),0);assert.match(run('rentalCompareHTML()'),/data-rental-row="0" class="rental-card selected"/);
console.log('PASS pictured gear preview follows selected package and attached bindings are not a separate item');
// Selling the separately owned copy must not unequip the identically shaped rental.
fresh();run("purchased.all_mountain_snowboard=true;basis.all_mountain_snowboard=14;equipped.board=false;equipped.all_mountain_snowboard=true;area='rentals';rentalRent('stomp','snowboard');area='rentals'");
assert.equal(run("gearWorn('all_mountain_snowboard')"),false,'the owned copy is not the rented copy');
assert.equal(run("commitSell(ownedGear().find(x=>x.id==='all_mountain_snowboard'))"),true);
assert.ok(run("!purchased.all_mountain_snowboard&&equipped.all_mountain_snowboard&&equipped.snowboard_bindings&&SundanceRentals.active(rental)"),'sold owned board must preserve rental board and attached bindings');
again=reload();assert.ok(again("equipped.all_mountain_snowboard&&equipped.snowboard_bindings&&SundanceRentals.active(rental)"),'reload retains rental outfit and package');
assert.equal(run('rentalReturn()'),true);assert.ok(run('equipped.board&&!equipped.all_mountain_snowboard'),'return restores spare owned board, not sold board');
console.log('PASS independent owned sale while matching active rental remains worn until return');
fresh();run("purchased.shop_skis=purchased.ski_boots=purchased.ski_poles=true;area='rentals';rentalRent('cruiser','ski');area='rentals'");
for(const id of ['shop_skis','ski_boots','ski_poles']){assert.equal(run("gearWorn('"+id+"')"),false);assert.equal(run("commitSell(ownedGear().find(x=>x.id==='"+id+"'))"),true);assert.ok(run("equipped['"+id+"']"),id)}
assert.equal(run('missingGear().length'),0);assert.ok(run('SundanceRentals.active(rental)'));again=reload();assert.equal(again('missingGear().length'),0);assert.ok(again('SundanceRentals.active(rental)'));
console.log('PASS separately owned skis/boots/poles can be sold without disabling matching rented riding gear');

// Late-game reward while riding rented equipment must stop the rental board's
// package bonus and not mark Tom's owned reward as a rented copy.
fresh(50);run("tomQuest={stage:2,rode:true};rentalRent('stomp','snowboard');area='raySummit'");
const rentedBefore=run('JSON.stringify(rental)');
assert.equal(run('SundanceRentals.active(rental)'),true);
ctx.localStorage.setItem=()=>{throw Error('full')};
assert.equal(run('tomWin()'),false);
ctx.localStorage.setItem=real;
assert.equal(run('tomQuest.stage'),2);
assert.equal(run('JSON.stringify(rental)'),rentedBefore);
assert.equal(run('equipped.jib_saw'),false);
assert.equal(run('tomWin()'),true);
assert.equal(run('equipped.jib_saw'),true);
assert.equal(run('SundanceRentals.active(rental)'),false,'the rented snowboard package cannot boost the earned Jib Saw');
assert.ok(run("rental.worn.every(id=>!['all_mountain_snowboard','snowboard_bindings','board','bindings'].includes(id))"),'both attached rental pieces taken off together');
assert.ok(run("rental.worn.includes('snowboard_boots')"),'rental boots remain on');
assert.equal(run('missingGear().length'),0);
again=reload();assert.ok(again('equipped.jib_saw&&!SundanceRentals.active(rental)&&hasBindings()'));
assert.equal(run('rentalReturn()'),true);
assert.equal(run('equipped.jib_saw'),true);
assert.ok(run('!equipped.bindings&&!equipped.snowboard_bindings&&hasBindings()'),'return does not equip a second set of bindings over Tom’s integrated pair');
assert.equal(run('missingGear().length'),0);
console.log('PASS Tom reward replaces rental board and its binding pair, preserves boots temporarily, survives reload/failed write and returns rental.');

