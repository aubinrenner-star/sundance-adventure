const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


// Stage a migrated, one-heart equipped avalanche-pack save at the Rollers gate.
// Actual child-engine input drives a failed landing, not a forged clean receipt.
require('../dist/terrain-park/baby-park-course.js');
const P=require('../dist/terrain-park/baby-park-engine.js');
const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';purchased.avalanche_pack_kit=true;equipped.avalanche_pack_kit=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;health=1;saveGear();foundItems.babyPark={found:true};enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sent=[];downhillSession.frame.contentWindow={postMessage:m=>sent.push(m)};let d=downhillSession, dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers'})");
r("responses.find(x=>x.label==='Enter Baby Park').action();let bs=babySession;bs.frame.contentWindow={postMessage:m=>sent.push(m)};let bm=m=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'});");
const init=JSON.parse(r("JSON.stringify(sent.find(x=>x.type==='sundance-baby-init'))"));
assert.equal(init.health,1);assert.equal(r('!!equipped.avalanche_pack_kit'),true);
const s=P.create(1,init.learned);s.story=true;s.storySport=init.sport;s.allowed=init.learned;s.preferredSlots=init.slots;s.initialHealth=init.health;P.configureScoring(s,{pack:init.pack,equipment:init.equipment});
const tap=k=>{P.input(s,k,true);P.input(s,k,false)};
tap('a');tap('b');assert.equal(s.mode,'ride');
// First jump is straight ahead; press A at the approach, pick the available
// trick, then deliberately fail to press B during the landing window.
for(let i=0;i<10000&&s.run.falls<1;i++){if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed)tap('a');if(s.mode==='trick')tap('up');P.tick(s,.02)}
assert.equal(s.run.falls,1,'first actual failed landing');
console.log('First crash, equipped avalanche pack: init pack=',init.pack,'health=',s.run.health,'used=',s.packUsed,'mode=',s.mode);
assert.equal(s.run.health,1,'equipped pack should protect the last heart just like Maverick and downhill');
assert.equal(s.packUsed,true);
r("bm({type:'sundance-baby-line-start',runId:bs.id,lineRunId:1});bm({type:'sundance-baby-pack',runId:bs.id})");
assert.equal(r('d.packUsed'),true,'nested park consumes the parent run pack once');
assert.equal(r("sent.filter(x=>x.type==='sundance-run-pack-used').length"),1);
r("bm({type:'sundance-baby-pack',runId:bs.id})");
assert.equal(r("sent.filter(x=>x.type==='sundance-run-pack-used').length"),1,'duplicate receipt does not consume twice');
for(let i=0;i<10000&&s.run.falls<2;i++){if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed)tap('a');if(s.mode==='trick')tap('up');P.tick(s,.02)}
assert.equal(s.run.falls,2);assert.equal(s.run.health,0,'second fall exhausts health; cannot repeatedly use a pack');
console.log('PASS real engine miss with pack, nested parent receipt, duplicate receipt, second miss rescue.');
// Carry the real spent state across a return/new gate handshake; even if
// equipped, the child must not receive another use in the same parent run.
r("finishBabyPark('continue');d.paused=true;startBabyPark(d,false);let second=babySession;second.frame.contentWindow={postMessage:m=>sent.push(m)};handleBabyMessage({source:second.frame.contentWindow,origin:location.origin,data:{type:'sundance-baby-ready'}})");
assert.equal(r("sent.filter(x=>x.type==='sundance-baby-init').at(-1).pack"),false,'spent parent pack not replenished on nested entry');
console.log('PASS nested re-entry cannot refresh a spent avalanche pack.');
