const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[path==='finale-preview.html'?2:1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(path==="finale-preview.html"){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}





const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
let denied=null;
for(const host of hosts){
 cache.clear();denied=null;let p=boot(host,'',k=>k===denied),r=p.run;
 r("gotReady=true;gameFontsReady=true;saveFlag('sundance-v10-ready');bookState=0;coins=10;k2Noticed=true;equipped.jacket=equipped.blackpants=equipped.boots=equipped.helmet=equipped.goggles=true;equipped.gloves=false;saveGear();saveProgress();enter('cafe',104,137);close()");
 function greet(){r("close();talk(entities.find(e=>e.type==='aubin'))");return JSON.parse(r('JSON.stringify(dialogue)'))}
 const state=()=>r("JSON.stringify({bag:inventory().map(i=>i.id),quests:knownQuests(),money:coins,sun:sunTotal(),stats:statsBlake(),bookState,kidsCheck})");
 const snapshot=state();const keys=Object.keys(JSON.parse(cache.get('sundance-v10-progress'))).sort();
 assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 assert.equal(state(),snapshot,'private signature must not change Bag, visible stats, money, quests or quest state');
 assert.deepEqual(Object.keys(JSON.parse(cache.get('sundance-v10-progress'))).sort(),keys,'no top-level save schema changes');
 assert.equal(JSON.parse(cache.get('sundance-v10-progress')).foundItems.aubinMissingGearReminder,undefined);
 assert.deepEqual(greet(),['Aubin: Hey, babe!']);r("responses.find(q=>q.label==='Talk').action()");assert.ok(r("responses.some(q=>q.label==='Talk about your day')"));
 // A normal leave/re-entry must not magically reset the advisory.
 r("close();exitBuilding();enter('cafe',104,137);close()");assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Save/reload: same game, same equipment and advisory metadata.
 r('close();saveLocation();saveProgress();saveGear()');p=boot(host==='new-game.html'?'index.html':host,'',k=>k===denied);r=p.run;assert.ok(r('restoreLocation()'));assert.equal(r('area'),'cafe');assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 function equip(id){r("close();openBagAt("+JSON.stringify(id)+");if(screen==='bag')select()");assert.equal(r('screen'),'item');r("cursor=itemMenuRows(inventory().find(i=>i.id==="+JSON.stringify(id)+")).findIndex(q=>q==='Equip'||q==='Unequip');if(cursor<0)throw Error('missing gear action');select()");r('close()')}
 // A failed equipment write leaves the actual outfit and reminder unchanged.
 denied='sundance-v10-equipment';equip('gloves');denied=null;assert.equal(r('equipped.gloves'),false);assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Real equip actions, fully dressed and then removed without speaking to her.
 equip('gloves');assert.equal(r('equipped.gloves'),true);assert.equal(r('foundItems.aubinMissingGearReminder'),undefined);equip('gloves');assert.equal(r('equipped.gloves'),false);assert.deepEqual(greet(),['Aubin: Hey, babe!']);assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Different missing equipment, same text when appropriate, then silence.
 equip('goggles');assert.deepEqual(greet(),['Aubin: Hey, babe!']);assert.deepEqual(greet(),['Aubin: Hey, babe!']);equip('goggles');assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Same-category actual protective helmet replacement must not re-trigger.
 r("close();purchased.helm_bern_watts=true;saveProgress()");equip('helm_bern_watts');assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Clothing reminders are also state-specific, without suppressing other NPCs.
 equip('jacket');assert.match(greet().join(' '),/Where’s your shirt\?! It’s freezing!/);assert.equal(r('foundItems.aubinMissingGearReminder'),'v2:10');assert.deepEqual(greet(),['Aubin: Hey, babe!']);equip('goggles');assert.deepEqual(greet(),['Aubin: Hey, babe!']);assert.equal(r('foundItems.aubinMissingGearReminder'),'v2:10');equip('goggles');assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 equip('jacket');assert.deepEqual(greet(),['Aubin: Hey, babe!']);r("close();enter('yurt',104,135);talk(entities.find(e=>e.type==='yurtMom'))");assert.doesNotMatch(r("dialogue.join(' ')"),/Don’t forget your/);r("close();talk(entities.find(e=>e.type==='yurtCareMom'))");assert.match(r("dialogue.join(' ')"),/Yurt Mom: Don’t forget your gloves/);
 // Actual rental transaction path re-arms when a relevant worn slot changes.
 r("close();enter('cafe',104,137);purchased.avalanche_pack_kit=true;coins=100;saveProgress()");
 assert.deepEqual(greet(),['Aubin: Hey, babe!']);equip('helm_bern_watts');assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 r("close();enter('rentals',128,120);close()");denied='sundance-v10-progress';assert.equal(r("rentalRent('cruiser','snowboard')"),'save');denied=null;
 assert.equal(r('foundItems.aubinMissingGearReminder'),undefined);assert.equal(r('rental'),null);assert.equal(r("rentalRent('cruiser','snowboard')"),'ok');assert.equal(r('foundItems.aubinMissingGearReminder'),undefined);
 assert.equal(r('rentalReturn()'),true);r("enter('cafe',104,137);close()");assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // A successful real sale changes the worn protection state as well.
 equip('helm_bern_watts');assert.deepEqual(greet(),['Aubin: Hey, babe!']);r("close();enter('rentals',128,120);close()");assert.equal(r("commitSell(inventory().find(i=>i.id==='helm_bern_watts'))"),true);assert.equal(r('foundItems.aubinMissingGearReminder'),undefined);r("enter('cafe',104,137);close()");assert.deepEqual(greet(),['Aubin: Hey, babe!']);
 // Independent repeated unfinished-book interactions still moon, but do not repeat warning.
 r("close();if(rental)rentalReturn();enter('cafe',104,137);bookState=1;foundItems.book=false;saveProgress()");
 const moonCount=typeof r('aubinMoonTimes')==='number'?r('aubinMoonTimes'):0;
 for(let n=0;n<2;n++){const lines=greet();if(n===1)assert.deepEqual(lines,['Aubin: Hey, babe!']);if(host==='finale-preview.html'){r("responses.find(q=>q.label==='Talk').action();responses.find(q=>q.label==='About your book').action()")}for(let j=0;j<12&&r('screen')==='dialog';j++)r('select()');assert.equal(r('screen'),'moon',host+' unfinished quest still triggers moon');r('aubinMoonEnd();close()')}
 assert.equal(r('aubinMoonTimes'),moonCount+2);assert.equal(r('bookState'),1);
 console.log('PASS '+host+' major clothing advisory once; accessories never mentioned, actual Bag equip/unequip and rollback, full gear then remove without greeting, equivalent gear swap, rental/sale, leave and reload, no visible metadata, second Yurt Mom only, repeat unfinished quest mooning.');
}
