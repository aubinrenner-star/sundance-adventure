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
// Measure each authored line as one page in VM so we can distinguish opening
// the greeting from actually reaching the later missing-keys clue.
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
for(const host of hosts){
 cache.clear();let fail=false;
 let p=boot(host,'',k=>fail&&k==='sundance-v10-progress'),r=p.run;
 function setup(){r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=equipped.blackpants=equipped.board=equipped.bindings=equipped.boots=true;saveGear();close();dialogueMeasure=()=>()=>true")}
 function approach(where, predicate){
  const result=r(`(()=>{enter(${JSON.stringify(where)},128,${where==='yurt'?135:185});close();
  const start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]);let end;
  for(let i=0;i<q.length&&!end;i++){const [x,y]=q[i];player.x=x;player.y=y;
  for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e&&(${predicate})){end=[x,y,f];break}}
  if(end)break;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
  if(!end)return null;let path=[],cur=end.slice(0,2);while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
  player.x=start[0];player.y=start[1];for(const [x,y] of path){const dx=x-player.x,dy=y-player.y;move(dx,dy,Math.hypot(dx,dy)/(isMountainHub()&&area!=='mandan'&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1));if(area!==${JSON.stringify(where)}||screen!=='world')return null}
  player.facing=end[2];const e=nearest();return {ok:!!e&&(${predicate}),steps:path.length};})()`);
  assert.ok(result?.ok,host+' '+where+' reachable');return result.steps
 }
 function advance(){for(let i=0;i<80&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;r('revealUntil=0;select()')}}
 function choose(label){advance();assert.equal(r('screen'),'choice');r("cursor=responses.findIndex(q=>q.label==="+JSON.stringify(label)+")");assert.ok(r('cursor>=0'),label);r('revealUntil=0;select()')}
 function shop(){if(r("area!=='rentals'||nearest()?.type!=='rentalStaff'"))steps+=approach('rentals',"e.type==='rentalStaff'");r('close();select()');advance()}
 setup();let steps=approach('jakesLower',"e.exploreId==='boneyard-west-4'");
 const coins=r('coins');r('select()');advance();r('close();select()');advance();
 assert.equal(r('heldKeyCount()'),1);assert.equal(r('storedKeyCount()'),0);
 assert.equal(r("sellOffer(inventory().find(i=>i.id===KEY_ITEM))"),null);
 assert.equal(r("sellList().some(i=>i.id===KEY_ITEM)"),false);
 assert.equal(r("commitSell({id:KEY_ITEM})"),false);assert.equal(r('coins'),coins);
 assert.equal(r("purchase(shopItems[0],{id:KEY_ITEM})"),false);assert.equal(r('coins'),coins);
 assert.equal(r('storeCarKeys()'),false);assert.equal(r('heldKeyCount()'),1);
 shop();choose('Found some car keys');assert.match(r("dialogue.join(' ')"),/can’t buy/);choose('Keep the keys');assert.equal(r('heldKeyCount()'),1);
 choose('Found some car keys');r('back()');assert.equal(r('heldKeyCount()'),1);assert.equal(r('storedKeyCount()'),0);
 shop();choose('Found some car keys');fail=true;choose('Leave at Lost & Found');fail=false;
 assert.equal(r('heldKeyCount()'),1);assert.equal(r('storedKeyCount()'),0);
 shop();choose('Found some car keys');choose('Leave at Lost & Found');assert.equal(r('heldKeyCount()'),0);assert.equal(r('storedKeyCount()'),1);
 assert.equal(r('storeCarKeys()'),false);assert.equal(r('retrieveCarKeys()'),false);assert.equal(r('coins'),coins);
 assert.equal(r("inventory().some(i=>i.id===KEY_ITEM)"),false);
 r('saveLocation()');p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;setup();
 assert.equal(r('storedKeyCount()'),1);assert.equal(r('heldKeyCount()'),0);
 // Other key sources do not duplicate the outstanding quest ring.
 steps+=approach('yurt',"e.type==='searchSpot'&&e.spot==='yurtTable'");r('select()');advance();assert.equal(r('heldKeyCount()'),0);
 assert.equal(r("collectLostFind({started:true,lostFind:{itemId:KEY_ITEM,segmentIds:['rays-run']},route:{segments:[{id:'rays-run'}]}},{itemId:KEY_ITEM,segmentId:'rays-run'})"),false);
 assert.equal(r("Array.from({length:60},(_,i)=>planLostFind({segments:[{id:'rays-run'}]},()=>i/60)).some(x=>x?.itemId===KEY_ITEM)"),false);
 steps+=approach('flatheadUpper',"e.type==='summitLiftie'");r('select()');assert.equal(r('dialogueMore()'),true);
 assert.equal(r('!!foundItems.lostKeysHeard'),false);r('back()');assert.equal(r('!!foundItems.lostKeysHeard'),false);
 fail=true;r('select()');advance();fail=false;assert.equal(r('!!foundItems.lostKeysHeard'),false);r('close();select()');advance();assert.ok(r('foundItems.lostKeysHeard'));assert.equal(r('retrieveCarKeys()'),false);
 shop();choose('Pick up car keys');assert.match(r("dialogue.join(' ')"),/belong to a liftie/);
 fail=true;choose('Take the keys');fail=false;assert.equal(r('storedKeyCount()'),1);assert.equal(r('heldKeyCount()'),0);
 shop();choose('Pick up car keys');choose('Take the keys');assert.equal(r('storedKeyCount()'),0);assert.equal(r('heldKeyCount()'),1);
 assert.equal(r('retrieveCarKeys()'),false);assert.equal(r('coins'),coins);
 steps+=approach('jakesUpper',"e.type==='summitLiftie'");assert.equal(r('returnCarKeys()'),false);
 steps+=approach('flatheadUpper',"e.type==='summitLiftie'");r("openBagAt('found-car-keys');select()");assert.equal(r('screen'),'item');
 r("cursor=itemMenuRows(inventory().find(i=>i.id===KEY_ITEM)).indexOf('Give to Liftie');select()");
 assert.ok(r('foundItems.lostKeysReturned'));assert.equal(r('food.granola_bar'),1);assert.equal(r('heldKeyCount()'),0);assert.equal(r('storedKeyCount()'),0);
 assert.equal(r('returnCarKeys()'),false);assert.equal(r('food.granola_bar'),1);assert.equal(r('coins'),coins);
 steps+=approach('jakesLower',"e.exploreId==='boneyard-west-4'");r('select()');advance();assert.equal(r('heldKeyCount()'),0);
 r('saveLocation()');p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;
 assert.ok(r('foundItems.lostKeysReturned'));assert.equal(r('heldKeyCount()'),0);assert.equal(r('food.granola_bar'),1);
 console.log('PASS',host,'actual approach + pickup, no-sale/trade, optional store, B cancel/keep/rollback/reload, actual clue page, retrieval rollback, wrong NPC, one reward + no duplicate; '+steps+' movement steps');

 // Legacy sold key (before this fix): no new payout or ghost inventory;
 // another real unsearched source can legitimately provide a key ring.
 cache.clear();p=boot(host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;setup();
 r("sold[KEY_ITEM]=true;foundItems[KEY_ITEM]=false;saveProgress()");
 assert.equal(r('heldKeyCount()'),0);assert.equal(r('keyRingKnown()'),false);
 steps=approach('jakesLower',"e.exploreId==='boneyard-west-4'");r('select()');advance();assert.equal(r('heldKeyCount()'),1);assert.equal(r('!!sold[KEY_ITEM]'),false);
 // Preserve older count stacks exactly while in Lost & Found.
 r("foundItems[KEY_ITEM]=2;saveProgress()");shop();choose('Found some car keys');choose('Leave at Lost & Found');assert.equal(r('storedKeyCount()'),2);assert.equal(r('heldKeyCount()'),0);
 steps+=approach('flatheadUpper',"e.type==='summitLiftie'");r('select()');advance();shop();choose('Pick up car keys');choose('Take the keys');assert.equal(r('heldKeyCount()'),2);assert.equal(r('storedKeyCount()'),0);
 console.log('PASS',host,'legacy sold recovery source + older key stacks preserved');
}
