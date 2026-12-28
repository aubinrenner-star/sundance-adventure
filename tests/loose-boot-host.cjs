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



let failProgress=false;
let p=boot('index.html','',k=>failProgress&&k==='sundance-v10-progress'),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=10;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('jakesLower',264,193);close();kelsieQuest.stage=3");
assert.equal(r("startKelsieLooseBoot()"),false,'cannot start before Kelsie completes');
r("kelsieQuest.stage=4;kelsieQuest.snow=['no-excuse','snow-stake'];kelsieQuest.groom=['no-excuse','snow-stake'];saveProgress();close()");
r("close();player.x=264;player.y=193;talk(kelsieQuestEntities([])[0],true);responses.find(q=>q.label==='Talk').action()");assert.ok(r("responses.some(q=>q.label==='Race Loose Boot')"));r("responses.find(q=>q.label==='Race Loose Boot').action();while(screen==='dialog')select()");assert.ok(r("responses.some(q=>q.label==='Let’s ride!')"));r("responses.find(q=>q.label==='Maybe later.').action()");assert.equal(r("downhillProgress.learned.includes('tripod')"),false);
const msg=(type,pickups=0,kelsiePickups=0,source='replaySession.frame.contentWindow',origin='location.origin',token='replaySession.liftSession')=>r('handleReplayMessage({source:'+source+',origin:'+origin+',data:{type:'+JSON.stringify(type)+',session:'+token+',pickups:'+pickups+',kelsiePickups:'+kelsiePickups+'}})');
const start=()=>{assert.equal(r('startKelsieLooseBoot()'),true);assert.match(r('replaySession.frame.src'),/&race=1&raceSession=/);assert.equal(msg('sundance-looseboot-start'),true)};const end=()=>r('leaveReplay();close()');
start();assert.equal(msg('sundance-looseboot-result',20,10,'{}'),false);assert.equal(msg('sundance-looseboot-result',20,10,'replaySession.frame.contentWindow','"https://other.local"'),false);assert.equal(msg('sundance-looseboot-result',20,10,'replaySession.frame.contentWindow','location.origin','"bad"'),false);end();assert.equal(r('coins'),10);
for(const [n,k] of [[9,10],[10,10]]){start();assert.equal(msg('sundance-looseboot-result',n,k),true);assert.equal(r("downhillProgress.learned.includes('tripod')"),false);assert.equal(r('coins'),10);end()}
start();failProgress=true;msg('sundance-looseboot-result',20,10);failProgress=false;assert.equal(r('coins'),10);assert.equal(r("downhillProgress.learned.includes('tripod')"),false);end();
start();assert.equal(msg('sundance-looseboot-result',30,29),true);assert.equal(r('coins'),13);assert.equal(r("downhillProgress.learned.includes('tripod')"),true);assert.equal(r("knownQuests().find(q=>q.title==='Race Loose Boot (Optional)').status"),'Completed');assert.equal(msg('sundance-looseboot-result',30,29),false);end();assert.equal(r('kelsieQuestEntities([]).length'),0);r("enter('lockerYurt',85,121);close()");assert.equal(r('valid(85,121)'),true);assert.equal(r('kelsieQuestEntities([]).length'),1);p=boot();r=p.run;assert.equal(r('coins'),13);assert.equal(r("downhillProgress.learned.includes('tripod')"),true);start();msg('sundance-looseboot-result',40,2);assert.equal(r('coins'),13);end();
r("openReplayList();startReplay('carve-runner')");assert.doesNotMatch(r('replaySession.frame.src'),/&race=1/);msg('sundance-looseboot-result',99,1);assert.equal(r('coins'),13);r('leaveReplay();close()');
r("camTripCompleted=true;camTrickTaught=true;foundItems.crewIds=['cam'];health=5;close()");assert.ok(r("crewIds().includes('cam')"));assert.equal(r('startBootHillChase()'),true);assert.match(r('chaseSession.frame.src'),/&cam=1/);assert.equal(r('chaseSession.companionCam'),false,'finished quest Cam is render-only, no duplicate quest reward');
console.log('PASS Loose Boot gated entry, quit, wrong source/origin, failed save rollback, one-time reward/reload/replay; completed Cam rides chase without reopening quest');

// A completed older save may lack per-slope detail. The reported stage is the
// authoritative completion gate, but stage 3 must never unlock the race.
r("close();chaseSession=null;kelsieQuest.stage=3;kelsieQuest.snow=[];kelsieQuest.groom=[];delete foundItems.looseBootWon;downhillProgress.learned=downhillProgress.learned.filter(x=>x!=='tripod');saveProgress()");
p=boot();r=p.run;assert.equal(r("startKelsieLooseBoot()"),false);
r("kelsieQuest.stage=4;saveProgress()");p=boot();r=p.run;
const legacyCoins=r('coins');assert.equal(r("startKelsieLooseBoot()"),true,'completed legacy checklist can still enter');
r("leaveReplay();close();foundItems.looseBootWon=true;downhillProgress.learned=downhillProgress.learned.filter(x=>x!=='tripod');saveProgress()");p=boot();r=p.run;
assert.equal(r("downhillProgress.learned.includes('tripod')"),true,'persisted race victory restores missing earned trick');
assert.equal(r('coins'),legacyCoins,'migration never pays again');
r("close();enter('lockerYurt',85,121);close();talk(kelsieQuestEntities([])[0],true)");
assert.ok(r("responses.some(x=>x.label==='Ride together')"),'relocated Kelsie remains recruitable');
r("responses.find(x=>x.label==='Ride together').action();close()");assert.ok(r("crewIds().includes('kelsie')"));
r("crewLeave('kelsie');close()");assert.ok(!r("crewIds().includes('kelsie')"));assert.equal(r("kelsieQuestEntities([]).length"),1);
console.log('PASS completed legacy race migration, no repeat award, Kelsie relocated re-invite and dismissal');

assert.match(r("knownQuests().find(q=>q.title==='Race Loose Boot (Optional)').desc"),/Locker Yurt/,'completed race log identifies her new home');
