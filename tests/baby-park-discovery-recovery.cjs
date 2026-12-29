const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',children:[],append(...kids){this.children.push(...kids)},querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

let failures=0;
function check(name,fn){try{fn();console.log('PASS',name)}catch(e){failures++;console.error('FAIL',name,e.stack)}}
function choose(r,label){const i=r('responses.findIndex(x=>x.label==='+JSON.stringify(label)+')');assert.ok(i>=0,label+' in '+r('JSON.stringify(responses.map(x=>x.label))'));r('cursor='+i+';select()')}
function ready(r){r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';equipped.board=equipped.bindings=equipped.boots=equipped.jacket=equipped.blackpants=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;ollieChecked=true;calebShift=3;coins=23;saveGear();saveProgress();enter('cafe',190,90);close()")}
function takeRun(r){r("close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);var d=downhillSession;var sent=[];d.frame.contentWindow={postMessage:m=>sent.push(m)};var dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'})");assert.ok(r("d.started&&d.segmentAt==='rollers'"))}
function parkGate(r){r("dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true})")}
function parkReady(r){r("var bs=babySession;bs.frame.contentWindow={postMessage:m=>sent.push(m)};var bm=m=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'})")}
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 check(host+' discovery storage failure + B restores original Rollers run; retry does not duplicate',()=>{
  cache.clear();let fail=false,r=boot(host,'',k=>fail&&k==='sundance-v10-progress').run;ready(r);takeRun(r);
  fail=true;parkGate(r);assert.equal(r('babyProgress().found'),false);assert.match(r("dialogue.join(' ')"),/Could not save discovery/);assert.equal(r('d.paused'),true);fail=false;
  r('back()');console.log('discovery B state',r('JSON.stringify([screen,d.paused,d.frame.hidden])'));
  assert.equal(r('screen'),'downhill');assert.equal(r('d.paused'),false);assert.equal(r('d.frame.hidden'),false);
  assert.equal(r('babySession'),null);assert.equal(r('coins'),23);
  assert.equal(r("sent.filter(x=>x.type==='sundance-baby-resume').length"),1);
  // Retry after a fresh entry succeeds without a reward or second session.
  r('leaveDownhill()');takeRun(r);parkGate(r);assert.equal(r('screen'),'baby-park');parkReady(r);
  r("bm({type:'sundance-baby-exit',runId:bs.id,reason:'leave'})");assert.equal(r('screen'),'downhill');assert.equal(r('babyProgress().found'),true);assert.equal(r('coins'),23);
 });
 check(host+' discovery recovery menu: failed retry, explicit continue, successful retry and repeat gate',()=>{
  cache.clear();let fail=false,r=boot(host,'',k=>fail&&k==='sundance-v10-progress').run;ready(r);takeRun(r);
  fail=true;parkGate(r);choose(r,'Enter Baby Park');assert.equal(r('babyProgress().found'),false);assert.equal(r('d.paused'),true);
  choose(r,'Continue Rollers');assert.equal(r('screen'),'downhill');assert.equal(r('d.frame.hidden'),false);
  r('leaveDownhill()');takeRun(r);parkGate(r);fail=false;choose(r,'Enter Baby Park');
  assert.equal(r('screen'),'baby-park');const id=r('babySession.id');parkGate(r);assert.equal(r('babySession.id'),id);
  parkReady(r);r("bm({type:'sundance-baby-exit',runId:bs.id,reason:'leave'})");
  assert.equal(r('screen'),'downhill');assert.equal(r('d.paused'),false);assert.equal(r('coins'),23);assert.equal(r('babyProgress().found'),true);
 });
}
if(failures)process.exitCode=1;
