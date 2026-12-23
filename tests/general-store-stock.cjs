const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');coins=50;enter('landmarks',327,189);move(0,-1,16)");
assert.equal(r('area'),'giftInterior');
function walk(x,y){const path=r(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.hypot(x-${x},y-${y})<=1){end=[x,y];break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);assert.ok(path,'reachable '+x+','+y+' in '+r('area'));const area=r('area');for(const [a,b] of path){r('move('+a+'-player.x,'+b+'-player.y,Math.hypot('+a+'-player.x,'+b+'-player.y))');assert.equal(r('area'),area);assert.equal(r('screen'),'world')}}
let groups=JSON.parse(r('JSON.stringify(giftShelfGroups)'));
assert.equal(r('giftCatalog().length'),17);assert.equal(r('new Set(giftStockPlacements.map(p=>p[0])).size'),17);
for(const [id] of JSON.parse(r('JSON.stringify(giftStockPlacements)')))assert.ok(fs.existsSync('dist/assets/items/'+id+'.png'));
for(const [id,name,x,y,items] of groups){walk(x,y);assert.equal(r('nearest()?.group'),id,'correct shelf '+id);r('select()');assert.equal(r('screen'),'browse');assert.deepEqual(JSON.parse(r('JSON.stringify(browseList().map(it=>it.id).sort())')),[...items].sort());r('back()');assert.equal(r('screen'),'world')}
walk(75,66);r('select();cursor=browseList().findIndex(it=>it.id==="gift-tee-teal");select();select()');assert.match(r('responses[0].label'),/5 coins/);
r('cursor=responses.length-1;select()');assert.equal(r('coins'),50);assert.equal(r("purchased['gift-tee-teal']"),undefined);
r('select();var pendingBuy=responses[0].action;select();pendingBuy()');assert.equal(r('coins'),45);assert.equal(r("purchased['gift-tee-teal']"),true);assert.equal(r("inventory().filter(x=>x.id==='gift-tee-teal').length"),1);assert.equal(r("ownedGear().some(x=>x.id==='gift-tee-teal')"),false);assert.equal(r("sellOffer(inventory().find(x=>x.id==='gift-tee-teal'))"),2);assert.equal(r('screen'),'dialog');assert.match(r('dialogue.join(" ")'),/Purchased.*Teal Sundance Tee.*added to your Bag/i);r('select()');assert.equal(r('screen'),'world');
walk(211,151);r('select();cursor=browseList().findIndex(it=>it.id==="ramen");select();select();var ramenConfirm=responses[0].action;select();ramenConfirm()');assert.equal(r('coins'),43);assert.equal(r('food.ramen'),1);assert.equal(r('foundItems.ramen'),undefined);assert.equal(r('screen'),'dialog');assert.match(r('dialogue.join(" ")'),/Purchased.*Cup of Ramen Noodles.*added to your Bag/i);r('select()');assert.equal(r('screen'),'world');
r('select();cursor=browseList().findIndex(it=>it.id==="cocoa");select();select();select()');assert.equal(r('coins'),40);assert.equal(r('food.cocoa'),1);assert.equal(r('cocoaState'),0);assert.equal(r('screen'),'dialog');assert.match(r('dialogue.join(" ")'),/Purchased.*Hot Chocolate Mix.*added to your Bag/i);r('select()');assert.equal(r('screen'),'world');
r('cocoaState=1;saveProgress()');assert.equal(r('giftCatalog().find(it=>it.id==="cocoa").price'),3);walk(175,80);r('select()');assert.ok(r("responses.some(x=>x.label==='Do you have cocoa for the yurt?')"));assert.equal(r('cocoaState'),1);r("responses.find(x=>x.label==='Do you have cocoa for the yurt?').action()");assert.match(r('dialogue[0]'),/already have the mix/);
assert.equal(r('coins'),40);
r("delete food.cocoa;offerQuestCocoa()");assert.match(r('dialogue[0]'),/3 coins/);assert.equal(r('cocoaState'),1);r("cursor=1;select()");assert.equal(r('cocoaState'),1);r('select()');failProgress=true;r('select()');failProgress=false;assert.equal(r('cocoaState'),1);r('select();select();select()');assert.equal(r('coins'),37);assert.equal(r('cocoaState'),2);assert.match(r('dialogue[0]'),/Take it back to the yurt/);r('select();giftCounter()');assert.equal(r("responses.some(x=>x.label==='Do you have cocoa for the yurt?')"),false);r('close()');assert.equal(r("inventory().filter(x=>x.id==='cocoa').length"),1);assert.equal(r('hasCocoaForQuest()'),true);
walk(84,149);r('select();cursor=browseList().findIndex(it=>it.id==="gift-camera");select();select()');failProgress=true;r('select()');failProgress=false;assert.equal(r('coins'),37);assert.equal(r("purchased['gift-camera']"),undefined);r('close()');
r('coins=0;openGiftBrowse("gifts");cursor=browseList().findIndex(it=>it.id==="gift-camera");select();select();select()');assert.equal(r("purchased['gift-camera']"),undefined);assert.equal(r('coins'),0);r('close();coins=40;saveProgress()');
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'giftInterior');assert.equal(r("purchased['gift-tee-teal']"),true);assert.equal(r('food.ramen'),1);assert.equal(r('hasCocoaForQuest()'),true);assert.equal(r('cocoaState'),2);assert.equal(r('coins'),40);
console.log('PASS all 17 stock IDs/sprites and real fixture approach anchors; prices, cancel, one charge, durable Bag/resale, no fake gear slots, ramen independence, cocoa quest/paid tin and purchased quantity, insufficient funds/save rollback and reload.');
// A prior purchased hoodie (previously a key item) migrates to a single wearable Jacket.
r("purchased['gift-hoodie']=true;basis['gift-hoodie']=8;purchased['gift-hoodie-navy']=true;basis['gift-hoodie-navy']=8;equipped.jacket=true;saveProgress();saveGear()");
p=boot();r=p.run;
assert.equal(r("inventory().filter(x=>x.id==='gift-hoodie').length"),1);
assert.equal(r("categoryOf(inventory().find(x=>x.id==='gift-hoodie'))"),'Jackets');
assert.equal(r("ownedGear().filter(x=>x.id==='gift-hoodie').length"),1);
assert.equal(r("inventory().filter(x=>categoryOf(x)==='Key Items'&&x.id==='gift-hoodie').length"),0);
r("toggleGear(inventory().find(x=>x.id==='gift-hoodie'))");assert.equal(r("equipped['gift-hoodie']"),true);assert.equal(r('equipped.jacket'),false);
assert.equal(r("SundanceSprites.visible('s-idle',equipped).includes('gift-hoodie')"),true);
assert.equal(r("SundanceSprites.visible('snowboard-glide',equipped).includes('gift-hoodie')"),true);
assert.equal(r("SundanceSprites.visible('ski-glide',equipped).includes('gift-hoodie')"),true);
r("toggleGear(inventory().find(x=>x.id==='gift-hoodie-navy'))");assert.equal(r("equipped['gift-hoodie']"),false);assert.equal(r("equipped['gift-hoodie-navy']"),true);
p=boot();r=p.run;assert.equal(r("equipped['gift-hoodie-navy']"),true);const hoodMoney=r('coins');r("commitSell(inventory().find(x=>x.id==='gift-hoodie-navy'))");assert.equal(r('coins'),hoodMoney+4);assert.equal(r("equipped['gift-hoodie-navy']"),false);assert.equal(r("inventory().some(x=>x.id==='gift-hoodie-navy')"),false);console.log('PASS previous purchases migrate from Key Items, exclusive wearable Jacket slot, world/ski/snowboard visibility, save/reload and equipped sale.');

// Full counter purchase and post-purchase confirmation for the repaired shirt.
r("close();enter('giftInterior',175,80);coins=20;select()");
assert.ok(r("responses.some(x=>x.label==='View store items')"));
r("responses.find(x=>x.label==='View store items').action();cursor=browseList().findIndex(it=>it.id==='gift-long-sleeve');select();renderOverlay()");
assert.match(r('itemIcon("gift-long-sleeve",true)'),/long-sleeve-detail/);assert.equal(r('screen'),'browseDetail');
r("select();var shirtConfirm=responses[0].action;select();shirtConfirm()");
assert.equal(r('coins'),14);assert.equal(r('screen'),'dialog');assert.match(r('dialogue.join(" ")'),/Purchased.*Sundance Long Sleeve.*added to your Bag/i);
assert.equal(r("inventory().filter(x=>x.id==='gift-long-sleeve').length"),1);
r("select()");assert.equal(r('screen'),'world');
r("select();responses.find(x=>x.label==='View store items').action();cursor=browseList().findIndex(it=>it.id==='gift-long-sleeve');select()");
assert.equal(r("buyAvailable(browseList()[browseIndex])"),false);r("select()");assert.equal(r('screen'),'dialog');assert.match(r('dialogue[0]'),/already|sold out|not for sale|owned/i);assert.equal(r('coins'),14);
p=boot();r=p.run;assert.equal(r('coins'),14);assert.equal(r("inventory().filter(x=>x.id==='gift-long-sleeve').length"),1);
console.log('PASS counter shirt purchase receipt, closes catalog, reopens only through interaction, sold-out state, no duplicate, persisted.');
