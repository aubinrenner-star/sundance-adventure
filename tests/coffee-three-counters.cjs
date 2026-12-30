const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kenzie-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}




let p=boot(),r=p.run;
function run(code){return r(code)}
function select(){run('revealUntil=0;select()')}
function choice(pattern){for(let i=0;i<40&&run('dialogueMore()');i++)select();const labels=JSON.parse(run('JSON.stringify(responses.map(o=>o.label))'));const ix=labels.findIndex(s=>pattern instanceof RegExp?pattern.test(s):s===pattern);assert.ok(ix>=0,String(pattern)+' missing in '+labels);run('cursor='+ix);select()}
function fresh(){cache.clear();failProgress=false;p=boot();r=p.run;run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();coins=24;k2Noticed=true;health=2;kaseyQuest={...freshKasey(),offered:true,stage:1};saveProgress();close()")}
const locs=['deliInterior','bearclawInterior','cafe'];
const counters={deliInterior:'deliStaff',bearclawInterior:'bearclawCounter',cafe:'cafeStaff'};
const state=()=>JSON.parse(run('JSON.stringify([coins,food.deli_coffee||0,health,kaseyQuest,foundItems.bearclawCups,foundItems.thermos,foundItems.thermosBearclaw,baileysUsed,baileysUntil])'));
function menu(where){run('close()');
 if(where==='deliInterior'){run("enter('deliInterior',128,165);move(0,-1,100)");assert.equal(run('screen'),'world');select();assert.equal(run('screen'),'choice')}
 else {const xy=where==='cafe'?'152,87':'145,65';run("enter("+JSON.stringify(where)+","+xy+");player.facing='u'");assert.equal(run('valid(player.x,player.y)'),true);assert.equal(run('nearest()?.type'),counters[where]);select()}
 assert.equal(run('nearest()?.type'),counters[where]);assert.ok(['dialog','choice'].includes(run('screen')));choice(/view menu/i);assert.equal(run('screen'),'browse');
 assert.equal(run("browseList().filter(i=>i.id==='deli_coffee').length"),1);assert.equal(run("browseList().find(i=>i.id==='deli_coffee').price"),2);
 run("cursor=browseList().findIndex(i=>i.id==='deli_coffee');renderOverlay()");assert.match(run('overlay.innerHTML'),/Coffee/);select();assert.equal(run('screen'),'browseDetail');run('renderOverlay()');assert.match(run('overlay.innerHTML'),/Coffee/);assert.match(run('overlay.innerHTML'),/deli_coffee\.png/);select();assert.ok(['dialog','choice'].includes(run('screen')));
}
function buy(where,duplicate=false){menu(where);run('globalThis.lastCoffeeBuy=responses[0].action');choice(/buy.*2 coin/i);if(duplicate)run('lastCoffeeBuy()');}
function use(id,label,confirm){run("close();selected="+JSON.stringify(id)+";screen='item';cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf("+JSON.stringify(label)+")");assert.ok(run('cursor')>=0,label+' missing');select();if(confirm)choice(confirm)}
function drink(){use('deli_coffee','Drink','Drink')}
function along(id){run("close();enter('landmarks',152,200);for(const k in crewGates)crewGates[k]=()=>true;foundItems.crewIds=["+JSON.stringify(id)+"];purchased['gift-thermos']=true;basis['gift-thermos']=5;foundItems.baileys=true;saveProgress()")}
for(const where of locs){
 fresh();const before=state();menu(where);run('back()');assert.deepEqual(state(),before,'cancel '+where);
 run('coins=1');menu(where);choice(/buy.*2 coin/i);assert.equal(run('coins'),1);assert.equal(run('food.deli_coffee||0'),0);
 run('coins=24');menu(where);const saved=state();failProgress=true;choice(/buy.*2 coin/i);failProgress=false;assert.deepEqual(state(),saved,'storage rollback '+where);
 buy(where,true);assert.equal(run('coins'),22);assert.equal(run('food.deli_coffee'),1);assert.equal(run('kaseyQuest.cups'),Number(where==='bearclawInterior'));assert.equal(run("inventory().filter(i=>i.id==='deli_coffee').length"),1);assert.equal(run("inventory().find(i=>i.id==='deli_coffee').name"),'Coffee ×1');p=boot();r=p.run;assert.equal(run('food.deli_coffee'),1);assert.equal(run('coins'),22);
 const beforeDrink=state();failProgress=true;drink();failProgress=false;assert.deepEqual(state(),beforeDrink);drink();assert.equal(run('health'),3);assert.equal(run('food.deli_coffee||0'),0);assert.equal(run('kaseyQuest.coffee'),where==='bearclawInterior');
 console.log('PASS real counter menu, 2 coins, cancel/no funds/storage/reload, stale confirmation and Drink: '+where);
 for(const action of ['mix','thermos','thermosMix','share','tom','tomThermos']){
  fresh();buy(where);along(action.startsWith('tom')?'tom':'rob');
  const should=where==='bearclawInterior';
  if(action==='mix')use('deli_coffee','Add Baileys','Mix and drink');
  if(['thermos','thermosMix','tomThermos'].includes(action)){const beforeFill=state();failProgress=true;use('gift-thermos','Fill with coffee');failProgress=false;assert.deepEqual(state(),beforeFill);use('gift-thermos','Fill with coffee');assert.equal(run('foundItems.thermosBearclaw'),should);p=boot();r=p.run;along(action==='tomThermos'?'tom':'rob');assert.equal(run('foundItems.thermosBearclaw'),should);if(action==='thermosMix')use('gift-thermos','Pour in Baileys');if(action==='tomThermos')use('gift-thermos','Coffee with Tom','Add Baileys');else use('gift-thermos','Drink from thermos')}
  if(action==='share')use('deli_coffee','Share drink');
  if(action==='tom')use('deli_coffee','Coffee with Tom','Add Baileys');
  assert.equal(run('food.deli_coffee||0'),0,where+' '+action);assert.equal(run('foundItems.thermos||0'),0);assert.equal(run('health'),3);assert.equal(run('kaseyQuest.coffee'),should,where+' '+action);assert.equal(run('woozy()'),['mix','thermosMix','tom','tomThermos'].includes(action),where+' '+action);if(['share','tom','tomThermos'].includes(action))assert.match(run("dialogue.join(' ')"),/Rob|Tom/);
 }
 console.log('PASS all coffee-specific item menu paths, sharing, Tom, thermos, Baileys for '+where);
}
fresh();buy('deliInterior');buy('bearclawInterior');buy('cafe');assert.equal(run("JSON.stringify(foundItems.bearclawCups)"),'[1]');assert.equal(run("inventory().find(i=>i.id==='deli_coffee').name"),'Coffee ×3');
drink();assert.equal(run('kaseyQuest.coffee'),false,'ordinary cup consumed first');assert.equal(run('kaseyQuest.cups'),1);assert.equal(run('JSON.stringify(foundItems.bearclawCups)'),'[0]');
drink();assert.equal(run('kaseyQuest.coffee'),true);assert.equal(run('food.deli_coffee'),1);
fresh();buy('bearclawInterior');buy('deliInterior');along('rob');use('gift-thermos','Fill with coffee');drink();assert.equal(run('kaseyQuest.coffee'),false,'ordinary cup with eligible coffee still in thermos must not count');assert.equal(run('foundItems.thermosBearclaw'),true);use('gift-thermos','Drink from thermos');assert.equal(run('kaseyQuest.coffee'),true,'the actual Bearclaw thermos does count');
fresh();buy('bearclawInterior');buy('cafe');run("close();tossItem('deli_coffee')");choice('Just 1');choice('Yes, toss');assert.equal(run('kaseyQuest.cups'),0);drink();assert.equal(run('kaseyQuest.coffee'),false,'discarded Bearclaw cup must not count');
fresh();buy('deliInterior');buy('bearclawInterior');along('rob');use('gift-thermos','Fill with coffee');use('gift-thermos','Drink from thermos');assert.equal(run('kaseyQuest.coffee'),false,'normal thermos cannot consume Bearclaw credit from Bag');drink();assert.equal(run('kaseyQuest.coffee'),true);
fresh();run("kaseyQuest={...freshKasey(),offered:true,stage:1,cups:1};food.deli_coffee=2;delete foundItems.bearclawCups;saveProgress()");p=boot();r=p.run;assert.equal(run('food.deli_coffee'),2);drink();assert.equal(run('kaseyQuest.coffee'),false);assert.equal(run('food.deli_coffee'),1);assert.ok(run('kaseyQuest.stage===1'));
fresh();run("foundItems.sundollar=true;saveProgress();enter('deliInterior',128,165);move(0,-1,100);select()");choice(dialogueTextFallback());choice(/Coffee/);choice(dialogueYesFallback());assert.equal(run('food.deli_coffee'),1);assert.equal(run('coins'),24);assert.equal(run('sunSpent'),1);assert.equal(run('kaseyQuest.cups'),0);assert.equal(run("sunRewards.find(i=>i.id==='deli_coffee').art"),'deli_coffee');
function dialogueTextFallback(){return run("dialogueText('sunRedeem.menu')")}
function dialogueYesFallback(){return run("dialogueText('sunRedeem.yes')")}
console.log('PASS mixed-origin FIFO, thermos versus cup, discarded target, conservative legacy and Deli Sun Dollar coffee');
