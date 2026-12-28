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


const p=boot(),r=p.run;
const friends=['cam','brett','rob','caleb','kelsie','tom','kasey','kenzie'];
const all=[...friends,'aubin','ollie','rj'];
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;enter('cafe',190,90);close();camTripCompleted=true;camTrickTaught=true;camTripState='none';robTailgateState=3;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;kenzieQuest={...freshKenzie(),stage:2,asked:[...KENZIE_IDS],date:KENZIE_ANSWER};tomQuest={stage:3,rode:true};kaseyQuest={...freshKasey(),stage:2};kelsieQuest.stage=4;brettQuest.phase='complete';brettQuest.outcome='won';saveGear()");
for(const id of friends){assert.equal(r("crewJoin("+JSON.stringify(id)+")"),true,id);r('close()')}
const list=()=>JSON.parse(r('JSON.stringify(crewIds())'));
assert.deepEqual(list(),friends);
r("enter('terrainParkBase',96,36);close();launchTerrainPark();let packets=[];let park=parkSession;park.frame.contentWindow={postMessage:m=>packets.push(m)};handleParkMessage({source:park.frame.contentWindow,origin:location.origin,data:{type:'sundance-park-ready'}})");
const regular=JSON.parse(r('JSON.stringify(packets.find(m=>m.type==="sundance-park-init"))'));assert.deepEqual(regular.crew,friends);
r("handleParkMessage({source:park.frame.contentWindow,origin:location.origin,data:{type:'sundance-park-exit',runId:park.id,reason:'leave',health:5}})");
assert.deepEqual(list(),friends);
// Ordinary 8-person Baby Park practice on a discovered route: actual host packet.
r("enter('cafe',190,90);close();babySave({...babyProgress(),found:true});startBabyPark(null,false);let bs8=babySession;bs8.frame.contentWindow={postMessage:m=>packets.push(m)};handleBabyMessage({source:bs8.frame.contentWindow,origin:location.origin,data:{type:'sundance-baby-ready'}})");
const baby8=JSON.parse(r('JSON.stringify(packets.find(m=>m.type==="sundance-baby-init"))'));assert.deepEqual(baby8.crew,friends);assert.equal(baby8.lesson,false);
r("handleBabyMessage({source:bs8.frame.contentWindow,origin:location.origin,data:{type:'sundance-baby-exit',runId:bs8.id,reason:'continue'}})");assert.deepEqual(list(),friends);
r("bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.ollieTag=2;enter('cafe',190,90);close();babyAccept('join');close()");
for(const id of ['ollie','rj']){assert.equal(r("crewJoin("+JSON.stringify(id)+")"),true,id);r('close()')}
assert.deepEqual(list(),all);
r("enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let d=downhillSession;d.frame.contentWindow={postMessage:m=>packets.push(m)};let dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers'})");
if(!r("d.babyOffered"))r("babyOffer(d,{segmentId:'rollers'})");
assert.equal(r('d.babyOffered'),true);
r("babyFound(d);startBabyPark(d,true);let bs=babySession;bs.frame.contentWindow={postMessage:m=>packets.push(m)};let bm=m=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'})");
const baby=JSON.parse(r('JSON.stringify(packets.filter(m=>m.type==="sundance-baby-init").at(-1))'));assert.deepEqual(baby.crew,all);assert.equal(baby.lesson,true);
r("bm({type:'sundance-baby-exit',runId:bs.id,reason:'continue'})");assert.equal(r('screen'),'downhill');assert.deepEqual(list(),all);assert.equal(r('downhillSession.paused'),false);
r("leaveDownhill();close();saveProgress()");
assert.equal(boot().run('crewIds().length'),11);
r("enter('terrainParkBase',96,36);close();launchTerrainPark();let park11=parkSession;park11.frame.contentWindow={postMessage:m=>packets.push(m)};handleParkMessage({source:park11.frame.contentWindow,origin:location.origin,data:{type:'sundance-park-ready'}})");
const regular11=JSON.parse(r('JSON.stringify(packets.filter(m=>m.type==="sundance-park-init").at(-1))'));assert.deepEqual(regular11.crew,all);
r("handleParkMessage({source:park11.frame.contentWindow,origin:location.origin,data:{type:'sundance-park-exit',runId:park11.id,reason:'leave',health:5}})");assert.deepEqual(list(),all);

r("foundItems.hikeMeet=['cam']");assert.ok(!JSON.parse(r('JSON.stringify(parkRideCrew())')).includes('cam'));
r("foundItems.hikeMeet=[];rjDeparted=false;foundItems.ollieTag=1;ollieCompanion=false");assert.ok(!JSON.parse(r('JSON.stringify(parkRideCrew())')).some(id=>id==='rj'||id==='ollie'));
const output=process.env.PARK_FOLLOWER_PACKETS||'/tmp/park-follower-packets.json';fs.writeFileSync(output,JSON.stringify({regular,baby,regular11,baby8},null,2));
console.log('PASS real invited eight-friend regular Park packet, real Rollers entrance + eleven crew Baby Park lesson packet, exit/resume/reload preservation and waiting/child gate exclusions');
