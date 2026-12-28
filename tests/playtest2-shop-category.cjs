const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const prefix=['rentals.js','gear-catalog.js','dialogue-sheet.js','trail-routes-v35.js','mountain-hubs-v50.js','bearclaw-rooms-v85.js','bearclaw-market-v87.js'].map(x=>fs.readFileSync('dist/assets/'+x,'utf8')).join('\n')+'\n';
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
const categories=['Snowboards','Skis and poles','Boots','Bindings','Accessories','Apparel','Miscellaneous'];
const oldLabels=['Helmets and goggles','Jackets, pants, gloves','Wax, Wormie and more'];
function boot(host,cache=new Map()){
 const noop=()=>{}, g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){return {style:{},classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),ui=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(ui.has(k)?ui.get(k):(ui.set(k,elem()),ui.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const localStorage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>0},console});
 vm.runInContext(prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0],ctx);
 return {r:s=>vm.runInContext(s,ctx),overlay,cache};
}
const json=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
const page=(r,n)=>{r('renderOverlay()');return json(r,'responses.map(q=>q.label)')};
const snapshot=(r)=>json(r,'browseList().map(i=>[i.id,i.price,!!i.buyback,buyAvailable(i)])');
function choose(r,label){
 r('revealUntil=0;cursor=0');
 // The dialogue typewriter is normally advanced by A before selection.
 while(r('dialogueMore()'))r('revealUntil=0;select()');
 assert.equal(r('screen'),'choice');
 const i=json(r,'responses.map(q=>q.label)').indexOf(label);
 assert.ok(i>=0,label+' was not offered');
 for(let j=0;j<i;j++)r("change('d')");
 assert.equal(r('cursor'),i);
 r('revealUntil=0;select()');
}
function typeOf([id,price,buyback,available],r){return r('buyType(browseList().find(i=>i.id==='+JSON.stringify(id)+'))')}
function testMenu(host,setup,seed){
 const p=boot(host,seed),r=p.r;
 r("gotReady=true;enter('rentals',128,120);close()");if(setup)r(setup);
 const saveBefore=r("JSON.stringify([coins,purchased,sold,basis,equipped,rental])");
 r('openBuy(null)');const all=snapshot(r);
 const expected=categories.map((label,i)=>all.filter(it=>typeOf(it,r)===i).sort((a,b)=>a[1]-b[1]));
 const actual=[];
 // Enter through the real Ski Shop clerk and choice selection.
 r('shopTalk()');choose(r,'Buy Gear');
 assert.deepEqual(page(r,0),categories.slice(0,4).concat('More'));
 assert.ok(p.overlay.innerHTML.includes('Snowboards')&&p.overlay.innerHTML.includes('More'));
 for(let i=0;i<categories.length;i++){
  if(i===4){
   choose(r,'More');assert.deepEqual(page(r,1),categories.slice(4));
   for(const label of categories.slice(4))assert.ok(p.overlay.innerHTML.includes('>'+label+'</span>'));
   for(const label of oldLabels)assert.ok(!p.overlay.innerHTML.includes(label));
  }
  choose(r,categories[i]);assert.equal(r('screen'),'browse');assert.equal(r('buyFilter'),i);
  const list=snapshot(r);
  assert.deepEqual(list,expected[i],categories[i]+' grouping and stable price order');
  assert.ok(list.length>0,categories[i]+' empty');
  actual.push(...list);
  r('renderOverlay();select();renderOverlay()');assert.equal(r('screen'),'browseDetail');
  r('back()');assert.equal(r('screen'),'browse');r('back()');
  assert.deepEqual(page(r,i>3?1:0),i>3?categories.slice(4):categories.slice(0,4).concat('More'));
 }
 assert.deepEqual(actual.slice().sort(),all.slice().sort(),'every item appears once, no hidden or added item');
 r('back()');assert.deepEqual(page(r,0),categories.slice(0,4).concat('More'));
 r('back()');assert.ok(json(r,'responses.map(q=>q.label)').includes('Buy Gear'));
 assert.equal(r("JSON.stringify([coins,purchased,sold,basis,equipped,rental])"),saveBefore,'browse/back did not mutate progress');
 return p;
}
for(const host of hosts){
 testMenu(host);
 // Old schema, with an owned upgrade and a sold starter item. No buy filter was saved historically.
 const old=new Map([
  ['sundance-v10-ready','yes'],
  ['sundance-v10-progress',JSON.stringify({coins:79,purchased:{board_burton_custom:true},sold:{board:true},basis:{board_burton_custom:42},day:1})],
  ['sundance-v10-equipment',JSON.stringify({board_burton_custom:true,all_mountain_snowboard:true,pants:true,jacket:true})]
 ]);
 const oldP=testMenu(host,null,old);
 if(host==='new-game.html'){
  assert.equal(oldP.r('coins'),0,'explicit new game clears active state as before');
  assert.ok(oldP.r("recoverySlots().some(s=>s.coins===79&&JSON.parse(s.data['sundance-v10-progress']).purchased.board_burton_custom)"));
  console.log('PASS',host,'all seven groups and More names; explicit new game still archives the old save.');
  continue;
 }
 assert.equal(oldP.r('coins'),79);assert.ok(oldP.r('purchased.board_burton_custom&&sold.board'));
 oldP.r('saveGear();saveProgress()');
 const reloaded=testMenu(host,null,oldP.cache);
 assert.equal(reloaded.r('coins'),79);assert.ok(reloaded.r('purchased.board_burton_custom&&sold.board'));
 console.log('PASS',host,'first page unchanged; all 7 groups select, inspect, back; complete stable stock; More renders new names; legacy save survives reload.');
}
