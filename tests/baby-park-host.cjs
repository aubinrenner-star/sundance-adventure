const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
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
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;enter('cafe',190,90);close()");
assert.equal(r('babyEligible()'),false);assert.equal(r("babyAccept('join')"),false);assert.equal(r('babyAubinOptions().length'),0);
r("bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;ollieChecked=true;delete foundItems.aubinGinWon;delete foundItems.aubinCardsGift;saveProgress()");
assert.equal(r('babyEligible()'),true);
for(const expr of ['bookState','foundItems.aubinIdReturned','kidsCheck','rjState','ollieChecked']){const old=r(expr);r(expr+'=false');assert.equal(r('babyEligible()'),false,expr);r(expr+'='+JSON.stringify(old))}
assert.equal(r("knownQuests().some(q=>q.title==='Beat Aubin at Gin Rummy')"),false);
function choose(label){const j=JSON.stringify(label);for(let i=0;i<20&&!r('responses.some(q=>q.label==='+j+')');i++)r('revealUntil=0;select()');assert.ok(r('responses.some(q=>q.label==='+j+')'),label);r('responses.find(q=>q.label==='+j+').action()')}
assert.equal(r('babyAubinOffer()'),true);assert.match(r('dialogue.join(" ")'),/pointers|Ollie/);choose('Maybe later.');assert.equal(r('babyProgress().accepted'),false);assert.equal(r("crewIds().includes('aubin')"),false);r('close()');
r("let acceptOldSet=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");assert.equal(r("babyAccept('join')"),false);r('localStorage.setItem=acceptOldSet;close()');assert.equal(r('babyProgress().accepted'),false);assert.equal(r("crewIds().includes('aubin')"),false);
assert.equal(r('babyAubinOffer()'),true);choose('I’ll take you to the Baby Park.');assert.match(r('dialogue.join(" ")'),/Baby Park/);choose('Let’s go');assert.equal(r("crewIds().includes('aubin')"),true);assert.equal(r("foundItems.aubinGinWon"),undefined);assert.equal(r("foundItems.aubinCardsGift"),undefined);assert.equal(r('babyProgress().accepted'),true);assert.equal(r("babyQuestRows()[0].status"),'Active');
r("close();enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sent=[];downhillSession.frame.contentWindow={postMessage:m=>sent.push(m)};");
r("let d=downhillSession, dm=(m)=>handleDownhillMessage({source:d.frame.contentWindow,origin:location.origin,data:m});dm({type:'sundance-run-ready'});dm({type:'sundance-run-start',runId:d.id});dm({type:'sundance-run-segment',runId:d.id,segmentId:'rollers'})");
assert.equal(r("sent.find(x=>x.type==='sundance-run-init').babyParkEnabled"),true);assert.equal(r("sent.find(x=>x.type==='sundance-run-init').crew.includes('aubin')"),true);
r("dm({type:'sundance-baby-park',runId:'wrong',segmentId:'rollers'})");assert.equal(r('d.babyOffered'),undefined);
r("dm({type:'sundance-baby-park',runId:d.id,segmentId:'rollers'})");assert.equal(r('d.paused'),true);assert.ok(r("responses.some(x=>x.label==='Continue Rollers')"));
r("responses.find(x=>x.label==='Enter Baby Park').action()");assert.equal(r('babyProgress().found'),true);
r("responses.find(x=>x.label==='Watch Aubin').action()");
assert.equal(r('screen'),'baby-park');assert.equal(r('babySession.lesson'),true);
r("let bs=babySession;bs.frame.contentWindow={postMessage:m=>sent.push(m)};let bm=(m)=>handleBabyMessage({source:bs.frame.contentWindow,origin:location.origin,data:m});bm({type:'sundance-baby-ready'})");
assert.ok(r("sent.find(x=>x.type==='sundance-baby-init').slots.includes('quadcork1800grab')"));
const slots=r("JSON.stringify(downhillProgress.slots)"),coins=r('coins'),brett=r("JSON.stringify(brettQuest)");
r("bm({type:'sundance-baby-line-start',runId:bs.id,lineRunId:1});var receipt={type:'sundance-baby-complete',runId:bs.id,lineRunId:1,result:{difficulty:'board',health:5,total:1200,passes:2,clean:2,coins:0,tricks:{quadcork1800grab:1,laidoutwildcat:1},cleanMoves:[{id:'quadcork1800grab',featureId:2},{id:'laidoutwildcat',featureId:3}]}}");
r("let oldSave=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};bm(receipt);localStorage.setItem=oldSave");assert.equal(r('babyProgress().done'),false);assert.equal(r("downhillProgress.learned.includes('quadcork1800grab')"),false);
r("bm(receipt)");assert.equal(r('babyProgress().done'),true);assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));assert.equal(r("JSON.stringify(downhillProgress.slots)"),slots);assert.equal(r('coins'),coins);assert.equal(r("JSON.stringify(brettQuest)"),brett);
r("bm(receipt);bm({type:'sundance-baby-exit',runId:bs.id,reason:'continue'})");assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.paused'),false);assert.equal(r('babySession'),null);
r("leaveDownhill();close();enter('cafe',190,90);close();normalizeDownhillSlots();saveProgress()");assert.ok(r("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));
assert.equal(r("babyAubinOptions().some(x=>x.label==='Practice Baby Park')"),true);
assert.equal(r("startBabyPark(null,false)"),true);assert.equal(r('babySession.lesson'),false);r("finishBabyPark('leave')");assert.equal(r('area'),'cafe');assert.equal(r('coins'),coins);
const reload=boot().run;assert.equal(reload('babyProgress().done'),true);assert.ok(reload("downhillProgress.learned.includes('quadcork1800grab')&&downhillProgress.learned.includes('laidoutwildcat')"));
console.log('PASS exact eligibility without Gin or gift cards, optional accept/find, authenticated Rollers host, two lesson slots, transactional save rollback, no coins or Brett state changes, continue and practice replay, persistent learned IDs');
