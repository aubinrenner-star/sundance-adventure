const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['tom-quest','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// Build 346 controls: skip a run, rename a save, Nollie → Frontside 180, and B as the boost in every mode.
let p=boot(),r=p.run;const J=s=>JSON.parse(r('JSON.stringify('+s+')')),reload=()=>{p=boot();r=p.run};
r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;hasPass=true;saveFlag('sundance-v10-pass');saveProgress();enter('schoolApproach',344,105)");

// --- Skip Run
const say=m=>p.msg('handleDownhillMessage',frames.at(-1),{runId:r('downhillSession?.id'),...m});
function launch(trail,at='midway',x=224,y=96){r(`close();health=5;downhillSession=null;enter('${at}',${x},${y});equipped.jacket=equipped.blackpants=equipped.board=equipped.boots=equipped.bindings=true;rental=null;launchDownhill('','${trail}',null,true,true)`);assert.ok(r('!!downhillSession'),trail);say({type:'sundance-run-ready'});say({type:'sundance-run-start'});assert.equal(r('downhillSession.started'),true)}
const labels=()=>J('responses.map(q=>q.label)'),pick=l=>{const i=labels().indexOf(l);assert.ok(i>=0,l+' in '+labels());r('cursor='+i+';while(dialogueHasMore?.())nextDialoguePage()'.replace(";while(dialogueHasMore?.())nextDialoguePage()",''));r('responses['+i+'].action()')};
r("runSunAwards={maverick:true};runMarks={'paid:maverick':true,maverick:true};downhillProgress.learned=['ollie','front180'];downhillProgress.landings={ollie:4};normalizeDownhillSlots();saveProgress()");
const before=J('({coins,runMarks,runSunAwards,landings:downhillProgress.landings,best:downhillProgress.best,foundItems,kaseyQuest,calebRide,kelsieOuting})');
launch('stampede');
// An item found on this run is saved at once in 345; skipping has to put it back.
r("downhillSession.lostFind={itemId:Object.keys(lostFindById).find(id=>!uniqueLostFinds.has(id)),segmentIds:[...underLiftFindSegments]};downhillSession.route={...downhillSession.route,segments:[...downhillSession.route.segments,{id:[...underLiftFindSegments][0],name:'x'}]}");
const lost=r('downhillSession.lostFind.itemId'),seg=r('[...underLiftFindSegments][0]');
say({type:'sundance-run-found',itemId:lost,segmentId:seg});assert.ok(r(`foundItems['${lost}']`),'found');
r('toggleDownhillPause()');assert.deepEqual(labels().filter(l=>/Skip|Resume/.test(l)),['Resume','Skip to Bottom']);
pick('Skip to Bottom');assert.deepEqual(labels(),['Keep riding','Skip to Bottom']);assert.equal(r('!!downhillSession'),true,'asks first');
pick('Keep riding');assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.paused'),false);assert.ok(r(`foundItems['${lost}']`));
r('toggleDownhillPause()');pick('Skip to Bottom');
// A failed write must leave the run and the find exactly as they were.
failProgress=true;pick('Skip to Bottom');failProgress=false;assert.equal(r('!!downhillSession'),true);assert.equal(r('coins'),before.coins);assert.ok(r(`foundItems['${lost}']`));
pick('Skip to Bottom');
assert.equal(r('downhillSession'),null);assert.equal(r('screen'),'world');assert.equal(r('area'),'schoolApproach');
const after=()=>J('({coins,runMarks,runSunAwards,landings:downhillProgress.landings,best:downhillProgress.best,foundItems,kaseyQuest,calebRide,kelsieOuting})');
assert.deepEqual(after(),{...before,coins:before.coins-2},'only the announced skip fee deducted');reload();assert.deepEqual(after().foundItems,before.foundItems);assert.equal(r('coins'),before.coins-2);
// A late result from the closed run pays nothing.
p.msg('handleDownhillMessage',frames.at(-1),{type:'sundance-run-complete',runId:'x',result:{routeId:'stampede',score:9999,coins:5}});assert.equal(r('coins'),before.coins-2);
// Tom’s iPod picked up on this run goes back too.
r("tomQuest={...tomQuest,stage:1};saveProgress()");launch('bishops-bowl','redsSummit',200,120);
if(r('tomIpodOut()')){say({type:'sundance-run-ipod'});assert.equal(r('ownsIpod()'),true);r('toggleDownhillPause()');pick('Skip to Bottom');pick('Skip to Bottom');assert.equal(r('ownsIpod()'),false);assert.equal(r('tomIpodOut()'),true,'still there to find')}else assert.fail('iPod should be out');
// He comes out where the trail he is on ends; every trail leads somewhere he can stand.
let exits=0;for(const key of JSON.parse(r('JSON.stringify(Object.keys(SUNDANCE_TRAIL_ROUTES_V35))'))){
 const n=r(`SUNDANCE_TRAIL_ROUTES_V35['${key}'].segments.length`);
 for(let i=0;i<n;i++){const e=J(`(()=>{const route=SUNDANCE_TRAIL_ROUTES_V35['${key}'],q=runExit({route,segmentAt:route.segments[${i}].id});return {a:q.spot.area,ok:!!scenes[q.spot.area]&&Number.isFinite(q.spot.x)&&Number.isFinite(q.spot.y),id:q.id}})()`);assert.ok(e.ok,key+' '+i);if(e.a==='mandanHikeBase')assert.equal(e.id,'mandan-hike-arrival');exits++}}
launch('long-hollow','flatheadUpper',200,120);const last=J("downhillSession.route.segments.map(s=>s.id)").find(id=>id==='flathead-arrival');say({type:'sundance-run-segment',segmentId:last});assert.equal(r('downhillSession.segmentAt'),last);say({type:'sundance-run-segment',segmentId:'nope'});assert.equal(r('downhillSession.segmentAt'),last);
r('toggleDownhillPause()');pick('Skip to Bottom');pick('Skip to Bottom');assert.equal(r('area'),'flatheadLower');
// Cam’s descent, Caleb’s and Ollie’s rides are not finished by skipping, and nobody is stranded.
r("camTripState='descending';camDescentLocation={area:'midway',x:224,y:96};camTripCompleted=false;enter('midway',224,96)");
r("close();health=5;launchDownhill('','stampede',null,true,true)");say({type:'sundance-run-ready'});say({type:'sundance-run-start'});assert.equal(r('downhillSession.companionCam'),true);r('toggleDownhillPause()');pick('Skip to Bottom');pick('Skip to Bottom');
assert.equal(r('camTripState'),'none');assert.equal(r('camTripCompleted'),false);assert.equal(r('camFarewellPending'),false);
// Not offered before the start, in clinics or in the finale; refused with no health or once paid.
for(const d of ['null','{started:false}','{started:true,clinic:"ollie"}','{started:true,finale:true}','{started:true,paid:true}'])assert.equal(r('canSkipRun('+d+')'),false,d);
r("close();enter('midway',224,96)");launch('stampede');r('health=0');assert.equal(r('skipRun()'),false);r('health=5;downhillSession.started=true');r('toggleDownhillPause();responses.at(-1).action()');assert.equal(r('downhillSession'),null);
// No free skip when broke; both normal riding and the entrance remain available.
r("coins=1;close();enter('midway',224,96)");launch('stampede');
r('toggleDownhillPause()');pick('Skip to Bottom');assert.match(r('dialogue.join(" ")'),/need 2 coins/);
assert.deepEqual(labels(),['Keep riding','Return to trail entrance']);assert.equal(r('skipRun()'),false);assert.equal(r('coins'),1);pick('Keep riding');
r('coins=2;toggleDownhillPause()');pick('Skip to Bottom');failProgress=true;pick('Skip to Bottom');failProgress=false;assert.equal(r('coins'),2);assert.ok(r('downhillSession'));pick('Skip to Bottom');assert.equal(r('coins'),0);assert.equal(r('downhillSession'),null);reload();assert.equal(r('coins'),0);
console.log('PASS skip run: confirmed, forfeits coins/points/finds/iPod only from this run, keeps earlier rewards, no quest credit, '+exits+' exits valid');

// --- Save-slot names
r("close();openNamedSaves();saveNamedSlot('Blake');openNamedSaves();saveNamedSlot('Day two')");
const key='sundance-named-saves-v1',saves=()=>JSON.parse(cache.get(key)),idx=n=>J('loadList().map(x=>x.name)').indexOf(n);
const old=saves().find(s=>s.name==='Blake');
r(`screen='saves';openSlotActions(${idx('Blake')},'saves')`);pick('Rename');assert.equal(r('screen'),'renameSave');assert.match(r('renameSaveHTML()'),/value="Blake"/);
r("change('d');change('u')");assert.equal(r('screen'),'renameSave');
for(const [bad,why] of [['   ',/Enter a name/],['day TWO',/already/]]){assert.equal(r('commitRename('+JSON.stringify(bad)+')'),false);assert.match(r('renameSave.notice'),why);assert.deepEqual(saves().find(s=>s.name==='Blake'),old)}
assert.equal(r('commitRename("  Powder   <b>day</b> with everyone  ")'),true);assert.equal(r('screen'),'saves');
const named=saves().find(s=>s.name!=='Day two');assert.equal(named.name,'Powder <b>day</b> with e');assert.deepEqual({...named,name:'Blake'},old,'only the label changed');assert.doesNotMatch(r('namedSaveHTML()'),/<b>day/);
r(`openSlotActions(${idx('Day two')},'saves')`);pick('Rename');assert.equal(r("commitRename('DAY TWO')"),true,'may change only its case');
r(`openSlotActions(${idx('DAY TWO')},'saves')`);pick('Rename');r('back()');assert.equal(r('screen'),'saves');assert.ok(saves().some(s=>s.name==='DAY TWO'));
// Damaged list: say so, write nothing.
const good=cache.get(key);r(`openSlotActions(${idx('DAY TWO')},'saves')`);pick('Rename');cache.set(key,'{broken');assert.equal(r("commitRename('x')"),false);assert.equal(cache.get(key),'{broken');cache.set(key,good);r('back()');
r(`openSlotActions(${idx('DAY TWO')},'saves')`);r("close()");
console.log('PASS renamed saves keep their contents; empty, duplicate and damaged lists refused');

// --- Nollie → Frontside 180, from an older save
const migrate=(prog,clinic={},extra='')=>{r(`kaseyQuest={...kaseyQuest,stage:0};downhillProgress=${JSON.stringify({version:8,...prog})};clinicLandings=${JSON.stringify(clinic)};${extra}normalizeDownhillSlots()`);const once=J('[downhillProgress.learned,downhillProgress.slots,downhillProgress.landings,clinicLandings]');r('normalizeDownhillSlots()');assert.deepEqual(J('[downhillProgress.learned,downhillProgress.slots,downhillProgress.landings,clinicLandings]'),once,'safe to repeat');return once};
let m=migrate({learned:['ollie','nollie','tailpress'],slots:['ollie','tailpress','nollie',null],landings:{ollie:3,nollie:5}},{ollie:2,nollie:2,tailpress:2});
assert.deepEqual([...m[0]].sort(),['front180','ollie','tailpress']);assert.deepEqual(m[1],['ollie','tailpress','front180',null],'same arrow');assert.equal(m[2].front180,5);assert.equal(m[2].nollie,undefined);assert.equal(m[3].nollie,2,'old build can still read it');
m=migrate({learned:['ollie','nollie','front180'],slots:['nollie','ollie','front180',null],landings:{nollie:2,front180:4}},{nollie:2});assert.equal(m[0].filter(x=>x==='front180').length,1);assert.equal(m[1].filter(x=>x==='front180').length,1);assert.equal(m[1][2],'front180');assert.equal(m[2].front180,6);
m=migrate({learned:['ollie'],slots:['ollie',null,null,null],landings:{}},{ollie:2,nollie:1});assert.ok(!m[0].includes('front180'),'half a clinic is not a trick');assert.equal(m[3].front180,1,'half stays done');
m=migrate({learned:['ollie'],slots:['ollie'],landings:{}},{ollie:2});assert.ok(!m[0].includes('front180'),'nothing invented');
// Kasey’s reward is as it was.
r('kaseyQuest={...kaseyQuest,stage:2};normalizeDownhillSlots()');assert.ok(r("downhillProgress.learned.includes('front180')"));r('saveProgress()');reload();assert.ok(r("downhillProgress.learned.includes('front180')"));assert.ok(!r("downhillProgress.learned.includes('nollie')"));
// Practice borrows Tame Dog without moving the other arrows.
r("downhillProgress.slots=['ollie',null,'front180','tailpress']");assert.deepEqual(J('practiceSlots()'),['ollie','tamedog','front180','tailpress']);r("downhillProgress.slots=['ollie','indy','front180','tailpress']");assert.deepEqual(J('practiceSlots()'),['ollie','indy','front180','tamedog']);
console.log('PASS Nollie becomes Frontside 180 on the same arrow with its landings; partial clinic kept; repeat-safe');

// --- B hurries on foot and in the scooch, and B in the world no longer acts as Back
r("close();enter('schoolApproach',300,120);activeLesson=null;sunTutorialSeen=true");const spot=J("(()=>{for(let y=60;y<200;y+=4)for(let x=20;x<300;x+=4)if(Array.from({length:60},(_,i)=>valid(x+i,y)).every(Boolean))return {x,y}})()");const walk=b=>{r(`player.x=${spot.x};player.y=${spot.y};`+"held.clear();setHeld('R','r')"+(b?";setHeld('B','b')":'')+";last=1000");for(let i=1;i<=6;i++)r('tick('+(1000+i*40)+')');const d=r('player.x')-spot.x;r("release('R');"+(b?"release('B')":''));return d};
const slow=walk(false),fast=walk(true);assert.ok(slow>0&&Math.abs(fast/slow-1.6)<.12,slow+' '+fast);assert.equal(r('screen'),'world');
console.log('PASS B walks 1.6× and leaves the world screen alone');

// --- B in the minigames
const Maze=require('../dist/boot-hill/maze.js'),Av=require('../dist/avalanche-lab/engine.js'),Pipe=require('../dist/pipeline/engine.js'),Park=require('../dist/terrain-park/park-engine.js');
const pipe=k=>{const s=Pipe.create([null,null,null,null]);s.slotCount=0;Pipe.start(s);assert.equal(s.phase,'ride');for(const x of k)Pipe.input(s,x,true);for(let i=0;i<100;i++)Pipe.tick(s,.02);return s.speed};
assert.ok(pipe(['b'])>pipe([]));assert.equal(pipe(['b']),pipe(['down']));assert.equal(pipe(['b','up']),pipe(['up']),'brake wins');
const park=k=>{const s=Park.create(1,[]);Park.chooseLine(s,0);Park.prepare(s);Park.start(s);s.run.x=20;for(const x of k)Park.input(s,x,true);for(let i=0;i<20;i++)Park.tick(s,.05);return s.run.speed};
assert.ok(park(['b'])>park([]));assert.equal(park(['b']),park(['down']));assert.equal(park(['b','up']),park(['up']));
const av=k=>{const s=Av.create(4);Av.input(s,'a',true);Av.input(s,'a',false);if(s.phase==='intro'){Av.input(s,'a',true);Av.input(s,'a',false)}assert.equal(s.phase,'play');for(const x of k)Av.input(s,x,true);for(let i=0;i<8;i++)Av.tick(s,.04);return s};
assert.equal(av(['b']).phase,'play','B no longer pauses');assert.ok(av(['b']).y>av([]).y);{const s=av(['b']);Av.input(s,'menu',true);assert.equal(s.phase,'paused');Av.input(s,'b',false);Av.input(s,'b',true);assert.equal(s.phase,'play')}
const chase=k=>{const s=Maze.create(3);Maze.start(s);for(const x of k)Maze.input(s,x,true);for(let i=0;i<20;i++)Maze.tick(s,40);return s};
assert.ok(chase(['b']).boost<chase([]).boost,'B spends the boost meter');assert.equal(chase(['a']).boost,chase([]).boost);assert.equal(chase(['a','b']).boost,chase(['a']).boost,'brake wins');assert.equal(chase(['a']).player.period,270,'A preserves the original brake');assert.equal(chase(['b']).player.period,125);
assert.match(fs.readFileSync('dist/tom-goes-first/js/app.js','utf8'),/right: down\('right'\) \|\| \(down\('b'\) && !down\('left'\)\), left: down\('left'\),/);
for(const f of ['dist/index.html','dist/downhill/game.js','dist/pipeline/engine.js','dist/terrain-park/park-engine.js'])assert.doesNotMatch(fs.readFileSync(f,'utf8'),/name:'Nollie'/,f);
console.log('PASS B boosts in Pipeline, Terrain Park, Avalanche and the chase; brake wins; pause still works');
