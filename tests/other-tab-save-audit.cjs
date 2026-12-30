const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const events=new Map(),docEvents=new Map(), session=new Map(); const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {hidden:true,focus:noop,style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:(k,f)=>{const a=docEvents.get(k)||[];a.push(f);docEvents.set(k,a)}};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v),reload:()=>migrations.push('reload')};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k,v,'set'))throw Error('quota');cache.set(k,v)},removeItem:k=>{if(fail?.(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({window:{addEventListener:(k,f)=>{const a=events.get(k)||[];a.push(f);events.set(k,a)}},sessionStorage:{setItem:(k,v)=>session.set(k,v),getItem:k=>session.get(k)||null,removeItem:k=>session.delete(k)},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document,session,dispatch:(k,e={})=>{for(const f of events.get(k)||[])f(e)},docDispatch:(k,e={})=>{for(const f of docEvents.get(k)||[])f(e)}};
}




// Two real host VM contexts share one Map. The harness delivers storage notifications
// explicitly, as browsers deliver them only to other documents. No live save is used.
const P='sundance-v10-progress',L='sundance-v10-location',N='sundance-named-saves-v1';
const baseline=process.argv.includes('--baseline');
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
for(const host of hosts){
 cache.clear();
 const older=boot(host),a=older.run;
 a("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;enter('ticketApproach',234,160);close();saveProgress();saveLocation();saveGear()");
 a("saveNamedSlot('Base save');close()");
 const newer=boot('index.html'),b=newer.run;
 b("gameFontsReady=true;gotReady=true;restoreLocation();close()");
 assert.equal(b('coins'),21);
 let old=cache.get(P);
 b("coins=84;enter('schoolApproach',120,150);close();saveProgress();saveLocation();saveGear();saveNamedSlot('Newer save');close()");
 const changed=cache.get(P),snapshot=JSON.stringify([...cache]);
 assert.notEqual(old,changed);
 older.dispatch('storage',{key:P,oldValue:old,newValue:changed});
 assert.equal(a('saveWritesPaused'),true);assert.equal(older.document.querySelector('#otherTab').hidden,false);
 // The old tab's own late input, release, blur, pagehide and save calls cannot corrupt
 // the newer save. In-memory data remains old until reload; freezing is essential.
 a("coins=1;saveProgress();saveGear();saveFlag('sundance-v10-pass');saveLocation();writeAutosave();onblur()");
 older.dispatch('pagehide');older.document.hidden=true;older.docDispatch('visibilitychange');
 assert.equal(JSON.stringify([...cache]),snapshot,'newer persisted bytes unchanged');
 older.document.querySelector('#otherTab').onclick();assert.equal(older.session.get('sundance-skip-title-once'),'yes');assert.equal(migrations.at(-1),'reload');
 const resumed=boot('index.html').run;
 assert.equal(resumed('coins'),84);assert.equal(JSON.parse(cache.get(N)).length,2);
 console.log('PASS',host,'progress conflict freezes stale tab, blur/pagehide/visibility preserve newer save, resume loads newer wallet and named slots');

 // Isolate position-only changes: the old guard watched only progress.
 cache.clear();const x=boot(host),xr=x.run;
 xr("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;enter('ticketApproach',234,160);close();saveProgress();saveLocation()");
 const y=boot('index.html'),yr=y.run;yr("gameFontsReady=true;gotReady=true;restoreLocation();close()");
 const prior=cache.get(L),progress=cache.get(P);
 x.dispatch('storage',{key:N,oldValue:null,newValue:'[]'});
 x.dispatch('storage',{key:L,oldValue:prior,newValue:prior});assert.equal(xr('saveWritesPaused'),false,'unrelated and unchanged events ignored');
 yr("player.x=238;player.y=160;saveLocation()");
 const latest=cache.get(L);assert.notEqual(latest,prior);assert.equal(cache.get(P),progress);
 x.dispatch('storage',{key:L,oldValue:prior,newValue:latest});
 assert.equal(xr('saveWritesPaused'),!baseline);
 x.dispatch('pagehide');
 if(baseline){assert.equal(JSON.parse(cache.get(L)).x,JSON.parse(prior).x,'position-only save overwritten by stale tab pagehide');assert.notEqual(cache.get(L),latest);console.log('REPRODUCED',host,'position-only save from other tab ignored; stale pagehide writes earlier position, progress unchanged')}
 else{assert.equal(cache.get(L),latest,'new position preserved');assert.equal(cache.get(P),progress);assert.equal(x.document.querySelector('#otherTab').hidden,false);console.log('PASS',host,'position-only conflict freezes stale tab; latest position and progress retained')}
 // The independent gear key must also be protected; a late original-tab wardrobe write
 // cannot overwrite it once the storage notification has arrived.
 cache.clear();const oldGear=boot(host),g=oldGear.run;
 g("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=false;saveGear();saveProgress()");
 const newerGear=boot('index.html'),ng=newerGear.run,G='sundance-v10-equipment',beforeGear=cache.get(G),beforeProgress=cache.get(P);
 ng("equipped.jacket=true;saveGear()");const nextGear=cache.get(G);assert.notEqual(beforeGear,nextGear);assert.equal(cache.get(P),beforeProgress);
 oldGear.dispatch('storage',{key:G,oldValue:beforeGear,newValue:nextGear});
 assert.equal(g('saveWritesPaused'),!baseline);
 g('saveGear()');
 assert.equal(cache.get(G),baseline?beforeGear:nextGear);
 console.log(baseline?'REPRODUCED':'PASS',host,'gear-only other-tab conflict; original gear '+(baseline?'overwrites newer gear':'cannot overwrite newer gear'));

}
