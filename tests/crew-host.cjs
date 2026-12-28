const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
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
r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('schoolApproach',326,104);close()");
const ids=()=>JSON.parse(r('JSON.stringify(crewIds())'));
const choices=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));
const choose=label=>{for(let i=0;i<15&&!choices().includes(label)&&!choices().length;i++)r('select()');if(!choices().includes(label)&&r("dialogue.topicHubView==='root'")){r("responses.find(q=>q.label==='Talk').action()");assert.equal(r('dialogue.topicHubView'),'topics')}assert.ok(choices().includes(label),label+' missing: '+choices());r('responses.find(q=>q.label==='+JSON.stringify(label)+').action()')};
assert.equal(r("crewJoin('cam')"),false);
r("camTripCompleted=true;camTrickTaught=true;camTripState='none';talk({type:'cam',x:326,y:104},true)");choose('Ride together');r('close()');assert.deepEqual(ids(),['cam']);
r("robTailgateState=3;enter('raySummit',210,117);close();talk({type:'rob-race',x:210,y:117},true)");choose('Ride together');r('close()');assert.deepEqual(ids(),['cam','rob']);
r("calebShift=3;calebRide={trail:'jamies',phase:'waiting'}");assert.equal(r("crewJoin('caleb')"),false);
r("calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;talk({type:'caleb',x:212,y:152},true)");choose('Ride together');r('close()');assert.deepEqual(ids(),['cam','rob','caleb']);
r("kenzieQuest={...freshKenzie(),stage:2,asked:[...KENZIE_IDS],date:KENZIE_ANSWER};tomQuest={stage:3,rode:true};kaseyQuest={...freshKasey(),stage:2};kelsieQuest.stage=4;brettQuest.phase='complete';brettQuest.outcome='won';");
for(const id of ['tom','kasey','kelsie','kenzie','brett'])assert.equal(r("crewJoin("+JSON.stringify(id)+")"),true,id);
assert.equal(ids().length,8);
const areaList = "kenzieAvailable(rjWorldEntities(kelsieFollowerEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebEntities(aubinEntities(entities))))))))))";
r("close();enter('schoolApproach',330,112);close()");const followers=JSON.parse(r("JSON.stringify("+areaList+".filter(e=>e.type==='crew').map(e=>({who:e.who,x:e.x,y:e.y,valid:valid(e.x,e.y)})))"));
assert.ok(followers.length>=3);assert.ok(followers.every(x=>x.valid));assert.equal(new Set(followers.map(x=>x.who)).size,followers.length);
// Actual world renderer sees the persistent crew rather than only the isolated sprite helper.
r('village()');assert.ok(r('followerMotion.size')>=3);assert.ok(r("followerMotion.has('cam')"));
for(const a of followers)for(const b of followers)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=11);
assert.equal(r("crewRunIds({clinic:'ollie'}).length"),0);
r("close();robQuestStage=3;robDeparted=true;enter('ticketApproach',262,331);kenzieQuest.heard=[...KENZIE_IDS];");
const crewRob="("+areaList+").find(e=>e.type==='crew'&&e.who==='rob')";
assert.equal(r("!!"+crewRob),true);assert.equal(r("("+areaList+").filter(e=>crewId(e)==='rob').length"),1);
r("talk("+crewRob+",true)");assert.ok(choices().includes('Talk'));r("responses.find(q=>q.label==='Talk').action()");assert.ok(choices().includes('Replay Race Rob'));r('close()');

assert.equal(r("crewRunIds({companionCam:true,companionCaleb:'jamies'}).length"),6);
r("kelsieOuting=1");assert.equal(r("crewRunIds({}).includes('kelsie')"),false);r("kelsieOuting=0");
// Run initialization passes crew to the real embedded engine without changing save/rewards.
r("close();hasPass=true;enter('midway',44,86);purchased.board=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();launchDownhill('','stampede',null,true);");
if(r("!!downhillSession")){
 r("let crewMessages=[];downhillSession.frame.contentWindow={postMessage:m=>crewMessages.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
 assert.equal(r("crewMessages.find(m=>m.type==='sundance-run-init').crew.length"),8);
}else throw Error('could not launch actual downhill');
r("saveProgress()");const q=boot(),rr=q.run;assert.equal(rr('crewIds().length'),8);
rr("gotReady=true;close();openMenu();openCrewMenu()");assert.ok(rr("responses.some(x=>x.label==='Cam · Stop riding')"));rr("responses.find(x=>x.label==='Cam · Stop riding').action()");assert.equal(rr("crewIds().includes('cam')"),false);
assert.equal(rr('crewIds().length'),7);
const fail=boot('index.html','',k=>k==='sundance-v10-progress');assert.equal(fail.run("crewSet([])"),false);assert.equal(fail.run("crewIds().length"),7);
rr("foundItems.crewIds=['rob','rob','invalid',null,'caleb'];");assert.equal(rr("crewIds().join(',')"),'rob,caleb');
console.log('PASS crew: all eight friend gates, multi-invite, valid follow positions, scripted exclusion, accessible menu dismissal, persistence, deduplication and failed-save rollback.');
// All active riders are represented without changing quest-specific primary boarding state.
rr("close();gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;foundItems.crewIds=['rob','caleb','rob'];ollieCompanion=true;ollieWormStage=4;rjState=2;rjDeparted=false;saveProgress();saveGear();enter('schoolApproach',326,104);startRun('ray')");
assert.equal(rr('area'),'chair');
assert.equal(rr('chairPassengerIds().join(",")'),'ollie,rj,rob,caleb');
rr('saveLocation()');
const chairReload=boot().run;assert.equal(chairReload('restoreLocation()'),true);assert.equal(chairReload('area'),'chair');
assert.equal(chairReload('chairPassengerIds().join(",")'),'ollie,rj,rob,caleb');
chairReload('rjDeparted=true;ollieCompanion=false');assert.equal(chairReload('chairPassengerIds().join(",")'),'rob,caleb');
console.log('PASS active children and optional crew board visually, deduplicate, reload, and depart from the roster without altering primary quest state');
