const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/mogul-review/moguls.js','utf8')+'\n'+['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
// Load the real parent message handlers. Simulate font readiness, no painting.
let receive=[];
function boot(){
 receive=[];
 const window={addEventListener(k,fn){if(k==='message')receive.push(fn)}};const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 doc.fonts={load:()=>({then(fn){fn([{status:"loaded"}]);return {catch:noop}}})};
 const c=vm.createContext({window,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},sessionStorage:{getItem:k=>k==='sundance-skip-title-once'&&cache.has('sundance-v10-ready')?'yes':null,setItem(){},removeItem(){}},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let booted=boot(),run=booted.run;
assert.equal(run('titleSplash'),true);run("select();cursor=titleItems().indexOf('New Game');select()");assert.equal(run('screen'),'dress');assert.equal(run('saveWritesPaused'),false);
// Four ways Blake could end up stuck or unrewarded with several quests open at once.
run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');lessonDone=reportDone=true;lessonKnown=true;coins=20;equipped.jacket=equipped.pants=true;equipped.board=equipped.bindings=equipped.boots=true;saveGear();saveProgress()");
const labels=()=>JSON.parse(run('JSON.stringify(responses.map(r=>r.label))')),choose=l=>{const i=labels().indexOf(l);assert.ok(i>=0,l+' in '+labels());run('cursor='+i+';select()')};
// 1. Ollie going to the fire pit waits only after the hike actually starts, preserving her quest.
run("ollieWormStage=3;saveProgress();enter('raySummit',300,120);close();mandanHikeMenu()");
assert.match(run('dialogue[0]'),/^Ollie:/);choose('Hike alone');assert.equal(run('dialogue[0]'),'Mandan Hike');assert.equal(run('hikeDecliners().length'),1,'gear choice has not separated her');
choose('Carry board');assert.equal(run('screen'),'hike');assert.equal(run('hikeDecliners().length'),0);assert.ok(run("hikeWaiting().includes('ollie')"));
run("handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-reached',leg:0,progress:100}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-score',leg:0,progress:100,score:102,exit:'stop'}});handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-complete',stop:true}})");assert.equal(run('area'),'mandan');booted=boot();run=booted.run;assert.ok(run("hikeWaiting().includes('ollie')"),'waiting saved');assert.equal(run('ollieWormStage'),3);
run("close();enter('schoolApproach',344,105);close()");assert.equal(run('hikeWaiting().length'),0);assert.ok(run('ollieWalking()'),'rejoins on return');run('ollieFireTalk()');assert.match(run('dialogue[0]'),/^Ollie:/);
// 2. Caleb skis: riding his trail with him counts on Blake's skis too.
for(const sport of ['snowboard','ski']){run("calebRide={trail:'juniors',phase:'waiting',finish:null}");assert.equal(run("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['juniors'],'','"+sport+"')"),'juniors',sport)}
assert.equal(run("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['juniors'],'ollie','ski')"),null);run('calebRide=null');
// 3. Brett's group lesson is on a snowboard: say so instead of ignoring the button.
run("close();ollieWormStage=0;brettQuest={version:2,phase:'lesson',wins:[],outcome:'concede'};skisOwned=true;equipped.board=equipped.bindings=equipped.boots=false;equipped.skis=equipped.loanerboots=true;enter('schoolApproach',306,133);close()");
assert.equal(run('hasSkis()'),true);assert.equal(run('startBrettLesson()'),false);assert.match(run('dialogue[0]'),/^Brett: .*snowboard/);assert.equal(run('brettQuest.phase'),'lesson');
// 4. Leaving the hike without Cam: he goes back to the start of the hike, and the trip can go on.
run("close();brettQuest.phase='unoffered';camTourUnlocked=true;camTripState='descending';camDescentLocation={area:'mandanHikeBase',x:96,y:88};saveProgress();enter('mandanHikeBase',100,90);close();camWorldEntities([])");
assert.equal(run('camTripState'),'descending','he waits while Blake is still up there');
run("enter('schoolApproach',306,133);close();camWorldEntities([])");
assert.equal(run('camTripState'),'summit');assert.equal(run('camDescentLocation'),null);
booted=boot();run=booted.run;assert.equal(run('camTripState'),'summit');
run("enter('raySummit',300,120);close()");assert.ok(run("camWorldEntities([]).some(e=>e.type==='cam')"));
console.log('PASS hike alone with Ollie waiting, Caleb ride on skis, Brett lesson on skis, Cam left behind');
