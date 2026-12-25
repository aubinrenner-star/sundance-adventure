const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
const labels=()=>JSON.parse(r('JSON.stringify(responses.map(o=>o.label))'));
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.jacket=true;equipped.blackpants=true;equipped.board=equipped.bindings=equipped.boots=false;skisOwned=true;oldRentals=1;equipped.skis=true;equipped.loanerboots=true;saveGear();enter('raySummit',212,152)");
assert.equal(r('!!hasSkis()'),true);
// No hiking on skis: carry them, or get a splitboard.
r('mandanHikeMenu()');assert.match(r('dialogue.join(" ")'),/can’t hike up on skis.*carry them, or get a splitboard/);
assert.ok(labels().includes('Carry skis'));assert.ok(!labels().includes('Carry board'));assert.ok(!labels().includes('Ride Roundup down'));
r("responses.find(o=>o.label==='Carry skis').action()");assert.equal(r('screen'),'hike');assert.equal(r('hikeSession.mode'),'carry');assert.equal(r('hikeSession.board'),'skis');
for(const n of ['skis'])for(const q of ['idle','step-a','step-b']){const f='mandan-hike/assets/carry-'+n+'-'+q+'.png';assert.ok(fs.existsSync('dist/'+f),f);assert.ok(fs.readFileSync('dist/sw.js','utf8').includes(f),'offline '+f)}
// The base always has a way down, on skis or a board.
r("hikeSession=null;clear();enter('mandanHikeBase',96,88);mandanHikeMenu()");assert.ok(labels().includes('Ride Roundup down'));
r("responses.find(o=>o.label==='Ride Roundup down').action()");assert.equal(r('downhillSession.route.id'),'roundup');assert.equal(r('downhillSession.sport'),'ski');r('leaveDownhill()');
// Returned skis come off and cannot be ridden.
r("close();enter('rentals',104,120);returnOldRentals()");assert.equal(r('!!equipped.skis'),false);assert.equal(r('!!hasSkis()'),false);assert.ok(r('missingGear().length')>0);
r("enter('flatheadUpper',192,144);launchDownhill('','juniors',null,true)");assert.equal(r('downhillSession'),null);
// The finale names where the last few people are.
assert.ok(JSON.parse(r('JSON.stringify(finaleWhereToLook())')).includes('Tom was last seen at Ray’s Summit.'));
// Choosing Leave inside a replayed minigame closes it. Quest rounds ignore the message.
r("close();screen='world';replaySession={id:'ollie-simon',frame:{contentWindow:{}},panel:{remove(){}},returnTo:close};screen='replay'");
r("handleReplayMessage({source:{},origin:location.origin,data:{type:'sundance-replay-leave'}})");assert.equal(r('!!replaySession'),true,'only the open game may close itself');
r("replaySession.liftQuest=true;handleReplayMessage({source:replaySession.frame.contentWindow,origin:location.origin,data:{type:'sundance-replay-leave'}})");assert.equal(r('!!replaySession'),true);
r("replaySession.liftQuest=false;handleReplayMessage({source:replaySession.frame.contentWindow,origin:location.origin,data:{type:'sundance-replay-leave'}})");assert.equal(r('!!replaySession'),false);assert.equal(r('screen'),'world');
r("replaySession={id:'ski-utah',frame:{contentWindow:{}},panel:{remove(){}},returnTo:close};screen='replay';handleReplayMessage({source:replaySession.frame.contentWindow,origin:location.origin,data:{type:'sundance-replay-leave'}})");assert.equal(r('!!replaySession'),false,'Ski Utah leaves too');
for(const f of ['ollie-simon/game','rental-sort/game','rj-rescue/game','nacho/game','boot-hill/game','pipeline/game','ski-utah/game','snow-cannon/game','rob-race-lab/game','terrain-park/park','mandan-rhythm/game','snowcat-territory/game','tom-goes-first/js/app'])assert.ok(fs.readFileSync('dist/'+f+'.js','utf8').split('leaveReplayGame()').length>1,f);
console.log('ski rules ok');process.exit(0);
