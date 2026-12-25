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

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('ticketApproach',64,350);close()");
assert.deepEqual(JSON.parse(r("JSON.stringify(mainItems)")),['Bag','Quest Log','Trick Log','Stats','Map','Save Game','Load Game','Options','Return to Title','Replay Minigames','Riding Crew']);
function choose(label){if(r('screen')==='title'&&r('titleSplash'))r('select()');const i=r(`(screen==='menu'?mainItems:screen==='title'?titleItems():screen==='options'?optionItems():responses.map(q=>q.label)).indexOf(${JSON.stringify(label)})`);assert.ok(i>=0,label+' missing');r('cursor='+i+';select()')}

r('openMenu()');r('openMenu()');choose('Save Game');assert.equal(r('namedSaveName'),'Save 1');r('select()');assert.equal(r('namedSlots()[0].name'),'Save 1');
r('coins=30;openNamedSaves();select()');assert.equal(r('namedSlots()[0].name'),'Save 2');
r('coins=99;cursor=2;select()');choose('Overwrite');choose('Keep old save');assert.equal(r("namedSlots().find(x=>x.name==='Save 1').coins"),21);
r('cursor=1;select()');choose('Delete save');choose('Keep it');assert.equal(r('namedSlots().length'),2);
r('cursor=1;select()');choose('Delete save');choose('Delete it');assert.equal(r('namedSlots().length'),1);
r('close();coins=55');assert.equal(r('writeAutosave()'),true);const old=cache.get('sundance-autosave-v1'),manual=cache.get('sundance-named-saves-v1');
r("kenzieQuest={stage:1,asked:['cam'],heard:[],date:null}");assert.equal(r('writeAutosave()'),true);assert.equal(cache.get('sundance-autosave-prev-v1'),old);assert.equal(cache.get('sundance-named-saves-v1'),manual);assert.ok(cache.get('sundance-autosave-v1').includes('cam'));const latest=cache.get('sundance-autosave-v1');cache.set('sundance-autosave-v1','bad');assert.equal(r('readAutosave().coins'),55);assert.equal(r('JSON.parse(readAutosave().data["sundance-v10-progress"]).kenzieQuest.asked.length'),0);cache.set('sundance-autosave-v1',latest);
r('openMenu()');choose('Options');assert.equal(r('screen'),'options');assert.equal(r('optionItems().join()'),'Sound,How to play,Back up saves');r('close()');
p=boot();r=p.run;assert.equal(r('gameOptions.leftHanded'),false);assert.equal(r('gameOptions.autosave'),true);
assert.equal(cache.get('sundance-named-saves-v1'),manual);
r('close();enter("chair",80,80)');assert.equal(r('canAutosave()'),false);assert.equal(r('writeAutosave()'),false);
r('enter("ticketApproach",64,350);close();openMenu()');choose('Load Game');assert.equal(r('screen'),'loadSlots');assert.equal(r('loadList().length'),2);r('cursor=0;select()');choose('Load save');p=boot();r=p.run;assert.equal(r('coins'),21);assert.equal(r('namedSlots().length'),1);
r('close();openMenu()');choose('Options');choose('Back up saves');assert.equal(r('screen'),'backup');let backup=r('buildBackup()'),active=JSON.stringify(Object.fromEntries([...cache].filter(([k])=>r('gameSaveKeys').includes(k))));let names=r('namedSlots().length');
assert.equal(r(`restoreBackup(${JSON.stringify(backup)})`),true);assert.equal(r('namedSlots().length'),names+1);assert.equal(JSON.stringify(Object.fromEntries([...cache].filter(([k])=>r('gameSaveKeys').includes(k)))),active);
const before=cache.get('sundance-named-saves-v1');assert.equal(r("restoreBackup('nonsense')"),false);assert.equal(cache.get('sundance-named-saves-v1'),before);
assert.equal(r(`restoreBackup(${JSON.stringify(backup)})`),false);assert.equal(cache.get('sundance-named-saves-v1'),before);
console.log('PASS menu, actual host status, saved cursor, named save/overwrite/delete confirmation, distinct autosave preserves quest updates, options persist, safe in-game load, additive backup/duplicate/malformed protection');

r("close();openMenu();cursor=mainItems.indexOf('Stats');select()");assert.equal(r('screen'),'stats');
r("downhillProgress.best=123;localStorage.setItem('liftie-best','42');change('r')");assert.equal(r('statsTab'),1);assert.match(r('statsHTML()'),/Best downhill run/);assert.match(r('statsHTML()'),/123/);assert.match(r('statsHTML()'),/Lift Operator/);assert.match(r('statsHTML()'),/42/);
r("change('r')");assert.equal(r('statsTab'),2);assert.match(r('statsHTML()'),/Tricks/);r("change('r')");assert.equal(r('statsTab'),3);assert.match(r('statsHTML()'),/Gear and boosts/);r("back()");assert.equal(r('screen'),'menu');
console.log('PASS native Stats tab navigation, real records, riding boosts and B-back');
