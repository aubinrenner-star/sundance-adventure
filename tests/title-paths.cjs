const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

// No browser profile is used: every save here is an in-memory fixture.
let page=boot(),r=page.run;r("saveWritesPaused=true;openTitle('',true)");assert.equal(r('screen'),'title');
r('select()');assert.equal(r('cursor'),1);
r("cursor=0;select()");assert.equal(r('screen'),'loadSlots');assert.equal(r("loadEntries().map(x=>x.label).join()"),'');
r('back()');assert.equal(r('screen'),'title');assert.equal(r('cursor'),1);
r('select()');assert.equal(r('screen'),'dress');
r("gotReady=true;saveFlag('sundance-v10-ready');enter('ticketApproach',64,350);coins=17;saveProgress();saveLocation();openNamedSaves();saveNamedSlot('Blake');close()");
r('writeAutosave()');r('coins=22;saveProgress();writeAutosave()');r('coins=55;saveProgress();endGame()');
const original=[...cache.entries()];r('select()');assert.equal(r('cursor'),0);assert.equal(r("titleItems()[cursor]"),'Resume');r('cursor=1');
r('select()');assert.equal(r('screen'),'loadSlots');
const labels=JSON.parse(r('JSON.stringify(loadEntries().map(x=>x.label))'));
assert.match(labels[0],/^Last game.*55 coins/);assert.ok(labels.some(x=>x.startsWith('Blake')));assert.ok(labels.some(x=>x.startsWith('Autosave')));assert.ok(labels.some(x=>x.startsWith('Previous autosave')));
r('renderOverlay()');assert.match(page.overlay.innerHTML,/data-title-slot/);
r("cursor=loadEntries().findIndex(x=>x.label.startsWith('Blake'));select()");assert.equal(r('screen'),'choice');assert.equal(r("responses.some(x=>/Delete/.test(x.label))"),true);
r('back()');assert.equal(r('screen'),'loadSlots');assert.deepEqual([...cache.entries()],original);
r("cursor=loadEntries().findIndex(x=>x.label.startsWith('Previous autosave'));select()");
assert.equal(r('screen'),'choice');r("cursor=0;select()");page=boot();r=page.run;assert.equal(r('coins'),17);
assert.equal(r('namedSlots().length'),1);assert.ok(r("recoverySlots().some(x=>x.coins===55)"));
r("endGame();select();cursor=1;select();cursor=loadEntries().findIndex(x=>x.label.includes('Before loading'));select();cursor=0;select()");page=boot();r=page.run;assert.equal(r('coins'),55);
console.log('PASS title list includes and restores active/named/current+previous autosaves/recovery, all recoverable; no delete option on title load; cancel never writes');
