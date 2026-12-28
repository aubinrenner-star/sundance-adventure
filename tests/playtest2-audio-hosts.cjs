const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/audio/manifest.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const effects=[],scenes=[],contexts=[];const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem();overlay.querySelector=k=>{if(k!=='.dialogue p')return null;const p=overlay.innerHTML?.match(/class="panel dialogue[^"]*"[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/);return p?{textContent:p[1].replace(/<[^>]*>/g,'')}:null};const probeText={offsetHeight:20,scrollWidth:200,clientWidth:200},probeBox={classList:{toggle:noop},firstElementChild:probeText},screenEl={clientWidth:302,appendChild:noop};const elements=new Map(),document={body:{append:noop},querySelector:k=>k==='.screen'?screenEl:k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:()=>({...elem(),firstElementChild:probeBox}),getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({getComputedStyle:()=>({lineHeight:'20px'}),window:{SundanceAudio:{effect:id=>(effects.push(id),true),scene:id=>scenes.push(id),setContext:c=>contexts.push(JSON.parse(JSON.stringify(c))),stopMurmur:()=>effects.push('stop-murmur')},addEventListener:noop},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {effects,scenes,contexts,run:s=>{time+=100;return vm.runInContext(s,ctx)},frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}






for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');k2Noticed=true;equipped.jacket=equipped.blackpants=true;purchased['gift-long-sleeve']=true;saveGear();saveProgress();enter('rentals',129,98);close();render()");
 assert.equal(p.scenes.at(-1),'map-rentals');assert.equal(p.contexts.at(-1).area,'rentals');
 r("openBagAt('gift-long-sleeve');select();render()");assert.equal(r('screen'),'item');
 let cloth=p.effects.filter(x=>x==='outfit-cloth').length,off=p.effects.filter(x=>x==='outfit-off').length;
 r("cursor=itemMenuRows(inventory().find(i=>i.id==='gift-long-sleeve')).indexOf('Equip');select();render()");
 assert.ok(r("gearWorn('gift-long-sleeve')"));assert.equal(p.effects.filter(x=>x==='outfit-cloth').length,cloth+1);
 r("render();render()");assert.equal(p.effects.filter(x=>x==='outfit-cloth').length,cloth+1,'render cannot double play');
 r("cursor=itemMenuRows(inventory().find(i=>i.id==='gift-long-sleeve')).indexOf('Unequip');select();render()");
 assert.equal(r("gearWorn('gift-long-sleeve')"),false);assert.equal(p.effects.filter(x=>x==='outfit-off').length,off+1);
 // Save failure must not play a successful equip.
 r("saveWritesPaused=true");cloth=p.effects.filter(x=>x==='outfit-cloth').length;
 r("toggleGear(ownedGear().find(i=>i.id==='gift-long-sleeve'));render();saveWritesPaused=false");
 assert.equal(r("gearWorn('gift-long-sleeve')"),false);assert.equal(p.effects.filter(x=>x==='outfit-cloth').length,cloth);
 r("close();enter('owlInterior',175,94);close();render()");assert.equal(p.scenes.at(-1),'map-owlInterior');
 const scenes=p.scenes.length;r("render();render();say(['Blake: Hello there.','Rob: Hey, Blake, this is a follow-up that should speak another longer line.']);render()");
 const m=p.effects.filter(x=>/^murmur-[abc]$/.test(x)).length;
 r("render();render()");assert.equal(p.effects.filter(x=>/^murmur-[abc]$/.test(x)).length,m);
 r("revealUntil=0;select();render()");assert.equal(p.effects.filter(x=>/^murmur-[abc]$/.test(x)).length,m+1);assert.equal(p.scenes.length,scenes,'dialogue does not restart bar music');
 r("close();render()");assert.equal(p.effects.at(-1),'stop-murmur');
 r("enter('bearclawDeck',100,130);close();render()");assert.equal(p.contexts.at(-1).area,'bearclawDeck');assert.equal(p.scenes.at(-1),'map-bearclawDeck');
 r("enter('bearclawInterior',100,130);close();render()");assert.equal(p.contexts.at(-1).area,'bearclawInterior');assert.equal(p.scenes.at(-1),'map-bearclawInterior');
 console.log('PASS',host,'real Ski Shop Bag clothing toggle + failed-save, actual Owl context and murmur no restart, Bear Claw deck and interior contexts');
}
