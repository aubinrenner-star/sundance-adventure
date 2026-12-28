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
 r("gotReady=true;saveFlag('sundance-v10-ready');close();hasBrochure=false;downhillProgress.learned=['ollie','tamedog','front180'];downhillProgress.slots=['ollie','tamedog',null,null];downhillProgress.landings={tamedog:2};openMenu();cursor=mainItems.indexOf('Map');renderOverlay()");
 assert.match(overlay.innerHTML,/Map \(locked\)/,host);
 r('select()');assert.equal(r('screen'),'dialog',host);assert.match(r('dialogue.join(" ")'),/Pick up a trail map brochure/);assert.equal(r('hasBrochure'),false);
 r('back()');assert.equal(r('screen'),'menu');
 r("openMap('board')");assert.equal(r('screen'),'map','physical board intact');r('back()');r('close()');
 r("hasBrochure=true;openMenu();cursor=mainItems.indexOf('Map');renderOverlay()");assert.doesNotMatch(overlay.innerHTML,/Map \(locked\)/);r('select()');assert.equal(r('screen'),'map');r('back()');
 r("cursor=mainItems.indexOf('Trick Log');select();renderOverlay()");
 const all=JSON.parse(r('JSON.stringify(trickLog)'));const rows=JSON.parse(r('JSON.stringify(trickLogRows())'));
 assert.equal(rows.length,all.length);assert.deepEqual(rows.slice(0,3).map(x=>x[0]),['tamedog','front180','ollie']);
 assert.ok(rows.slice(3).every(x=>x[0]===null&&x[1]==='Locked trick'&&x[2]===null));
 for(const [id,name] of all.filter(x=>!['ollie','front180','tamedog'].includes(x[0])))assert.ok(!overlay.innerHTML.includes(name),host+' locked name leak '+name);
 assert.match(overlay.innerHTML,/Landed 2 times · Equipped/);assert.doesNotMatch(overlay.innerHTML,/data-trick-tab/);
 const before=r('JSON.stringify(downhillProgress)');
 r("change('d');change('d');change('d');renderOverlay()");assert.equal(r('cursor'),3);assert.match(overlay.innerHTML,/Keep exploring to unlock more tricks/);
 r("change('l');select();renderOverlay()");assert.equal(r('cursor'),3);assert.equal(r('JSON.stringify(downhillProgress)'),before);
 if(all.some(x=>x[0]==='quadcork1800grab')){r("downhillProgress.learned.push('quadcork1800grab');cursor=0;renderOverlay()");assert.equal(r('trickLogRows()[0][0]'),'quadcork1800grab');assert.match(overlay.innerHTML,/Quadruple Cork/)}
 r('back()');assert.equal(r('screen'),'menu');
 console.log('PASS',host,'map gated until pickup, physical board retained, learned sort, locked placeholders, no secret/name leak; unchanged equipped slots');
}
