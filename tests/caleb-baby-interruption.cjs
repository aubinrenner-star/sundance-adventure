const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null,pathname=path){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+pathname,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

function initialize(r){
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;enter('cafe',190,90);close();saveGear();saveProgress()");
 assert.equal(r("babyAccept('join')"),true);
 r("close();saveProgress()");
}
function enterLesson(r){
 r("enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);var d=downhillSession;var sent=[];d.frame.contentWindow={postMessage:m=>sent.push(m)};var dm=m=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'});dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers',gate:true});responses.find(q=>q.label==='Show her a bunny hop').action();var bs=babySession;bs.frame.contentWindow={postMessage:m=>sent.push(m)};var bm=m=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'});");
 assert.ok(r("babySession.lesson&&babySession.run===d"));
}
for(const path of ['index.html','new-game.html','sprite-repair-v14.html']) for(const interruption of ['leave','reload']) {
 cache.clear();let r=boot(path).run;initialize(r); const initialCoins=r('coins');
 enterLesson(r);
 assert.equal(r("downhillProgress.learned.includes('quadcork1800grab')"),false);
 assert.equal(r("downhillProgress.learned.includes('fullmoon')"),false);
 assert.equal(r("bm({type:'sundance-baby-lesson-step',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1,clean:true})"),false);
 r("bm({type:'sundance-baby-lesson-attempt',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1});bm({type:'sundance-baby-lesson-step',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1,clean:true})");
 assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')"));assert.equal(r("babyProgress().done"),false);
 if(interruption==='leave'){
  r("bm({type:'sundance-baby-exit',runId:bs.id,reason:'leave'});");
  assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.paused'),false);assert.equal(r('babySession'),null);
  r("leaveDownhill();close()");
 } 
 r=boot(path==='new-game.html'?'index.html':path).run;
 assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&!downhillProgress.learned.includes('laidoutwildcat')"));
 assert.equal(r('babyProgress().done'),false);assert.equal(r('coins'),initialCoins);
 assert.ok(r("crewIds().includes('aubin')"));
 enterLesson(r);
 assert.deepEqual(JSON.parse(r("JSON.stringify(sent.find(x=>x.type==='sundance-baby-init').lessonClean)")),['quadcork1800grab']);
 assert.ok(r("sent.find(x=>x.type==='sundance-baby-init').learned.includes('quadcork1800grab')"));
 assert.equal(r("bm({type:'sundance-baby-lesson-attempt',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1})"),false);
 assert.equal(r("bm({type:'sundance-baby-lesson-attempt',runId:bs.id,move:'laidoutwildcat',feature:3,attempt:1})"),true);
 assert.equal(r("bm({type:'sundance-baby-lesson-step',runId:bs.id,move:'laidoutwildcat',feature:3,attempt:1,clean:true})"),true);
 assert.equal(r('babyProgress().done'),true);
 assert.equal(r("bm({type:'sundance-baby-lesson-step',runId:bs.id,move:'laidoutwildcat',feature:3,attempt:1,clean:true})"),false);
 r("bm({type:'sundance-baby-moon-choice',runId:bs.id,accept:false});bm({type:'sundance-baby-exit',runId:bs.id,reason:'continue'});");
 assert.equal(r('screen'),'downhill');assert.equal(r('coins'),initialCoins);
 r=boot(path==='new-game.html'?'index.html':path).run;assert.equal(r("downhillProgress.learned.filter(x=>x==='quadcork1800grab').length"),1);assert.equal(r("downhillProgress.learned.filter(x=>x==='laidoutwildcat').length"),1);assert.equal(r('coins'),initialCoins);assert.equal(r("downhillProgress.learned.includes('fullmoon')"),false);
 console.log('PASS '+path+' partial lesson then '+interruption+'/restart, return to original Rollers, second-only lesson, duplicate rejection, permanent completion and unchanged coins');
}
// Recovery for older interrupted saves where the learned list had already lost
// a legitimately saved trick, without granting a trick on unaccepted state.
cache.clear();
let legacy=boot().run;initialize(legacy);enterLesson(legacy);
legacy("bm({type:'sundance-baby-lesson-attempt',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1});bm({type:'sundance-baby-lesson-step',runId:bs.id,move:'quadcork1800grab',feature:2,attempt:1,clean:true})");
legacy("downhillProgress.learned=downhillProgress.learned.filter(x=>x!=='quadcork1800grab');saveProgress()"); // model the pre-fix normalization loss, not an earned-state injection
legacy=boot().run;
assert.ok(legacy("downhillProgress.learned.includes('quadcork1800grab')"));
assert.equal(legacy("downhillProgress.learned.includes('laidoutwildcat')||downhillProgress.learned.includes('fullmoon')"),false);
legacy("foundItems.babyPark.accepted=false;normalizeDownhillSlots()");
assert.equal(legacy("downhillProgress.learned.includes('quadcork1800grab')"),false);
console.log('PASS legacy normalization loss restored only from accepted clean receipt; unaccepted state and Full Moon remain locked');
