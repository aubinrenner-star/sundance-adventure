const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['rentals','gear-catalog','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;
const ids=['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-socks','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
r("gotReady=true;saveFlag('sundance-v10-ready');enter('giftInterior',75,66);coins=50;equipped.pants=false;equipped.blackpants=true;equipped.jacket=true;saveGear();saveProgress();");
for(const id of ids){
 assert.equal(r("ownedGear().some(it=>it.id==="+JSON.stringify(id)+")"),false);
 r("purchased["+JSON.stringify(id)+"]=true;saveProgress()"); // legacy purchase, no auto-wear
 assert.equal(r("equipped["+JSON.stringify(id)+"]"),false);
 assert.equal(r("itemActionRows(inventory().find(it=>it.id==="+JSON.stringify(id)+"))[0]"),'Equip');
 r("toggleGear(ownedGear().find(it=>it.id==="+JSON.stringify(id)+"))");
 assert.equal(r("gearWorn("+JSON.stringify(id)+")"),true);
 assert.equal(r("wornIds().includes("+JSON.stringify(id)+")"),true);
}
assert.equal(r("equipped['gift-cap']"),false);assert.equal(r("equipped['gift-beanie']"),true);
assert.equal(r("equipped['gift-long-sleeve']"),false);assert.equal(r("equipped['gift-tee-teal']"),false);assert.equal(r("equipped['gift-tee-pine']"),true);
assert.equal(r('equipped.jacket'),true,'shirt must never remove jacket');
r("equipped.jacket=false;saveGear()");assert.equal(r("appropriatelyDressed()"),true);assert.equal(r("warmlyDressed()"),false);
assert.equal(r("hasBoard()||hasSkis()||hasBindings()||hasSnowBoots()||hasSkiBoots()"),false);
r("equipped.helmet=true;equipped.goggles=true;equipped.gloves=true;equipped.boots=true;saveGear()")
assert.equal(r("SundanceSprites.visible('s-idle',equipped).includes('gift-beanie')"),false);
assert.equal(r("SundanceSprites.visible('s-idle',equipped).includes('gift-sunglasses')"),false);
assert.equal(r("SundanceSprites.visible('s-idle',equipped).includes('gift-knit-gloves')"),false);
assert.equal(r("SundanceSprites.visible('s-idle',equipped).includes('gift-socks')"),false);
p=boot();r=p.run;assert.equal(r("equipped['gift-tee-pine']&&equipped['gift-beanie']&&equipped.helmet"),true,'reload');
r("toggleGear(ownedGear().find(it=>it.id==='helmet'))");
assert.equal(r("SundanceSprites.visible('n-idle',equipped).includes('gift-beanie')"),true);
r("mutateSell(inventory().find(it=>it.id==='gift-beanie'));saveGear();saveProgress()");
assert.equal(r("equipped['gift-beanie']||ownedGear().some(g=>g.id==='gift-beanie')"),false);
console.log('PASS eight legacy purchased apparel IDs become equipable; mutual exclusivity, protective priority, unchanged safety, host payload, save/reload and equipped sale');
