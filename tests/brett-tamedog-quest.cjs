const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000,failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
const enterOffer=()=>r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=10;equipped.board=true;equipped.bindings=true;equipped.boots=true;k2Noticed=true;saveGear();enter('bearclawDeck',103,117);brettTalk()");
function pages(){for(let i=0;i<10&&r('screen')==='dialog';i++)r('select()')}
enterOffer();assert.equal(r('dialogue[0]'),'Hey, Diva!');pages();assert.equal(r('screen'),'choice');r('cursor=1;select()');assert.equal(r('brettQuest.phase'),'unoffered');assert.equal(r('downhillProgress.learned.includes("tamedog")'),false);
r('brettTalk()');pages();r('cursor=0;select()');assert.match(r('dialogue[0]'),/beer is on me, babe/);r('select()');assert.equal(r('dialogue[0]'),'But if you eat it, queen…');assert.equal(r('screen'),'dialog');r('select()');assert.equal(r('dialogue[0]'),'You owe me a beer.');assert.equal(r('screen'),'dialog');r('select()');assert.equal(r('dialogue[0]'),'You’re taking one of my lessons.');assert.equal(r('screen'),'choice');r('cursor=0;select()');assert.equal(r('brettQuest.phase'),'active');assert.equal(r('downhillProgress.learned.includes("tamedog")'),false);assert.equal(r('knownQuests().find(q=>q.giver==="Brett").status'),'Active');assert.equal(r('dialogue[0]'),'I’ll meet you at the Terrain Park.');assert.equal(r('brettQuest.deckDeparturePending'),true);assert.equal(r("brettWorldEntities(entities).some(e=>e.type==='brett')"),true);pages();assert.equal(r("brettWorldEntities(entities).some(e=>e.type==='brett')"),true);
r("enter('jakesUpper',180,120);enterTerrainPark()");
assert.equal(r('area'),'terrainParkBase');assert.ok(r('scenes.terrainParkBase.entities.some(e=>e.type==="terrainParkStart")'));assert.ok(r('brettWorldEntities(entities).some(e=>e.type==="brett")'));
function launchPark(){if(!r("parkSession"))r("brettStartPractice()");let f=frames.at(-1);p.msg('handleParkMessage',f,{type:'sundance-park-ready'});const init=events.at(-1).m;assert.equal(init.type,'sundance-park-init');assert.ok(init.learned.includes('tamedog'));if(r('brettQuest.phase')==='active')assert.equal(init.slots[0],'tamedog','the challenge trick is ready to use');return {f,id:init.runId}}
function line(d,i,difficulty,perfect,featureId,opts={}){p.msg('handleParkMessage',d.f,{type:'sundance-park-complete',runId:d.id,lineRunId:i,result:{difficulty,perfectTamedog:perfect,featureId,total:100,health:5,coins:0,tricks:{tamedog:perfect?1:0},...opts}})}
let d=launchPark();let m={type:'sundance-park-complete',runId:d.id,lineRunId:1,result:{difficulty:'green',perfectTamedog:true,featureId:1,total:100,health:5,coins:0}};
p.msg('handleParkMessage',{contentWindow:{}},m);p.msg('handleParkMessage',d.f,m,'https://wrong.example');assert.equal(r('brettQuest.wins.length'),0);
line(d,1,'green',false,null);assert.equal(r('brettQuest.wins.length'),0);assert.equal(r('coins'),11);
line(d,2,'green',true,0);assert.equal(r('brettQuest.wins.length'),0,'box cannot qualify');
line(d,3,'green',true,1);assert.ok(r("[activeNotice,...notices].some(n=>n?.title==='Perfect Tame Dog!'&&n.icon==='star'&&n.detail.includes('Easy ✓'))"));line(d,3,'blue',true,1);assert.equal(r('brettQuest.wins.join(",")'),'green','replayed result rejected');
line(d,4,'blue',true,1);assert.equal(r('brettQuest.phase'),'active');assert.equal(r('downhillProgress.learned.includes("tamedog")'),false);line(d,5,'black',true,6);assert.equal(r('brettQuest.phase'),'return');assert.equal(r('downhillProgress.learned.includes("tamedog")'),true);assert.equal(r('coins'),13);assert.equal(r('downhillProgress.landings.tamedog'),4);assert.equal(r('downhillProgress.total'),4);
p.msg('handleParkMessage',d.f,{type:'sundance-park-exit',runId:d.id,reason:'continue',health:5});assert.equal(r('area'),'terrainParkBase');assert.equal(r('screen'),'world');assert.equal(r('player.y'),103);
r('brettTalk()');pages();assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(x=>x.label))')),['Creekside','Bearclaw Cabin','Owl Bar','Maybe later.']);
const beforeWin=JSON.parse(cache.get('sundance-v10-progress'));
for(const [i,venue,where] of [[0,'creekside','cafe'],[1,'bearclaw','bearclawInterior'],[2,'owl','owlInterior']]){
 cache.set('sundance-v10-progress',JSON.stringify(beforeWin));p=boot();r=p.run;r("enter('terrainParkBase',96,103);brettTalk()");pages();r('cursor='+i+';select()');assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r('brettQuest.venue'),venue);pages();
 r("enter('schoolApproach',306,119)");assert.ok(r('brettWorldEntities(entities).some(e=>e.type==="brett")'));assert.equal(r('finishBrettBeer()'),false);
 p=boot();r=p.run;assert.equal(r('brettQuest.venue'),venue);r("enter("+JSON.stringify(where)+",128,128)");assert.ok(r('brettWorldEntities(entities).some(e=>e.type==="brett")'));assert.equal(r('finishBrettBeer()'),true);assert.equal(r('food.beer'),venue==='owl'?undefined:1);assert.equal(r('brettQuest.phase'),'complete');assert.equal(r('finishBrettBeer()'),false);assert.equal(r('coins'),13);
}
console.log('PASS actual Maverick menu and arena, one sentence per page, explicit unlock, three completed perfect park lines, separate records, authenticated messages/dedup, all three saved celebration destinations and one beer reward only');
cache.clear();p=boot();r=p.run;enterOffer();pages();r('select()');pages();r('select()');pages();r('enterTerrainPark()');d=launchPark();p.msg('handleParkMessage',d.f,{type:'sundance-park-exit',runId:d.id,reason:'leave',health:5});assert.equal(r('player.y'),36);assert.equal(r('brettQuest.phase'),'active');
r('brettTalk()');pages();r('cursor=0;select()');assert.ok(r('parkSession'));d={f:frames.at(-1),id:r('parkSession.id')};p.msg('handleParkMessage',d.f,{type:'sundance-park-ready'});p.msg('handleParkMessage',d.f,{type:'sundance-park-exit',runId:d.id,reason:'leave',health:5});r('brettTalk()');pages();r('cursor=1;select()');assert.equal(r('brettQuest.phase'),'lesson');assert.equal(r('finishBrettBeer()'),false);pages();
r("enter('schoolApproach',306,119);brettTalk()");pages();r('select()');assert.ok(r('activeLesson.brettTraining'));assert.equal(r('activeLesson.n'),2);
for(let i=0;i<100;i++){now+=20;r('tick('+now+')')}assert.equal(r('area'),'bunnyLesson');r('setHeld("test","l");release("test")');let initialCoins=r('coins');let guard=0;while(r('brettQuest.phase')==='lesson'&&guard++<3500){now+=20;r('tick('+now+')')};assert.equal(r('brettQuest.phase'),'lessonDone','actual group lesson must finish');assert.equal(r('coins'),initialCoins);assert.equal(r('lessonCount'),0);for(let i=0;i<100;i++){now+=20;r('tick('+now+')')}assert.equal(r('area'),'schoolApproach');pages();
r("enter('terrainParkBase',96,103);brettTalk()");assert.equal(r('brettQuest.phase'),'oweBeer');pages();assert.equal(r('finishBrettBeer()'),false);r("enter('bearclawInterior',128,128);coins=4");assert.equal(r('finishBrettBeer()'),false);assert.equal(r('coins'),4);r('coins=10');assert.equal(r('finishBrettBeer()'),true);assert.equal(r('coins'),5);assert.equal(r('food.beer'),undefined);assert.equal(r('finishBrettBeer()'),false);assert.equal(r('brettQuest.phase'),'complete');
r('close();openNamedSaves();saveNamedSlot("Brett-concede")');p=boot();r=p.run;assert.equal(r('brettQuest.phase'),'complete');assert.equal(r('brettQuest.outcome'),'concede');assert.equal(r('coins'),5);
console.log('PASS retry or concede, true completed group lesson (not instructor pay), return to Brett, Bearclaw location-only beer purchase, insufficient funds, no pre-bought Bag beer shortcut, one-time completion and named save');

// Actual authenticated parent gate: no map teleport, explicit supervised practice and same-frame resume.
cache.clear();p=boot();r=p.run;enterOffer();pages();r('select()');pages();r('select()');pages();
for(const accept of [false,true]){
 r("enter('jakesUpper',180,120);launchDownhill('','maverick')");const downhillFrame=frames.at(-1);const id=r('downhillSession.id');
 p.msg('handleDownhillMessage',downhillFrame,{type:'sundance-run-ready'});assert.equal(events.at(-1).m.brettAtPark,true);p.msg('handleDownhillMessage',downhillFrame,{type:'sundance-run-start',runId:id});
 p.msg('handleDownhillMessage',downhillFrame,{type:'sundance-maverick-park',runId:id,segmentId:'rollers',gate:true});assert.equal(r('downhillSession.parkOffered'),undefined);
 p.msg('handleDownhillMessage',downhillFrame,{type:'sundance-maverick-park',runId:id,segmentId:'maverick-upper'});assert.equal(r('downhillSession.parkOffered'),undefined);
 p.msg('handleDownhillMessage',downhillFrame,{type:'sundance-maverick-park',runId:id,segmentId:'maverick-upper',gate:true});assert.equal(r('downhillSession.paused'),true);assert.equal(downhillFrame.hidden,false);assert.equal(r('dialogue[0]'),'Land a perfect Tame Dog on easy, medium, and hard.');assert.equal(r('area'),'jakesUpper');assert.equal(r('parkSession'),null);
 if(!accept){r('back()');assert.equal(r('screen'),'downhill');assert.equal(downhillFrame.hidden,false);assert.equal(events.at(-1).m.type,'sundance-maverick-park-resume');}
 else{
  r('cursor=0;select()');assert.equal(r('screen'),'terrain-park');assert.equal(r('area'),'jakesUpper');assert.equal(r('parkSession.practice'),true);assert.equal(r('downhillSession.parkSuspended'),true);
  d=launchPark();line(d,1,'green',true,1);assert.equal(r('brettQuest.wins.join(",")'),'green');
  p.msg('handleParkMessage',d.f,{type:'sundance-park-exit',runId:d.id,reason:'continue',health:5});assert.equal(r('area'),'jakesUpper');assert.equal(r('downhillSession.parkSuspended'),true);assert.equal(downhillFrame.hidden,false);pages();assert.ok(r("responses.some(q=>q.label==='Continue Maverick')"));r("responses.find(q=>q.label==='Continue Maverick').action()");
  assert.equal(events.at(-1).m.landings.tamedog,1);assert.equal(events.at(-1).m.tamedogEarned,false);assert.equal(events.at(-1).m.type,'sundance-maverick-park-resume');assert.equal(downhillFrame.hidden,false);assert.equal(r('screen'),'downhill');
 }
 assert.equal(r('downhillSession.id'),id);assert.equal(r('downhillSession.paused'),false);r('detachDownhill()');
}
console.log('PASS authenticated gate, visible Brett dialogue, no hub teleport, supervised practice and same-frame resume with mastery');
// Trick log shows one sorted list; all unlearned names and points remain hidden.
r("downhillProgress.learned=['ollie','tamedog'];downhillProgress.slots=['ollie','tamedog',null,null];openMenu();cursor=mainItems.indexOf('Trick Log');select()");
assert.equal(r('screen'),'tricks');assert.equal(r('count()'),18);assert.match(r('trickLogHTML()'),/Learned 2/);assert.match(r('trickLogHTML()'),/Locked 16/);assert.ok(r("trickLogHTML().indexOf('Tame Dog')<trickLogHTML().indexOf('Ollie')"));assert.doesNotMatch(r('trickLogHTML()'),/Nose Press|Full Moon|Quadruple Cork/);
r("change('d')");assert.equal(r('cursor'),1);r("change('d')");assert.match(r('trickLogHTML()'),/Keep exploring to unlock more tricks/);r("change('r')");assert.equal(r('cursor'),2);
r("back();cursor=mainItems.indexOf('Trick Log');select()");assert.equal(r('cursor'),0);
r("downhillProgress.learned=[]");assert.equal(r('count()'),18);assert.match(r('trickLogHTML()'),/Learned 0/);assert.doesNotMatch(r('trickLogHTML()'),/Ollie|Tame Dog/);
console.log('PASS one sorted Trick Log with generic locked placeholders, no secret spoilers, D-pad and fresh default selection.');
// Explicit advanced legacy Brett phase must not disappear from the active quest list.
for(const phase of ['celebrate','lessonDone','oweBeer']){
 cache.set('sundance-v10-progress',JSON.stringify({brettQuest:{phase,venue:'bearclaw'}}));
 p=boot();r=p.run;assert.equal(r('brettQuest.phase'),phase);assert.equal(r('knownQuests().find(x=>x.giver==="Brett").status'),'Active');r('questView=0');assert.ok(r('groupedQuests().some(x=>x.giver==="Brett")'));
}
cache.clear();p=boot();r=p.run;enterOffer();pages();assert.match(r('responses[0].label'),/Tell me the challenge/);r('select()');pages();assert.equal(r('brettQuest.phase'),'unoffered');assert.match(r('responses[0].label'),/Accept challenge/);r('select()');r('questView=0');assert.ok(r('groupedQuests().some(x=>x.giver==="Brett")'));p=boot();r=p.run;assert.ok(r('groupedQuests().some(x=>x.giver==="Brett")'));
console.log('PASS Brett explicit accept wording, persisted active quest after reload, and old advanced-phase migration.');

// Accepted deck encounter lingers only until a real scene transition; reload on deck keeps it.
cache.clear();p=boot();r=p.run;enterOffer();pages();r('select()');pages();r('select()');assert.equal(r('dialogue[0]'),'I’ll meet you at the Terrain Park.');pages();r('saveLocation()');
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'bearclawDeck');assert.equal(r('brettQuest.deckDeparturePending'),true);assert.ok(r("brettWorldEntities(entities).some(e=>e.type==='brett')"));assert.equal(r('acceptBrettChallenge()'),false);
r("enter('bearclawInterior',128,128)");assert.equal(r('brettQuest.deckDeparturePending'),false);r("enter('bearclawDeck',103,117)");assert.equal(r("brettWorldEntities(entities).some(e=>e.type==='brett')"),false);r("enter('terrainParkBase',96,103);brettTalk()");assert.equal(r('dialogue[0]'),'Land a perfect Tame Dog on easy, medium, and hard.');
cache.set('sundance-v10-progress',JSON.stringify({brettQuest:{version:2,phase:'active',wins:[]}}));p=boot();r=p.run;r("enter('bearclawDeck',103,117)");assert.equal(r("brettWorldEntities(entities).some(e=>e.type==='brett')"),false);r("enter('terrainParkBase',96,103)");assert.ok(r("brettWorldEntities(entities).some(e=>e.type==='brett')"));console.log('PASS Brett deck linger, same-deck reload, actual leave, no duplicate acceptance and legacy active saves park-only.');
// Legacy premature unlock/normal or Pipeline landings are not proof of the challenge.
for(const phase of ['active','lesson','lessonDone','oweBeer','complete']){
 cache.set('sundance-v10-progress',JSON.stringify({brettQuest:{version:2,phase,wins:['green','blue'],outcome:phase==='active'?null:'concede'},downhillProgress:{version:8,learned:['ollie','tamedog'],slots:['tamedog','ollie',null,null],landings:{tamedog:32}}}));
 p=boot();r=p.run;assert.equal(r("downhillProgress.learned.includes('tamedog')"),false);assert.equal(r("downhillProgress.slots.includes('tamedog')"),false);
}
for(const q of [{version:2,phase:'return',wins:['green','blue','black']},{version:2,phase:'complete',outcome:'win',wins:[]}]){
 cache.set('sundance-v10-progress',JSON.stringify({brettQuest:q}));p=boot();r=p.run;assert.equal(r("downhillProgress.learned.includes('tamedog')"),true);
}
cache.clear();p=boot();r=p.run;enterOffer();pages();r('select()');pages();r('select()');pages();
r("enter('jakesUpper',180,120);launchDownhill('','maverick')");let f=frames.at(-1);p.msg('handleDownhillMessage',f,{type:'sundance-run-ready'});let init=events.at(-1).m;assert.equal(init.tamedogLocked,true);assert.ok(!init.progress.learned.includes('tamedog'));assert.ok(!init.progress.slots.includes('tamedog'));r('detachDownhill()');
r("enter('terrainParkBase',96,36)");d=launchPark();line(d,1,'green',true,1);line(d,2,'blue',true,1);assert.equal(r("downhillProgress.learned.includes('tamedog')"),false);failProgress=true;line(d,3,'black',true,1);failProgress=false;assert.equal(r("downhillProgress.learned.includes('tamedog')"),false);assert.equal(r('brettQuest.wins.length'),2);line(d,3,'black',true,1);assert.equal(r("downhillProgress.learned.includes('tamedog')"),true);assert.equal(r('downhillProgress.slots.length'),4);assert.equal(r('brettQuest.phase'),'return');p=boot();r=p.run;assert.equal(r("downhillProgress.learned.includes('tamedog')"),true);
console.log('PASS supervised practice only, global learned/slot lock in ordinary downhill before three wins, legacy migration, final win rollback, verified unlock/reload.');

// Complete all three at the in-run gate and choose a beer destination without leaving the original session.
cache.clear();p=boot();r=p.run;enterOffer();pages();r('select()');pages();r('select()');pages();
r("enter('jakesUpper',180,120);launchDownhill('','maverick')");let gateFrame=frames.at(-1),gateId=r('downhillSession.id');p.msg('handleDownhillMessage',gateFrame,{type:'sundance-run-ready'});p.msg('handleDownhillMessage',gateFrame,{type:'sundance-run-start',runId:gateId});p.msg('handleDownhillMessage',gateFrame,{type:'sundance-maverick-park',runId:gateId,segmentId:'maverick-upper',gate:true});
assert.equal(r('parkSession'),null);r('select()');d=launchPark();for(const [i,grade] of ['green','blue','black'].entries())line(d,i+1,grade,true,1);
assert.equal(r('brettQuest.phase'),'return');p.msg('handleParkMessage',d.f,{type:'sundance-park-exit',runId:d.id,reason:'leave',health:5});assert.equal(r('area'),'jakesUpper');assert.equal(gateFrame.hidden,false);pages();assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['Creekside','Bearclaw Cabin','Owl Bar','Maybe later.']);r('cursor=1;select()');pages();assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r('brettQuest.venue'),'bearclaw');assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.id'),gateId);assert.equal(events.at(-1).m.tamedogEarned,true);assert.equal(events.at(-1).m.companionBrett,true);r('detachDownhill()');
console.log('PASS three verified lines at gate, success dialogue, chosen venue and earned Tame Dog/Brett follow resume without terrainParkBase.');

// Old detached park saves are migrated on load and never drop the saved challenge tally.
for(const [phase,y,expected] of [['active',103,'jakesUpper'],['return',103,'jakesUpper'],['lessonDone',103,'jakesUpper'],['unoffered',36,'jakesUpper'],['complete',103,'jakesLower'],['lesson',103,'jakesLower']]){
 cache.set('sundance-v10-progress',JSON.stringify({brettQuest:{version:2,phase,wins:['green','blue'],attempted:true},coins:17}));cache.set('sundance-v10-location',JSON.stringify({area:'terrainParkBase',x:96,y,facing:'d'}));p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),expected);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('brettQuest.wins.join(",")'),'green,blue');assert.equal(r('coins'),17);assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,expected);if(expected==='jakesUpper')assert.equal(r('nearest()?.route'),'maverick');
}
// Explicitly verify each short penalty beat, then only the concise reply labels on the fourth.
r("brettQuest.phase='active';brettQuest.attempted=true;enter('terrainParkBase',96,103);brettTalk()");
for(const text of ['Oop.','Gravity wins.','Ready to buy me a beer?','And take my lesson?']){assert.equal(r('dialogue[0]'),text);assert.equal(r('screen'),'dialog');r('select()')}
assert.equal(r('dialogue[0]'),'Or are you going again?');assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(x=>x.label))')),['No, I’m going again.','I’ll buy the beer.','Maybe later.']);r('cursor=1;select()');assert.equal(r('brettQuest.phase'),'lesson');
console.log('PASS old park tile save migrations, preserved saved line tally/coins, safe Maverick entrance and exact four-beat Brett retry/concede.');

// Build204: paying after the concession makes a later voluntary lesson available,
// without manufacturing park wins or weakening supervised-practice restrictions.
cache.set('sundance-v10-progress',JSON.stringify({brettQuest:{version:2,phase:'complete',outcome:'concede',venue:'bearclaw',wins:['green']},coins:5}));
p=boot();r=p.run;r("enter('bearclawInterior',128,142);brettTalk()");pages();
assert.equal(r('screen'),'choice');assert.equal(r('brettBeerTeachEligible()'),true);assert.equal(r('downhillProgress.learned.includes("tamedog")'),false);
r('cursor=1;select()');assert.equal(r('brettBeerTeachEligible()'),true);assert.equal(r('coins'),5);
r('brettTalk()');pages();r('select()');failProgress=true;r('select()');failProgress=false;assert.equal(r('brettBeerTeachEligible()'),true);assert.equal(r('downhillProgress.learned.includes("tamedog")'),false);
r('close();brettTalk()');pages();r('select();select()');assert.equal(r('brettTamedogEarned()'),true);assert.equal(r('downhillProgress.learned.includes("tamedog")'),true);assert.equal(r('brettQuest.wins.length'),1);assert.equal(r('coins'),5);
assert.equal(r('learnBrettAfterBeer()'),false);
p=boot();r=p.run;assert.equal(r('brettTamedogEarned()'),true);assert.equal(r('downhillProgress.learned.includes("tamedog")'),true);assert.equal(r('brettBeerTeachEligible()'),false);
r("enter('jakesUpper',180,120);launchDownhill('','maverick')");let taughtFrame=frames.at(-1);p.msg('handleDownhillMessage',taughtFrame,{type:'sundance-run-ready'});assert.equal(events.at(-1).m.tamedogLocked,false);assert.ok(events.at(-1).m.progress.learned.includes('tamedog'));r('detachDownhill()');
for(const q of [{version:2,phase:'active',outcome:'concede',taughtAfterBeer:true},{version:2,phase:'oweBeer',outcome:'concede',taughtAfterBeer:true},{version:2,phase:'complete',outcome:null,taughtAfterBeer:true}]){
 cache.set('sundance-v10-progress',JSON.stringify({brettQuest:q}));p=boot();r=p.run;r("enter('bearclawDeck',103,117)");assert.equal(r('learnBrettAfterBeer()'),false);assert.equal(r('brettTamedogEarned()'),false);
}
console.log('PASS post-beer Brett offer, decline, retry, unearned guard, save rollback, persisted unlock and downhill bridge');
