const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kenzie-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}




let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();coins=37;k2Noticed=true;saveProgress();enter('flatheadLower',153,146);close()");
// Build 225: a friend talks normally first; the Targhee question is offered once that ends.
function targhee(){for(let i=0;i<200&&r('!!kenziePending');i++){if(r("['dialog','choice'].includes(screen)")){if(r("screen==='choice'&&!dialogueMore()"))r('cursor=responses.length-1');r('select()')}else r('kenzieOfferAfterTalk()')}}
function click(label){for(let i=0;i<40&&r('dialogueMore()');i++)r('select()');let ix=r(`responses.findIndex(x=>x.label===${JSON.stringify(label)})`);if(ix<0&&r("dialogue.topicHubView==='root'")){const talk=r("responses.findIndex(x=>x.label==='Talk')");assert.ok(talk>=0);r(`cursor=${talk};select()`);assert.equal(r('dialogue.topicHubView'),'topics');ix=r(`responses.findIndex(x=>x.label===${JSON.stringify(label)})`)}assert.ok(ix>=0,label+' missing in '+r('JSON.stringify(responses.map(q=>q.label))'));r(`cursor=${ix};select()`)}
function first(){for(let i=0;i<140&&r("['dialog','choice'].includes(screen)");i++){if(r("screen==='choice'&&!dialogueMore()"))r('cursor=0');r('select()')}}
// The player may freely ride Grizzly Bowl before accepting or after finishing the quest.
for(const stage of [0]){
 r("kaseyQuest={...freshKasey(),stage:"+stage+",offered:true,kids:"+JSON.stringify(stage===2?'done':'escort')+"};enter('redsSummit',200,120);close();launchDownhill('','grizzly-bowl',null,true);beginDownhillGear(downhillSession)");
 const f=frames.at(-1),id=r('downhillSession.id');
 p.msg('handleDownhillMessage',f,{type:'sundance-run-ready',runId:id});
 assert.equal(events.at(-1).m.kaseyQuestActive,false);assert.equal(events.at(-1).m.kaseyMode,null);
 p.msg('handleDownhillMessage',f,{type:'sundance-kasey-kids',runId:id,segmentId:'grizzly-bowl-after-junction'});
 assert.equal(r('downhillSession.paused'),false);assert.equal(r('rjSession'),null);assert.equal(r('kaseyFollowers().length'),0);
 assert.equal(events.at(-2).m.type,'sundance-kasey-clear');r("leaveDownhill();close()");
}
r("kaseyQuest=freshKasey();enter('flatheadLower',153,146);close()");
assert.equal(r("nearest()?.type"),'kasey');assert.equal(r("kenzieAvailable(entities).filter(e=>e.type==='kasey').length"),1);
r("kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};select()");targhee();click('Ask about Targhee');first();assert.ok(r("kenzieQuest.asked.includes('kasey')"));r("close();select()");click('About the rumors');first();assert.equal(r('kaseyQuest.stage'),1);
assert.ok(r("knownQuests().some(q=>q.title==='Rumor Has It'&&q.status==='Active')"));
r("enter('giftInterior',157,151);close()");assert.ok(!r("kaseyWorldEntities([]).some(e=>e.type==='kq-underwear')"));r("enter('giftInterior',175,80);close();giftCounter()");click('About that underwear…');first();assert.ok(r('kaseyQuest.store'));
r("enter('bearclawInterior',145,65);close()");failProgress=true;assert.equal(r("purchaseBearclaw(BEARCLAW_MENU.find(i=>i.id==='deli_coffee'))"),false);assert.equal(r('kaseyQuest.cups'),0);assert.equal(r('coins'),37);failProgress=false;r("close();purchaseBearclaw(BEARCLAW_MENU.find(i=>i.id==='deli_coffee'));close();snackOffer(inventory().find(i=>i.id==='deli_coffee'))");
failProgress=true;click('Drink');assert.equal(r('kaseyQuest.coffee'),false);assert.equal(r('food.deli_coffee'),1);failProgress=false;r("close();snackOffer(inventory().find(i=>i.id==='deli_coffee'))");click('Drink');first();assert.ok(r('kaseyQuest.coffee'));assert.equal(r('food.deli_coffee||0'),0);
r("close();enter('redsSummit',200,120);launchDownhill('','bishops-bowl',null,true);beginDownhillGear(downhillSession)");
failProgress=true;assert.equal(r("bankDownhill({routeId:downhillSession.route.id,score:20,coins:0,sunEligible:false,stats:{terminalId:'flathead-arrival',visited:['wonderboy','flathead-arrival']}})"),false);assert.equal(r('kaseyQuest.wonder'),false);failProgress=false;assert.ok(r("bankDownhill({routeId:downhillSession.route.id,score:20,coins:0,sunEligible:false,stats:{terminalId:'flathead-arrival',visited:['wonderboy','flathead-arrival']}})"));r('leaveDownhill()');first();assert.ok(r('kaseyQuest.wonder'));
r("close();enter('redsSummit',200,120);launchDownhill('','grizzly-bowl',null,true);beginDownhillGear(downhillSession)");
let frame=frames.at(-1),runId=r('downhillSession.id');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-ready',runId});assert.equal(events.at(-1).m.kaseyMode,'wait');assert.equal(events.at(-1).m.kaseyQuestActive,true);
p.msg('handleDownhillMessage',frame,{type:'sundance-kasey-kids',runId,segmentId:'grizzly-bowl-after-junction'});first();assert.ok(r('rjSession.snake'));assert.equal(r('kaseyQuest.kids'),'found');
let snake=frames.at(-1);p.msg('handleRJMessage',snake,{type:'sundance-rj-ready'});let session=r('rjSession.session');p.msg('handleRJMessage',snake,{type:'sundance-rj-complete',session,outcome:'rescued',catches:100});assert.equal(r('kaseyQuest.kids'),'found');
// The obsolete 0-coin 'rescued' packet is handled as a failure and returns to
// the real descent. A new Grizzly encounter still permits the earned escort.
assert.equal(r("navDir({clientX:-8,clientY:60})"),'l');assert.equal(r("navDir({clientX:129,clientY:60})"),'r');assert.equal(r("navDir({clientX:131,clientY:60})"),null);assert.equal(r("navDir({clientX:128,clientY:128})"),null);assert.equal(r("navDir({clientX:74,clientY:60})"),'r');assert.equal(r("navDir({clientX:60,clientY:60})"),null);
p.msg('handleRJMessage',snake,{type:'sundance-rj-complete',session,outcome:'rescued',catches:0});first();assert.equal(r('kaseyQuest.kids'),'found');assert.ok(r('!rjSession&&!downhillSession.paused'));assert.equal(r('kaseyFollowers().length'),0);assert.equal(r("navDir({clientX:74,clientY:60})"),null);
r("leaveDownhill();close();enter('redsSummit',200,120);launchDownhill('','grizzly-bowl',null,true);beginDownhillGear(downhillSession)");frame=frames.at(-1);runId=r('downhillSession.id');p.msg('handleDownhillMessage',frame,{type:'sundance-run-ready',runId});p.msg('handleDownhillMessage',frame,{type:'sundance-kasey-kids',runId,segmentId:'grizzly-bowl-after-junction'});first();snake=frames.at(-1);p.msg('handleRJMessage',snake,{type:'sundance-rj-ready'});session=r('rjSession.session');

const suns=()=>r('sunFound()'),s0=suns(),score=n=>p.msg('handleRJMessage',snake,{type:'sundance-ski-utah-score',session,catches:n});
assert.ok(!r("replayGames().some(g=>g.id==='ski-utah')"));score(6);assert.equal(suns(),s0+1);score(6);score(2);assert.equal(suns(),s0+1,'ties and lower scores pay nothing');score(9);assert.equal(suns(),s0+1,'6 was already paid; 6–10 is one Sun Dollar');score(100);assert.equal(r('foundItems.skiUtahBest'),9);
failProgress=true;score(12);assert.equal(suns(),s0+1);assert.equal(r('foundItems.skiUtahBest'),9);failProgress=false;assert.ok(r("replayGames().some(g=>g.id==='ski-utah')"));
p.msg('handleRJMessage',snake,{type:'sundance-rj-complete',session,outcome:'quit',catches:0});assert.ok(r('kaseyQuest.kids==="escort"&&!rjSession&&!downhillSession.paused'));assert.ok(events.some(o=>o.m.type==='sundance-kasey-joined'));
r("bankDownhill({routeId:downhillSession.route.id,score:20,coins:0,sunEligible:false,stats:{terminalId:'rays-run',visited:['grizzly-bowl-after-junction','rays-run']}});leaveDownhill();close();enter('schoolApproach',240,180);saveLocation()");assert.equal(r('kaseyFollowers().length'),4);
p=boot();r=p.run;assert.equal(r('kaseyQuest.kids'),'escort');r("enter('schoolApproach',240,180);close();kaseyFollowers();kaseyIntercept({type:'dani',name:'Dani'})");click('Are these yours?');first();assert.equal(r('kaseyQuest.kids'),'done');assert.equal(r('kaseyFollowers().length'),0);
r("enter('flatheadLower',153,146);close();kaseyTalk()");first();assert.equal(r('kaseyQuest.stage'),2);assert.equal(r("downhillProgress.learned.filter(x=>x==='cattrackflap').length"),1);assert.equal(r('kaseyReward()'),false);
// Grizzly Bowl after the drop-off: the game plays again, the run continues, and nobody needs returning twice.
for(const outcome of ['rescued','quit']){
 r("downhillSession=null;hasPass=true;wornPass='pass';close();enter('redsSummit',200,120);health=5;launchDownhill('','grizzly-bowl',null,true);beginDownhillGear(downhillSession)");frame=frames.at(-1);runId=r('downhillSession.id');
 p.msg('handleDownhillMessage',frame,{type:'sundance-run-ready',runId});assert.equal(events.at(-1).m.kaseyMode,'wait');const before=r('JSON.stringify([kaseyQuest,coins])'),joined=events.filter(o=>o.m.type==='sundance-kasey-joined').length;
 p.msg('handleDownhillMessage',frame,{type:'sundance-kasey-kids',runId,segmentId:'grizzly-bowl-after-junction'});first();assert.ok(r('rjSession.snake'),'minigame plays again');
 snake=frames.at(-1);p.msg('handleRJMessage',snake,{type:'sundance-rj-ready'});if(outcome==='rescued')p.msg('handleRJMessage',snake,{type:'sundance-ski-utah-score',session:r('rjSession.session'),catches:8});p.msg('handleRJMessage',snake,{type:'sundance-rj-complete',session:r('rjSession.session'),outcome,catches:outcome==='quit'?0:8});
 assert.equal(r('screen'),'downhill','run continues');assert.ok(r('!rjSession&&!downhillSession.paused'));assert.equal(r('JSON.stringify([kaseyQuest,coins])'),before);assert.equal(events.filter(o=>o.m.type==='sundance-kasey-joined').length,joined);assert.equal(r('kaseyFollowers().length'),0);
 p.msg('handleDownhillMessage',frame,{type:'sundance-kasey-kids',runId,segmentId:'grizzly-bowl-after-junction'});assert.equal(r('screen'),'downhill','once per run');r('leaveDownhill();close();downhillSession=null');
}
p=boot();r=p.run;assert.equal(r('kaseyQuest.stage'),2);assert.equal(r("downhillProgress.learned.filter(x=>x==='cattrackflap').length"),1);
console.log('PASS full host Kasey: original encounter + Targhee, outfit, store, Bearclaw cash/coffee rollback, valid Wonderboy finish rollback, authenticated Grizzly game handshake and score rejection, escort/reload/drop-off, one-time trick and persistence.');
// Blake leads the class upright on his own board or skis; he never lies on his side.
assert.ok(!/g\.rotate\(/.test(fs.readFileSync('dist/ski-utah/game.js','utf8')),'Blake stays upright in Ski Utah');

// Section 2 reverse QA: four students and other quest companions must remain on valid snow;
// they wait outside the Owl Bar and come back when Blake returns.
r("kaseyQuest={...freshKasey(),stage:1,kids:'escort'};close();enter('flatheadLower',12,25);player.facing='d';close()");
assert.equal(r('kaseyFollowers().length'),4);
assert.equal(r('kaseyFollowers().every(p=>valid(p.x,p.y))'),true,'students never spawn outside the map');
r("robTailgateState=3;foundItems.crewIds=['rob'];enter('schoolApproach',240,180);close();village()");
assert.equal(r("lastWorldPeople.filter(p=>p.type==='kq-student').length"),4);
assert.equal(r("lastWorldPeople.filter(p=>p.type==='kq-student').every(p=>lastWorldPeople.filter(q=>q.type==='crew').every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=11))"),true,'students must not overlap another follower');
r("enter('owlInterior',128,178);close();village()");
assert.equal(r("lastWorldPeople.filter(p=>p.type==='kq-student').length"),0,'students wait outside a bar');
assert.equal(r('kaseyQuest.kids'),'escort');
r("enter('landmarks',120,175);close();village()");
assert.equal(r("lastWorldPeople.filter(p=>p.type==='kq-student').length"),4);
assert.equal(r('kaseyQuest.kids'),'escort');
console.log('PASS escort boundary, overlapping crew, inappropriate interior, and return from detour.');
// The class and a big riding crew: everyone glides, nobody teleports, and the students stay on screen after a lift.
{const out=r(`(()=>{kaseyQuest={...freshKasey(),stage:1,kids:'escort'};foundItems.crewIds=Object.keys(CREW_NAMES).slice(0,5);const gates={...crewGates};enter('landmarks',120,175);close();village();
 const crew=crewIds().length,read=()=>lastWorldPeople.filter(p=>p.type==='crew'||p.type==='kq-student').map(p=>({id:p.type+p.who,x:p.x,y:p.y}));let before=read(),most=0,far=0;
 for(let i=0;i<200;i++){const [dx,dy]=[[1,0],[0,-1],[-1,0],[0,1]][Math.floor(i/40)%4];if(!valid(player.x+dx,player.y+dy))continue;player.x+=dx;player.y+=dy;village();const now=read();for(const p of now){const q=before.find(b=>b.id===p.id);if(q)most=Math.max(most,Math.hypot(p.x-q.x,p.y-q.y))}before=now;far=Math.max(far,...now.filter(p=>p.id.startsWith('kq-student')).map(p=>Math.hypot(p.x-player.x,p.y-player.y)))}
 return {crew,count:before.length,most,far}})()`);
assert.ok(out.crew>=1,'crew present');assert.equal(out.count,out.crew+4);assert.ok(out.most<=2.8,'no follower teleports: '+out.most);assert.ok(out.far<=80,'students stay near Blake: '+out.far);console.log('PASS class and crew glide together',JSON.stringify(out))}

r("var lastChairOptions=null;var SundanceLiftRide={draw:(g,o)=>{lastChairOptions=o}};kaseyQuest={...freshKasey(),stage:1,kids:'escort'};chairView(1000)");
assert.deepEqual(JSON.parse(r('JSON.stringify(lastChairOptions.studentPassengers)')),['student-1','student-2','student-3','student-4']);
r("kaseyQuest.kids='done';chairView(1000)");assert.equal(r('lastChairOptions.studentPassengers.length'),0);
r("kaseyQuest={...freshKasey(),stage:0,kids:'escort'};chairView(1000)");assert.equal(r('lastChairOptions.studentPassengers.length'),0);
console.log('PASS active escorted class only, four rear passengers, no premature or departed students');
