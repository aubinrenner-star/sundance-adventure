const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k,v,'set'))throw Error('quota');cache.set(k,v)},removeItem:k=>{if(fail?.(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}





const N='sundance-named-saves-v1';
const names=()=>JSON.parse(cache.get(N));
const active=()=>JSON.stringify([...cache].filter(([k])=>k.startsWith('sundance-v10-')).sort());
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
function fixture(host){
 cache.clear();const old=boot(host),r=old.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=equipped.blackpants=true;saveGear();enter('ticketApproach',234,160);close();saveProgress();saveLocation();openNamedSaves();saveNamedSlot('Target');coins=35;saveProgress();saveNamedSlot('Other');close()");
 assert.equal(names().find(s=>s.name==='Target').coins,21);
 assert.equal(names().find(s=>s.name==='Other').coins,35);
 return old
}
function swap(host){
 const newer=boot(host),nr=newer.run,raw=active();
 nr("openRenameSave('Target',()=>{});commitRename('Moved');openRenameSave('Other',()=>{});commitRename('Target')");
 assert.equal(active(),raw,'renames never write active save');
 assert.equal(names().find(s=>s.name==='Moved').coins,21);
 assert.equal(names().find(s=>s.name==='Target').coins,35);
}
const failures=[];
for(const host of hosts){
 for(const operation of ['overwrite','rename','menu-overwrite','menu-rename']){
  const old=fixture(host),r=old.run;
  r("coins=47");
  const index=r("loadList().findIndex(s=>s.name==='Target')");
  if(operation.startsWith('menu-'))r("openSlotActions("+index+",'saves')");
  else if(operation==='overwrite')r("openNamedSaves();saveNamedSlot('Target')");
  else r("openSlotActions("+index+",'saves');responses.find(x=>x.label==='Rename').action()");
  assert.equal(r('screen'),operation==='rename'?'renameSave':'choice');
  swap(host);
  // A fresh target is now an entirely different saved game. The stale UI
  // must not rename or overwrite it even though the name still matches.
  const before=cache.get(N);
  if(operation==='overwrite')r("cursor=responses.findIndex(x=>x.label==='Save current game here');select()");
  if(operation==='rename')r("commitNameEntry('Renamed')");
  if(operation==='menu-overwrite'){
    r("cursor=responses.findIndex(x=>x.label==='Overwrite this save');select()");
    if(r("screen==='choice'&&responses.some(x=>x.label==='Save current game here')"))r("cursor=responses.findIndex(x=>x.label==='Save current game here');select()")
  }
  if(operation==='menu-rename'){
    r("cursor=responses.findIndex(x=>x.label==='Rename');select()");
    if(r("screen==='renameSave'"))r("commitNameEntry('Renamed')")
  }
  const after=cache.get(N);
  if(after!==before){failures.push(host+' '+operation);console.error('FAIL',host,operation,'stale named target changed',JSON.stringify(names().map(x=>({name:x.name,coins:x.coins}))));}else {
   console.log('PASS',host,operation,'stale target kept exact bytes');
   // A new selection of the current snapshot still allows the intended
   // operation. Reload a fresh game context, not the stale page.
   const fresh=boot(host),fr=fresh.run;
   fr("saveWritesPaused=false;gotReady=true;coins=58");
   const moved=JSON.stringify(names().find(x=>x.name==='Moved'));
   if(operation.includes('overwrite')){
    fr("openNamedSaves();saveNamedSlot('Target');cursor=responses.findIndex(x=>x.label==='Save current game here');select()");
    assert.equal(names().find(x=>x.name==='Target').coins,58,'fresh overwrite allowed');
   }else{
    fr("openRenameSave('Target',()=>{});commitNameEntry('Renamed')");
    assert.equal(names().find(x=>x.name==='Renamed').coins,35,'fresh rename allowed');
   }
   assert.equal(JSON.stringify(names().find(x=>x.name==='Moved')),moved,'unrelated slot untouched');
  }
 }
}

assert.equal(failures.length,0,failures.join(', '));
for(const host of hosts){
 const old=fixture(host),r=old.run,oldRaw=cache.get(N);
 swap(host);const newer=cache.get(N);
 assert.throws(()=>r('writeNamedSlots('+oldRaw+','+JSON.stringify(oldRaw)+')'),/Named saves changed/);
 assert.equal(cache.get(N),newer,host+' newer list stays byte-identical');
 console.log('PASS',host,'named list changed before write, preserved newer list');
}
