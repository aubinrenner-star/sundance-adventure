const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=30;enter('rentals',129,87);saveProgress();shopTalk();openBuy(null)");
assert.equal(r('firstAidStoreItem.price'),6);assert.equal(r('firstAidShelfVisible()'),true);
assert.match(r('shopWall()'),/assets\/items\/first-aid-kit\.png/);
function buy(){r("cursor=browseList().findIndex(it=>it.id===FIRST_AID_ID);select();select()");assert.match(r('responses[0].label'),/6 coins/);r('var savedAidBuy=responses[0].action;select();savedAidBuy()')}
buy();assert.equal(r('firstAidCharges'),3);assert.equal(r('coins'),24);assert.equal(r('firstAidShelfVisible()'),true);
buy();assert.equal(r('firstAidCharges'),6);assert.equal(r('coins'),18);assert.equal(r('firstAidShelfVisible()'),true);assert.match(r('firstAidStoreItem.desc'),/6 uses/);
buy();assert.equal(r('firstAidCharges'),9);assert.equal(r('coins'),12);
r("close();bagCategory=categories.indexOf('Gear');screen='bag'");
assert.equal(r("bagItems().filter(it=>it.id===FIRST_AID_ID).length"),1);
assert.match(r("bagItems().find(it=>it.id===FIRST_AID_ID).name"),/×3.*9 uses/);
assert.equal(r("categoryOf(inventory().find(it=>it.id===FIRST_AID_ID))"),'Gear');
assert.equal(r("ownedGear().some(it=>it.id===FIRST_AID_ID)"),false);
assert.equal(r("sellList().some(it=>it.id===FIRST_AID_ID)"),false);
r("saveLocation()");p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('firstAidCharges'),9);assert.equal(r('coins'),12);
r("shopTalk();openBuy(null);cursor=browseList().findIndex(it=>it.id===FIRST_AID_ID);select();select()");
failProgress=true;r('select()');failProgress=false;assert.equal(r('firstAidCharges'),9);assert.equal(r('coins'),12);
r("close();bagCategory=3;screen='bag';cursor=bagItems().findIndex(it=>it.id===FIRST_AID_ID);select();cursor=0;select()");
assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),9);assert.match(r('dialogue[0]'),/No first aid used/);
r("select();applyRunHealth(1);select()");assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),8);assert.match(r('dialogue[0]'),/Restored 4 hearts/);
r("select();applyRunHealth(1)");failProgress=true;r('select()');failProgress=false;assert.equal(r('health'),1);assert.equal(r('firstAidCharges'),8);
r("close();camAidCharges=3;acceptCamAid()");assert.equal(r('health'),3);assert.equal(r('camAidCharges'),2);assert.equal(r('firstAidCharges'),8);
r("close();aidStation()");assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),8);assert.equal(r('camAidCharges'),2);
r("close();firstAidCharges=1;equippedUseItems=[FIRST_AID_ID];applyRunHealth(1);bagCategory=3;screen='bag';cursor=bagItems().findIndex(it=>it.id===FIRST_AID_ID);select();select();select()");
assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),0);assert.equal(r('screen'),'bag');assert.equal(r("inventory().some(i=>i.id===FIRST_AID_ID)"),false);assert.equal(r("isUseEquipped(FIRST_AID_ID)"),false);assert.equal(r('firstAidShelfVisible()'),true);
r("close();shopTalk();openBuy(null)");buy();assert.equal(r('firstAidCharges'),3);assert.equal(r('coins'),6);assert.equal(r("isUseEquipped(FIRST_AID_ID)"),false);
p=boot();r=p.run;assert.equal(r('firstAidCharges'),3);assert.equal(r('health'),5);assert.equal(r('coins'),6);
// Old partially consumed kits retain their exact remaining uses and still stack.
const old=JSON.parse(cache.get('sundance-v10-progress'));old.firstAidCharges=2;cache.set('sundance-v10-progress',JSON.stringify(old));p=boot();r=p.run;assert.equal(r('firstAidCharges'),2);r("enter('rentals',129,87);shopTalk();openBuy(null)");buy();assert.equal(r('firstAidCharges'),5);assert.equal(r('coins'),0);
p=boot();r=p.run;assert.equal(r('firstAidCharges'),5);assert.equal(r('coins'),0);
console.log('PASS repeat 6-coin kit purchases (+3 uses each), visual shelf always stocked, clickable wall product, Gear Bag quantity/uses, full heal, no full-health spend, atomic save rollback, Cam and yurt separately, depleted pin cleared, old partial kit + new purchase, save/reload.');
