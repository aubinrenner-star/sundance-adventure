const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

// Only Cam hikes Mandan with Blake. Everyone else turns it down, stays in the crew and meets him at the bottom.
const r=boot().run,labels=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));
const pick=l=>{assert.ok(labels().includes(l),l+' in '+labels());r('responses.find(q=>q.label==='+JSON.stringify(l)+').action()')};
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;tomQuest={...tomQuest,stage:3};camTripCompleted=true;camTrickTaught=true;ollieWormStage=4;ollieChecked=true;foundItems.ollieShadowStage=4;foundItems.ollieTag=2;rjState=2;rjDeparted=true;enter('raySummit',212,152);close()");
const crew=ids=>{r('delete foundItems.hikeMeet;foundItems.crewIds='+JSON.stringify(ids)+';hikeSession=null;screen=\'world\';close();enter(\'raySummit\',212,152);close()');return JSON.parse(r('JSON.stringify(crewIds())'))};
assert.deepEqual(crew(['ollie','rj']),['ollie','rj']);
r('mandanHikeMenu()');assert.match(r('dialogue.join(" ")'),/legs are too little.*No way/);assert.deepEqual(labels(),['Hike alone','Stay together']);
pick('Stay together');assert.deepEqual(JSON.parse(r('JSON.stringify(crewIds())')),['ollie','rj'],'staying keeps them');
r('mandanHikeMenu()');assert.match(r('dialogue.join(" ")'),/meet you at the bottom/);pick('Hike alone');assert.equal(r('crewIds().length'),2,'gear menu has not separated anyone');r('close()');assert.equal(r('crewIds().length'),2,'cancel before choosing gear keeps crew');r('mandanHikeMenu()');pick('Hike alone');pick('Carry board');assert.equal(r('crewIds().length'),0,'waiting friends do not follow');assert.deepEqual(JSON.parse(r('JSON.stringify(crewRoster())')),['ollie','rj'],'and nobody is dropped');
r("hikeSession=null;close();enter('mandan',120,128);close()");assert.equal(r('crewIds().length'),0,'still waiting on the ridge');
assert.deepEqual(JSON.parse(boot().run('JSON.stringify(hikeWaiting())')),['ollie','rj'],'waiting survives a reload');r("close();enter('schoolApproach',344,105);close()");assert.deepEqual(JSON.parse(r('JSON.stringify(crewIds())')),['ollie','rj'],'reunited at the bottom');
r("close();enter('raySummit',212,152);close();mandanHikeMenu()");pick('Hike alone');pick('Carry board');assert.equal(r('screen'),'hike');assert.equal(r('hikeSession.companionCam'),false);
// Cam stays for the hike and is drawn beside Blake, without restarting his quest.
assert.deepEqual(crew(['cam','rj']),['cam','rj']);r('mandanHikeMenu()');assert.match(r('dialogue.join(" ")'),/Cam: Want me to hike up with you/);assert.deepEqual(labels(),['Hike with Cam','Meet at the bottom','Stay together']);
pick('Meet at the bottom');pick('Carry board');assert.equal(r('crewIds().length'),0);assert.equal(r('hikeCrewCam()'),false);assert.deepEqual(JSON.parse(r('JSON.stringify(crewRoster())')),['cam','rj']);
assert.deepEqual(crew(['cam','rj']),['cam','rj']);r('mandanHikeMenu()');pick('Hike with Cam');assert.deepEqual(JSON.parse(r('JSON.stringify(crewIds())')),['cam','rj']);
pick('Carry board');assert.deepEqual(JSON.parse(r('JSON.stringify(crewIds())')),['cam']);r("let sent=[];hikeSession.frame.contentWindow={postMessage:m=>sent.push(m)};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}})");
assert.equal(r("sent.find(m=>m.type==='sundance-hike-start').companionCam"),true);assert.equal(r('hikeSession.companionCam'),false);assert.equal(r('camTripState'),'none');
// A lone completed Cam gets the same choice as a larger crew.
assert.deepEqual(crew(['cam']),['cam']);r('mandanHikeMenu()');assert.deepEqual(labels(),['Hike with Cam','Meet at the bottom','Stay together']);pick('Hike with Cam');assert.ok(labels().includes('Carry board'),'does not ask again');
assert.deepEqual(crew(['cam']),['cam']);r('mandanHikeMenu()');pick('Meet at the bottom');pick('Carry board');assert.deepEqual(JSON.parse(r('JSON.stringify(hikeWaiting())')),['cam']);
assert.equal(r("crewEntities([{type:'cam',name:'Cam',x:96,y:88}]).length"),0,'waiting Cam does not appear at his old spot');
assert.equal(r("hikeReunite('mandanHikeBase')"),false,'an intermediate hike fork is not the bottom');
assert.equal(r("crewLeave('cam')"),true);assert.deepEqual(JSON.parse(r('JSON.stringify(hikeWaiting())')),[],'dismissed waiting friends do not become stuck');
assert.equal(r("crewJoin('cam')"),true);assert.deepEqual(JSON.parse(r('JSON.stringify(crewIds())')),['cam'],'can invite again');
// Alone, with no splitboard and no avalanche gear, Marmot Gulch is open and never counts for Cam's quest.
r("hikeSession=null;camTripCompleted=false;camTrickTaught=false;purchased.splitboard=false;purchased.avalanche_pack_kit=false;camPackClaimed=false");crew([]);
r('mandanHikeMenu()');pick('Carry board');assert.equal(r('screen'),'hike');
r("hikeSession=null;close();enter('mandan',120,128);close()");assert.equal(r("launchDownhill('','marmot-gulch')"),true);assert.equal(r('downhillSession.companionCam'),false);
r("downhillSession.started=true;leaveDownhill()");assert.equal(r('camTripCompleted'),false);assert.equal(r('camTripState'),'none');
// A class on its way back to Ski Utah is not taken up the hike.
r("kaseyQuest={...kaseyQuest,stage:1,kids:'escort'};close();enter('raySummit',212,152);close();mandanHikeMenu()");assert.match(r('dialogue.join(" ")'),/get the class back first/);assert.equal(r("startMandanHike('carry')"),false);
// Simulate a real mixed scripted+optional party and authenticate the child session.
r("close();hikeSession=null;downhillSession=null;camTripState='none';kaseyQuest={...kaseyQuest,kids:'done'};camTripCompleted=true;camTrickTaught=true;foundItems.crewIds=['cam','rj'];brettQuest.phase='celebrate';brettQuest.venue='creekside';kelsieOuting=2;calebShift=3;calebRide={trail:'jamies',phase:'following',finish:null};ollieWormStage=4;ollieCompanion=true;enter('raySummit',212,152);close();mandanHikeMenu()");
pick('Hike with Cam');pick('Carry board');
assert.deepEqual(JSON.parse(r('JSON.stringify(hikeWaiting().slice().sort())')),['brett','caleb','kelsie','ollie','rj']);
assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r('kelsieOuting'),2);assert.equal(r('calebRide.phase'),'following');assert.equal(r('ollieCompanion'),true);
r("hikeSession.frame.contentWindow={postMessage:m=>sent.push(m)};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-quit'}})");
assert.equal(r('area'),'raySummit');assert.equal(r('hikeWaiting().length'),0,'quit safely restores waiters');
assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r('kelsieOuting'),2);assert.equal(r('calebRide.phase'),'following');assert.equal(r('ollieCompanion'),true);
r('mandanHikeMenu()');pick('Hike with Cam');pick('Carry board');
r("hikeSession.frame.contentWindow={postMessage:m=>sent.push(m)};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-reached',leg:0,progress:100}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-score',leg:0,progress:100,score:102,exit:'stop'}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-complete',stop:true}})");
assert.equal(r('area'),'mandan');assert.equal(r('hikeWaiting().length'),5);assert.equal(r("walkingFriends().join(',')"),'cam');
assert.equal(r("valid(player.x,player.y)"),true);
r("close();enter('schoolApproach',344,105);close()");assert.equal(r('hikeWaiting().length'),0);
assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r('kelsieOuting'),2);assert.equal(r('calebRide.phase'),'following');assert.equal(r('ollieCompanion'),true);
console.log('PASS only Cam hikes; staged gear cancellation, mixed scripted companions wait without quest changes, safe quit/rejoin and completed hike stop; solo Marmot separate from Cam’s quest');process.exit(0);
