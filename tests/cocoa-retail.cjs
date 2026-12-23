const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;saveProgress()");
function buyRetail(){r("enter('giftInterior',128,178);browseMode='gift';purchase(giftCatalog().find(x=>x.id==='cocoa'))")}
function mom(){r("enter('yurt',116,111);close()")}
function item(){r("screen='item';selected='cocoa';cursor=0")}
function beginQuest(){r("yurtMomOffer();cursor=0;select();close()");assert.equal(r('cocoaState'),1)}
function reset(){r("food={};cocoaState=0;delete foundItems.cocoaQuestDollar;coins=20;saveProgress()")}
// Already owned retail tin purchased before quest; no handoff action until accepted.
buyRetail();mom();item();assert.equal(r("itemActionRows(inventory().find(x=>x.id==='cocoa')).includes('Give to Yurt Mom')"),false);
r('close()');beginQuest();assert.equal(r('hasCocoaForQuest()'),true);assert.equal(r("contextUseItems('yurtMom').length"),1);assert.equal(r('coins'),17);
p=boot();r=p.run;assert.equal(r('cocoaState'),1);assert.equal(r('food.cocoa'),1);
mom();item();r('select()');assert.equal(r('screen'),'choice');r('cursor=1;select()');assert.equal(r('food.cocoa'),1);assert.equal(r('cocoaState'),1);
r('cursor=0;select()');failProgress=true;r('select()');assert.equal(r('food.cocoa'),1);assert.equal(r('cocoaState'),1);assert.equal(r('foundItems.cocoaQuestDollar'),undefined);failProgress=false;
mom();r("useContextItem('yurtMom','cocoa')");r('select()');assert.equal(r('cocoaState'),3);assert.equal(r('food.cocoa'),undefined);assert.equal(r('sunTotal()'),1);assert.equal(r('coins'),17);
p=boot();r=p.run;assert.equal(r('cocoaState'),3);assert.equal(r('sunTotal()'),1);mom();assert.equal(r("contextUseItems('yurtMom').length"),0);
reset();mom();beginQuest();buyRetail();buyRetail();assert.equal(r('food.cocoa'),2);assert.equal(r('coins'),14);r('offerQuestCocoa()');assert.match(r('dialogue[0]'),/already have/);assert.equal(r('takeQuestCocoa()'),false);assert.equal(r('coins'),14);mom();item();r('select();select()');assert.equal(r('food.cocoa'),1);assert.equal(r('sunTotal()'),1);assert.equal(r('coins'),14);
r('close();giveCocoa()');assert.equal(r('food.cocoa'),1);assert.equal(r('sunTotal()'),1);
reset();mom();beginQuest();r("enter('giftInterior',128,178);offerQuestCocoa();select()");assert.equal(r('cocoaState'),2);assert.equal(r('coins'),17);assert.equal(r('food.cocoa'),undefined);
p=boot();r=p.run;assert.equal(r('cocoaState'),2);mom();r("useContextItem('yurtMom','cocoa')");r('select()');assert.equal(r('cocoaState'),3);assert.equal(r('sunTotal()'),1);assert.equal(r('coins'),17);
reset();mom();beginQuest();r("food.hotcocoa=1;enter('yurt',108,58);close()");assert.equal(r("contextUseItems('warmKid')[0].id"),'hotcocoa');assert.equal(r("useContextItem('warmKid','cocoa')"),false);assert.equal(r('hasCocoaForQuest()'),false);
console.log('PASS pre-purchased and active retail tin, cancel, rollback, save/reload, exact one unit, single Sun Dollar, no second charge, implicit paid quest tin and child non-substitution');
