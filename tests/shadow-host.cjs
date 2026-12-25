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
const labels=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));
function choose(label){for(let i=0;i<15&&!labels().includes(label)&&!labels().length;i++)r('select()');assert.ok(labels().includes(label),label+': '+labels());r('responses.find(q=>q.label==='+JSON.stringify(label)+').action()')}
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('handleTow',138,215);close();ollieWormStage=3");
assert.equal(r("acceptOllieShadow()"),false);
r("ollieWormStage=4;ollieCheckIn()");choose('No, maybe later');assert.equal(r('ollieShadowStage()'),0);assert.equal(r('foundItems.ollieAtMom'),true);
r("close();enter('cafe',85,148);close();ollieCheckIn()");choose('Come ride with me');assert.equal(r('ollieShadowStage()'),1);assert.equal(r('ollieCompanion'),true);
r("close();enter('schoolApproach',344,105);wornPass='pass';equipped.pass=true;startRun('ray')");
assert.equal(r('area'),'chair');assert.equal(r('chairCompanion.id'),'ollie');
r("chairDisembark('raySummit',summitSpawn.x,summitSpawn.y)");assert.equal(r('ollieShadowStage()'),3);assert.equal(r('foundItems.ollieTag'),undefined);
assert.ok(r("ollieShadowRows().some(q=>q.title==='Do a Run with Ollie'&&q.status==='Active')"));assert.ok(!r("ollieShadowRows().some(q=>q.title==='Shadow Tag')"));
r("close();launchDownhill('','stampede',null,true);var d=downhillSession;function runMsg(m,source=d.frame.contentWindow,origin=location.origin){handleDownhillMessage({source,origin,data:{runId:d.id,...m}})};runMsg({type:'sundance-run-ready'});runMsg({type:'sundance-run-start'})");assert.equal(r('d.shadowOllie'),true);
r("runMsg({type:'sundance-ollie-halfway'},{});runMsg({type:'sundance-ollie-halfway',runId:'wrong'})");assert.equal(r('foundItems.ollieTag'),undefined);
r("runMsg({type:'sundance-ollie-halfway'})");assert.equal(r('foundItems.ollieTag'),1);assert.equal(r('d.paused'),true);assert.equal(r('d.frame.hidden'),true);
choose('Yes, okay');assert.equal(r('replaySession.id'),'shadow-tag');assert.equal(r('replaySession.shadowQuest'),true);
r("let tagMessages=[];replaySession.frame.contentWindow={postMessage:m=>tagMessages.push(m)};function tag(m,source=replaySession?.frame.contentWindow,origin=location.origin){return handleReplayMessage({source,origin,data:m})};tag({type:'shadowtag:ready'});");
assert.equal(r('tagMessages[0].quest'),true);
r("let res={type:'shadowtag:result',game:'shadow-tag',version:1,session:replaySession.shadowSession,status:'win',rounds:1,roundsWon:1};tag(res,{});tag({...res,session:'fake'});tag({...res,roundsWon:0})");assert.equal(r('foundItems.ollieTag'),1);
r("tag({...res,status:'quit',roundsWon:0})");assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession===d'),true);assert.equal(r('d.paused'),false);assert.equal(r('foundItems.ollieTag'),1);assert.equal(r('replaySession'),null);
r("runMsg({type:'sundance-ollie-halfway'})");assert.equal(r('screen'),'downhill','once only per run');
r("d.paid=true;d.finishLocation={...rayFinishLocation};leaveDownhill()");assert.equal(r('ollieShadowStage()'),4);assert.equal(r('ollieCompanion'),false);assert.equal(r('area'),'schoolApproach');assert.equal(r('ollieOutingDone()'),false);assert.ok(r("ollieShadowRows().some(q=>q.title==='Do a Run with Ollie'&&q.status==='Active')"));
r("close();enter('cafe',85,148);close();ollieCheckIn()");assert.ok(labels().includes('Play Pizza'));assert.ok(labels().includes('Shadow Tag'));choose('Shadow Tag');assert.equal(r('replaySession.shadowQuest'),true);
r("tag({type:'shadowtag:ready'});tag({...res,session:replaySession.shadowSession,status:'loss',roundsWon:0})");assert.equal(r('foundItems.ollieTag'),2);assert.equal(r('area'),'cafe');assert.equal(r('ollieShadowStage()'),4);assert.equal(r('ollieOutingDone()'),true);
choose('Shadow Tag');assert.equal(r('replaySession.shadowQuest'),false);r('leaveReplay()');assert.equal(r('area'),'cafe');choose('Play Pizza');r('leaveReplay()');
assert.equal(r("replayGames().some(g=>g.id==='shadow-tag')"),true);r('saveProgress()');assert.equal(boot().run('foundItems.ollieTag'),2);
console.log('PASS separate Ollie run and halfway quest, lift, authenticated midpoint, forged/stale result rejection, quit resumes the same run, later Creekside retry, both run and tag required for outing completion; replay persistence.');
r("close();delete foundItems.ollieTag;foundItems.ollieShadowStage=3;ollieCompanion=true;enter('raySummit',184,120);launchDownhill('','stampede',null,true);d=downhillSession;runMsg({type:'sundance-run-ready'});runMsg({type:'sundance-run-start'});runMsg({type:'sundance-ollie-halfway'})");choose('Keep riding');assert.equal(r('screen'),'downhill');assert.equal(r('d.paused'),false);r('leaveDownhill()');assert.equal(r('foundItems.ollieAtMom'),true);assert.equal(r('ollieCompanion'),false);assert.equal(r('ollieShadowStage()'),0);
r("close();enter('cafe',85,148);ollieCheckIn()");assert.ok(labels().includes('Shadow Tag'));assert.ok(labels().includes('Come ride with me'));
console.log('PASS decline halfway, abort run, no run completion, return to Mom and pending tag available.');
// She refuses black and double black, from the sign or a saved start, and the same trail works without her.
r("close();downhillSession=null;health=5;ollieCompanion=true;ollieWormStage=4;equipped.board=equipped.bindings=equipped.boots=true;enter('redsSummit',184,120)");
assert.equal(r("launchDownhill('','bishops-bowl',null,true)"),false);assert.equal(r('!!downhillSession'),false);assert.match(r('dialogue[0]'),/^Ollie: /);
r("close();ollieCompanion=false");assert.equal(r("launchDownhill('','bishops-bowl',null,true)"),true);r('downhillSession=null');
// Any green or blue run with Ollie counts: every hub, stage 0/1, snowboard or skis, never only Ray’s Summit.
let anyRuns=0;
for(const [hub,trail] of [['midway','stampede'],['redsSummit','amys-ridge'],['redsSummit','lone-pine'],['flatheadUpper','long-hollow'],['flatheadLower','sunnyside'],['jakesUpper','maverick'],['raySummit','navajo-green']])for(const stage of [0,1])for(const skis of [false,true]){
 r("close();downhillSession=null;health=5;delete foundItems.ollieTag;delete foundItems.ollieAtMom;if("+stage+")foundItems.ollieShadowStage=1;else delete foundItems.ollieShadowStage;ollieCompanion=true;equipped.board="+!skis+";equipped.bindings="+!skis+";equipped.boots="+!skis+";equipped.ski_boots="+skis+";equipped.skis="+skis+";equipped.poles="+skis+";enter("+JSON.stringify(hub)+",184,120)");
 if(!r("launchDownhill('',"+JSON.stringify(trail)+",null,true)&&!!downhillSession"))assert.fail(hub+'/'+trail+' must launch on '+(skis?'skis':'a snowboard'));anyRuns++;
 const where=[hub,trail,stage,skis].join('/');
 r("d=downhillSession;runMsg({type:'sundance-run-ready'});runMsg({type:'sundance-run-start'});runMsg({type:'sundance-ollie-halfway'})");assert.equal(r('foundItems.ollieTag'),1,where+' offers Shadow Tag');choose('Keep riding');
 r("d.paid=true;d.finishLocation={...rayFinishLocation};leaveDownhill()");assert.equal(r('ollieShadowStage()'),4,where+' completes');assert.equal(r('ollieCompanion'),false);
 assert.equal(r("ollieShadowRows().find(q=>q.title==='Do a Run with Ollie').status"),'Active','Shadow Tag still to play');r('foundItems.ollieTag=2');assert.equal(r("ollieShadowRows().find(q=>q.title==='Do a Run with Ollie').status"),'Completed');
}
assert.ok(anyRuns===28,'runs exercised: '+anyRuns);
// Quitting any run sends Ollie to Mom at Creekside; collecting her there resumes the quest.
r("close();downhillSession=null;equipped.skis=equipped.poles=equipped.ski_boots=false;equipped.boots=equipped.board=equipped.bindings=true;delete foundItems.ollieTag;foundItems.ollieShadowStage=1;ollieCompanion=true;enter('midway',184,120);launchDownhill('','stampede',null,true);d=downhillSession;runMsg({type:'sundance-run-ready'});runMsg({type:'sundance-run-start'});leaveDownhill()");assert.equal(r('ollieCompanion'),false);assert.equal(r('foundItems.ollieAtMom'),true);assert.match(r('dialogue[0]'),/find Mom/);
assert.equal(boot().run('foundItems.ollieAtMom'),true,'saved');r("close();enter('cafe',85,148);close();ollieCheckIn()");choose('Come ride with me');assert.equal(r('ollieCompanion'),true);assert.equal(r('ollieShadowStage()'),1);assert.equal(r('ollieRunCounts()'),true);
r("close();foundItems.ollieShadowStage=1;ollieCompanion=false");assert.equal(r('ollieRunCounts()'),false,'a run without Ollie never counts');
console.log('PASS '+anyRuns+' runs with Ollie from every hub complete the quest and offer Shadow Tag.');
