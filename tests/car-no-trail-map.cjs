const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/banter.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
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
const parking=['car2','car3','car4','boneyard-east-1','boneyard-east-2','boneyard-east-3',
 'boneyard-east-4','boneyard-west-1','boneyard-west-2','boneyard-west-3','boneyard-west-4','boneyard-south-1','boneyard-south-2'];
// Regression: repeated exterior car searches must never award a brochure or
// imply one is found. Both actual brochure sources remain explicit choices.
const legacy=process.argv.includes('--legacy-wording');
for(const host of hosts){
 cache.clear();let p=boot(host),r=p.run,seen=new Set();
 const press=k=>r("revealUntil=0;setHeld('map-test',"+JSON.stringify(k)+");release('map-test')");
 const advance=()=>{for(let i=0;i<30&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;press('a')}};
 const choose=label=>{advance();assert.equal(r('screen'),'choice');r('cursor=responses.findIndex(o=>o.label==='+JSON.stringify(label)+')');assert.ok(r('cursor>=0'),host+' '+label);press('a')};
 const launch=(area,targetExpr)=>{
  assert.ok(r(`(()=>{gotReady=true;dialogueMeasure=()=>()=>true;enter(${JSON.stringify(area)},110,170);close();const e=entities.find(e=>${targetExpr});if(!e)return false;
  for(let y=e.y-25;y<=e.y+35;y++)for(let x=e.x-35;x<=e.x+35;x++){if(!valid(x,y))continue;player.x=x;player.y=y;
  for(const f of ['u','d','l','r']){player.facing=f;if(nearest()===e || (nearest()?.exploreId&&nearest()?.exploreId===e.exploreId)||(nearest()?.id&&nearest()?.id===e.id))return true}}return false})()`),host+' unreachable '+targetExpr);
  press('a')
 };
 const mapState=()=>JSON.parse(r("JSON.stringify({flag:hasBrochure,saved:readFlag('sundance-v10-trail-brochure'),count:inventory().filter(i=>i.id==='map').length,notices:noticeHistory.filter(n=>/Trail Map Brochure added to Bag/.test(n.title)).length})"));
 const assertNoMap=()=>{const state=mapState(); assert.ok(!state.flag&&!state.saved,JSON.stringify(state));assert.equal(state.count,0);assert.equal(state.notices,0)};
 const car=(id,take)=>{
  launch(id.startsWith('car')?'ticketApproach':'jakesLower', 'e.id==='+JSON.stringify(id)+'||e.exploreId==='+JSON.stringify(id));
  seen.add(r("dialogue.join(' ')"));
  advance();
  if(r("screen==='choice'")){assert.ok(take,host+' unexpected choice '+id);r('cursor=0');press('a')}
  assertNoMap();
 };
 // All loot claims, then repeat all cars four times across day change and reload.
 for(const id of parking)car(id,true);
 for(let round=0;round<4;round++){for(const id of parking)car(id,false);r('day=2;saveProgress();saveLocation()');if(round===1){p=boot(host==='new-game.html'?'index.html':host);r=p.run;assertNoMap()}}
 const old=[...seen].some(s=>s.includes('Coffee cups and a trail map'));
 const fresh=[...seen].some(s=>s.includes('Coffee cups and an old receipt'));
 if(legacy){assert.ok(old,host+' old line not reproduced');assert.ok(!fresh)}else{assert.ok(!old,host+' misleading old line still shown');assert.ok(fresh,host+' updated banter not observed')}
 // Board: A shows a choice and does not give the map until explicitly taken.
 launch('ticketApproach',"e.type==='board'");assertNoMap();choose('Take Brochure');let state=mapState();assert.ok(state.flag&&state.saved);assert.equal(state.count,1);assert.equal(state.notices,1);
 r('close();saveProgress();saveLocation()');p=boot(host==='new-game.html'?'index.html':host);r=p.run;state=mapState();assert.ok(state.flag&&state.saved);assert.equal(state.count,1);
 launch('ticketApproach',"e.type==='board'");assert.equal(r('screen'),'map');assert.equal(mapState().count,1);
 // Reacquire map in isolated save, then immediately inspect an empty car.
 // The old item receipt stays in history but must not be displayed as a car find.
 if(!legacy){
  cache.clear();p=boot(host);r=p.run;launch('ticketApproach',"e.type==='board'");choose('Take Brochure');advance();
  assert.equal(mapState().notices,1);r("queueNotice('New Quest: Report to Ski School','','coin')");
  launch('jakesLower',"e.exploreId==='boneyard-east-4'");advance();
  assert.equal(mapState().count,1);assert.equal(mapState().notices,1);
  assert.ok(r("!activeNotice||activeNotice.icon!=='map'"));
  assert.ok(r("!notices.some(n=>n.icon==='map')"));
  assert.equal(r("noticeHistory.filter(n=>n.title==='New Quest: Report to Ski School').length"),1);
  assert.ok(r("activeNotice?.title==='New Quest: Report to Ski School'||notices.some(n=>n.title==='New Quest: Report to Ski School')"));
 }

 // Ticket directions on the three playable hosts; the older finale preview lacks that option in baseline.
 if(host!=='finale-preview.html'){
  cache.clear();p=boot(host);r=p.run;launch('ticketApproach',"e.type==='ticket'");assertNoMap();choose('Ask for directions');assertNoMap();choose('Take a trail map');state=mapState();assert.ok(state.flag&&state.saved);assert.equal(state.count,1);assert.equal(state.notices,1)
 }
 // Voucher -> Sun Dollar immediately, before voucher banner duration elapses.
 cache.clear();p=boot(host);r=p.run;r('sunTutorialSeen=true');
 launch('jakesLower',"e.exploreId==='boneyard-south-2'");advance();
 assert.ok(r('foundItems[JAKES_VOUCHER]'));assert.equal(r("activeNotice?.icon"),'jakes-coffee-voucher');
 launch('jakesLower',"e.exploreId==='boneyard-east-2'");advance();
 assert.equal(r('sunTotal()'),0);assert.equal(r("responses[0].label"),'Take it');
 choose('Take it');advance();
 assert.equal(r('sunTotal()'),1);assert.ok(r('foundItems[JAKES_VOUCHER]'));
 assert.equal(r("noticeHistory[0].title"),'Sun Dollar added to Bag');
 assert.equal(r("noticeHistory[0].icon"),'sundollar');
 assert.equal(r("noticeHistory.filter(n=>n.icon==='jakes-coffee-voucher').length"),1);
 assert.equal(r("noticeHistory.filter(n=>n.icon==='sundollar').length"),1);
 if(legacy){
  assert.equal(r("activeNotice.icon"),'jakes-coffee-voucher','old active voucher reappears after Sun Dollar');
  assert.ok(r("notices.some(n=>n.icon==='sundollar')"));
 }else{
  assert.equal(r("activeNotice.icon"),'sundollar','current Sun Dollar receipt visible, not stale voucher');
  assert.ok(r("!notices.some(n=>n.icon==='jakes-coffee-voucher')"));
 }
 console.log('PASS',host,'actual voucher and Sun Dollar rewards exactly once; '+(legacy?'stale voucher receipt reproduced':'correct current Sun Dollar receipt displayed')+'; no deleted quest banners.');
 console.log('PASS',host,'65 exterior A searches, day changes/reload, no map flag/item/notice; '+(legacy?'misleading old text reproduced':'clear updated banter')+'; explicit board and applicable ticket brochure acquisition.');
}
