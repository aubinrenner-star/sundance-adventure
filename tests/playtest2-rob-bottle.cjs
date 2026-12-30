const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 let fail=false,p,r;
 function reload(){p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;setup()}
 function setup(){r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=equipped.blackpants=equipped.board=equipped.bindings=equipped.boots=true;saveGear();k2Noticed=true;close()")}
 function fresh(){cache.clear();p=boot(host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;setup();r('coins=30;saveProgress()')}
 function advance(){for(let i=0;i<80&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;r('revealUntil=0;select()')}}
 function choose(label){advance();assert.equal(r('screen'),'choice',label);r("cursor=responses.findIndex(q=>q.label==="+JSON.stringify(label)+")");assert.ok(r('cursor>=0'),label);r('revealUntil=0;select()')}
 function counter(vendor){
  r(vendor==='giftInterior'?"enter('giftInterior',175,80);close();player.facing='u'":"enter('owlInterior',175,94);close();player.facing='u'");
  assert.equal(r('valid(player.x,player.y)'),true,vendor+' counter tile');
  assert.equal(r('nearest()?.type'),vendor==='giftInterior'?'giftStaff':'owlStaff');
  r('select()');advance()
 }
 function offer(vendor){counter(vendor);if(vendor==='giftInterior'&&r('robQuestStage')===0){
   assert.equal(r("responses.some(q=>q.label==='Margarita bottle')"),false);
   choose('View store items');assert.equal(r('screen'),'browse');
   r("cursor=browseList().findIndex(i=>i.id==='rob_whiskey')");assert.ok(r('cursor>=0'));
   r('select()');assert.equal(r('screen'),'browseDetail');assert.equal(r("browseList()[browseIndex].price"),5);assert.doesNotMatch(r("browseList()[browseIndex].desc"),/Rob/);
   r('select()');advance();
 }else if(vendor==='owlInterior'){assert.equal(r("responses.some(q=>q.label==='Ask for a bottle')"),false);choose('View menu');r("cursor=browseList().findIndex(i=>i.id==='rob_whiskey')");assert.ok(r('cursor>=0'));r('select()');assert.equal(r('screen'),'browseDetail');assert.equal(r("browseList()[browseIndex].price"),12);r('select()');advance()}else{choose('Margarita bottle');advance()}}
 function buy(vendor,amount){offer(vendor);choose(vendor==='giftInterior'&&r('robQuestStage')===0?'Buy for '+amount+' coins':'Buy bottle ('+amount+' coins)');advance()}
 function accept(){
  r("enter(robSummitHide.area,robSummitHide.x,robSummitHide.y+7);close();robApproach()");
  choose('Say hey to Rob');choose('What’s the surprise?');choose('Deal.');advance();
  assert.equal(r('robQuestStage'),1);assert.equal(r('robDeparted'),false);
  assert.ok(r("robWorldEntities(entities).some(e=>e.type==='rob-hide')"));
  r("player.x=250;robApproach()");assert.ok(r('robDeparted'));
 }
 function parking(){
  r("enter('ticketApproach',160,180);close();{const e=robWorldEntities(entities).find(e=>e.type==='rob-parking');if(!e)throw Error('parking Rob missing');player.x=e.x;player.y=e.y+7;player.facing='u'}");
  assert.equal(r("nearest()?.type"),'rob-parking');r('select()');advance()
 }
 // General Store pre-purchase, no quest acceptance or reward, explicit refusal and rollback.
 fresh();offer('giftInterior');assert.match(r("dialogue.join(' ')") ,/prickly pear/i);r('back()');assert.equal(r('coins'),30);assert.equal(r('robQuestStage'),0);
 offer('giftInterior');r('coins=4');choose('Buy for 5 coins');assert.equal(r('coins'),4);assert.equal(r('hasRobBottle()'),false);
 r('coins=30');offer('giftInterior');fail=true;choose('Buy for 5 coins');fail=false;assert.equal(r('coins'),30);assert.equal(r('hasRobBottle()'),false);
 // A sealed item is never an immediate drink (nor a generic retail purchase).
 r("baileysUntil=Number.MAX_SAFE_INTEGER;saveProgress()");
 buy('giftInterior',5);assert.equal(r('coins'),25);assert.equal(r('robQuestStage'),0);assert.equal(r('hasRobBottle()'),true);assert.equal(r('baileysUntil'),Number.MAX_SAFE_INTEGER);
 assert.equal(r("inventory().filter(i=>i.id===ROB_BOTTLE.id).length"),1);
 assert.equal(r("inventory().find(i=>i.id===ROB_BOTTLE.id).name"),'Prickly Pear Margarita');
 assert.equal(r("itemActionRows(ROB_BOTTLE).length"),0);assert.equal(r('canToss(ROB_BOTTLE)'),false);assert.equal(r('sellOffer(ROB_BOTTLE)'),null);assert.equal(r('purchase(ROB_BOTTLE,null)'),false);
 assert.equal(r("knownQuests().some(q=>q.title==='Psst… Parking Lot Surprise')"),false);
 assert.equal(r('buyRobBottle()'),false);assert.equal(r("giftCatalog().some(i=>i.id==='rob_whiskey')"),false);
 counter('owlInterior');assert.equal(r("responses.some(q=>q.label==='Ask for a bottle')"),false);choose('View menu');assert.equal(r("browseList().some(i=>i.id==='rob_whiskey')"),false);assert.equal(r('buyRobBottle()'),false);assert.equal(r('coins'),25);
 r('saveLocation()');reload();assert.equal(r('hasRobBottle()'),true);assert.equal(r('robQuestStage'),0);
 // Decline Rob still leaves the seal and coins untouched; later actual quest acceptance and departure consumes early marker.
 r("enter(robSummitHide.area,robSummitHide.x,robSummitHide.y+7);close();robApproach()");r('back()');assert.equal(r('robQuestStage'),0);assert.equal(r('hasRobBottle()'),true);
 r('player.x=250;robApproach()');accept();assert.equal(r('robQuestStage'),2);assert.equal(r('foundItems.robMargaritaHeld'),undefined);
 assert.equal(r('deliverRobBottle()'),false);parking();fail=true;choose('Here you go.');fail=false;
 assert.equal(r('robQuestStage'),2);assert.equal(r('hasRobBottle()'),true);assert.equal(r('coins'),25);
 parking();choose('Here you go.');assert.equal(r('robQuestStage'),3);assert.equal(r('hasRobBottle()'),false);
 assert.equal(r('deliverRobBottle()'),false);assert.equal(r('coins'),25);assert.equal(r('robTailgateState'),0);
 r('saveLocation()');reload();assert.equal(r('robQuestStage'),3);assert.equal(r("knownQuests().filter(q=>q.title==='Psst… Parking Lot Surprise'&&q.status==='Completed').length"),1);
 counter('giftInterior');assert.equal(r("responses.some(q=>q.label==='Margarita bottle')"),false);
 console.log('PASS',host,'General Store 5 coins, early pickup, no premature quest, active hindrance unchanged, stored seal and actual quest acceptance, refusal/rollback/reload, one delivery');

 // Owl Bar post-acceptance purchase is still 12 coins; ordinary drink is not a qualifying sealed bottle.
 fresh();accept();assert.equal(r('robQuestStage'),1);
 r("foundItems.baileys=true;food.owl_whiskey_ginger=1;saveProgress()");parking();assert.match(r("dialogue.join(' ')"),/prickly pear/i);assert.equal(r('deliverRobBottle()'),false);assert.equal(r('hasRobBottle()'),false);
 offer('owlInterior');r('coins=11');choose('Buy bottle (12 coins)');assert.equal(r('coins'),11);assert.equal(r('robQuestStage'),1);
 r('coins=30');offer('owlInterior');fail=true;choose('Buy bottle (12 coins)');fail=false;assert.equal(r('coins'),30);assert.equal(r('robQuestStage'),1);
 offer('owlInterior');r("enter('giftInterior',175,80)");assert.equal(r("buyRobBottle('owlInterior')"),false);assert.equal(r('coins'),30);
 buy('owlInterior',12);assert.equal(r('coins'),18);assert.equal(r('robQuestStage'),2);assert.ok(r('hasRobBottle()'));assert.equal(r('food.owl_whiskey_ginger'),1);
 counter('giftInterior');assert.equal(r("responses.some(q=>q.label==='Margarita bottle')"),false);assert.equal(r('buyRobBottle()'),false);assert.equal(r('coins'),18);
 assert.equal(r('deliverRobBottle()'),false);parking();choose('Here you go.');assert.equal(r('robQuestStage'),3);assert.equal(r('coins'),18);
 console.log('PASS',host,'Owl Bar premium price, wrong bottle/other drinks rejected, cross-vendor stale callback, no duplicate, one delivery');

 // Old save with original stage-2 bottle remains a valid owned sealed quest item.
 fresh();r("robQuestStage=2;robDeparted=true;delete foundItems.robMargaritaHeld;saveProgress()");reload();
 assert.equal(r('robQuestStage'),2);assert.equal(r('hasRobBottle()'),true);assert.equal(r("inventory().filter(i=>i.id===ROB_BOTTLE.id).length"),1);
 assert.equal(r('canBuyRobBottle()'),false);parking();choose('Here you go.');assert.equal(r('robQuestStage'),3);assert.equal(r('coins'),30);
 console.log('PASS',host,'legacy acquired whiskey stage accepted without new payment or reset');
 // Exercise the complementary purchase timing at both merchants too.
 fresh();r("enter('giftInterior',211,125);close();player.facing='r';select()");
 assert.equal(r("browseList().filter(i=>i.id==='rob_whiskey').length"),1);
 r("cursor=browseList().findIndex(i=>i.id==='rob_whiskey');select();select()");choose('Buy for 5 coins');advance();
 assert.equal(r('coins'),25);assert.equal(r('robQuestStage'),0);assert.ok(r('hasRobBottle()'));
 fresh();buy('owlInterior',12);assert.equal(r('robQuestStage'),0);assert.ok(r('hasRobBottle()'));assert.equal(r('coins'),18);
 accept();assert.equal(r('robQuestStage'),2);parking();choose('Here you go.');assert.equal(r('robQuestStage'),3);
 fresh();accept();buy('giftInterior',5);assert.equal(r('robQuestStage'),2);assert.equal(r('coins'),25);
 parking();choose('Here you go.');assert.equal(r('robQuestStage'),3);assert.equal(r('coins'),25);
 console.log('PASS',host,'both vendors before AND after quest acceptance; same delivered state');
}
