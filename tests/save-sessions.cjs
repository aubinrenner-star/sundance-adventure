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
let page=boot(),r=page.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');reportDone=true;saveFlag('sundance-v10-report-done');lessonDone=true;saveFlag('sundance-v10-lesson-done');pantsOwned=true;equipped.board=true;equipped.bindings=true;equipped.pants=true;health=4;coins=37;hikeRecords={carry:1234,tour:5678};nachoRecord={best:275,height:110};food.nachos=1;runMarks.stampede=true;enter('raySummit',184,120);openNamedSaves();saveNamedSlot('Blake')");
let original=JSON.parse(cache.get('sundance-named-saves-v1'))[0].data;
const namedBefore=cache.get('sundance-named-saves-v1');
const legacy=JSON.stringify({...original,'sundance-v10-progress':JSON.stringify({...JSON.parse(original['sundance-v10-progress']),coins:99})});cache.set('sundance-v10-backup',legacy);
const beforeLegacy=JSON.stringify({...original,'sundance-v10-progress':JSON.stringify({...JSON.parse(original['sundance-v10-progress']),coins:88})});cache.set('sundance-before-load-v1',beforeLegacy);
r("openMenu();cursor=mainItems.indexOf('Return to Title');select()");assert.equal(r('screen'),'title');assert.equal(cache.get('sundance-title-v1'),'yes');assert.deepEqual(JSON.parse(r('JSON.stringify(titleItems())')),['Load Saved Game','New Game','Options']);
const frozen=[...cache.entries()];r('coins=0;health=1;saveLocation();saveProgress();saveGear();saveFlag("sundance-v10-bike-comment")');for(let i=0;i<30;i++)page.frame();assert.deepEqual([...cache.entries()],frozen,'title tick and explicit save functions cannot overwrite storage');
page=boot();r=page.run;assert.equal(r('screen'),'title');assert.equal(r('saveWritesPaused'),true);assert.deepEqual([...cache.entries()],frozen,'reloading title did not restore world/start writes');
assert.equal(r('titleSplash'),true);r("select();cursor=titleItems().indexOf('Load Saved Game');select();cursor=0;select()");assert.equal(cache.has('sundance-title-v1'),false);page=boot();r=page.run;assert.equal(r('screen'),'world');assert.equal(r('area'),'raySummit');assert.equal(r('coins'),37);
r("openMenu();cursor=mainItems.indexOf('Return to Title');select();select();cursor=titleItems().indexOf('New Game');select()");assert.equal(r('screen'),'choice');r('select()');assert.equal(r('screen'),'title');assert.equal(cache.get('sundance-named-saves-v1'),namedBefore);
r("cursor=titleItems().indexOf('New Game');select();cursor=1;select()");assert.equal(cache.has('sundance-v10-progress'),false);assert.equal(cache.get('sundance-named-saves-v1'),namedBefore);assert.equal(cache.get('sundance-v10-backup'),legacy);assert.equal(cache.get('sundance-before-load-v1'),beforeLegacy);
let ids=JSON.parse(cache.get('sundance-recovery-index-v1'));assert.equal(ids.length,1);assert.equal(JSON.parse(cache.get(ids[0])).coins,37);
page=boot();r=page.run;assert.equal(r('screen'),'dress');assert.equal(r('coins'),0);assert.equal(r('hasPass'),false);assert.equal(r('nachoRecord.best'),0);assert.equal(r('food.nachos'),undefined);
r("gotReady=true;saveFlag('sundance-v10-ready');equipped.board=true;coins=4;enter('ticketApproach',64,350);openNamedSaves();saveNamedSlot('RJ');openMenu();cursor=mainItems.indexOf('Return to Title');select();select();cursor=titleItems().indexOf('Load Saved Game');select()");assert.equal(r('screen'),'loadSlots');assert.equal(r('namedSlots().length'),2);
r("cursor=loadEntries().findIndex(x=>x.label.startsWith('Blake'));select();cursor=0;select()");
assert.equal(cache.has('sundance-title-v1'),false);
for(let [k,v] of Object.entries(original))assert.equal(cache.get(k),v,'exact stored '+k);
ids=JSON.parse(cache.get('sundance-recovery-index-v1'));assert.equal(ids.length,2);assert.equal(JSON.parse(cache.get(ids[0])).coins,4);
page=boot();r=page.run;assert.equal(r('coins'),37);assert.equal(r('health'),4);assert.equal(r('hasPass'),true);assert.equal(r('lessonDone'),true);assert.equal(r('reportDone'),true);assert.equal(r('equipped.board&&equipped.bindings&&equipped.pants'),true);assert.equal(r('hikeRecords.carry'),1234);assert.equal(r('hikeRecords.tour'),5678);assert.equal(r('nachoRecord.best'),275);assert.equal(r('food.nachos'),1);assert.equal(r('runMarks.stampede'),true);assert.equal(r('area'),'raySummit');assert.equal(r('player.x'),184);assert.equal(r('player.y'),120);assert.ok(r('screen==="world"'));
r("openMenu();cursor=mainItems.indexOf('Return to Title');select();select();cursor=titleItems().indexOf('Load Saved Game');select()");assert.equal(r('screen'),'loadSlots');assert.equal(r('recoverySlots().length'),4);r('renderOverlay()');assert.match(page.overlay.innerHTML,/LOAD SAVED GAME/);
r("cursor=loadEntries().findIndex(x=>x.label.startsWith('Earlier load backup'));select();cursor=0;select()");page=boot();r=page.run;assert.equal(r('coins'),88);
assert.equal(cache.get('sundance-v10-backup'),legacy);assert.equal(cache.get('sundance-before-load-v1'),beforeLegacy);assert.equal(r('namedSlots().length'),2);
const countBefore=JSON.parse(cache.get('sundance-recovery-index-v1')).length;page=boot('index.html','?fresh=1');r=page.run;assert.equal(r('screen'),'dress');assert.equal(r('coins'),0);assert.equal(r('namedSlots().length'),2);assert.equal(JSON.parse(cache.get('sundance-recovery-index-v1')).length,countBefore+1);
r("gotReady=true;saveFlag('sundance-v10-ready');coins=18;enter('ticketApproach',64,350);saveProgress();saveGear()");
page=boot('new-game.html');r=page.run;assert.equal(r('coins'),0);assert.equal(r('screen'),'dress');assert.equal(r('namedSlots().length'),2);assert.equal(JSON.parse(cache.get(JSON.parse(cache.get('sundance-recovery-index-v1'))[0])).coins,18);
r("gotReady=true;saveFlag('sundance-v10-ready');coins=23;enter('ticketApproach',64,350);saveProgress();saveGear()");const live=cache.get('sundance-v10-progress');
page=boot('index.html','?fresh=1',k=>k.startsWith('sundance-recovery-v1-'));r=page.run;assert.equal(r('coins'),23);assert.equal(cache.get('sundance-v10-progress'),live);assert.match(r('saveStartupWarning'),/Could not safely archive/);assert.equal(r('namedSlots().length'),2);
console.log('PASS End Game frozen across reloads, title Last game, confirmed separate new session, two independent named Blake/RJ saves, exact active fields/equipment/coins/hike records/location reload, legacy recovery, fresh query/alias protection and quota fail-closed.');
// Four actually earned beginner moves must persist through repeated clinic visits,
// ordinary reloads, named save restoration and a new build URL. No clinic bypass.
cache.clear();page=boot();r=page.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.skis=false;equipped.shop_skis=false;equipped.boots=false;saveGear();saveProgress();enter('schoolApproach',257,179)");
assert.equal(r("launchClinic('ollie')"),false,'clinic must deny absent snowboard boots');r('close();equipped.boots=true;saveGear();saveProgress()');
for(const move of ['ollie','nollie','tailpress']){
 assert.equal(r("launchClinic('"+move+"')"),true);
 assert.equal(r("bankDownhill({routeId:'clinic-"+move+"',clinicMove:'"+move+"',clinicLandings:2})"),true);
 assert.equal(r("leaveDownhill()"),true);r('close()');
 page=boot('index.html','?build=147');r=page.run;
 assert.equal(r("downhillProgress.learned.includes('"+move+"')"),true);
 assert.equal(r("clinicLandings['"+move+"']"),2);
}
r("enter('midway',390,98);nadiaTalk();cursor=0;select();select();close()");
if(!r("downhillProgress.learned.includes('nosepress')"))r("nadiaTalk();cursor=0;select();select();close()");
assert.equal(r("downhillProgress.learned.includes('nosepress')"),true);
r("openNamedSaves();saveNamedSlot('Four earned tricks')");
page=boot('index.html','?build=147');r=page.run;
assert.equal(r("downhillProgress.slots.filter(Boolean).length"),4);
assert.ok(r("['ollie','nollie','tailpress','nosepress'].every(x=>downhillProgress.learned.includes(x))"));
const earned=JSON.parse(cache.get('sundance-named-saves-v1'))[0].data;
assert.equal(JSON.parse(earned['sundance-v10-progress']).downhillProgress.learned.length,4);
console.log('PASS repeated completed Dani clinics and Nadia unlock retain all four earned moves through ordinary and named-save snapshots');

// Claude phase 1: damaged saves never overwrite their only copy.
cache.clear();const damaged='{"coins":137,';
cache.set('sundance-v10-progress',damaged);page=boot();r=page.run;
assert.ok(r('recoverySlots().some(x=>x.data["sundance-v10-progress"]===' + JSON.stringify(damaged) + ')'));
cache.clear();cache.set('sundance-v10-progress',damaged);page=boot('index.html','',k=>k.startsWith('sundance-recovery-v1-'));r=page.run;
assert.equal(r('saveWritesPaused'),true);assert.equal(r('screen'),'title');r('saveProgress()');assert.equal(cache.get('sundance-v10-progress'),damaged);
cache.clear();cache.set('sundance-named-saves-v1','{bad');page=boot();r=page.run;
assert.equal(r("openNamedSaves();saveNamedSlot('New')"),false);assert.equal(cache.get('sundance-named-saves-v1'),'{bad');
console.log('PASS damaged progress recovery, storage failure pauses writes, damaged named list preserved');
