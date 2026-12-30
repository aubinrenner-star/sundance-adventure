const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

// Targeted state matrix. These are deliberate quest-order / legacy-shaped fixtures, not earned saves.
// Separate qa4-fresh-journey.cjs exercises real movement and earned progression.
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let {run:r,overlay}=boot(host);
 const reset=state=>r(`close();foundItems=${JSON.stringify(state.items||{})};bookState=${state.book};kidsCheck=${state.kids};rjState=${state.rj};rjDeparted=${state.rjDeparted};ollieChecked=${state.ollieChecked};ollieCompanion=false;ollieFirePending=false;ollieWormStage=0;coins=10;gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();enter('cafe',104,137);close()`);
 let gates=0,orders=0;
 for(const book of [0,1,2])for(const id of [false,true])for(const kids of [0,1,2])for(const rj of [0,1,2])for(const checked of [false,true]){
  reset({book,kids,rj,rjDeparted:rj===2,ollieChecked:checked,items:id?{aubinIdReturned:true}:{}});
  r('aubinTalk()');let eligible=book===2&&id&&kids===2&&rj===2&&checked;
  assert.equal(r('babyEligible()'),eligible,host+' bunny gate');
  assert.equal(r('crewGates.aubin()'),eligible,host+' ride gate');
  assert.equal(r("responses.some(q=>q.label==='Ride together')"),eligible,host+' visible gate');
  if(!eligible){assert.equal(r("babyAubinOffer()"),false);assert.equal(r("babyAccept('join')"),false);assert.equal(r("crewJoin('aubin')"),false)}
  gates++;
 }
 for(const kids of [0,1])for(const departed of [false,true])for(const evidence of ['talked','visible','both']){
  const items={aubinIdReturned:true,...(evidence!=='talked'?{ollieAtMom:true}:{})};
  reset({book:2,kids,rj:2,rjDeparted:departed,ollieChecked:evidence!=='visible',items});
  assert.equal(r('babyEligible()'),false);
  r('aubinTalk();responses.find(q=>q.label==="Talk")?.action();responses.find(q=>q.label==="Check in on the kids").action()');
  assert.equal(r('kidsCheck'),2);
  assert.equal(r('ollieChecked'),true);
  assert.equal(r('coins'),12);
  assert.equal(r('rjDeparted'),true);
  assert.doesNotMatch(r("dialogue.join(' ')"),/go (?:say hi to|check on) Ollie|Any sign of Ollie|find RJ|checked in with Ollie/i);
  assert.equal(r('babyEligible()'),true);assert.equal(r('crewGates.aubin()'),true);
  assert.ok(r("responses.some(q=>q.label==='Do a run with Aubin')"));
  r("close();aubinKidsReport()");assert.equal(r('coins'),12);
  // parent check-in does not manufacture other Ollie rewards or teaching completion.
  assert.equal(r('ollieWormStage'),0);
  assert.equal(r('babyProgress().done'),false);orders++;
 }
 // Visible Ollie when RJ is missing or found-but-unrescued must never be treated as missing.
 for(const rj of [0,1])for(const kids of [0,1]){
  reset({book:2,kids,rj,rjDeparted:false,ollieChecked:false,items:{aubinIdReturned:true,ollieAtMom:true}});
  r('aubinTalk();responses.find(q=>q.label==="Talk")?.action();responses.find(q=>q.label==="Check in on the kids").action()');
  assert.doesNotMatch(r("dialogue.join(' ')"),/go (?:say hi to|check on) Ollie|Any sign of Ollie|whether Ollie/i);
  assert.equal(r('babyEligible()'),false);assert.equal(r('coins'),10);
 }
 // Early IDs and optional card ownership never unlock invitation or force Gin.
 reset({book:0,kids:2,rj:2,rjDeparted:true,ollieChecked:true,items:{book:true,'aubin-id':true,aubinCardsGift:true}});
 r('aubinTalk()');r("responses.find(q=>q.label==='Talk')?.action()");assert.ok(r("responses.some(q=>q.label==='Return her book')"));assert.ok(!r("responses.some(q=>q.label==='Return her ID'||q.label==='Play Gin Rummy')"));
 // Retain the exact location of the optional lesson. Decline and genuine accepted outing.
 reset({book:2,kids:2,rj:2,rjDeparted:true,ollieChecked:true,items:{aubinIdReturned:true}});
 r("aubinTalk();responses.find(q=>q.label==='Ride together').action()");
 assert.match(r("dialogue.join(' ')"),/Can you teach me a bunny hop/);
 r("responses.find(q=>q.label==='Maybe later.').action();close()");assert.equal(r('babyProgress().accepted'),false);
 r("aubinTalk();responses.find(q=>q.label==='Ride together').action();close();enter('raySummit',212,152);close()");
 assert.equal(r('babyAubinOffer()'),false);assert.equal(r("babyAccept('join')"),false);
 r("enter('cafe',104,137);close();aubinTalk();responses.find(q=>q.label==='Talk')?.action();responses.find(q=>q.label==='Teach Aubin a bunny hop').action();responses.find(q=>q.label==='Let’s go to the Baby Park.').action();responses.find(q=>q.label==='Let’s go').action();close()");
 assert.equal(r('area'),'cafe');assert.equal(r('babySession'),null);assert.equal(r('babyProgress().accepted'),true);
 assert.equal(r("crewRoster().filter(x=>x==='aubin').length"),1);
 assert.equal(r("questMeta('Teach Aubin a Bunny Hop').icon"),'q-bunny');
 assert.match(r("itemIcon('q-bunny')"),/q-bunny.svg/);
 assert.ok(r("noticeHTML({title:'New Quest: Teach Aubin a Bunny Hop',detail:'',icon:'q-bunny'}).includes('q-bunny.svg')"));
 r('saveProgress();saveLocation()');r=boot(host==='new-game.html'?'index.html':host).run;
 assert.equal(r('babyProgress().accepted'),true);assert.equal(r("crewRoster().filter(x=>x==='aubin').length"),1);
 assert.equal(r('babyEligible()'),true);assert.equal(r('kidsCheck'),2);
 r("enter('cafe',104,137);close();aubinTalk()");assert.equal(r("responses.filter(q=>q.label==='Do a run with Aubin').length"),0);
 r("enter('handleTow',96,216);close()");
 assert.ok(!r("entities.some(e=>e.type==='handleTowLift')"));assert.ok(r("entities.some(e=>e.type==='handleTowGrab'&&String(e.name).toLowerCase()==='grab a handle')"));
 assert.equal(r('valid(45,212)'),true);
 console.log('PASS',host,gates,'gate combinations,',orders,'completed order combinations and no repeat reward; visible child branch, early item gate, decline/ordinary recruit/retry, Creekside acceptance, saved outing and icon, obsolete sign footprint.');
}
// Inspect actual names and sources (do not rename stable identifiers).
for(const path of ['index.html','new-game.html','sprite-repair-v14.html','assets/baby-park.js','downhill/game.js','pipeline/engine.js','terrain-park/park-engine.js','terrain-park/baby-park-engine.js','terrain-park/baby-park.js']){
 const s=fs.readFileSync('dist/'+path,'utf8');assert.match(s,/quadcork1800grab/);assert.match(s,/Quadruple Cork/);assert.doesNotMatch(s,/Cork Grab 1800|Cork 1800|1800 Cork Grab/i);
}
assert.ok(fs.existsSync('dist/assets/items/q-bunny.svg'));assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./assets/items/q-bunny.svg'));
console.log('PASS all nine naming surfaces retain stable id and use Quadruple Cork; bunny asset and cache entry exist.');
// Actual standalone Gin keyboard and host Replay message route. No native device audio/visual claim.
const startGinFrame=require('./gin-regression-helpers/frame.cjs');
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let {run:r}=boot(host);
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=10;bookState=2;foundItems.aubinGinWon=true;saveProgress();close();openReplayList();cursor=replayGames().findIndex(g=>g.id==='gin-rummy');select();let seen=[];replaySession.frame.contentDocument={documentElement:{dataset:{ginReady:'1'}}};replaySession.frame.contentWindow.postMessage=(m,o)=>seen.push(m)");
 assert.equal(r('screen'),'replay');
 const child=startGinFrame();
 const snapshot=()=>child.run('JSON.stringify({state,score,round,phase,selected,forbid,focus})');
 const send=k=>{
  r('setHeld("key",'+JSON.stringify(k)+');release("key")');
  const m=JSON.parse(r('JSON.stringify(seen.shift())'));
  assert.deepEqual(m,{type:'sundance-gin-key',key:k});child.key(m.key);
  while(child.messages.length){const type=child.messages.shift();r('handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'+JSON.stringify(type)+'}})')}
 };
 let before=snapshot(),progress=cache.get('sundance-v10-progress');
 send('b');assert.equal(child.run('confirmExit'),true);assert.equal(r('screen'),'replay');assert.equal(child.timers.size,0);
 send('a');assert.equal(child.run('confirmExit'),false);assert.equal(snapshot(),before);assert.equal(child.timers.size,1);assert.equal(r('screen'),'replay');
 child.advance();before=snapshot();
 send('b');send('b');assert.equal(child.run('confirmExit'),false);assert.equal(snapshot(),before);
 send('b');send('r');send('a');
 assert.equal(r('screen'),'replay-list');assert.equal(r('replaySession'),null);assert.equal(cache.get('sundance-v10-progress'),progress);assert.equal(r('coins'),10);
 console.log('PASS',host,'B prompts in replay, A/B cancellation preserves hand/score/AI clock, explicit confirmation returns only once with no rewards.');
}
const solo=startGinFrame(),before=solo.run('JSON.stringify({state,score,round,phase,selected,forbid})');
solo.input('Escape');assert.equal(solo.run('confirmExit'),true);solo.input('Escape');assert.equal(solo.run('confirmExit'),false);
assert.equal(solo.run('JSON.stringify({state,score,round,phase,selected,forbid})'),before);
console.log('PASS standalone Escape bound to confirmation and cancels without losing hand.');
