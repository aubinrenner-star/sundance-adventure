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

const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
for(const host of hosts){
 cache.clear();let fail=false;
 let p=boot(host,'',k=>fail&&k.endsWith('-progress')),r=p.run;
 function ready(){r("gotReady=true;close();dialogueMeasure=()=>()=>true;enter('jakesLower',300,410);close()")}
 function inspect(id){r("close();inspectExploration(entities.find(e=>e.exploreId==="+JSON.stringify(id)+"))")}
 function at(area,type){const ok=r(`(()=>{enter(${JSON.stringify(area)},128,100);close();let e=entities.find(e=>e.type===${JSON.stringify(type)});if(!e)return false;for(let y=e.y-18;y<=e.y+30;y+=2)for(let x=e.x-25;x<=e.x+25;x+=2){if(!valid(x,y))continue;player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;if(nearest()?.type===e.type)return true}}return false})()`);assert.ok(ok,host+' '+area)}
 function choose(label){for(let i=0;i<80&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;r('revealUntil=0;select()')}assert.equal(r('screen'),'choice');r('cursor=responses.findIndex(q=>q.label.toLowerCase()==='+JSON.stringify(label.toLowerCase())+')');assert.ok(r('cursor>=0'),label+' choices: '+r('JSON.stringify(responses.map(q=>q.label))'));r('revealUntil=0;select()')}
 function openCoffee(){r('select()');for(let i=0;i<80&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;r('revealUntil=0;select()')}assert.ok(!r("responses.some(q=>/redeem.*coffee|redeem.*voucher/i.test(q.label))"));choose('View menu');r("cursor=browseList().findIndex(i=>i.id==='deli_coffee');select();select()");assert.ok(r("responses.some(q=>q.label==='Redeem voucher (free)')"))}
 ready(); const coins=r('coins');
 assert.equal(r("itemIcon(JAKES_FLASK)"),r("itemIcon('gift-flask')"));assert.equal(r("itemIcon(JAKES_FLASK,true)"),r("itemIcon('gift-flask',true)"));
 inspect('boneyard-west-1');assert.equal(r('foundFlaskFull()'),true);
 assert.ok(r("itemActionRows(inventory().find(i=>i.id===JAKES_FLASK)).includes('Drink from found flask')"));
 assert.equal(r("sellOffer(inventory().find(i=>i.id===JAKES_FLASK))"),null);
 fail=true;r('drinkFoundFlask()');fail=false;assert.equal(r('foundFlaskFull()'),true);assert.equal(r('woozy()'),false);
 r('kidWatching=()=>true');assert.equal(r('drinkFoundFlask()'),false);assert.equal(r('foundFlaskFull()'),true);r('kidWatching=()=>false');
 assert.equal(r('drinkFoundFlask()'),true);assert.equal(r('foundFlaskFull()'),false);assert.equal(r('woozy()'),true);
 assert.ok(r('inventory().some(i=>i.id===JAKES_FLASK)'));assert.equal(r('drinkFoundFlask()'),false);assert.equal(r('refillFoundFlask()'),false);
 r('foundItems.baileys=true;saveProgress()');fail=true;assert.equal(r('refillFoundFlask()'),false);fail=false;assert.equal(r('foundFlaskFull()'),false);
 assert.equal(r('refillFoundFlask()'),true);assert.equal(r('foundFlaskFull()'),true);assert.equal(r('refillFoundFlask()'),false);
 assert.equal(r('drinkFoundFlask()'),true);r('saveProgress()');p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k.endsWith('-progress'));r=p.run;ready();
 assert.equal(r('foundFlaskFull()'),false);assert.equal(r('woozy()'),true);assert.equal(r('refillFoundFlask()'),true);
 inspect('boneyard-south-2');assert.ok(r('foundItems[JAKES_VOUCHER]'));assert.equal(r("redeemJakeCoffee('cafe')"),false);
 const coffee=r('food.deli_coffee||0');
 at('cafe','cafeStaff');assert.equal(r('voucherCounter()'),'cafe');openCoffee();r('back()');assert.ok(r('foundItems[JAKES_VOUCHER]'));
 fail=true;r("redeemJakeCoffee('cafe')");fail=false;assert.equal(r('food.deli_coffee||0'),coffee);assert.ok(r('foundItems[JAKES_VOUCHER]'));
 r('close()');openCoffee();r("globalThis.paidCoffee=responses[0].action;globalThis.freeCoffee=responses.find(q=>q.label==='Redeem voucher (free)').action");choose('Redeem voucher (free)');r('paidCoffee();freeCoffee()');assert.equal(r('food.deli_coffee||0'),coffee+1);assert.ok(!r('foundItems[JAKES_VOUCHER]'));assert.equal(r('coins'),coins);assert.equal(r("redeemJakeCoffee('cafe')"),false);
 // The awarded plain coffee must actually cure the found-flask hindrance, with atomic rollback.
 r("close();snackOffer(inventory().find(i=>i.id==='deli_coffee'))");fail=true;r("responses.find(q=>q.label==='Drink').action()");fail=false;
 assert.equal(r('woozy()'),true);assert.equal(r('food.deli_coffee||0'),coffee+1);
 r("close();snackOffer(inventory().find(i=>i.id==='deli_coffee'));responses.find(q=>q.label==='Drink').action()");
 assert.equal(r('woozy()'),false);assert.equal(r('food.deli_coffee||0'),coffee);
 ready();inspect('boneyard-south-2');assert.ok(!r('foundItems[JAKES_VOUCHER]'));
 // Verify all three counters with isolated seeded voucher (not a second real find).
 for(const [area,type,counter] of [['deliInterior','deliStaff','deli'],['bearclawInterior','bearclawCounter','bearclaw']]){
  r('foundItems[JAKES_VOUCHER]=true;saveProgress()');at(area,type);
  const n=r('food.deli_coffee||0');assert.equal(r('voucherCounter()'),counter);if(counter==='deli'){assert.match(r("entities.find(e=>e.name==='Framed photos').line"),/Well… he does\./);r("selected=JAKES_VOUCHER;screen='item';cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf('Redeem coffee');select()")}else{openCoffee();choose('Redeem voucher (free)')}assert.equal(r('food.deli_coffee||0'),n+1);assert.equal(r('coins'),coins)
 }
 console.log('PASS',host,'found flask one-time pickup, full/empty, child gate, save failure, refill, persisted hindrance; voucher all three counters, no coin drain, once-only, rollback.');
}
