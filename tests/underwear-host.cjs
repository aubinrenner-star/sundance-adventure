const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function source(host){return ['rentals','gear-catalog','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0]}

let failProgress=false,failEquipment=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(host){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment'))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source(host),c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

const ids=['gift-boxers','gift-panties'],hasBoth="inventory().filter(x=>isUnderwear(x.id)).length===2";
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');enter('giftInterior',75,66);close();coins=50;equipped.blackpants=true;equipped.jacket=true;saveGear();saveProgress()");
 assert.ok(r("!giftCatalog().some(x=>isUnderwear(x.id))"));r("giftBrowseGroup='underwear-special';browseMode='gift'");assert.equal(r('giftMenu().length'),0);
 r("kaseyQuest={stage:1,store:true};openGiftBrowse('underwear-special')");
 assert.equal(r('giftMenu().length'),2);
 for(const id of ids){
  r("openGiftBrowse('underwear-special');purchase(giftMenu().find(x=>x.id==='"+id+"'),null)");
  assert.ok(r("inventory().some(x=>x.id==='"+id+"'&&x.kind==='gear'&&x.slot==='Underwear')"));assert.ok(r("itemIcon('"+id+"').includes('assets/items/approved-icons/"+id+".png')"));
  assert.equal(r("equipped['"+id+"']"),false);
 }
 assert.equal(r('coins'),42);assert.ok(r(hasBoth));
 const toggle=id=>r("screen='item';selected='"+id+"';cursor=0;select()");
 toggle(ids[0]);assert.ok(r("equipped['gift-boxers']&&!equipped['gift-panties']&&equipped.blackpants&&appropriatelyDressed()"));
 toggle(ids[1]);assert.ok(r("equipped['gift-panties']&&!equipped['gift-boxers']&&equipped.blackpants&&appropriatelyDressed()"));
 toggle('blackpants');assert.ok(r("equipped['gift-panties']&&!equipped.blackpants&&!appropriatelyDressed()"));
 toggle(ids[0]);assert.ok(r("equipped['gift-boxers']&&!equipped['gift-panties']&&!equipped.blackpants&&!appropriatelyDressed()"));
 failEquipment=true;toggle(ids[1]);failEquipment=false;assert.ok(r("equipped['gift-boxers']&&!equipped['gift-panties']&&!equipped.blackpants"));
 r('saveProgress();saveGear()');p=boot(host==='new-game.html'?'index.html':host);r=p.run;assert.ok(r("equipped['gift-boxers']&&!equipped['gift-panties']&&!equipped.blackpants"));assert.ok(r(hasBoth));
 // Corrupt legacy saves previously had both true; retain inventory and resolve renderer precedence.
 let old=JSON.parse(cache.get('sundance-v10-equipment'));old['gift-panties']=true;cache.set('sundance-v10-equipment',JSON.stringify(old));
 p=boot(host==='new-game.html'?'index.html':host);r=p.run;assert.ok(r("equipped['gift-panties']&&!equipped['gift-boxers']&&!equipped.blackpants"));assert.ok(r(hasBoth));
 assert.ok(r("wornIds().includes('gift-panties')&&!wornIds().includes('gift-boxers')&&!wornIds().includes('blackpants')"));
 r("enter('rayBase',110,140);close();screen='item';selected='gift-panties';cursor=0;select()");assert.ok(r("equipped['gift-panties']"));
 r("enter('lockerYurt',128,160);close();screen='item';selected='blackpants';cursor=0;select()");assert.ok(r("equipped.blackpants&&equipped['gift-panties']&&appropriatelyDressed()"));
 failProgress=true;assert.equal(r("commitSell(inventory().find(x=>x.id==='gift-panties'))"),false);failProgress=false;assert.ok(r(hasBoth));assert.ok(r("equipped['gift-panties']&&equipped.blackpants"));
 assert.equal(r("commitSell(inventory().find(x=>x.id==='gift-panties'))"),true);assert.ok(r("!equipped['gift-panties']&&equipped.blackpants&&inventory().some(x=>x.id==='gift-boxers')"));
 // Old equipment flag for sold item is cleared by existing ownership reconciliation.
 old=JSON.parse(cache.get('sundance-v10-equipment'));old['gift-panties']=true;old['gift-boxers']=true;cache.set('sundance-v10-equipment',JSON.stringify(old));p=boot(host==='new-game.html'?'index.html':host);r=p.run;
 assert.ok(r("!equipped['gift-panties']&&equipped['gift-boxers']&&equipped.blackpants&&inventory().filter(x=>isUnderwear(x.id)).length===1"));
 console.log('PASS '+host+' actual secret purchase, approved icons, independent outer pants, exclusive swap, blocked outdoors, save failures, legacy dual flags, wornIds, sale, reload and no gear loss.')
}
