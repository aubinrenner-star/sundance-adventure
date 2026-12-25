const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=fs.readFileSync('dist/mogul-review/moguls.js','utf8')+'\n'+prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}



const regular="gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();ollieWormStage=4;camTripState='none'";
let p,r;
function setup(area,trail,viaMidway=false){
 cache.clear();p=boot();r=p.run;r(regular+";enter('schoolApproach',326,104);close();acceptOllieShadow();close()");
 if(viaMidway){r("startRun('ray');midwayChoice();cursor=0;select()");assert.equal(r('area'),'midway');assert.equal(r('ollieShadowStage()'),1)}
 else r("enter("+JSON.stringify(area)+",184,120);close()");
 assert.equal(r('ollieCompanion'),true);
 assert.equal(r("launchDownhill('',"+JSON.stringify(trail)+",null,true)"),true);
 assert.equal(r('downhillSession.shadowOllie'),true);
 r("downhillSession.frame.contentWindow.postMessage=m=>{globalThis.lastRunMessage=m};handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-run-ready'}})");
 assert.equal(r('lastRunMessage.ollieTag'),true);assert.equal(r('lastRunMessage.companionOllie'),true);
 r("handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-run-start',runId:downhillSession.id}})");
}
function halfway(){
 r("handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-ollie-halfway',runId:downhillSession.id}})");
 assert.equal(r('foundItems.ollieTag'),1);assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['Yes, okay','Keep riding']);
}
function playTag(status='loss'){
 r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'shadowtag:ready'}})");
 const wins=status==='win'?1:0;
 assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'shadowtag:result',game:'shadow-tag',version:1,session:replaySession.shadowSession,status:"+JSON.stringify(status)+",rounds:1,roundsWon:"+wins+"}})"),true);
}
function bank(){
 return r("(()=>{const d=downhillSession,path=[];const walk=id=>{if(path.includes(id))return false;path.push(id);const s=d.route.segments.find(q=>q.id===id);if(!s)return false;const ns=s.fork?.options.map(o=>o.target)|| (s.physicalFork?[s.physicalFork.left,s.physicalFork.right]:s.next?[s.next]:[]);if(!ns.length&&s.destination)return true;for(const n of ns)if(walk(n))return true;path.pop();return false};if(!walk(d.route.startSegment))throw Error('no terminal');return bankDownhill({routeId:d.route.id,health:5,score:0,coins:0,stats:{terminalId:path.at(-1),visited:path}})})()");
}
const status=()=>r("ollieShadowRows().find(q=>q.title==='Do a Run with Ollie').status");

// Two accepted outings at once, with exact authenticated host events, not a human browser victory.
cache.clear();p=boot();r=p.run;
r(regular+";calebShift=3;enter('jakesUpper',150,184);close();chooseCalebRun('juniors');close();acceptOllieShadow();close()");
assert.equal(r('calebRide.phase'),'following');assert.equal(r('ollieShadowStage()'),1);
// Ollie now refuses black runs; this case is only about crediting two outings, so her rule is switched off here.
r("ollieAlong=()=>false;enter('flatheadUpper',320,168);close();launchDownhill('','juniors',null,true)");
assert.equal(r('downhillSession.companionCaleb'),'juniors');
assert.equal(r('downhillSession.shadowOllie'),true);
r("downhillSession.frame.contentWindow.postMessage=m=>{globalThis.lastRunMessage=m};handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-run-ready'}})");
assert.equal(r('lastRunMessage.ollieTag'),true);
assert.equal(r('lastRunMessage.companionCaleb'),'juniors');
r("handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-run-start',runId:downhillSession.id}})");
r("handleDownhillMessage({origin:location.origin,source:downhillSession.frame.contentWindow,data:{type:'sundance-caleb-joined',runId:downhillSession.id,segmentId:'juniors'}})");
assert.equal(r('downhillSession.calebJoined'),true);
halfway();r('responses[0].action()');playTag('win');
assert.equal(r('screen'),'downhill');
r('saveWritesPaused=true');assert.equal(bank(),false);assert.equal(r('calebRide.phase'),'following');assert.equal(r('ollieShadowStage()'),1);
r('saveWritesPaused=false');assert.equal(bank(),true);
assert.equal(r('calebRide.phase'),'completed');assert.equal(status(),'Completed');assert.equal(bank(),false);
p=boot();r=p.run;assert.equal(r('calebRide.phase'),'completed');assert.equal(status(),'Completed');
assert.equal(r("downhillProgress.learned.includes('helicopter')"),false);
console.log('PASS concurrent Caleb + Ollie on Junior’s: both host flags, authenticated Caleb join, Shadow Tag win, failed save rollback, retry completes both, no duplicate bank or premature Helicopter, reload persists both.');
