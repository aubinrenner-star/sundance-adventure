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


for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k==='sundance-named-saves-v1'),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('ticketApproach',64,350);close();openNamedSaves()");
 assert.match(r('namedSaveHTML()'),/Save as new/);r('select()');assert.equal(r('screen'),'renameSave');assert.equal(r('SAVE_NAME_KEYS.length'),42);
 assert.equal(r('saveNameKeyLabel(cursor)'),'Done');
 r("change('d');change('r');select()");assert.equal(r("renameSave.draft"),'A','D-pad A replaces suggestion with first chosen letter');
 r("change('r');select()");assert.equal(r("renameSave.draft"),'AB');
 r("cursor=SAVE_NAME_KEYS.indexOf('abc');select();cursor=2;select();cursor=SAVE_NAME_KEYS.indexOf('Space');select();cursor=SAVE_NAME_KEYS.indexOf('2');select();cursor=SAVE_NAME_KEYS.indexOf('⌫');select()");
 assert.equal(r("renameSave.draft"),'ABc ');
 r("cursor=SAVE_NAME_KEYS.indexOf('7');select();cursor=SAVE_NAME_KEYS.indexOf('Done');select()");
 assert.equal(r('screen'),'saves');assert.equal(r('namedSlots()[0].name'),'ABc 7');const original=cache.get('sundance-named-saves-v1');
 // Cancel naming never writes or overwrites.
 r("openNamedSaves();select();saveNameChoose(0);back()");assert.equal(r('screen'),'saves');assert.equal(cache.get('sundance-named-saves-v1'),original);
 // Duplicate names in new-slot editor remain editable; no hidden overwrite path.
 r("openNamedSaves();select();commitNameEntry('abc 7')");assert.equal(r('screen'),'renameSave');assert.match(r('renameSave.notice'),/taken/);assert.equal(cache.get('sundance-named-saves-v1'),original);
 // Failed new name save retains exact old bytes and draft.
 fail=true;r("commitNameEntry('Second')");fail=false;assert.equal(r('screen'),'renameSave');assert.equal(r('renameSave.draft'),'Second');assert.match(r('renameSave.notice'),/Could not save/);assert.equal(cache.get('sundance-named-saves-v1'),original);
 r("commitNameEntry('Second')");assert.equal(r('namedSlots()[0].name'),'Second');assert.equal(r('namedSlots().length'),2);
 // Overwrite requires an explicit destructive choice. Cancel remains default;
 // the alternative new-name editor starts a unique suggested slot.
 r("coins=42;cursor=2;select()");assert.equal(r("responses[0].label"),'Overwrite this save');r('select()');assert.equal(r('responses[0].label'),'Cancel');assert.match(r("dialogue.join(' ')"),/Overwrite “ABc 7”/);
 const before=cache.get('sundance-named-saves-v1');r('select()');assert.equal(cache.get('sundance-named-saves-v1'),before);
 r("cursor=2;select();select();responses.find(o=>o.label==='Save as new instead').action()");
 assert.equal(r('screen'),'renameSave');r("commitNameEntry('Third')");assert.equal(r('namedSlots().length'),3);assert.equal(r("namedSlots().find(x=>x.name==='ABc 7').coins"),21);
 r("openNamedSaves();cursor=3;select();select();responses.find(o=>o.label==='Save current game here').action()");assert.equal(r("namedSlots().find(x=>x.name==='ABc 7').coins"),42);assert.equal(r('namedSlots().length'),3);
 // Rename modifies only the label, retains snapshot bytes/time, and cancels safely.
 r("cursor=3;select();responses.find(o=>o.label==='Rename').action()");assert.equal(r('renameSave.draft'),'ABc 7');const old=r("JSON.stringify(namedSlots().find(x=>x.name==='ABc 7'))");r("commitNameEntry('Renamed')");const changed=JSON.parse(r("JSON.stringify(namedSlots().find(x=>x.name==='Renamed'))"));assert.deepEqual({...changed,name:'ABc 7'},JSON.parse(old));
 r("openNamedSaves();cursor=3;select();responses.find(o=>o.label==='Rename').action();commitNameEntry('Second')");assert.match(r('renameSave.notice'),/already has/);r('back()');assert.ok(r("namedSlots().some(x=>x.name==='Renamed')"));
 r("saveProgress()");const loaded=boot().run;assert.ok(loaded("namedSlots().some(x=>x.name==='Renamed')"));assert.equal(loaded('namedSlots().length'),3);
 console.log('PASS '+host+' D-pad grid, case/space/backspace/digits, new/duplicate/cancel, quota failure keeps drafts and prior named slots, explicit overwrite, rename, reload');
}
