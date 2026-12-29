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
 function advance(){for(let i=0;i<80&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;r("revealUntil=0;select()")}}
 function choose(label){advance();assert.equal(r('screen'),'choice');r("cursor=responses.findIndex(q=>q.label==="+JSON.stringify(label)+")");assert.ok(r("cursor>=0"),label);r("revealUntil=0;select()")}
 ready();
 const coins=r('coins'),sun=r('sunTotal()');
 const rows=[['boneyard-west-3','jakes-lift-sticker'],['boneyard-south-1','jakes-wax-scraper'],['jakes-tally','jakes-pocket-trail-log']];
 for(const [spot,id] of rows){
  fail=true;inspect(spot);fail=false;
  assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),false,host+" rollback "+id);
  assert.equal(r("!!foundItems["+JSON.stringify('spot-explore-'+spot)+"]"),false);
  inspect(spot);
  assert.equal(r("foundItems["+JSON.stringify(id)+"]"),true);
  assert.ok(r("inventory().some(i=>i.id==="+JSON.stringify(id)+")"));
  assert.equal(r("sellOffer(inventory().find(i=>i.id==="+JSON.stringify(id)+"))"),null);
  assert.match(r("itemIcon("+JSON.stringify(id)+")"),new RegExp(id+'[.]png'));
  inspect(spot);advance();
  assert.equal(r("inventory().filter(i=>i.id==="+JSON.stringify(id)+").length"),1)
 }
 inspect('boneyard-east-2');choose('Leave it');assert.equal(r('sunTotal()'),sun);
 inspect('boneyard-east-2');fail=true;choose('Take it');fail=false;assert.equal(r('sunTotal()'),sun);
 inspect('boneyard-east-2');choose('Take it');assert.equal(r('sunTotal()'),sun+1);
 inspect('boneyard-east-2');advance();assert.equal(r('sunTotal()'),sun+1);
 assert.equal(r('coins'),coins);
 r('saveLocation()');p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k.endsWith('-progress'));r=p.run;ready();
 for(const [spot,id] of rows){assert.equal(r("foundItems["+JSON.stringify(id)+"]"),true);inspect(spot);advance();assert.equal(r("inventory().filter(i=>i.id==="+JSON.stringify(id)+").length"),1)}
 assert.equal(r('sunTotal()'),sun+1);inspect('boneyard-east-2');advance();assert.equal(r('sunTotal()'),sun+1);
 // Existing key spot, lip balm, sunglasses, mitten retain same reward IDs and no additional sources of quest keys.
 assert.equal(r("explorationById['boneyard-west-4'].loot"),'found-car-keys');
 assert.equal(r("explorationById['boneyard-east-1'].loot"),'found-lip-balm');
 assert.equal(r("explorationById['boneyard-east-3'].loot"),'found-sunglasses');
 assert.equal(r("explorationById['boneyard-west-2'].loot"),'mitten');
 console.log('PASS',host,'3 unique keepsakes rollback, repeat, inventory, no sell, reload; hidden Sun Dollar decline/rollback/one-time/reload; existing finds intact.');
}
