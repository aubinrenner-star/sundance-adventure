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
 if(path==='finale-preview.html'){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop;}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}
// Actual host interaction selectors with staged prerequisite saves. The original personal
// locker, brochure and purchase/use interactions retain deliberate choice menus.
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k.endsWith('-progress')),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');dialogueMeasure=()=>()=>true;enter('lockerYurt',120,110);close()");
 const interaction=(type)=>r("close();talk(entities.find(e=>e.type==="+JSON.stringify(type)+"))");
 function assertDiscovery(id,notice){
  assert.equal(r("screen"),'dialog');
  assert.equal(r("responses.length"),0);
  assert.match(r("dialogue.join(' ')"),/You found/);
  assert.ok(r("notices.some(n=>n.icon==="+JSON.stringify(notice)+")"));
  if(host!=='finale-preview.html')assert.equal(r("dialogue.pickupIcons[0]"),notice);
  assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),true);
 }
 for(const [type,id,notice] of [['baileysLocker','baileys','baileys']]){
  fail=true;interaction(type);fail=false;
  assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),false);
  assert.match(r("dialogue.join(' ')"),/Could not save/);
  interaction(type);assertDiscovery(id,notice);
  const amount=r("notices.filter(n=>n.icon==="+JSON.stringify(notice)+").length");
  interaction(type);assert.equal(r("notices.filter(n=>n.icon==="+JSON.stringify(notice)+").length"),amount);
  r("close()");
 }
 // Sun Dollars remain deliberate choices, including Leave before collection.
 interaction('otherLocker');
 assert.equal(r("screen"),'choice');
 assert.equal(r("!!foundItems.yurtDollar"),false);
 r("back()");
 assert.equal(r("!!foundItems.yurtDollar"),false);
 interaction('otherLocker');
 r("responses[0].action()");
 assert.equal(r("!!foundItems.yurtDollar"),true);
 // Reload preserves finds; brochure choice still present until intentionally taken.
 p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k.endsWith('-progress'));r=p.run;
 assert.equal(r("!!foundItems.baileys"),true);assert.equal(r("!!foundItems.yurtDollar"),true);
 r("hasBrochure=false;boardOptions()");
 assert.equal(r("screen"),'choice');
 assert.ok(r("responses.some(q=>/brochure|trail map/i.test(q.label))"));
 assert.equal(r("hasBrochure"),false);
 console.log('PASS '+host+' automatic Baileys pickup, rollback/dialogue/notice, voluntary Sun Dollar and brochure choices, reload');
}
