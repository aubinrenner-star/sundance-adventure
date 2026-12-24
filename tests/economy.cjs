const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
// Economy rules, run against the real master page.
const reset=()=>run("close();coins=0;purchased={};sold={};basis={};food={};sunGoods={};sunSpent=0;runSunAwards={};foundItems={};firstAidCharges=0;hasPass=true;dayPassDay=0;waxArmed=false");
const give=n=>run(`for(let i=0;i<${n};i++)runSunAwards['t'+i]=true`);
const redeem=(where,id)=>run(`(()=>{openSunExchange('${where}',close);const list=sunRewards.filter(r=>r.counter==='${where}');cursor=list.findIndex(r=>r.id==='${id}');select();if(screen==='choice'){cursor=0;select()}close()})()`);
// Sun Dollar goods: charged once, never convertible back to coins.
for(const [where,id,cost] of [['gift','gift-tee-teal',2],['gift','gift-long-sleeve',2],['gift','gift-hoodie',2]]){
 reset();give(10);redeem(where,id);assert.equal(run('sunTotal()'),10-cost,id);assert.equal(run(`purchased['${id}']`),true,id);
 redeem(where,id);assert.equal(run('sunTotal()'),10-cost,id+' duplicate');
 assert.equal(run(`sellOffer({id:'${id}'})`),null,id+' must not sell');assert.equal(run('coins'),0);
}
reset();redeem('gift','gift-tee-teal');assert.equal(run("purchased['gift-tee-teal']"),undefined,'no Sun Dollars, no goods');
reset();give(2);redeem('deli','deli_coffee');assert.equal(run('food.deli_coffee'),1);
// Failed save charges nothing.
reset();give(10);const realSet=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw new Error("full")};redeem('gift','gift-hoodie');ctx.localStorage.setItem=realSet;
assert.equal(run('sunTotal()'),10);assert.equal(run("purchased['gift-hoodie']"),undefined);
// Snacks can be eaten; one at a time, each restoring one heart.
reset();run("food.cookie=2;health=3;screen='item';selected='cookie';cursor=0");
assert.equal(run("itemActionRows(inventory().find(x=>x.id==='cookie'))[0]"),'Eat');
run('select();cursor=0;select()');assert.equal(run('food.cookie'),1);assert.equal(run('health'),4);
// Cam's free avalanche pack cannot be sold for nothing.
reset();run("purchased.avalanche_pack_kit=true;basis.avalanche_pack_kit=0");assert.equal(run("sellOffer({id:'avalanche_pack_kit'})"),null);
// No shop purchase can be resold at a profit.
for(const it of run('JSON.parse(JSON.stringify(shopItems))')){reset();run(`coins=1000;purchased['${it.id}']=true;basis['${it.id}']=${it.price}`);const o=run(`sellOffer({id:'${it.id}'})`);if(o!==null)assert.ok(o<it.price,it.id)}
// Quest rewards and prices come from one table.
reset();run("robQuestStage=1;area='owlInterior';coins=SUNDANCE_ECONOMY.robBottle-1;buyRobBottle()");assert.equal(run('robQuestStage'),1);assert.equal(run('coins'),11);
// Broke with teaching gear sold: free recovery still exists.
reset();run("pantsOwned=true;skisOwned=true;for(const id of ['board','bindings','pants','skis','loanerboots'])sold[id]=true;area='lockerYurt'");
assert.equal(run('reclaimEmergencyGear()'),true);assert.equal(run('coins'),0);assert.equal(run("['board','bindings','pants','skis','loanerboots'].some(id=>sold[id])"),false);
// Full hearts stay full; a failed save keeps both the food and the heart count.
reset();run("food.cookie=1;health=5;screen='item';selected='cookie';cursor=0;select();cursor=0;select()");assert.equal(run('health'),5);assert.equal(run('food.cookie'),undefined);
reset();run("food.cookie=1;health=3;screen='item';selected='cookie';cursor=0;select();cursor=0");const set2=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw new Error('full')};run('select()');ctx.localStorage.setItem=set2;assert.equal(run('food.cookie'),1);assert.equal(run('health'),3);
// Aubin's beer money is paid once.
reset();run("miniPay={};bookState=2;foundItems.aubinIdQuest=true;area='cafe';aubinTalk();close();aubinTalk();close()");assert.equal(run('coins'),5);
// Repeatable mini-game coins: 10 per game per 10 minutes.
assert.equal(run("miniGameCoins('a',4,1000)+miniGameCoins('a',4,2000)+miniGameCoins('a',4,3000)+miniGameCoins('a',4,4000)"),10);
assert.equal(run("miniGameCoins('b',3,4000)"),3);assert.equal(run("miniGameCoins('a',4,601001)"),4);
console.log('PASS economy: redemption, duplicates, no conversion, rollback, snacks, resale, affordability, recovery.');
// Wax consumes a purchased Pocket Wax exactly once, never charges a second coin fee.
reset();run("coins=2;waxArmed=false;area='rentals'");assert.equal(run('benchWax()'),false);assert.equal(run('coins'),2);assert.equal(run('waxArmed'),false);
run("coins=20;openBuy(null)");assert.equal(run("purchase(catalog.find(x=>x.id==='pocket_wax'),null)"),false,'malformed raw catalogue entry cannot corrupt currency');assert.equal(run('coins'),20);run('openBuy(null)');const waxPrice=run("browseList().find(x=>x.id==='pocket_wax').price");assert.equal(run("purchase(browseList().find(x=>x.id==='pocket_wax'),null)"),true);assert.equal(run('coins'),20-waxPrice);
assert.equal(run('benchWax()'),true);assert.equal(run('coins'),20-waxPrice);assert.equal(run('waxArmed'),true);assert.equal(run("!!purchased.pocket_wax"),false);
assert.equal(run('benchWax()'),false);assert.equal(run('coins'),20-waxPrice);assert.equal(run('waxArmed'),true);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).waxArmed,true);
run("waxArmed=false;coins=0");assert.equal(run('benchWax()'),false);assert.equal(run('waxArmed'),false);
run("waxArmed=false;coins=2;purchased.pocket_wax=true;basis.pocket_wax=3");const waxSet=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw new Error('full')};assert.equal(run('benchWax()'),false);ctx.localStorage.setItem=waxSet;
assert.equal(run('coins'),2);assert.equal(run('waxArmed'),false);assert.equal(run('purchased.pocket_wax'),true);assert.equal(run('basis.pocket_wax'),3);
console.log('PASS purchased wax, no double charge, missing item and failed-save rollback');
run("coins=2;waxArmed=false;benchWax();benchRun={wax:true,started:false}");assert.equal(run('beginDownhillGear(benchRun)'),true);assert.equal(run('waxArmed'),false);assert.equal(run('beginDownhillGear(benchRun)'),false);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).waxArmed,false);
console.log('PASS armed wax consumed on first run start only');
// Walk-up bench: usable reach, independent services, no duplicate or failed-save charge.
reset();run("enter('rentals',149,181);player.facing='d';coins=3;bindingTuneArmed=false;equipped.board=true;equipped.bindings=true");
assert.equal(run("nearest()?.type"),'tuneBench');assert.equal(run('valid(149,181)'),true);assert.equal(run('valid(149,199)'),false);
run('select()');assert.equal(run("responses[0].label"),'Wax base');assert.equal(run("responses[1].label"),'Use item');assert.equal(run("responses[2].label"),'Tighten bindings · 1 coin');
run('cursor=2;select()');assert.equal(run('screen'),'tune-work');assert.equal(run('coins'),3);assert.equal(run('bindingTuneArmed'),false);assert.match(run('tuneWorkHTML()'),/four screws/);
run('select();change("r");select()');assert.equal(run('coins'),3);assert.equal(run('bindingTuneArmed'),false);
run('back()');assert.equal(run('screen'),'choice');assert.equal(run('tuneWork'),null);assert.equal(run('coins'),3);
run('cursor=2;select();select();select();select()');assert.equal(run('coins'),3);assert.equal(run('bindingTuneArmed'),false);assert.match(run('tuneWorkHTML()'),/✓/);
run('select()');assert.equal(run('coins'),2);assert.equal(run('bindingTuneArmed'),true);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).bindingTuneArmed,true);
assert.equal(run('benchBindings()'),false);assert.equal(run('coins'),2);
run("purchased.pocket_wax=true;benchWax()");assert.equal(run('coins'),2);assert.equal(run('waxArmed'),true);assert.equal(run("!!purchased.pocket_wax"),false);
run("benchRun={wax:true,bindingTune:false,started:false};beginDownhillGear(benchRun)");assert.equal(run('waxArmed'),false);assert.equal(run('bindingTuneArmed'),true,'ski run does not consume binding tune');
run("benchRun={wax:false,bindingTune:true,started:false};beginDownhillGear(benchRun)");assert.equal(run('bindingTuneArmed'),false);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).bindingTuneArmed,false);
run("coins=1;bindingTuneArmed=false;equipped.board=true;equipped.bindings=true");const tuneSet=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw new Error('full')};assert.equal(run('benchBindings()'),false);ctx.localStorage.setItem=tuneSet;assert.equal(run('coins'),1);assert.equal(run('bindingTuneArmed'),false);
console.log('PASS walk-up bench menu, wax/tune independence, save, consumption, failed-save rollback');

// Wax interaction completes all four areas, rather than charging on menu selection.
run("coins=2;waxArmed=false;bindingTuneArmed=false;area='rentals';equipped.board=true;equipped.bindings=true;purchased.pocket_wax=true;basis.pocket_wax=3;tuneBenchMenu();cursor=1;select();cursor=0;select()");
assert.equal(run('screen'),'tune-work');assert.match(run('tuneWorkHTML()'),/four wax sections/);assert.match(run('tuneWorkHTML()'),/Uses one Pocket Wax when finished/);assert.doesNotMatch(run('tuneWorkHTML()'),/1 coin when finished/);
run('select();select();change("l");select()');assert.equal(run('coins'),2);assert.equal(run('waxArmed'),false);
run('change("r");select();select()');assert.equal(run('coins'),2);assert.equal(run('waxArmed'),true);assert.equal(run('tuneWork'),null);assert.equal(run('!!purchased.pocket_wax'),false);
console.log('PASS physical bench work: four areas/screws, cancellation free, no repeat payment, final persisted effect');

// iPod catch-up: shop is optional and only appears after owning the player.
reset();run("area='rentals';browseMode='buy';coins=10;foundItems={};sold={};headphoneTries=0");assert.equal(run("browseList().some(i=>i.id==='found-headphones')"),false);
run("foundItems['found-ipod-classic']=true;openBrowse('buy')");assert.equal(run("browseList().some(i=>i.id==='found-headphones')"),true);assert.equal(run("browseList().find(i=>i.id==='found-headphones').price"),8);assert.match(run('shopWall()'),/wall-tag">8<\/span><span class="wall-label">Headphones<\/span>/);
run("var newRide={started:false,lostFind:{itemId:'pole'}}");assert.equal(run('headphoneTries'),0);run('beginDownhillGear(newRide);beginDownhillGear(newRide)');assert.equal(run('headphoneTries'),1);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).headphoneTries,1);
const headSet=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw Error('full')};assert.equal(run('purchase(headphonesStoreItem,null)'),false);ctx.localStorage.setItem=headSet;assert.equal(run('coins'),10);assert.equal(run('ownsHeadphones()'),false);
assert.equal(run('purchase(headphonesStoreItem,null)'),true);assert.equal(run('coins'),2);assert.equal(run('ownsHeadphones()'),true);assert.equal(run("browseList().some(i=>i.id==='found-headphones')"),false);assert.equal(run('purchase(headphonesStoreItem,null)'),false);assert.equal(run('coins'),2);assert.equal(run("sellOffer(inventory().find(i=>i.id==='found-headphones'))"),null);
run("foundItems['found-ipod-classic']=false;sold['found-ipod-classic']=true;lastLostFindId='mitten';var recoverPlan=planLostFind({segments:[{id:'rays-run'}]},()=>.99);var recoverRun={started:true,route:{segments:[{id:'rays-run'}]},lostFind:recoverPlan}");
assert.notEqual(run('recoverPlan.itemId'),'found-ipod-classic','Tom’s iPod is never a lift drop, even for a legacy sold entry');assert.equal(run("collectLostFind(recoverRun,{itemId:'found-ipod-classic',segmentId:'rays-run'})"),false);assert.equal(run("collectLostFind(recoverRun,{itemId:recoverPlan.itemId,segmentId:'rays-run'})"),true);assert.equal(run('ownsIpod()'),false);
console.log('PASS headphone shop visibility, buy once, save rollback, actual start-only pity counter, and no superseded random iPod drop. Tom’s quest test covers its approved location.');
