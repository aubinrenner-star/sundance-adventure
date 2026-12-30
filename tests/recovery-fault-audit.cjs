const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[],scripts=new Map();
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/index.html',search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k,v,'set'))throw Error('quota');cache.set(k,v)},removeItem:k=>{if(fail?.(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(!scripts.has(path))scripts.set(path,new vm.Script(code));scripts.get(path).runInContext(ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}



const P='sundance-v10-progress',L='sundance-v10-location',E='sundance-v10-equipment',R='sundance-v10-ready',N='sundance-named-saves-v1',A='sundance-autosave-v1',B='sundance-autosave-prev-v1',J='sundance-active-replacement-v1';
const before=process.argv.includes('--before');
const data=(coins,x,jacket)=>({[P]:JSON.stringify({coins,kidGift:true}),[L]:JSON.stringify({area:'ticketApproach',x,y:160,parkingLayoutVersion:5}),[E]:JSON.stringify({jacket}),[R]:'yes'});
const orig={...data(21,234,true),[P]:'{"coins":21,'},latest=data(84,238,false),prior=data(66,236,true);
const auto=(data,updated)=>JSON.stringify({data,updated});
const named=JSON.stringify([{name:'Keep named',data:prior,updated:1}]);
function put(data){for(const [k,v] of Object.entries(data))cache.set(k,v)}
function reset(){cache.clear();put(orig);cache.set(A,auto(latest,20));cache.set(B,auto(prior,10));cache.set(N,named)}
function packed(r){return JSON.parse(r('buildBackup()')).current.data}
function equal(a,b){assert.deepEqual(a,b)}
if(!process.argv.includes('--auto-metadata')){
for(const host of ['index.html','sprite-repair-v14.html']){
 reset();let failed=false;
 const r=boot(host,host==='new-game.html'?'?resume=1':'',(k,v,kind)=>{
  if(k===P&&kind==='set'&&v===latest[P]){failed=true;return true}
  return failed&&k===L&&kind==='set';
 }).run;
 assert.ok(failed);assert.equal(r('saveWritesPaused'),true);
 const backup=packed(r),journal=cache.has(J);
 console.log(host,'auto rollback refusal',JSON.stringify({journal,originalLocation:orig[L],exportedLocation:backup[L],originalGear:orig[E],exportedGear:backup[E],paused:r('saveWritesPaused')}));
 if(!before){assert.ok(journal);equal(backup,orig)}else{assert.notDeepEqual(backup,orig)}
 assert.equal(cache.get(N),named);assert.equal(cache.get(A),auto(latest,20));assert.equal(cache.get(B),auto(prior,10));
 assert.equal(r('saveProgress()'),false);assert.equal(r('writeAutosave()'),false);
 const recovered=boot('index.html').run;
 assert.equal(recovered('coins'),84);assert.equal(cache.get(P),latest[P]);assert.equal(cache.get(E),latest[E]);assert.equal(JSON.parse(cache.get(L)).x,238);assert.equal(cache.has(J),false);assert.equal(cache.get(N),named);
 console.log(host,'healthy reopen restores newest autosave progress, equipment, position and named list');
}
cache.clear();put(prior);cache.set(N,named);
const r=boot().run;r('saveWritesPaused=true');const originalActive=JSON.parse(r('JSON.stringify(activeData())'));
const bad=JSON.parse(JSON.stringify(latest));bad[P]=JSON.stringify({coins:84,downhillProgress:{landings:{nollie:{toString:0,valueOf:0}}}});
const remote={game:'sundance-adventure',format:1,current:{data:bad},slots:[{name:'Valid',data:latest}]};
const imported=r('restoreBackup('+JSON.stringify(JSON.stringify(remote))+')');
const entries=JSON.parse(cache.get(N));
const badIndex=entries.findIndex(x=>x.data[P]===bad[P]);
console.log('malformed import',JSON.stringify({imported,badAccepted:badIndex>=0,names:entries.map(x=>x.name)}));
assert.equal(imported,true);assert.ok(entries.some(x=>x.name==='Valid'));
if(before){
 assert.ok(badIndex>=0);
 assert.equal(r('restoreNamedSlot('+badIndex+',false)'),true);
 let crashed=false;try{boot()}catch(e){crashed=true;console.log('malformed imported slot actual startup exception',e.name,e.message)}
 assert.ok(crashed);
}else{
 assert.ok(badIndex>=0,'snapshot stays intact, repair only invalid counter during boot');
 equal(JSON.parse(r('JSON.stringify(activeData())')),originalActive);
 assert.equal(r('restoreNamedSlot('+badIndex+',false)'),true);
 const repaired=boot().run;
 assert.equal(repaired('coins'),84);assert.equal(repaired('kidGift'),false);
 assert.equal(repaired('downhillProgress.landings.nollie'),undefined);
 assert.equal(repaired("downhillProgress.learned.includes('front180')"),false);
 console.log('previously fatal imported trick counter discarded on boot; wallet retained, no phantom trick');
}
// Malformed metadata must not stop a valid sibling from importing.
cache.clear();put(prior);cache.set(N,named);const m=boot().run;m('saveWritesPaused=true');const metaActive=JSON.parse(m('JSON.stringify(activeData())'));
const metaFile={game:'sundance-adventure',format:1,slots:[{name:{toString:0,valueOf:0},updated:{toString:0,valueOf:0},data:latest},{name:'Good sibling',data:data(99,244,true)}]};
let result,err;try{result=m('restoreBackup('+JSON.stringify(JSON.stringify(metaFile))+')')}catch(e){err=e.message}
console.log('malformed metadata',JSON.stringify({result,err,namedCount:JSON.parse(cache.get(N)).length}));
if(before)assert.ok(err);else{assert.equal(result,true);assert.ok(JSON.parse(cache.get(N)).some(x=>x.name==='Good sibling'));equal(JSON.parse(m('JSON.stringify(activeData())')),metaActive)}

// Capture a durable partial recovery state exactly when its second active field
// would be written, representing a killed/reloaded page without its catch blocks.
if(!before){
 reset();let partial;
 const writes=new Set([L,E,P,R]);
 boot('index.html','',(k,v,kind)=>{if(k===E&&kind==='set'&&v===latest[E]&&!partial)partial=new Map(cache);return false});
 assert.ok(partial?.has(J),'marker is durable before second active field');
 cache.clear();for(const [k,v] of partial)cache.set(k,v);
 const resumed=boot('new-game.html').run;assert.equal(resumed('coins'),84);assert.equal(cache.get(P),latest[P]);assert.equal(cache.get(N),named);assert.equal(cache.has(J),false);
 console.log('interrupted automatic recovery reopened through explicit new-game host; journal prevents fresh reset');
 reset();const blocked=boot('index.html','',(k,v,kind)=>k===J&&kind==='set').run;
 assert.equal(blocked('saveWritesPaused'),true);equal(JSON.parse(blocked('JSON.stringify(activeData())')),orig);assert.equal(cache.get(N),named);
 console.log('automatic-recovery journal quota refusal: original exact bytes remain');
}

}
reset();cache.delete(B);cache.set(A,JSON.stringify({data:latest,updated:{toString:0,valueOf:0}}));
const autoMeta=boot().run;
console.log('malformed autosave metadata',JSON.stringify({coins:autoMeta('coins'),sourceKept:cache.has(A),namedKept:cache.get(N)===named}));
assert.equal(autoMeta('coins'),before?0:84);
assert.equal(cache.get(N),named);assert.equal(cache.get(A),JSON.stringify({data:latest,updated:{toString:0,valueOf:0}}));
