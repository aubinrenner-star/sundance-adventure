const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;const names=['Marmot Gulch','Roundup','Stampede','Lower Stampede','Ray’s Run'];
r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;hasPass=true;saveFlag('sundance-v10-pass');saveProgress();enter('schoolApproach',344,105)");
function start(){r('close();startBootHillChase()');return {frame:frames.at(-1),session:r('chaseSession.session')}}
function msg(q,m,origin){p.msg('handleChaseMessage',q.frame,{session:q.session,...m},origin)}
function escape(q,counts){
 let total=0;for(let i=0;i<4;i++){total+=counts[i];const m={type:'sundance-chase-stage',cleared:i+1,name:names[i],mazeCoins:counts[i],totalMazeCoins:total};msg(q,m);assert.equal(r('chaseSession.stage'),i+2);msg(q,m);assert.equal(r('chaseSession.stage'),i+2)}
 const m={type:'sundance-chase-complete',outcome:'escaped',stage:5,mazeCoins:counts[4],totalMazeCoins:total+counts[4]};
 msg(q,{...m,totalMazeCoins:-1});assert.equal(r('chaseSession.stage'),5);msg(q,{...m,session:'wrong'});assert.equal(r('chaseSession.stage'),5);msg(q,m);assert.equal(r('chaseSession'),null);msg(q,m);
}

const caught=()=>{const q=start();msg(q,{type:'sundance-chase-complete',outcome:'caught',stage:1});return q};
const trails=JSON.parse(r("JSON.stringify([...new Set(Object.values(SUNDANCE_TRAIL_ROUTES_V35).map(x=>x.id))])"));
const keyOf=JSON.parse(r("JSON.stringify(Object.fromEntries(Object.entries(SUNDANCE_TRAIL_ROUTES_V35).map(([k,x])=>[x.id,k])))"));
const reload=()=>{p=boot();r=p.run};
// A finished run on any trail, through the real launch and bank path.
function ride(id,{goal=true,coins=5}={}){r(`close();health=5;downhillSession=null;enter('midway',224,96);equipped.jacket=equipped.blackpants=equipped.board=equipped.boots=equipped.bindings=true;launchDownhill('','${keyOf[id]}',null,true,true)`);assert.ok(r('!!downhillSession'),'launch '+id);r('beginDownhillGear(downhillSession)');const before=r('coins');r(`bankDownhill({routeId:'${id}',score:${goal?99999:0},coins:${coins},sunEligible:!sunAwardsForRun()['${id}']&&${goal},health:5})`);const got=r('coins')-before;r('leaveDownhill();close()');return got}

// 1. Confiscation takes every Sun Dollar and no coins; retries never go negative or pay out.
r("runSunAwards={stampede:true,'outlaw-trail':true};foundItems.sundollar=true;foundItems.fireDollar=true;foundItems.yurtDollar=true;saveProgress()");
assert.equal(r('sunTotal()'),5);let coins=r('coins');let q=caught();assert.equal(r('sunTotal()'),0);assert.equal(r('coins'),coins);
msg(q,{type:'sundance-chase-complete',outcome:'caught',stage:1});assert.equal(r('foundItems.sunOwed'),5,'duplicate message ignored');
for(let i=0;i<3;i++)caught();assert.equal(r('sunTotal()'),0);assert.equal(r('foundItems.sunOwed'),5,'nothing left to take');assert.equal(r('coins'),coins);
assert.equal(r('runSunAwards.stampede'),true,'map star kept');reload();assert.equal(r('sunTotal()'),0);assert.equal(r('foundItems.sunOwed'),5);
console.log('PASS confiscates all Sun Dollars, keeps coins and stars, retries and reload safe');

// 2. Earned back by beating goals, never more than was taken.
ride('stampede',{goal:false});assert.equal(r('sunTotal()'),0,'a run without the goal pays nothing');
ride('stampede');assert.equal(r('sunTotal()'),1);ride('stampede');assert.equal(r('sunTotal()'),1,'same trail does not repeat');
ride('outlaw-trail');assert.equal(r('sunTotal()'),2);ride('maverick');assert.equal(r('sunTotal()'),3,'new trail pays its own');assert.equal(r('foundItems.sunOwed'),3);
reload();assert.equal(r('sunTotal()'),3);
for(let i=0;i<4;i++)for(const id of ['stampede','outlaw-trail','maverick'])ride(id);assert.equal(r('foundItems.sunOwed'),0);assert.equal(r('sunTotal()'),6,'5 taken, 5 back, plus the new star');
console.log('PASS re-earning by trail goals, capped at what was taken');

// 3. Getting caught on purpose cannot raise the lifetime total, even with every star earned.
r("runSunAwards="+JSON.stringify(Object.fromEntries(trails.map(t=>[t,true])))+";saveProgress()");const max=r('sunTotal()');
for(let round=0;round<2;round++){caught();assert.equal(r('sunTotal()'),0);for(let i=0;i<4;i++)for(const id of trails.filter(t=>!['boot-hill','navajo-cat-track'].includes(t)).slice(0,20))ride(id);assert.ok(r('sunTotal()')<=max);assert.ok(r('sunTotal()')>=20,'still earnable late game: '+r('sunTotal()'))}
console.log('PASS late-game: confiscated Sun Dollars stay earnable, no farming');

// 4. Failed saves change nothing, on both sides.
r("runSunAwards={stampede:true};foundItems={sundollar:true};sunSpent=0;saveProgress()");failProgress=true;caught();failProgress=false;assert.equal(r('sunTotal()'),2);assert.equal(r('foundItems.sunOwed'),undefined);
caught();assert.equal(r('sunTotal()'),0);failProgress=true;ride('stampede');failProgress=false;assert.equal(r('sunTotal()'),0);assert.equal(r('foundItems.sunOwed'),2);ride('stampede');assert.equal(r('sunTotal()'),1);
r("foundItems={sunOwed:'x',sunReturned:-4,sunAgain:7};runSunAwards={};sunSpent=0;coins=0");assert.equal(r('sunTotal()'),0);caught();assert.equal(r('sunTotal()'),0);
console.log('PASS rollback and damaged values');

// 5. Surprise occurs only after authenticated Marmot descent begins; no prewarning.
r("foundItems={sundollar:true,fireDollar:true};runSunAwards={};sunSpent=0;close();enter('mandan',280,121);camTripState='descending';camDescentLocation={area:'mandan',x:280,y:121};launchDownhill('','boot-hill',null,true)");
assert.equal(r('downhillSession.route.id'),'boot-hill');assert.equal(r('screen'),'downhill');
let df=frames.at(-1),id=r('downhillSession.id');
p.msg('handleDownhillMessage',df,{type:'sundance-run-ready'});
p.msg('handleDownhillMessage',df,{type:'sundance-run-start',runId:id});
p.msg('handleDownhillMessage',df,{type:'sundance-marmot-encounter',runId:id,segmentId:'marmot-gulch'});
assert.equal(r('chaseSession'),null);r("leaveDownhill();close();camTripState='none';launchDownhill('','marmot-gulch',null,true)");
df=frames.at(-1);id=r('downhillSession.id');
p.msg('handleDownhillMessage',df,{type:'sundance-run-ready'});
p.msg('handleDownhillMessage',df,{type:'sundance-marmot-encounter',runId:id,segmentId:'marmot-gulch'});assert.equal(r('chaseSession'),null);
p.msg('handleDownhillMessage',df,{type:'sundance-run-start',runId:id});
p.msg('handleDownhillMessage',df,{type:'sundance-marmot-encounter',runId:'wrong',segmentId:'marmot-gulch'});assert.equal(r('chaseSession'),null);
p.msg('handleDownhillMessage',df,{type:'sundance-marmot-encounter',runId:id,segmentId:'marmot-gulch'});assert.equal(r('screen'),'chase');assert.equal(r('downhillSession'),null);
const chaseId=r('chaseSession.session');p.msg('handleDownhillMessage',df,{type:'sundance-marmot-encounter',runId:id,segmentId:'marmot-gulch'});assert.equal(r('chaseSession.session'),chaseId);
assert.equal(r('sunTotal()'),2);r('pauseChase()');assert.match(r('dialogue.join(" ")'),/counts as caught.*all 2/);
const pick=n=>{while(r('dialogueMore()'))r('nextDialoguePage()');r('responses['+n+'].action()')};pick(0);r("finishChase('quit');close()");assert.equal(r('sunTotal()'),0,'leaving counts as caught');p=boot();r=p.run;assert.equal(r('sunTotal()'),0);
console.log('PASS mandatory Marmot surprise, Boot Hill unchanged, authenticated event, no duplicate trigger, penalty and reload');

// 6. Coins: first ride pays in full, repeats pay 2, a poor first ride does not use it up.
r("coins=0;runMarks={};camTripState='none';foundItems={};saveProgress()");assert.equal(ride('juniors',{coins:1}),1);assert.equal(ride('juniors',{coins:5}),5);assert.equal(ride('juniors',{coins:5}),2);reload();assert.equal(ride('juniors',{coins:5}),2);assert.equal(ride('stampede'),3);assert.equal(ride('stampede'),2);
for(let n=1;n<=4;n++){assert.equal(r(`lessonPayout(${n},0,2,0)`),n);let last=0;for(let l=1;l<24;l++){const v=r(`lessonPayout(${n},${l},9,${9*n})`);assert.ok(v>=last&&v<=6);last=v}}
console.log('PASS first/repeat trail coins and lesson pay');

// 7. Ski Shop redemption: useful gear, cannot be turned into coins, once each.
r("enter('rentals',100,120);coins=0;purchased={};basis={};sold={};foundItems={};runSunAwards=Object.fromEntries(Array.from({length:18},(_,i)=>['t'+i,true]));sunSpent=0;camGearQuestStarted=true;camGearQuestCompleted=false;close();shopTalk()");
assert.ok(r("responses.some(x=>x.label===dialogueText('sunRedeem.menu'))"));
const redeem=id=>r(`(()=>{openSunExchange('ski-shop',close);cursor=sunRewards.filter(r=>r.counter==='ski-shop').findIndex(r=>r.id==='${id}');select();if(screen==='choice'){cursor=0;select()}close()})()`);
for(const [id,cost] of [['pocket_wax',1],['first-aid-kit',2],['riding_gloves',3],['ski_helmet',4],['splitboard',8]]){const b=r('sunTotal()');redeem(id);assert.equal(r('sunTotal()'),b-cost,id);assert.equal(r(`sellOffer({id:'${id}'})`),null,id+' cannot be sold')}
assert.equal(r('firstAidCharges'),3);assert.ok(r('camGearQuestCompleted'),'redeemed splitboard counts for Cam');assert.equal(r('coins'),0);const left=r('sunTotal()');redeem('splitboard');assert.equal(r('sunTotal()'),left);reload();assert.ok(r('ownsCamSplitboard()'));assert.equal(r('sunTotal()'),left);
r("hasPass=true;openSunExchange('ticket',close)");assert.ok(!r("responses.some(x=>/Day Pass|Buddy Pass/.test(x.label))"),'no Day Pass for a season-pass holder');r("hasPass=false;close();openSunExchange('ticket',close)");assert.ok(r("responses.some(x=>/Day Pass/.test(x.label))"));assert.ok(!r("responses.some(x=>/Buddy Pass/.test(x.label))"));
console.log('PASS Ski Shop redemption');

// 8. An older save keeps its balances exactly.
r("close();hasPass=true;coins=412;runSunAwards={stampede:true,'ski-utah-best-3':true,'ski-utah-best-4':true,'ski-utah-best-9':true};foundItems={skiUtahBest:9,sundollar:true};sunSpent=2;runMarks={stampede:true};saveProgress()");reload();
assert.equal(r('coins'),412);assert.equal(r('sunTotal()'),3);r('awardSkiUtah(10)');assert.equal(r('sunTotal()'),3);r('awardSkiUtah(11)');assert.equal(r('sunTotal()'),4);r('awardSkiUtah(12)');assert.equal(r('sunTotal()'),4);assert.equal(r('foundItems.skiUtahBest'),12);
console.log('PASS older save unchanged; Ski Utah pays once per five');
