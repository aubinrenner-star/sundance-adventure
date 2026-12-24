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
r("ollieWormStage=4;ollieCheckIn()");choose('No, maybe later');assert.equal(r('ollieShadowStage()'),0);
r('ollieCheckIn()');choose('Yes, okay');assert.equal(r('ollieShadowStage()'),1);assert.equal(r('ollieCompanion'),true);
r("close();enter('schoolApproach',344,105);wornPass='pass';equipped.pass=true;startRun('ray')");
assert.equal(r('area'),'chair');assert.equal(r('chairCompanion.id'),'ollie');
r("chairDisembark('raySummit',summitSpawn.x,summitSpawn.y)");
assert.equal(r('ollieShadowStage()'),2);assert.ok(labels().includes('Yes, okay'));
choose('Yes, okay');assert.equal(r('replaySession.id'),'shadow-tag');assert.equal(r('replaySession.shadowQuest'),true);
r("let tagMessages=[];replaySession.frame.contentWindow={postMessage:m=>tagMessages.push(m)};function tag(m,source=replaySession?.frame.contentWindow,origin=location.origin){return handleReplayMessage({source,origin,data:m})};tag({type:'shadowtag:ready'});");
assert.equal(r('tagMessages[0].quest'),true);
r("let res={type:'shadowtag:result',game:'shadow-tag',version:1,session:replaySession.shadowSession,status:'win',rounds:1,roundsWon:1};tag(res,{},location.origin)");assert.equal(r('ollieShadowStage()'),2);
r("tag({...res,session:'fake'});tag({...res,roundsWon:0})");assert.equal(r('ollieShadowStage()'),2);
r("tag({...res,status:'quit',roundsWon:0})");assert.equal(r('area'),'raySummit');assert.equal(r('ollieShadowStage()'),2);assert.equal(r('replaySession'),null);
choose('Yes, okay');r("tag({type:'shadowtag:ready'});tag({...res,session:replaySession.shadowSession,status:'loss',roundsWon:0})");assert.equal(r('ollieShadowStage()'),4);assert.equal(r('area'),'schoolApproach');assert.equal(r('ollieCompanion'),false);
r("close();enter('cafe',85,148);close();");assert.equal(r("ollieWorldEntities([]).filter(e=>e.type==='ollie-kid').length"),1);r('ollieCheckIn()');assert.ok(labels().includes('Play Pizza'));assert.ok(labels().includes('Shadow Tag'));
choose('Shadow Tag');assert.equal(r('replaySession.shadowQuest'),false);r('leaveReplay()');assert.equal(r('area'),'cafe');assert.ok(labels().includes('Play Pizza'));
choose('Play Pizza');assert.equal(r('replaySession.id'),'ollie-simon');r('leaveReplay()');
assert.equal(r("replayGames().some(g=>g.id==='shadow-tag')"),true);
r("saveProgress()");assert.equal(boot().run('ollieShadowStage()'),4);
console.log('PASS Burn the Worm gate, accept/decline, real Ray’s chair with Ollie, summit handoff, authenticated result, quit retry, loss completes, Creekside replays and persistence.');
// Ordinary descent path uses actual run session and terminal completion; no artificial reward.
r("close();foundItems.ollieShadowStage=2;ollieCompanion=true;enter('raySummit',184,120);ollieShadowOffer()");choose('No, let’s just ride');assert.equal(r('ollieShadowStage()'),3);
r("close();launchDownhill('','stampede',null,true)");assert.equal(r('downhillSession.shadowOllie'),true);
r("downhillSession.paid=true;downhillSession.finishLocation={...rayFinishLocation};leaveDownhill()");
assert.equal(r('ollieShadowStage()'),4);assert.equal(r('ollieCompanion'),false);assert.equal(r('area'),'schoolApproach');
console.log('PASS normal descent completes on successful terminal only; special game not required.');
