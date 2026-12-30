const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear(); const {run:r,overlay}=boot(host);
 r("gotReady=true;saveFlag('sundance-v10-ready');close();hasBrochure=false;openMenu();renderOverlay()");
 assert.equal(r("mainItems.includes('Map')"),false);assert.equal(r("mainItems.includes('Replay Minigames')"),false);assert.equal(r("mainItems.includes('Notices')"),false);
 assert.doesNotMatch(overlay.innerHTML,/Map \(locked\)|Replay Minigames|Notices/);assert.equal(r('replayGames().length'),0);
 r("menuMemory=mainItems.indexOf('Options');hasBrochure=true;saveFlag('sundance-v10-trail-brochure');openMenu();renderOverlay()");
 assert.equal(r("mainItems[cursor]"),'Options');assert.equal(r("mainItems.indexOf('Map')"),r("mainItems.indexOf('Stats')")+1);
 r("nachoRecord.best=10;saveProgress();openMenu();renderOverlay()");
 assert.equal(r("mainItems[cursor]"),'Options');assert.ok(r("replayGames().some(g=>g.id==='nacho')"));assert.equal(r("mainItems.indexOf('Replay Minigames')"),r("mainItems.indexOf('Return to Title')")+1);
 r("cursor=mainItems.indexOf('Replay Minigames');select()");assert.equal(r('screen'),'replay-list');r('back()');assert.equal(r("mainItems[cursor]"),'Replay Minigames');
 r("hasBrochure=false;nachoRecord.best=0;openMenu();renderOverlay()");assert.equal(r("mainItems.includes('Map')||mainItems.includes('Replay Minigames')||mainItems.includes('Notices')"),false);assert.ok(r('cursor>=0&&cursor<count()'));
 const html=fs.readFileSync('dist/'+host,'utf8');assert.match(html,/\.panel\.menu\{max-height:calc\(100% - 10px\);overflow:auto;border:6px double #243752;box-shadow:none/);
 console.log('PASS',host,'map and replay appear only after unlock, menu cursor preserved, Notices omitted, real border CSS');
}
