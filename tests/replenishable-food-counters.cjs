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
const menus={deliInterior:'DELI_MENU',bearclawInterior:'BEARCLAW_MENU',cafe:'cafeItems'};
const names={deliInterior:'deli',bearclawInterior:'bearclaw',cafe:'food'};
function counter(where){
 run('close()');
 if(where==='deliInterior'){run("enter('deliInterior',128,165);move(0,-1,100)");assert.equal(run('screen'),'world');select();assert.equal(run('screen'),'choice')}
 else {const xy=where==='cafe'?'152,87':'145,65';run("enter("+JSON.stringify(where)+","+xy+");player.facing='u'");assert.equal(run('valid(player.x,player.y)'),true);assert.equal(run('nearest()?.type'),counters[where]);select()}
 assert.equal(run('nearest()?.type'),counters[where]);choice(/view menu/i);assert.equal(run('screen'),'browse');assert.equal(run('browseMode'),names[where]);
}
function inspect(id){
 run("cursor=browseList().findIndex(i=>i.id==="+JSON.stringify(id)+");renderOverlay()");
 assert.ok(run('cursor')>=0);assert.ok(run('buyAvailable(browseList()[cursor])'));assert.match(run('counterPrice(browseList()[cursor])'),/coins?/);assert.doesNotMatch(run('counterPrice(browseList()[cursor])'),/owned|sold out|gone/i);
 select();assert.equal(run('screen'),'browseDetail');run('renderOverlay()');assert.doesNotMatch(run('overlay.innerHTML'),/owned \/ sold out|already gone/i);select();assert.ok(['dialog','choice'].includes(run('screen')));
}
let countPaid=0;
for(const where of locs){
 fresh();
 const items=JSON.parse(run("JSON.stringify("+menus[where]+".map(i=>({id:i.id,price:i.price,complimentary:!!i.complimentary})))"));
 for(const it of items.filter(i=>!i.complimentary)){
  const id=JSON.stringify(it.id);
  // Simulate legacy owned/sold metadata in addition to real Bag counts; a food menu ignores it.
  run("coins=30;delete food["+id+"];purchased["+id+"]=true;sold["+id+"]=true;");
  for(let n=1;n<=2;n++){
   counter(where);inspect(it.id);run("globalThis.lastBuy=responses[0].action");
   choice(/buy/i);run('lastBuy()');
   assert.equal(run("food["+id+"]"),n,where+' '+it.id+' repeat '+n);assert.equal(run('coins'),30-n*it.price);assert.equal(run("inventory().filter(i=>i.id==="+id+").length"),1);
  }
  counter(where);inspect(it.id);run('coins=0');choice(/buy/i);assert.equal(run("food["+id+"]"),2);assert.equal(run('coins'),0);assert.match(run("dialogue.join(' ')"),/enough coins/i);assert.doesNotMatch(run("dialogue.join(' ')"),/gone|owned|sold out/i);
  countPaid++;
 }
 console.log('PASS repeat, legacy stock flags, UI, price, one shared Bag stack, duplicate confirmation and no-money message: '+where);
}
assert.equal(countPaid,15);
fresh();run('coins=0;nachoRecord.best=150');
for(let count=1;count<=2;count++){
 counter('bearclawInterior');inspect('nachos');choice('Stack nachos');assert.equal(run('screen'),'nacho');const frame=frames.at(-1);let session=run('nachoSession.session');
 p.msg('handleNachoMessage',frame,{type:'sundance-nacho-ready',session});
 const receipt={type:'sundance-nacho-score',session,round:1,caught:12,perfect:2,score:150,height:90,misses:3,streak:6};
 p.msg('handleNachoMessage',frame,receipt);p.msg('handleNachoMessage',frame,receipt);
 assert.equal(run('food.nachos'),count,'one plate each new completed order');assert.equal(run('coins'),0,'always complimentary, no duplicate score payout');
 p.msg('handleNachoMessage',frame,{type:'sundance-nacho-quit',session});assert.equal(run('nachoSession'),null);
}
console.log('PASS Bearclaw repeat complimentary Nacho Stack: one plate per real order, no replay receipt or high-score exploit');
fresh();run("enter('cafe',152,87);player.facing='u';foundItems.baileys=true;saveProgress();npcDizzyUntil['cafe:cafeStaff']=Date.now()+60000");assert.equal(run("nearestAdult().type"),'cafeStaff');
assert.ok(run("itemActionRows(inventory().find(i=>i.id==='baileys')).includes('Share with Café worker')"));assert.equal(run('shareBaileys()'),true);assert.match(run("dialogue.join(' ')"),/Café worker: No thanks, I’m good/);assert.equal(run("npcDizzyUntil['cafe:cafeStaff']"),undefined);assert.equal(run('baileysUsed'),false);assert.equal(run('woozy()'),false);assert.equal(run('foundItems.baileys'),true);assert.equal(run('drinkAnimation'),null);
assert.ok(run("declinesBaileys({type:'cafeStaff'})"));assert.equal(/drawDizzySign\(152,14,npcDizzyUntil\['cafe:cafeStaff'\]\)/.test(fs.readFileSync('dist/index.html','utf8')),false);
p=boot();r=p.run;assert.equal(run("npcDizzyUntil['cafe:cafeStaff']"),undefined);assert.equal(run('foundItems.baileys'),true);
console.log('PASS Creekside worker simply refuses Baileys, no bottle consumption, player wooziness, staff dizzy marker, drink animation or persisted dizzy state');
