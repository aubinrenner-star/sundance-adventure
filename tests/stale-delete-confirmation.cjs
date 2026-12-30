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




const P='sundance-v10-progress',N='sundance-named-saves-v1';
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let page=boot(host),r=page.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=equipped.blackpants=true;saveGear();enter('ticketApproach',234,160);close();saveProgress();saveLocation();openNamedSaves();saveNamedSlot('Keep');coins=35;saveProgress();saveNamedSlot('Overwrite me');close()");
 r("openMenu();cursor=mainItems.indexOf('Load Game');select()");
 const idx=r("loadEntries().findIndex(x=>x.label.startsWith('Overwrite me'))");
 assert.ok(idx>=0);r('cursor='+idx+';renderOverlay()');page.overlay.onclick({target:{closest:s=>s==='[data-slot-delete]'?{dataset:{slotDelete:String(idx)}}:null}});
 assert.equal(r('screen'),'choice');assert.equal(r('responses[0].label'),'Cancel');
 const newPage=boot(host),nr=newPage.run;
 nr("gotReady=true;coins=99;saveProgress();openNamedSaves();saveNamedSlot('Overwrite me',true);close()");
 const before=JSON.parse(cache.get(N));assert.equal(before.find(x=>x.name==='Overwrite me').coins,99);
 r("cursor=responses.findIndex(x=>x.label==='Delete');select()");
 const after=JSON.parse(cache.get(N));console.log(host,'new slot before stale confirmation',before.find(x=>x.name==='Overwrite me')?.coins,'after',after.find(x=>x.name==='Overwrite me')?.coins,'retained',after.map(x=>x.name));
 assert.equal(after.find(x=>x.name==='Overwrite me')?.coins,99,'newer named snapshot must be preserved'); assert.match(r('savesNotice'),/save changed/i);
 // A fresh confirmation of that actual newer item can still delete it deliberately.
 r("cursor=loadEntries().findIndex(x=>x.label.startsWith('Overwrite me'));renderOverlay()"); const fresh=r('cursor');page.overlay.onclick({target:{closest:s=>s==='[data-slot-delete]'?{dataset:{slotDelete:String(fresh)}}:null}});r("cursor=responses.findIndex(x=>x.label==='Delete');select()"); assert.deepEqual(JSON.parse(cache.get(N)).map(x=>x.name),['Keep']);
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const old=boot(host),r=old.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=equipped.blackpants=true;saveGear();enter('ticketApproach',234,160);close();saveProgress();saveLocation();writeAutosave()");
 const item=r("JSON.stringify(readAutosave())");assert.ok(JSON.parse(item));
 r("openTitleSlots('loadSlots');confirmDeleteSave(readAutosave(),'auto',()=>openTitleSlots('loadSlots'))");
 const newer=boot(host),nr=newer.run;nr("gotReady=true;coins=99;saveProgress();saveLocation();close();writeAutosave()");
 const autosave='sundance-autosave-v1',prev='sundance-autosave-prev-v1',a=cache.get(autosave),b=cache.get(prev);
 assert.equal(JSON.parse(a).coins,99);
 r("cursor=responses.findIndex(x=>x.label==='Delete');select()");
 assert.equal(cache.get(autosave),a,host+' latest autosave retained');assert.equal(cache.get(prev),b,host+' prior retained');
 assert.match(r('savesNotice'),/save changed/i);console.log('PASS',host,'stale autosave confirmation preserves both snapshots');
}
