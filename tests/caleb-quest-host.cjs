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
run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=20;saveProgress();enter('jakesUpper',150,184);close();calebTalk()");
assert.equal(run('dialogue[0]'),'Hey, Blake!');run('select();select()');assert.equal(run('dialogue[0]'),'I’m teaching Ski Utah. I still have to sort the rentals.');
run("cursor=responses.findIndex(x=>x.label==='Maybe later.');select()");assert.equal(run('calebShift'),0);
run('calebTalk();select();select();cursor=0;select();select();select();cursor=0;select()');assert.equal(run('calebShift'),1);
booted=boot();run=booted.run;assert.equal(run('calebShift'),1);
run("enter('rentals',129,104);close();shopTalk();cursor=responses.findIndex(x=>x.label==='Cover Caleb’s shift');select();if(dialogue[0]!=='Blake: I’m here for Caleb’s shift.')throw Error('spoken line missing');select()");
assert.equal(run('dialogue[0]'),'Caleb’s shift? Great.');
run('select();select();select();cursor=0;select()');assert.equal(run('screen'),'rental-sort');assert.ok(run('calebSession'));
const frame=frames.at(-1),msg=(data,src=frame,o=origin)=>booted.msg('handleRentalSortMessage',src,data,o);
msg({type:'sundance-rental-ready'});const session=run('calebSession.session');assert.ok(run('calebSession.ready'));
const result={type:'sundance-rental-complete',session,outcome:'complete',lines:8};
msg({...result,lines:7});msg({...result,lines:12});msg({...result,session:'fake'});msg(result,{contentWindow:{}});msg(result,frame,'https://elsewhere.test');assert.equal(run('calebShift'),1);
run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
msg(result);run('localStorage.setItem=originalWrite');assert.equal(run('calebShift'),1);assert.equal(run('screen'),'rental-sort');assert.equal(events.at(-1).m.saved,false);
msg(result);assert.equal(run('calebShift'),2);assert.equal(run('screen'),'world');assert.equal(run('calebSession'),null);assert.equal(run('coins'),20);
msg(result);assert.equal(run('calebShift'),2);
booted=boot();run=booted.run;assert.equal(run('calebShift'),2);
run("enter('jakesUpper',150,184);close();var rewardSave=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};calebTalk()");assert.equal(run('calebShift'),2);assert.equal(run('coins'),20);run('localStorage.setItem=rewardSave;close();calebTalk()');assert.equal(run('calebShift'),3);assert.equal(run('dialogue[0]'),'Thanks, Blake!');assert.equal(run('coins'),23);
run('select()');assert.equal(run('dialogue[0]'),'Want to ride Jamie’s or Junior’s together?');assert.deepEqual(JSON.parse(run('JSON.stringify(responses.map(r=>r.label))')),["Jamie’s","Junior’s","Maybe later."]);run('cursor=2;select();calebTalk()');assert.equal(run('calebRide'),null);assert.equal(run('dialogue[0]'),'Want to ride Jamie’s or Junior’s together?');assert.equal(run('calebShift'),3);
booted=boot();run=booted.run;assert.equal(run('calebShift'),3);assert.equal(run('coins'),23);console.log('PASS Caleb accept/refuse, shop conversation, host origin/session/range, failed save preserving game, retry, once-only completion, reload, once-only 3 coin shift reward');

// Choice persists; a detour waits, without changing Blake’s normal routes.
run("enter('jakesUpper',150,184);calebTalk();cursor=0;select()");assert.equal(run('calebRide.trail'),'jamies');assert.equal(run('calebRide.phase'),'following');assert.ok(run('calebWorldEntities([]).some(e=>e.type==="caleb")'));
run("enter('rentals',100,135)");assert.equal(run('calebRide.phase'),'waiting');assert.equal(run('calebWorldEntities([]).length'),0);
booted=boot();run=booted.run;assert.equal(run('calebRide.trail'),'jamies');assert.equal(run('calebRide.phase'),'waiting');
assert.equal(run("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['juniors'],'','snowboard')"),null);assert.equal(run("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],'','snowboard')"),'jamies');
assert.equal(run("calebTargetReachable(SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],'ridge-fareast','jamies')"),true);assert.equal(run("calebTargetReachable(SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],'ridge-sting','jamies')"),false);
// Parent authenticates actual selected segment and banks only the selected successful descent.
run("const testRoute=MogulReview.integrate(SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl']);const d={route:testRoute,companionCaleb:'jamies',started:true,ready:true,id:'caleb-qa',paid:false,frame:document.createElement('iframe'),finishLocation:{area:'flatheadLower',x:200,y:120}};downhillSession=d");let qf=frames.at(-1);booted.msg('handleDownhillMessage',qf,{type:'sundance-caleb-joined',runId:'caleb-qa',segmentId:'bishop-bowl'});assert.equal(run('Boolean(d.calebJoined)'),false);booted.msg('handleDownhillMessage',qf,{type:'sundance-caleb-joined',runId:'caleb-qa',segmentId:'jamies'});assert.equal(run('d.calebJoined'),true);
assert.equal(run("calebRunFinished(d,['bishop-bowl'],d.route.segments[0])"),false);assert.equal(run("calebRunFinished(d,['jamies'],d.route.segments.find(x=>x.id==='jamies'))"),true);assert.equal(run('calebRide.phase'),'completed');run('saveProgress()');booted=boot();run=booted.run;assert.equal(run('calebRide.phase'),'completed');assert.equal(run("calebQuestRows().find(q=>q.title==='Ride with Caleb').status"),'Active');
assert.equal(run("downhillProgress.learned.includes('helicopter')"),false);
assert.equal(run("crewJoin('caleb')"),false);
run("enter('flatheadLower',200,120);close();calebTalk();select();select()");
assert.ok(run("responses.some(q=>q.label==='Show me.')"));
run("cursor=1;select();close();calebTalk();select();select();var prevWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};cursor=0;select();localStorage.setItem=prevWrite");
assert.equal(run("foundItems.calebHelicopterTaught"),undefined);assert.equal(run("downhillProgress.learned.includes('helicopter')"),false);
run("close();calebTalk();select();select();cursor=0;select()");
assert.equal(run("downhillProgress.learned.filter(k=>k==='helicopter').length"),1);
assert.equal(run("calebQuestRows().find(q=>q.title==='Ride with Caleb').status"),'Completed');
assert.equal(run("teachCalebHelicopter()"),false);
booted=boot();run=booted.run;assert.equal(run("downhillProgress.learned.includes('helicopter')"),true);
assert.equal(run("foundItems.calebHelicopterTaught"),true);
run("calebRide={trail:'jamies',phase:'waiting',finish:null};enter('redsSummit',72,120)");
assert.ok(run("calebWorldEntities([]).some(e=>e.type==='caleb'&&valid(e.x,e.y))"));

// Junior’s real entrance: waiting actor on walkable ground.
run("calebRide={trail:'juniors',phase:'waiting',finish:null};enter('flatheadUpper',320,168)");assert.equal(run('valid(320,168)'),true);assert.equal(run('calebWorldEntities([])[0].name'),'Caleb');assert.equal(run("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['juniors'],'','snowboard')"),'juniors');
console.log('PASS selected route, persistent detour/wait, exact route reachability, authenticated join and selected completion, waiting Junior’s actor on walkable ground.');
