const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
// SMO 2.0 rentals, run against the real master page and the real downhill stat function.
const R=require('../dist/assets/rentals.js');
const G=require('../dist/assets/gear-catalog.js');
const reload=()=>{const c2=vm.createContext({document,localStorage:ctx.localStorage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});vm.runInContext(source,c2);return s=>vm.runInContext(s,c2)};
const fresh=(coins=100)=>run(`close();coins=${coins};rental=null;purchased={};sold={};basis={};pantsOwned=true;skisOwned=false;playSeconds=100;day=1;area='rentals';screen='world';for(const k in equipped)equipped[k]=false;equipped.board=equipped.boots=equipped.bindings=equipped.jacket=equipped.pants=equipped.gloves=true`);
const buy=id=>run(`openBuy(null);purchase(browseList().find(x=>x.id==='${id}'),null)`);
const wear=id=>run(`toggleGear(ownedGear().find(x=>x.id==='${id}'))`);
const log=s=>console.log('PASS '+s);
assert.equal(new Set(G.ITEMS.map(v=>v.id)).size,G.ITEMS.length);
for(const v of G.ITEMS){assert.ok(fs.existsSync('dist/assets/items/'+v.id+'.png'),v.id);assert.ok(v.short.length<=14,v.short);
 fresh();buy(v.id);assert.equal(run('coins'),100-run(`shopItems.find(x=>x.id==='${v.id}').price`),v.id+' price');assert.ok(run(`inventory().some(x=>x.id==='${v.id}')`),v.id+' in bag');
 buy(v.id);assert.equal(run('coins'),100-run(`shopItems.find(x=>x.id==='${v.id}').price`),'no duplicate');
 wear(v.id);assert.ok(run(`equipped['${v.id}']&&equipped['${v.base}']`),v.id+' worn');assert.ok(!run(`gearWorn('${v.base}')`));
 assert.ok(run('wornIds()').includes(v.base));wear(v.id);assert.ok(!run(`equipped['${v.id}']||equipped['${v.base}']`),v.id+' off');
 assert.equal(run(`sellOffer({id:'${v.id}'})`),Math.floor(run(`shopItems.find(x=>x.id==='${v.id}').price`)/2),'resale '+v.id)}
log(G.ITEMS.length+' new items: buy once, own, wear, take off, resell at half');
fresh(3);buy('board_burton_custom');assert.equal(run('coins'),3);assert.ok(!run('purchased.board_burton_custom'));log('not enough coins changes nothing');
fresh();buy('board_burton_custom');wear('board_burton_custom');assert.equal(run("commitSell(inventory().find(x=>x.id==='board_burton_custom'))"),true);assert.ok(!run('equipped.all_mountain_snowboard||equipped.board_burton_custom'));assert.equal(run('coins'),79);buy('board_burton_custom');assert.equal(run('coins'),37);log('sell then rebuy always loses coins; selling takes it off');
fresh();buy('all_mountain_snowboard');buy('board_skate_banana');wear('all_mountain_snowboard');wear('board_skate_banana');assert.ok(run("gearWorn('board_skate_banana')&&!gearWorn('all_mountain_snowboard')"));wear('all_mountain_snowboard');assert.ok(run("gearWorn('all_mountain_snowboard')&&!equipped.board_skate_banana"));log('switching between an original and a new board');
fresh();buy('board_jones_flagship');wear('board_jones_flagship');let again=reload();assert.ok(again('equipped.board_jones_flagship&&equipped.all_mountain_snowboard'));assert.ok(again('purchased.board_jones_flagship'));log('ownership and outfit survive reload');
fresh();buy('board_capita_doa');wear('board_capita_doa');assert.equal(run("rentalRent('cruiser','snowboard')"),'ok');assert.ok(!run('equipped.board_capita_doa'));assert.equal(run('rentalReturn()'),true);assert.ok(run("gearWorn('board_capita_doa')&&equipped.all_mountain_snowboard"));log('rent over a new board, return, it comes back');
fresh();buy('pant_neon_baggies');wear('pant_neon_baggies');assert.ok(!run('equipped.pants'));assert.ok(run('equipped.snow_pants'));wear('pants');assert.ok(run('equipped.pants&&!equipped.snow_pants&&!equipped.pant_neon_baggies'));log('staff red pants still swap back for teaching');
fresh();run("openBuy(0)");assert.ok(run("browseList().every(x=>x.slot==='Board')"));assert.equal(run('browseList().length'),8);run('openBuy(1)');assert.ok(run("browseList().every(x=>['bundle','shop_skis','ski_poles'].includes(x.base||x.id))"));
let total=0;for(let i=0;i<7;i++){run(`openBuy(${i})`);assert.ok(run('browseList().length')>0&&run('browseList().length')<=12,'shelf '+i);total+=run('browseList().length');run('shopWall()')}run('openBuy(null)');assert.equal(total,run('browseList().length'),'every item is on exactly one shelf');log('seven categories cover everything once');
fresh();run('shopTalk()');run("responses.find(r=>r.label==='Buy Gear').action()");assert.ok(run("responses.some(r=>r.label==='Snowboards')&&responses.some(r=>r.label==='More')"));run('openBuy(4);back()');assert.ok(run("responses.some(r=>r.label==='Helmets and goggles')"));log('Buy Gear opens categories; B returns to them');
// stats
const base=(e={},wax=false,tune=false)=>({speed:wax?1.1:1,accel:e.insulated_jacket?1.1:1,air:e.snowboard_boots?1.15:1,airScore:e.snowboard_boots?1.05:1,trick:e.all_mountain_snowboard?1.1:1,coinRadius:e.riding_gloves?10:8,recovery:e.ski_helmet?.8:1,penalty:e.snow_pants?.8:1,vision:e.ski_goggles?1.1:1,landing:(e.snowboard_bindings?100:0)+(tune?75:0)});
assert.ok(fs.readFileSync('dist/downhill/game.js','utf8').includes("accel:e.insulated_jacket?1.1:1"));
const eq=id=>({[id]:true,[G.byId[id].base]:true});
for(const v of G.ITEMS){const s=G.stats(base,v.sport||'snowboard')(eq(v.id));for(const [k,m] of Object.entries(G.MAX))assert.ok(s[k]<=m,v.id+k)}
assert.equal(G.stats(base,'snowboard')(eq('board_burton_fish')).drag,.96);assert.equal(G.stats(base,'snowboard')({}).drag,.58);
assert.equal(G.stats(base,'snowboard')(eq('jkt_retro_92')).accel,1,'looks-only jacket gives no bonus');
assert.equal(G.stats(base,'snowboard')(eq('ski_k2_pinnacle')).speed,1,'ski stats ignored on a board');assert.equal(G.stats(base,'ski')(eq('ski_k2_pinnacle')).speed,1.07);
const jib=G.stats(base,'snowboard')({jib_saw:true});assert.equal(jib.trick,1.12);assert.equal(jib.landing,100);
assert.equal(G.stats(base,'snowboard')({jib_saw:true,snowboard_bindings:true}).landing,100,'no double bindings');
for(const v of G.ITEMS.filter(v=>v.base==='all_mountain_snowboard'))assert.ok((G.stats(base,'snowboard')(eq(v.id)).trick)<jib.trick,'Jib Saw stays the best trick board: '+v.id);
log('stats apply, stay capped, looks-only items give nothing, Jib Saw keeps its edge');
// General Store
for(const it of G.STORE.filter(it=>!['gift-boxers','gift-panties'].includes(it.id))){fresh();run("browseMode='gift';giftBrowseGroup=null;screen='browse'");assert.ok(run(`giftMenu().some(x=>x.id==='${it.id}')`));run(`purchase(giftMenu().find(x=>x.id==='${it.id}'),null)`);assert.equal(run('coins'),100-it.price);assert.equal(run(`categoryOf(inventory().find(x=>x.id==='${it.id}'))`),'Items');assert.equal(run(`sellOffer({id:'${it.id}'})`),Math.floor(it.price/2));assert.ok(fs.existsSync('dist/assets/items/'+(['gift-boxers','gift-panties'].includes(it.id)?'sundance-underwear-approved':it.id)+'.png'))}
log((G.STORE.length-2)+' ordinary General Store goods: buy, Bag, resell at half');
// Build 245: preserve attached rental bindings and do not rent already-owned upgraded equivalents.
fresh();buy('ski_armada_arv96');buy('skiboot_fulltilt');wear('ski_armada_arv96');wear('skiboot_fulltilt');
assert.equal(run("rentalRent('basic','ski')"),'nothing');
assert.equal(run("rentalRent('cruiser','ski')"),'ok');
assert.ok(run("!equipped.ski_armada_arv96&&equipped.shop_skis"));
assert.equal(run("rentalReturn()"),true);
assert.ok(run("equipped.ski_armada_arv96&&equipped.skiboot_fulltilt&&equipped.shop_skis&&equipped.ski_boots"));
fresh();buy('all_mountain_snowboard');buy('board_burton_custom');wear('board_burton_custom');
assert.equal(run("commitSell(inventory().find(x=>x.id==='all_mountain_snowboard'))"),true);
assert.ok(run("equipped.board_burton_custom&&equipped.all_mountain_snowboard&&!purchased.all_mountain_snowboard"));
assert.ok(run("!inventory().some(x=>x.id==='all_mountain_snowboard')"));
for(const item of G.STORE.filter(it=>!['gift-boxers','gift-panties'].includes(it.id)))assert.ok(run("giftShelfGroups.some(g=>g[4].includes("+JSON.stringify(item.id)+"))"),item.id);
log('upgraded gear avoids needless basic rental; rent/return restores upgrades; selling shadowed base preserves equipped upgrade; every new gift has a shelf');

fresh();run("area='giftInterior';browseMode='gift';giftBrowseGroup=null;screen='browse'");
assert.ok(run("!giftMenu().some(x=>isUnderwear(x.id))&&!giftStockPlacements.some(x=>isUnderwear(x[0]))"));
assert.ok(run("!buyAvailable(giftGoodsById['gift-boxers'])"));run("giftBrowseGroup='underwear-special'");assert.equal(run('giftMenu().length'),0);
run("kaseyQuest={stage:1,store:true};giftBrowseGroup='underwear-special'");assert.equal(run('giftMenu().length'),2);
for(const id of ['gift-boxers','gift-panties']){run("browseMode='gift';giftBrowseGroup='underwear-special';purchase(giftMenu().find(x=>x.id==='"+id+"'),null)");assert.ok(run("inventory().some(x=>x.id==='"+id+"'&&x.slot==='Underwear')"));assert.ok(run("itemIcon('"+id+"').includes('assets/items/approved-icons/" + id + ".png')"))}
run("screen='item';selected='gift-boxers';cursor=0;select()");assert.ok(run("equipped['gift-boxers']&&equipped.pants"));assert.equal(run("itemActionRows(inventory().find(x=>x.id==='gift-boxers'))[0]"),'Unequip');
run("screen='item';selected='gift-panties';cursor=0;select()");assert.ok(run("equipped['gift-panties']&&!equipped['gift-boxers']&&equipped.pants"));let underwearReload=reload();assert.ok(underwearReload("equipped['gift-panties']&&equipped.pants"));
run("area='rayBase';screen='item';selected='gift-panties';cursor=0;select()");assert.ok(run("equipped['gift-panties']"));
run("area='lockerYurt';screen='item';selected='pants';cursor=0;select()");assert.ok(run("equipped['gift-panties']&&!equipped.pants&&!appropriatelyDressed()"));
assert.ok(run("commitSell(inventory().find(x=>x.id==='gift-panties'))"));assert.ok(run("!equipped['gift-panties']&&!inventory().some(x=>x.id==='gift-panties')"));
log('underwear: actual Bag equip, mutually exclusive, independent of pants, indoors only, save/reload, sell and patrol rules');
for(const [id,box] of Object.entries(JSON.parse(run('JSON.stringify(gearApprovedCrops)')))){
 const [file,x,y,w,h]=box;const png=fs.readFileSync('dist/assets/items/'+file);assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);assert.ok(x>=0&&y>=0&&x+w<=1536&&y+h<=1024);
 const small=run('itemIcon('+JSON.stringify(id)+')'),large=run('itemIcon('+JSON.stringify(id)+',true)');const isolated='assets/items/approved-icons/'+id+'.png';assert.ok(small.includes(isolated)&&!small.includes(file));assert.ok(fs.existsSync('dist/'+isolated));assert.ok(large.includes('large')&&large.includes(isolated));assert.ok(!run('itemIcon('+JSON.stringify('rental:'+id)+')').includes(isolated),'rentals keep own art');
}
assert.equal(run('Object.keys(gearApprovedCrops).length'),28);log('All 28 native gear icons use isolated single-item PNGs in shop and Bag');
