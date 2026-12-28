const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','ski-tricks','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({window:{addEventListener:noop},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


const T=require('../dist/assets/ski-tricks.js');globalThis.SundanceSkiTricks=T;
const P=require('../dist/terrain-park/park-engine.js');
const taps=(s,k)=>{P.input(s,k,true);P.input(s,k,false)};
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';health=5;coins=20;equipped.jacket=true;equipped.blackpants=true;equipped.board=false;equipped.skis=true;equipped.loanerboots=true;clinicLandings.spreadeagle=2;clinicLandings.ollie=2;downhillProgress.learned=['ollie','spreadeagle'];downhillProgress.slots=['ollie','spreadeagle',null,null];saveGear();saveProgress();enter('raySummit',210,117);close()");
 assert.equal(r('hasSkis()'),true);assert.equal(r("downhillProgress.learned.includes('spreadeagle')"),true);
 // A learned board trick can enter while skiing even with no ski moves learned.
 r("downhillProgress.learned=['ollie'];launchDownhill('','maverick',null,true);let sent=[];downhillSession.frame.contentWindow={postMessage:m=>sent.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}});handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-start',runId:downhillSession.id}})");
 // Restore already-earned second trick from earlier actual clinic before entering park.
 assert.ok(r("offerMaverickPark(downhillSession,{gate:true,segmentId:'maverick-upper'})"));
 r("downhillProgress.learned=['ollie','spreadeagle'];normalizeDownhillSlots();let ps=parkSession;ps.frame.contentWindow={postMessage:m=>sent.push(m)};let pm=(m)=>handleParkMessage({source:ps.frame.contentWindow,origin:location.origin,data:m});pm({type:'sundance-park-ready'})");
 const init=JSON.parse(r("JSON.stringify(sent.find(m=>m.type==='sundance-park-init'))"));
 assert.equal(init.sport,'ski');assert.ok(init.learned.includes('ollie')&&init.learned.includes('spreadeagle'));
 const s=P.create(1,init.learned);s.ski=true;s.preferredSlots=['spreadeagle','ollie',null,null];P.prepare(s);P.start(s);const f=P.LINES[0].features.find(f=>f.type==='jump');s.run.x=f.x;s.run.y=f.y-30;s.run.speed=25;P.tick(s,.025);taps(s,'a');taps(s,'left');assert.equal(s.run.move.id,'ollie');for(let i=0;i<200&&s.mode==='ride';i++)P.tick(s,.02);assert.equal(s.mode,'land');const w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;taps(s,'b');assert.equal(s.run.tricks.ollie,1);
 s.run.y=P.LINES[0].length;P.finish(s);
 const m=JSON.stringify({type:'sundance-park-complete',runId:init.runId,lineRunId:1,result:{...s.run.result,tricks:{...s.run.result.tricks,fullmoon:1,mutegrab:1}}});
 r("pm({type:'sundance-park-loadout',runId:ps.id,slots:['spreadeagle','ollie',null,null]})");
 assert.deepEqual(JSON.parse(r('JSON.stringify(downhillProgress.slots)')),['spreadeagle','ollie',null,null]);
 r('pm('+m+')');assert.equal(r('downhillProgress.landings.ollie'),1);
 assert.equal(r('downhillProgress.landings.fullmoon||0'),0);assert.equal(r('downhillProgress.landings.mutegrab||0'),0);assert.equal(r("downhillProgress.learned.includes('fullmoon')"),false);
 r('pm('+m+')');assert.equal(r('downhillProgress.landings.ollie'),1);
 r("finishTerrainPark('leave')");
 const resume=JSON.parse(r("JSON.stringify(sent.findLast(m=>m.type==='sundance-maverick-park-resume'))"));assert.deepEqual(resume.slots,['spreadeagle','ollie',null,null]);
 // A completed ordinary run receipt can carry either type; locked data must not create a new learned entry.
 r("acceptDownhillProgress({slots:['spreadeagle','ollie',null,null],landings:{ollie:2,spreadeagle:3,fullmoon:99,mutegrab:99,indy:99},learned:['fullmoon','mutegrab','indy'],total:5,best:1});normalizeDownhillSlots();saveProgress()");
 assert.deepEqual(JSON.parse(r('JSON.stringify(downhillProgress.slots)')),['spreadeagle','ollie',null,null]);assert.equal(r('downhillProgress.landings.spreadeagle'),3);assert.equal(r('downhillProgress.landings.ollie'),2);
 assert.equal(r("downhillProgress.learned.some(k=>['fullmoon','mutegrab','indy'].includes(k))"),false);
 r("acceptDownhillProgress({slots:['fullmoon','ollie',null,null],landings:{spreadeagle:3,ollie:2}})");
 assert.deepEqual(JSON.parse(r('JSON.stringify(downhillProgress.slots)')),['spreadeagle','ollie',null,null]);r('saveProgress()');
 const reload=boot(host==='new-game.html'?'index.html':host).run;assert.deepEqual(JSON.parse(reload('JSON.stringify(downhillProgress.slots)')),['spreadeagle','ollie',null,null]);assert.equal(reload('downhillProgress.landings.spreadeagle'),3);
 console.log('PASS '+host+' cross-sport park gate, authenticated real scoring receipt and duplicate prevention, loadout resume, locked receipt rejection and save/reload');
}
