const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
function fresh(){cache.clear();let p=boot();p.run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');enter('lockerYurt',118,62);close();saveProgress()");return p}

let p=fresh(),r=p.run;
r("enter('lockerYurt',118,62);close()");
assert.equal(r('nearest()?.type'),'locker');
r('select()');
assert.equal(r('dialogue[0]'),'My love! I should keep this with me.');
assert.equal(r("inventory().filter(x=>x.id==='family-photo').length"),1);
assert.equal(r("inventory().filter(x=>x.id==='aubin-polaroid').length"),1);
assert.equal(r("categoryOf(inventory().find(x=>x.id==='aubin-polaroid'))"),'Key Items');
assert.equal(r("sellList().some(x=>x.id==='aubin-polaroid')"),false);
assert.ok(r("notices.some(n=>n.icon==='aubin-polaroid' && n.title.includes('added to Bag'))"));
assert.match(r('responses[0].label'),/Staff-Issued Reds/);
r('select();back();close();select()');
assert.equal(r('pantsOwned'),true);
assert.notEqual(r('dialogue[0]'),'My love! I should keep this with me.');
r('close();openMenu();cursor=mainItems.indexOf("Bag");select();bagCategory=4;cursor=bagItems().findIndex(x=>x.id==="aubin-polaroid");select()');
assert.equal(r('screen'),'item');assert.equal(r('selected'),'aubin-polaroid');
assert.match(r("itemIcon('aubin-polaroid',true)"),/aubin-polaroid\.png/);
assert.ok(fs.existsSync('dist/assets/items/aubin-polaroid.png'));
r('back();close();saveProgress()');
p=boot();r=p.run;assert.equal(r("inventory().filter(x=>x.id==='aubin-polaroid').length"),1);
assert.equal(r("inventory().filter(x=>x.id==='family-photo').length"),1);
r("enter('lockerYurt',118,62);close();select()");assert.notEqual(r('dialogue[0]'),'My love! I should keep this with me.');
assert.equal(r('pantsOwned'),true);

p=fresh();r=p.run;r("foundItems['family-photo']=true;pantsOwned=true;saveProgress()");p=boot();r=p.run;
r("restoreLocation();close();enter('lockerYurt',118,62);close()");
failProgress=true;r('select()');assert.equal(r("foundItems['family-photo']"),true);assert.equal(r("foundItems['aubin-polaroid']"),undefined);assert.match(r('dialogue[0]'),/Could not save/);failProgress=false;r('select()');
assert.equal(r('dialogue[0]'),'My love! I should keep this with me.');
assert.equal(r("inventory().filter(x=>x.id==='aubin-polaroid').length"),1);assert.equal(r("inventory().filter(x=>x.id==='family-photo').length"),1);
assert.ok(!r("responses.some(x=>x.label.includes('Take Staff-Issued Reds'))"));

p=fresh();r=p.run;failProgress=true;r('lockerMenu()');
assert.equal(r("foundItems['family-photo']"),undefined);assert.equal(r("foundItems['aubin-polaroid']"),undefined);
failProgress=false;r('select()');assert.equal(r("foundItems['family-photo']&&foundItems['aubin-polaroid']"),true);
console.log('PASS approved Polaroid in real locker, exact first-only dialogue, distinct family photo, both durable, save failure and retry, live Bag category/inspect/icon, unsellable, restored old photo owner and pants options');
