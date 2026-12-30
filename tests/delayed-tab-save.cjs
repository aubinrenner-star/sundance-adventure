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




// Actual host scripts, shared storage, deliberately undelivered storage events.
const P='sundance-v10-progress',L='sundance-v10-location',G='sundance-v10-equipment',N='sundance-named-saves-v1';
const before=process.argv.includes('--before');
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
function setup(host){
 cache.clear();const a=boot(host);
 a.run("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=false;enter('ticketApproach',234,160);close();saveProgress();saveLocation();saveGear();saveNamedSlot('Original');close()");
 const b=boot();b.run("gameFontsReady=true;gotReady=true;restoreLocation();close()");
 return [a,b];
}
function active(){return JSON.stringify([...cache].filter(([k])=>k.startsWith('sundance-v10-')))}
if(!process.argv.includes('--isolated-keys'))for(const host of hosts){
 for(const action of ['pagehide','visibility','gear','named-save','load','new-game']){
  const [a,b]=setup(host);
  b.run("coins=84;player.x=238;equipped.jacket=true;saveLocation();saveGear();saveProgress();saveNamedSlot('Latest');close()");
  const latest=active(),named=cache.get(N);
  if(action==='pagehide')a.dispatch('pagehide');
  if(action==='visibility'){a.document.hidden=true;a.docDispatch('visibilitychange');a.document.hidden=false;a.docDispatch('visibilitychange')}
  if(action==='gear')a.run('saveGear()');
  if(action==='named-save')a.run("saveNamedSlot('Stale')");
  if(action==='load')a.run("restoreNamedSlot(1)");
  if(action==='new-game')a.run("startNewSession(false)");
  const preserved=active()===latest && cache.get(N)===named;
  console.log(host,action,preserved?'preserved':'CORRUPTED',JSON.stringify({coins:JSON.parse(cache.get(P)||'{}').coins,x:JSON.parse(cache.get(L)||'{}').x,jacket:JSON.parse(cache.get(G)||'{}').jacket,paused:a.run('saveWritesPaused'),prompt:!a.document.querySelector('#otherTab').hidden}));
  if(!before){assert.ok(preserved,host+' '+action);assert.equal(a.run('saveWritesPaused'),true);assert.equal(a.document.querySelector('#otherTab').hidden,false);a.document.querySelector('#otherTab').onclick();assert.equal(a.session.get('sundance-skip-title-once'),'yes');assert.equal(migrations.at(-1),'reload')}
 }
 const [a,b]=setup(host);
 b.run("coins=84;saveProgress()");
 // No notification delivered yet; normal play on the newer tab must not block itself.
 b.run("player.x=238;saveLocation();equipped.jacket=true;saveGear();saveFlag('sundance-v10-pass');saveProgress();writeAutosave();saveNamedSlot('Latest')");
 assert.equal(b.run('saveWritesPaused'),false);assert.equal(JSON.parse(cache.get(P)).coins,84);
 console.log(host,'single writer: progress/location/gear/flag/autosave/named save accepted');
 const resumed=boot();
 resumed.run("gameFontsReady=true;restoreLocation();close()");
 assert.equal(resumed.run('coins'),84);assert.equal(resumed.run('equipped.jacket'),true);
 assert.equal(resumed.run('player.x'),238);
 // A queued notification for the save already loaded is not a new conflict.
 if(!before){
  resumed.dispatch('storage',{key:P,oldValue:'obsolete',newValue:cache.get(P)});
  assert.equal(resumed.run('saveWritesPaused'),false);
  assert.equal(resumed.run('saveGear()'),true);
  console.log(host,'reloaded latest coins/location/gear; obsolete notification ignored');
 }
}

// Isolate single-key writes so a progress-only comparison cannot pass these.
for(const [key,change,late] of [[L,'player.x=238;saveLocation()',a=>a.dispatch('pagehide')],[G,'equipped.jacket=true;saveGear()',a=>a.run('saveGear()')]]){
 const [a,b]=setup('index.html'),prior=active(),progress=cache.get(P);
 b.run(change);const latest=active();assert.notEqual(latest,prior);assert.equal(cache.get(P),progress);
 late(a);
 const preserved=active()===latest;
 console.log('isolated',key,preserved?'preserved':'CORRUPTED','progress unchanged');
 assert.equal(preserved,!before);
 if(!before)assert.equal(a.document.querySelector('#otherTab').hidden,false);
}
