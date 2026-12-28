const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','ski-tricks'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


const p=boot(),r=p.run,T=require('../dist/assets/ski-tricks.js'),ids=T.LIST.map(t=>t.id);
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';health=5;coins=20;equipped.jacket=true;equipped.pants=true;equipped.board=false;equipped.skis=false;enter('rentals',176,137);close()");
assert.equal(r("entities.filter(e=>e.type==='jerry').length"),1);
r("player.facing='u'");assert.equal(r("nearest()?.type"),'jerry');
r("talk(nearest(),true)");assert.ok(r("dialogue.join(' ').includes('ski clinic')"));assert.equal(r("jerryGear()"),false);assert.equal(r("launchSkiClinic('spreadeagle')"),false);
r("close();equipped.skis=true;equipped.loanerboots=true;saveGear();downhillProgress.learned=['ollie'];downhillProgress.slots=['ollie',null,null,null];saveProgress()");
function child(init){
 let t=1000;const events=[],handlers={},elements=new Map(),g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
 const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))},c=vm.createContext({SundanceSkiTricks:T,document:{createElement:()=>el('newCanvas'),getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://game.local'},addEventListener:(k,h)=>handlers[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
 vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);handlers.message({origin:'https://game.local',source:parent,data:init});
 assert.match(el('ui').innerHTML,/JERRY’S CLINIC/);assert.equal(run('sport'),'ski');run('press("a")');
 for(let i=0;i<2;i++){run('run.crash=0;enterFeature({id:"practice'+i+'",y:'+(100+100*i)+',kind:"jump"},1000)');assert.equal(run('mode'),'demo');assert.match(el('ui').innerHTML,/WATCH JERRY/);run('updateChoice(2450)');assert.equal(run('mode'),'air');run('commit(2550);landTrick(jump.at+performDuration()*(landingBounds()[0]+landingBounds()[1])/2);updateChoice(jump.at+performDuration())')}
 assert.equal(run('run.landCounts.'+init.clinicMove),2);run('finish()');
 return events.find(e=>e.type==='sundance-run-complete');
}
// A failed save after valid clinic landings cannot unlock a trick or lose the old board setup.
r("close();enter('rentals',176,137);close();launchSkiClinic('spreadeagle');let failedClinicMessages=[];downhillSession.frame.contentWindow={postMessage:m=>failedClinicMessages.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
const invalidInit=JSON.parse(r("JSON.stringify(failedClinicMessages.find(m=>m.type==='sundance-run-init'))"));
const completed=child(invalidInit);r("handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-start',runId:downhillSession.id}});saveWritesPaused=true");
r("handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:"+JSON.stringify({...completed,runId:invalidInit.runId})+"})");
assert.equal(r("downhillProgress.learned.includes('spreadeagle')"),false);assert.equal(r("clinicLandings.spreadeagle||0"),0);assert.equal(r("downhillSession.paid"),false);
r("saveWritesPaused=false;leaveDownhill();close()");assert.equal(r("area"),'rentals');
for(const id of ids){
 r("close();enter('rentals',176,137);close()");assert.equal(r("launchSkiClinic("+JSON.stringify(id)+")"),true);
 r("let clinicMessages"+id+"=[];downhillSession.frame.contentWindow={postMessage:m=>clinicMessages"+id+".push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
 const init=JSON.parse(r("JSON.stringify(clinicMessages"+id+".find(m=>m.type==='sundance-run-init'))"));assert.equal(init.clinicMove,id);assert.equal(init.sport,'ski');
 const result=child(init);assert.equal(result.result.clinicLandings,2);assert.equal(result.result.coins,0);
 r("handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-start',runId:downhillSession.id}})");
 const message=JSON.stringify({...result,runId:init.runId});
 r("handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:"+message+"})");
 assert.equal(r("downhillProgress.learned.includes("+JSON.stringify(id)+")"),true,id);
 assert.equal(r("clinicLandings["+JSON.stringify(id)+"]"),2);assert.equal(r("downhillSession.paid"),true);
 assert.deepEqual(JSON.parse(r("JSON.stringify(downhillProgress.slots)")),['ollie',...ids.slice(0,ids.indexOf(id)+1),...Array(3-ids.indexOf(id)-1).fill(null)]);
 r("handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:"+message+"});leaveDownhill();close()");
 assert.equal(r("area"),'rentals');assert.equal(r("coins"),20);assert.equal(r("health"),5);
}
r("saveProgress()");const q=boot().run;for(const id of ids)assert.equal(q("downhillProgress.learned.includes("+JSON.stringify(id)+")"),true);
assert.deepEqual(JSON.parse(q("JSON.stringify(downhillProgress.slots)")),['ollie',...ids]);
r("close();enter('raySummit',210,117);launchDownhill('','maverick',null,true)");
assert.ok(r("downhillSession"));r("downhillSession.ready=true;downhillSession.started=true;downhillSession.frame.contentWindow={postMessage:()=>{}}");
assert.equal(r("offerMaverickPark(downhillSession,{gate:true,segmentId:'maverick-upper'})"),true);
assert.ok(r("parkSession&&parkSession.sport==='ski'&&!parkSession.practice"));
r("finishTerrainPark('leave')");assert.ok(r("downhillSession&&!downhillSession.paused"));
console.log('PASS three actual Jerry clinic child victories and host rewards, ski gear gate, exact three learned, common slots, saves, no health/coin change, skier park entry and return');
// Play each ski trick on a real park approach and a real Pipeline wall.
globalThis.SundanceSkiTricks=T;
const P=require('../dist/terrain-park/park-engine.js'),Pipe=require('../dist/pipeline/engine.js');
for(const id of ids){
 const s=P.create(1,[]);s.ski=true;s.available=P.SKI.slice();P.chooseLine(s,0);P.prepare(s);P.start(s);
 const f=P.LINES[0].features.find(f=>f.type==='jump');
 s.run.x=f.x;s.run.y=f.y-25;s.run.speed=23;P.tick(s,.05);P.press(s,'a');assert.equal(s.mode,'trick');
 const i=P.choices(s).findIndex(m=>m.id===id);assert.ok(i>=0);P.press(s,P.trickDirections[i]);
 for(let n=0;n<120&&s.mode==='ride';n++)P.tick(s,.025);
 assert.equal(s.mode,'land',id);const w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;assert.ok(P.land(s));assert.equal(s.run.tricks[id],1);assert.equal(s.run.health,5);
 const q=Pipe.create(ids,123);q.slotCount=ids.length;Pipe.start(q);Pipe.input(q,'right',true);for(let n=0;n<120&&!q.air;n++)Pipe.tick(q,.02);Pipe.input(q,'right',false);assert.ok(q.air);const tap=k=>{Pipe.input(q,k,true);Pipe.input(q,k,false)};
 tap(Pipe.trickDirections[q.air.order.indexOf(id)]);assert.equal(q.air.trick,id);
 while(q.air&&q.air.t/q.air.duration<(q.air.landFrom+q.air.landTo)/2)Pipe.tick(q,.01);tap('b');assert.equal(q.air.land,'perfect');for(let n=0;n<300&&q.air;n++)Pipe.tick(q,.01);assert.equal(q.landCounts[id],1);assert.equal(q.health,5);
}
console.log('PASS all three ski tricks land through actual park and Pipeline physics');
