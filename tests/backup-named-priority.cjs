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
 const ctx=vm.createContext({window:{addEventListener:noop},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}



const N='sundance-named-saves-v1',P='sundance-v10-progress';
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
let failed=0;
for(const host of hosts){
 try{
  cache.clear();let r=boot(host).run;
  r("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=true;saveGear();enter('ticketApproach',234,160);close();saveProgress();saveLocation()");
  const name='Blake winter adventure!!';assert.equal(name.length,24);
  // Create the named snapshot using the actual naming editor and export it through the backup entry point.
  r('openNamedSaves();select()');assert.equal(r('screen'),'renameSave');
  assert.equal(r('commitNameEntry('+JSON.stringify(name)+')'),true);
  const named=JSON.parse(cache.get(N))[0],data=JSON.parse(r('JSON.stringify(activeData())'));
  assert.equal(named.name,name);assert.deepEqual(named.data,data);
  // Pause writes to preserve the exact last-saved state during export.
  r('saveWritesPaused=true');
  const file=JSON.parse(r('buildBackup()'));assert.deepEqual(file.current.data,named.data);
  cache.clear();let refuse=false;r=boot(host,'',k=>refuse&&k===N).run;
  assert.equal(r('restoreBackup('+JSON.stringify(JSON.stringify(file))+')'),true);
  const imported=JSON.parse(cache.get(N));assert.equal(imported.length,1,'one identical snapshot');
  assert.equal(imported[0].name,name,'authored 24-character name must survive transfer');
  assert.deepEqual(imported[0].data,data);

  const raw=cache.get(N),active=r('JSON.stringify(activeData())');
  assert.equal(r('restoreBackup('+JSON.stringify(JSON.stringify(file))+')'),false,'reimport does not duplicate');
  assert.equal(cache.get(N),raw);assert.equal(r('JSON.stringify(activeData())'),active);
  // Different snapshot with same case-insensitive name gets a bounded unique suffix.
  const varied=coins=>({...data,[P]:JSON.stringify({...JSON.parse(data[P]),coins})});
  const remote={game:'sundance-adventure',format:1,current:{data:varied(51)},slots:[{name:name.toUpperCase(),data:varied(52),updated:456},{name:'Another 24 char save!!!',data:varied(53)}],autosave:{data:varied(54)}};
  refuse=true;assert.equal(r('restoreBackup('+JSON.stringify(JSON.stringify(remote))+')'),false);refuse=false;assert.equal(cache.get(N),raw,'quota error preserves old slots');
  assert.equal(r('restoreBackup('+JSON.stringify(JSON.stringify(remote))+')'),true);
  const next=JSON.parse(cache.get(N));assert.equal(next[0].name,name);assert.equal(next[1].name,'Backup game','distinct current game remains first incoming');
  assert.equal(next[2].name,name.toUpperCase().slice(0,22).trimEnd()+' 2');
  assert.equal(next[2].name.length<=24,true);assert.deepEqual(next[2].data,varied(52));
  assert.equal(next[3].name,'Another 24 char save!!!');assert.equal(next[4].name,'Backup autosave');assert.equal(r('JSON.stringify(activeData())'),active);
  // Capacity: keep existing saves; a matching current snapshot receives the authored name even when listed last.
  const bulk={game:'sundance-adventure',format:1,current:{data:varied(87)},slots:[{name:'New A',data:varied(81)},{name:'New B',data:varied(82)},{name:'New C',data:varied(83)},{name:'Latest named',data:varied(87)}],autosave:null};
  assert.equal(r('restoreBackup('+JSON.stringify(JSON.stringify(bulk))+')'),true);
  const filled=JSON.parse(cache.get(N));assert.equal(filled.length,8);assert.deepEqual(filled.slice(0,5),next);assert.equal(filled[5].name,'Latest named');assert.deepEqual(filled[5].data,varied(87));assert.match(r('backupNotice'),/1 did not fit/);
  assert.equal(r('JSON.stringify(activeData())'),active);
  console.log('PASS',host,'matching current name, 24-char preservation, duplicate import, quota refusal, distinct current, name collision, eight-slot capacity, active bytes');

 }catch(e){failed++;console.error('FAIL',host,e.stack)}
}
if(failed)process.exitCode=1;
