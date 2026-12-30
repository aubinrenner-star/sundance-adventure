const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


let p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('ticketApproach',64,350);close();openMenu()");
assert.equal(r('screen'),'menu');assert.equal(r("mainItems.includes('Replay Minigames')"),false);assert.equal(r('replayGames().length'),0);
r('openReplayList()');assert.match(r('replayListHTML()'),/Complete quests/);
assert.equal(r("startReplay('rental-sort')"),false);
r("calebShift=2;ollieWormStage=3;robTailgateState=2;foundItems.aubinCardsGift=true;kaseyQuest={stage:1};kelsieQuest.stage=1;brettQuest.phase='active'");
assert.equal(r('replayGames().length'),0);
r("calebShift=3;ollieWormStage=4;rjState=2;robTailgateState=3;foundItems.aubinGinWon=true;kaseyQuest={stage:2};kelsieQuest.stage=4;camTripCompleted=true;brettQuest.phase='complete';runMarks.pipeline=true;runMarks.wonderboy=true;nachoRecord.best=30;foundItems.tomReplay=true;foundItems.ollieShadowStage=4;foundItems.liftOps={stage:2,lift:'rays'};saveProgress()");
const ids=JSON.parse(r('JSON.stringify(replayGames().map(g=>g.id))'));assert.equal(ids.length,18);
r("close();openMenu();cursor=mainItems.indexOf('Replay Minigames');select()");assert.equal(r('screen'),'replay-list');
const progress=cache.get('sundance-v10-progress'),position=r('JSON.stringify([area,player.x,player.y,coins,health])');
for(const id of ids){
 assert.ok(fs.existsSync('dist/'+id+'/index.html'),id);
 r("openReplayList();cursor=replayGames().findIndex(g=>g.id==="+JSON.stringify(id)+");select()");
 assert.equal(r('screen'),'replay');assert.match(r('replaySession.frame.src'),new RegExp('^'+id+'/index.html'));
 for(let i=0;i<4;i++)p.frame();
 assert.equal(r('JSON.stringify([area,player.x,player.y,coins,health])'),position);
 assert.equal(cache.get('sundance-v10-progress'),progress);
 assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'sundance-rental-complete',outcome:'complete',lines:8}})"),false);
 assert.equal(r("handleReplayMessage({origin:'https://not-game.local',source:replaySession.frame.contentWindow,data:{type:'sundance-gin-exit'}})"),false);
 if(id==='shadow-tag'){
  r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'shadowtag:ready'}})");
  assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'shadowtag:result',game:'shadow-tag',version:1,session:replaySession.shadowSession,status:'win',rounds:3,roundsWon:3}})"),true)
 }else if(id==='lift-operator'){
  assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'sundance-lift-operator-result',game:'lift-operator',version:1,session:replaySession.liftSession,status:'win',success:true,chairs:24,stars:24}})"),true)
 }else r('leaveReplay()');assert.equal(r('screen'),'replay-list');assert.equal(r('replaySession'),null);
 assert.equal(cache.get('sundance-v10-progress'),progress);
}
r("openReplayList();cursor=replayGames().findIndex(g=>g.id==='gin-rummy');select();handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'sundance-gin-exit'}})");assert.equal(r('screen'),'replay-list');
r('back()');assert.equal(r('screen'),'menu');assert.equal(r('mainItems[cursor]'),'Replay Minigames');
for(const id of ['boot-hill','rob-race-lab','pipeline','mandan-rhythm','snowcat-territory'])assert.match(fs.readFileSync('dist/'+id+'/index.html','utf8'),/!new URLSearchParams\(location.search\).has\("replay"\)/);
console.log('PASS 18 unlocked game routes, no early access, actual menu selection, all replay frames and return, frozen world/health/currency/quest save, ignored child completion, authenticated Gin exit, original controls retained.');
r("enter('rentals',100,135);calebShift=1;close();shopTalk()");assert.equal(r("responses.some(q=>q.label==='Sort rentals again')"),false);
r("calebShift=3;close();shopTalk()");assert.equal(r("responses.some(q=>q.label==='Sort rentals again')"),true);
const wallet=r('coins'),state=r('calebShift');r("responses.find(q=>q.label==='Sort rentals again').action()");
assert.equal(r("replaySession.id"),'rental-sort');r("handleReplayMessage({source:replaySession.frame.contentWindow,origin:location.origin,data:{type:'sundance-caleb-result',won:true}})");
assert.equal(r('calebShift'),state);assert.equal(r('coins'),wallet);
r('leaveReplay()');assert.equal(r('area'),'rentals');assert.equal(r('screen'),'choice');assert.equal(r("responses.some(q=>q.label==='Sort rentals again')"),true);
console.log('PASS rental counter offers replay only after shift completion, returns to counter, no repeat reward.');
// Validate the actual in-world menu choices, including preserving original actions.
const names=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));
const want=(label)=>{if(!names().includes(label)&&r("dialogue.topicHubView==='root'"))r("responses.find(q=>q.label==='Talk').action()");if(!names().includes(label)&&names().includes('Talk / replay'))r("responses.find(q=>q.label==='Talk / replay').action()");for(let i=0;i<15&&!names().includes(label)&&!names().length;i++)r('select()');assert.ok(names().includes(label),label+' missing: '+names())};
r("close();enter('handleTow',24,239);ollieWormStage=4;ollieCheckIn()");want('Replay Pizza / French Fries');
r("close();enter('cafe',120,140);foundItems.aubinCardsGift=true;foundItems.aubinGinWon=true;bookState=2;aubinTalk('topics')");want('Play Gin Rummy');
r("close();rjDeparted=true;rjState=2;talk({type:'rj-mom',name:'RJ',x:126,y:147},true)");want('Replay Dig RJ Out');
r("close();robQuestStage=3;robDeparted=true;robTailgateState=3;enter('ticketApproach',262,331);robTalk()");want('Replay Race Rob');
assert.equal(r("robWorldEntities([]).filter(e=>e.type==='rob-parking').length"),1);r("close();enter('raySummit',210,117)");assert.equal(r('robWorldEntities([]).length'),0,'Rob is home at his tailgate after the race');
// A migrated complete Tom save receives Indy before the crew menu. Follow the actual NPC dialogue, then replay from his real location.
r("close();enter('schoolApproach',352,112);tomQuest={stage:3,rode:true};delete foundItems.tomIndyTaught;talk({type:'tom',name:'Tom',x:361,y:112},true)");
assert.ok(!names().includes('Ride together'));want('Learn the trick');r("responses.find(q=>q.label==='Learn the trick').action()");for(let i=0;i<15&&r("screen==='dialog'");i++)r('select()');
assert.equal(r('foundItems.tomIndyTaught'),true);assert.ok(r("downhillProgress.learned.includes('indy')"));
r("talk({type:'tom',name:'Tom',x:361,y:112},true)");want('Replay Tom Goes First');
r("responses.find(q=>q.label==='Replay Tom Goes First').action()");assert.equal(r("replaySession.id"),'tom-goes-first');r("leaveReplay()");assert.equal(r('area'),'schoolApproach');

r("close();enter('schoolApproach',326,104);camTripState='none';camTripCompleted=true;camTrickTaught=true;camDitched=false;camMeetTalk()");want('Replay Mandan Hike');want('Replay Marmot Chase');
r("close();enter('bearclawDeck',103,117);brettQuest.phase='complete';brettTalk()");want('Replay Terrain Park');
r("close();enter('bearclawInterior',128,160);nachoRecord.best=30;bearclawTalk()");want('Replay Nacho Stack');
r("close();enter('flatheadLower',153,136);kaseyQuest={...freshKasey(),stage:2};foundItems.kaseyGifts=true;kaseyTalk()");want('Replay Ski Utah');
r("close();enter('jakesLower',264,193);kelsieQuest={stage:4,snow:['no-excuse','snow-stake'],groom:['no-excuse','snow-stake']};downhillProgress.learned=downhillProgress.learned.filter(k=>k!=='tripod');talk({type:'kelsie',name:'Kelsie',x:264,y:193},true)");
assert.equal(r("downhillProgress.learned.includes('tripod')"),false);r("downhillProgress.learned.push('tripod');foundItems.looseBootWon=true");
r("close();talk({type:'kelsie',name:'Kelsie',x:264,y:193},true)");want('Replay Snow Cannon');want('Replay Snowcat Grooming');want('Replay Carve Runner');
r("saveProgress()");const migratedTricks=boot().run;assert.ok(migratedTricks("downhillProgress.learned.includes('indy')&&downhillProgress.learned.includes('tripod')"));

r("close();enter('raySummit',212,152);mandanHikeMenu()");want('Replay Mandan Hike');
r("close();mountainTrail({route:'bishops-bowl'})");want('Replay Dig RJ Out');want('Replay Pipeline');want('Replay Avalanche Escape');want('Start downhill');
const place=r('JSON.stringify([area,player.x,player.y,coins,health])');
r("responses.find(q=>q.label==='Replay Pipeline').action()");assert.equal(r("replaySession.id"),'pipeline');r('leaveReplay()');assert.equal(r('JSON.stringify([area,player.x,player.y,coins,health])'),place);want('Start downhill');
for(const [key,label] of [['maverick','Replay Terrain Park'],['marmot-gulch','Replay Marmot Chase'],['amys-ridge','Replay Snow Cannon'],['bear-claw','Replay Snowcat Grooming'],['grizzly-bowl','Replay Ski Utah']]){r("close();mountainTrail({route:"+JSON.stringify(key)+"})");want(label)}
r("close();mountainTrail({route:'marmot-gulch'});responses.find(q=>q.label==='Replay Marmot Chase').action()");assert.equal(r('replaySession.id'),'boot-hill');r('leaveReplay()');want('Start downhill');
r("close();mountainTrail({route:'boot-hill'})");assert.ok(!names().includes('Replay Marmot Chase'));r("close();mountainTrail({route:'mandan'})");want('Replay Mandan Hike');assert.ok(!names().includes('Replay Marmot Chase'));
r("close();runMarks={};mountainTrail({route:'bishops-bowl'})");assert.ok(!names().includes('Replay Avalanche Escape'));assert.ok(!names().includes('Replay Pipeline'));
r("close();enter('schoolApproach',326,104)");
assert.equal(r("liftOpsOptions().some(q=>q.label==='Replay Lift Operator')"),true);
r("liftOpsOptions()[0].action()");assert.equal(r('replaySession.id'),'lift-operator');r('leaveReplay()');assert.equal(r('area'),'schoolApproach');
console.log('PASS original-location choices, direct trail replay restores entrance, locked routes remain locked, and completed lift replay from liftie.');

// Lift operator: authenticated 12-chair quest completion and bonus play, no duplicate reward.
cache.clear();p=boot();r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');coins=21;health=5;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('jakesLower',182,193);close()");
assert.equal(r("liftOpsGate('jakes')"),false);r("for(const id of LIFT_OPS_IDS)recordLiftRide(id)");assert.equal(r("liftOpsGate('jakes')"),true);r('responses[0].action()');assert.match(r('dialogue.join(" ")'),/report them/);assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(x=>x.label))')),["Give them a break.","Yeah, alright.","Not right now."]);assert.equal(r('knownQuests().some(q=>q.title==="Run the lift")'),false);
r("cursor=1;select();for(let i=0;i<8&&screen==='dialog';i++)select()");assert.equal(r('replaySession?.id'),'lift-operator');assert.equal(r('foundItems.liftOps.stage'),1);assert.match(r('replaySession.frame.src'),/liftSession=/);
const validResult="{type:'sundance-lift-operator-result',session:replaySession.liftSession,game:'lift-operator',version:1,status:'complete',success:true,chairs:12,stars:10}";
assert.equal(r("handleReplayMessage({origin:'https://wrong.example',source:replaySession.frame.contentWindow,data:"+validResult+"})"),false);
assert.equal(r("handleReplayMessage({origin:location.origin,source:{},data:"+validResult+"})"),false);
assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{..."+validResult+",chairs:6}})"),false);
r('leaveReplay()');assert.equal(r('foundItems.liftOps.stage'),1);assert.equal(r('replayGames().some(g=>g.id==="lift-operator")'),false);r('startLiftOps()');assert.equal(r('replaySession?.id'),'lift-operator');
assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:"+validResult+"})"),true);assert.equal(r('foundItems.liftOps.stage'),2);assert.equal(r('screen'),'replay');assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:"+validResult+"})"),false);
assert.equal(r("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{..."+validResult+",status:'win',chairs:37,stars:32}})"),true);assert.equal(r('replaySession'),null);assert.equal(r('coins'),21);assert.equal(r('area'),'jakesLower');assert.equal(r('replayGames().some(g=>g.id==="lift-operator")'),true);assert.equal(r("liftOpsGate('jakes')"),false);
const restored=boot();assert.equal(restored.run('foundItems.liftOps.stage'),2);assert.equal(restored.run('knownQuests().find(q=>q.title==="Run the lift").status'),'Completed');console.log('PASS authentic 12-chair completion, continued 37-chair shift, exact dialogue and unlock gate, quit/retry, rejected forged and six-chair results, persisted quest and isolated replay.');
// Focused 12-chair milestone verification for all synchronized hosts, including rollback.
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let fail=false;const game=boot(host,'',k=>fail&&k==='sundance-v10-progress'),s=game.run;
 s("gotReady=true;saveFlag('sundance-v10-ready');coins=21;enter('jakesLower',182,193);close();for(const id of LIFT_OPS_IDS)recordLiftRide(id);liftOpsGate('jakes');responses[0].action();responses[1].action();for(let i=0;i<8&&screen==='dialog';i++)select()");
 assert.equal(s("replaySession?.id"),'lift-operator',host);
 const msg=(status,chairs,stars)=>s("handleReplayMessage({origin:location.origin,source:replaySession.frame.contentWindow,data:{type:'sundance-lift-operator-result',game:'lift-operator',version:1,session:replaySession.liftSession,status:"+JSON.stringify(status)+",success:"+JSON.stringify(status!=='quit')+",chairs:"+chairs+",stars:"+stars+"}})");
 assert.equal(msg('win',0,0),false);assert.equal(msg('complete',11,11),false);assert.equal(msg('complete',13,12),false);assert.equal(msg('complete',12,13),false);
 assert.equal(msg('quit',0,0),true);assert.equal(s('foundItems.liftOps.stage'),1);assert.equal(s("replayGames().some(g=>g.id==='lift-operator')"),false);
 s("startLiftOps()");fail=true;assert.equal(msg('complete',12,9),true);assert.equal(s('foundItems.liftOps.stage'),1);assert.equal(s('replaySession'),null);fail=false;s("startLiftOps()");
 assert.equal(msg('complete',12,9),true);assert.equal(s('foundItems.liftOps.stage'),2);assert.equal(s('screen'),'replay');const saved=cache.get('sundance-v10-progress');
 assert.equal(msg('quit',1,1),false);assert.equal(msg('complete',12,9),false);assert.equal(msg('win',50,51),false);assert.equal(msg('win',50,42),true);assert.equal(s('replaySession'),null);
 assert.equal(cache.get('sundance-v10-progress'),saved,host+' no extra save or repeat reward');assert.equal(s('coins'),21);assert.equal(s("replayGames().some(g=>g.id==='lift-operator')"),true);
 console.log('PASS '+host+' authenticated 12-chair milestone/failed save retry, zero-chair quit/retry, malformed and duplicate receipts, 50-chair end and saved reward');
}
