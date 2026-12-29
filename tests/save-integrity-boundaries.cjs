const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k,v,'set'))throw Error('quota');cache.set(k,v)},removeItem:k=>{if(fail?.(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


// Isolated storage fixtures, real menu selections. No player save or file is modified.
const P='sundance-v10-progress',L='sundance-v10-location',A='sundance-autosave-v1',B='sundance-autosave-prev-v1',N='sundance-named-saves-v1',J='sundance-active-replacement-v1';
let r,fail=null,errors=0,host='index.html';
function key(k='z'){r("onkeydown({key:"+JSON.stringify(k)+",preventDefault(){}});onkeyup({key:"+JSON.stringify(k)+"})")}
function fresh(){cache.clear();fail=null;r=boot(host,'',(...a)=>fail?.(...a)).run;r("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=equipped.blackpants=true;saveGear();enter('ticketApproach',234,160);close();saveProgress();saveLocation()")}
function choose(label){if(r('screen')==='title'&&r('titleSplash'))key();const i=r("(screen==='menu'?mainItems:screen==='title'?titleItems():screen==='options'?optionItems():responses.map(q=>q.label)).indexOf("+JSON.stringify(label)+")");assert.ok(i>=0,label+' missing '+r('JSON.stringify(responses.map(q=>q.label))'));r('cursor='+i);key()}
function autoPair(){r("writeAutosave();coins=55;writeAutosave()");assert.equal(JSON.parse(cache.get(A)).coins,55);assert.equal(JSON.parse(cache.get(B)).coins,21)}
function loadTitle(){r("openMenu()");choose('Return to Title');choose('Load Game');assert.equal(r('screen'),'loadSlots')}
function row(prefix){let i=r("loadEntries().findIndex(x=>x.label.startsWith("+JSON.stringify(prefix)+"))");assert.ok(i>=0,prefix+' missing');r('cursor='+i)}
function deleteRow(prefix){row(prefix);key('ArrowLeft');key();choose('Delete')}
function check(name,fn){try{fn();console.log('PASS',host,name)}catch(e){errors++;console.error('FAIL',host,name,e.stack)}}
for(host of ['index.html','new-game.html','sprite-repair-v14.html']){
check('Delete current autosave keeps separately listed previous autosave and named/active bytes',()=>{
 fresh();autoPair();r("openNamedSaves();saveNamedSlot('Keep me');close()");loadTitle();
 const previous=cache.get(B),active=cache.get(P),named=cache.get(N);
 console.log('BEFORE delete',r('JSON.stringify(loadEntries().map(x=>x.label))'));
 row('Autosave');key('ArrowLeft');key();choose('Cancel');assert.ok(cache.has(A)&&cache.has(B));
 deleteRow('Autosave');console.log('AFTER delete',JSON.stringify([cache.has(A),cache.has(B),r('readAutosave()?.coins')]));
 assert.ok(!cache.has(A));assert.equal(cache.get(B),previous);assert.equal(cache.get(P),active);assert.equal(cache.get(N),named);
 assert.equal(r('readAutosave().coins'),21);deleteRow('Autosave');assert.ok(!cache.has(B));assert.equal(cache.get(N),named);
});
check('Previous autosave deletion cancels safely, fails closed, then deletes only its own record',()=>{
 fresh();autoPair();loadTitle();const current=cache.get(A),previous=cache.get(B),active=cache.get(P);
 row('Previous autosave');key('ArrowLeft');key();choose('Cancel');assert.equal(cache.get(B),previous);
 fail=(k,v,kind)=>k===B&&kind==='remove';deleteRow('Previous autosave');assert.equal(cache.get(B),previous);assert.equal(cache.get(A),current);
 fail=null;deleteRow('Previous autosave');assert.ok(!cache.has(B));assert.equal(cache.get(A),current);assert.equal(cache.get(P),active);
});
check('Delete displayed fallback autosave leaves the unselected damaged latest record untouched',()=>{
 fresh();autoPair();cache.set(A,'{bad latest');loadTitle();assert.equal(r('readAutosave().coins'),21);
 deleteRow('Autosave');assert.equal(cache.get(A),'{bad latest');assert.ok(!cache.has(B));
});
check('Old named snapshot with differently ordered save keys does not duplicate when importing the same backup',()=>{
 fresh();r("openNamedSaves();saveNamedSlot('One');close()");
 const existing=JSON.parse(cache.get(N)),current=existing[0].data;
 existing[0].data=Object.fromEntries(Object.entries(current).reverse());cache.set(N,JSON.stringify(existing));
 const file=JSON.stringify({game:'sundance-adventure',format:1,current:{data:current},slots:[],autosave:null});
 assert.equal(r('restoreBackup('+JSON.stringify(file)+')'),false);assert.equal(JSON.parse(cache.get(N)).length,1);
});
function loadFixture(){
 fresh();r("enter('cafe',128,165);coins=99;openNamedSaves();saveNamedSlot('Other');close();enter('ticketApproach',234,160);coins=21;saveProgress();saveLocation();saveGear()");
 const active=JSON.parse(r('JSON.stringify(activeData())')),target=JSON.parse(cache.get(N))[0].data;assert.notEqual(active[L],target[L]);return {active,target};
}
function chooseOther(){r('openMenu()');choose('Load Game');row('Other');key();choose('Load save')}
check('Failed load with successful rollback preserves exact active and named snapshots',()=>{
 const {active,target}=loadFixture();const named=cache.get(N);let fault=false;
 fail=(k,v,kind)=>{if(k===P&&kind==='set'&&JSON.parse(v).coins===99&&!fault){fault=true;return true}return false};
 chooseOther();assert.ok(fault);assert.deepEqual(JSON.parse(r('JSON.stringify(activeData())')),active);assert.equal(cache.get(N),named);assert.equal(cache.has(J),false);assert.ok(!r('saveWritesPaused'));
});
check('Failed load AND failed rollback freeze writes; reopening after storage recovers restores exact original bytes',()=>{
 const {active,target}=loadFixture();const named=cache.get(N);let fault=false;
 fail=(k,v,kind)=>{if(k===P&&kind==='set'&&JSON.parse(v).coins===99){fault=true;return true}return fault&&k===L&&kind==='set'};
 chooseOther();assert.ok(fault);console.log('PARTIAL WRITE actual',r('JSON.stringify([saveWritesPaused,screen,savesNotice,JSON.parse(activeData()["sundance-v10-location"]).area])'));
 assert.equal(r('saveWritesPaused'),true);assert.equal(r('saveProgress()'),false);assert.equal(r('writeAutosave()'),false);
 assert.equal(cache.get(N),named);assert.ok(cache.has(J));assert.ok(r('recoverySlots().some(x=>x.data["sundance-v10-progress"]=== '+JSON.stringify(active[P])+')'));
 assert.deepEqual(JSON.parse(r('buildBackup()')).current.data,active,'backup exports verified original, not mixed fields');
 r=boot('index.html','',k=>k===L).run;assert.equal(r('saveWritesPaused'),true);assert.equal(r('screen'),'title');assert.ok(cache.has(J));assert.equal(r('saveProgress()'),false);
 fail=null;r=boot('index.html').run;assert.deepEqual(JSON.parse(r('JSON.stringify(activeData())')),active);assert.equal(cache.get(N),named);assert.ok(!cache.has(J));assert.equal(r('coins'),21);
});

check('Journal creation refusal leaves original game and named slot untouched',()=>{
 const {active}=loadFixture(),named=cache.get(N);fail=(k,v,kind)=>k===J&&kind==='set';chooseOther();
 assert.deepEqual(JSON.parse(r('JSON.stringify(activeData())')),active);assert.equal(cache.get(N),named);assert.equal(cache.has(J),false);
});
check('Simulated killed page after first replacement field restores original rather than blindly starting fresh',()=>{
 const {active,target}=loadFixture(),named=cache.get(N);
 const archive=r("archiveActive(activeData(),'Before interrupted load')");cache.set(J,JSON.stringify({archive,paused:null}));cache.set(L,target[L]);
 r=boot('index.html','?fresh=1').run;assert.deepEqual(JSON.parse(r('JSON.stringify(activeData())')),active);
 assert.equal(r('coins'),21);assert.equal(cache.get(N),named);assert.ok(!cache.has(J));assert.match(r('saveStartupWarning'),/previous game was restored/);
});
check('Pending journal recovery copy cannot be deleted from the title load list',()=>{
 const {active,target}=loadFixture();
 const archive=r("archiveActive(activeData(),'Before interrupted load')");
 const original=cache.get(archive);cache.set(J,JSON.stringify({archive,paused:null}));cache.set(L,target[L]);
 r=boot(host,'',k=>k===L).run;r('gameFontsReady=true');assert.equal(r('saveWritesPaused'),true);
 choose('Load Game');row('Before interrupted load');key('ArrowLeft');key();choose('Delete');
 assert.equal(cache.get(archive),original,'must preserve verified recovery copy while journal is pending');
 r=boot(host).run;assert.deepEqual(JSON.parse(r('JSON.stringify(activeData())')),active);assert.ok(!cache.has(J));
});
check('Malformed pending recovery cannot be bypassed into a new game',()=>{
 fresh();const before=cache.get(P);cache.set(J,'{broken');r=boot('index.html').run;r('gameFontsReady=true');
 assert.equal(r('saveWritesPaused'),true);assert.equal(r('screen'),'title');choose('New Game');assert.equal(r('screen'),'title');
 assert.equal(cache.get(P),before);assert.equal(cache.get(J),'{broken');assert.equal(r('saveProgress()'),false);
});
}
if(errors){console.error(errors+' failures');process.exitCode=1}
