const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','caleb-quest','banter','kenzie-quest','tom-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();coins=37;saveProgress()");
const loc={kenzie:['deliInterior',128,165],tom:['raySummit',184,120],kasey:['flatheadLower',200,120],rob:['flatheadUpper',184,120],cam:['schoolApproach',24,192],brett:['bearclawDeck',120,145],caleb:['jakesUpper',150,184],aubin:['cafe',128,200],kelsie:['jakesLower',170,180]};
function approach(id){
 const [a,x,y]=loc[id];r(`enter('${a}',${x},${y});close()`);
 const found=r(`(()=>{const q=[[player.x,player.y]],seen=new Set(q.map(p=>p.join(',')));for(let i=0;i<q.length;i++){const [x,y]=q[i];player.x=x;player.y=y;let n=nearest();if(n&&(n.type==='${id}'||kenzieFriendOf(n)==='${id}'))return true;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}return false})()`);
 assert.ok(found,'unreachable '+id);return r("nearest()?.type")
}
// Topic hub: adults show Targhee alongside other eligible topics; Aubin has a separate router.
function targhee(){for(let i=0;i<200&&r('!!kenziePending');i++){if(r("['dialog','choice'].includes(screen)")){if(r("screen==='choice'&&!dialogueMore()"))r('cursor=responses.length-1');r('select()')}else r('kenzieOfferAfterTalk()')}}
function click(label){if(label==='Talk'&&r("dialogue.topicHubView==='topics'"))return;if(process.env.PAGED)for(let i=0;i<40&&r('dialogueMore()');i++)r('select()');let ix=r(`responses.findIndex(x=>x.label===${JSON.stringify(label)})`);if(ix<0&&r("dialogue.topicHubView==='root'")){const talk=r("responses.findIndex(x=>x.label==='Talk')");assert.ok(talk>=0);r(`cursor=${talk};select()`);assert.equal(r('dialogue.topicHubView'),'topics');ix=r(`responses.findIndex(x=>x.label===${JSON.stringify(label)})`)}assert.ok(ix>=0,label+' missing in '+r('JSON.stringify(responses.map(q=>q.label))'));r(`cursor=${ix};select()`)}
function pages(){for(let i=0;i<20&&r("screen==='dialog'");i++)r('select()')}
assert.equal(approach('kenzie'),'kenzie');r('select()');assert.match(r('dialogue[0]'),/^Kenzie: Hey, Blake!/);assert.ok(!r("responses.some(q=>/Targhee|Talk|How’s it going?/.test(q.label))"));pages();click('Not right now.');pages();assert.equal(r('kenzieQuest.stage'),0);
r('select()');pages();click('Suggest a group chat');r('select()');click('Fair point. I’ll help.');pages();assert.equal(r('kenzieQuest.stage'),1);
assert.ok(r("knownQuests().some(q=>q.title===KENZIE_TITLE&&q.status==='Active')"));assert.equal(r('kenzieQuestRows()[0].availabilityNotes.length'),0);assert.match(r('kenzieDetailHTML(kenzieQuestRows()[0])'),/Ask each friend/);assert.equal(r('openKenzieCalendar()'),false);assert.ok(!r('downhillProgress.learned.includes("spin2160")'));
// Abandoning the conversation before Rob tells his availability must not reveal his clue.
approach('rob');r('select()');click('Ask about Targhee');r('back()');assert.equal(r('kenzieQuest.asked.length'),0);assert.equal(r('kenzieQuestRows()[0].availabilityNotes.length'),0);
for(const id of ['brett','cam','tom','kasey','rob','caleb','aubin','kelsie']){
 approach(id);r('select()');
 const ask=r(`KENZIE_FRIENDS.${id}.ask||KENZIE_ASK`);
 {if(id==='tom'){pages();assert.ok(r("responses.some(x=>x.label==='Yeah, sure.')"))}else{assert.equal(r('dialogue.topicHubView'),'topics')}assert.ok(r(id==='aubin'?"!responses.some(x=>x.label==='How’s it going?')&&responses.some(x=>x.label==='Talk about your day')":"!responses.some(x=>x.label==='How’s it going?')")&&r("responses.some(x=>x.label==='Ask about Targhee')"));assert.equal(r('kenziePending'),null);assert.ok(!r("kenzieQuest.asked.includes('"+id+"')"))}click('Ask about Targhee');pages();if(id==='aubin'){click('Check with everyone');pages()}
 assert.ok(r(`kenzieQuest.asked.includes('${id}')`));assert.ok(r(`kenzieQuestRows()[0].availabilityNotes.some(n=>n.name===KENZIE_FRIENDS.${id}.name)`));assert.match(r('kenzieDetailHTML(kenzieQuestRows()[0])'),/Availability notes/);r('close();saveLocation()');
 p=boot();r=p.run;assert.ok(r(`kenzieQuest.asked.includes('${id}')`));assert.ok(r(`kenzieQuestRows()[0].availabilityNotes.some(n=>n.name===KENZIE_FRIENDS.${id}.name)`));console.log('PASS actual interaction and reload: '+id)
}
assert.equal(r('kenzieQuest.asked.length'),8);assert.equal(r('kenzieQuestRows()[0].checklist.filter(x=>x.done).length'),8);
assert.equal(approach('kenzie'),'kenzie');r('select()');click('Choose Targhee date');pages();assert.equal(r('screen'),'kcal');assert.equal(r('kenzieCalendarHTML().match(/data-day=/g).length'),31);
r('change("d");change("r");select()');assert.equal(r('dialogue[0]'),'January 9?');click('Let me think.');assert.equal(r('cursor'),8);r('change("r");select()');click('That’s the date.');pages();assert.equal(r('kenzieQuest.stage'),1);assert.ok(!r('downhillProgress.learned.includes("spin2160")'));
r('select()');click('Choose Targhee date');pages();assert.equal(r('screen'),'kcal');r('change("d");change("r");select()');failProgress=true;click('That’s the date.');failProgress=false;assert.equal(r('kenzieQuest.stage'),1);assert.ok(!r('downhillProgress.learned.includes("spin2160")'));pages();
r('select()');click('Choose Targhee date');pages();r('change("d");change("r");select()');click('That’s the date.');assert.equal(r('kenzieQuest.stage'),2);assert.ok(r('downhillProgress.learned.includes("spin2160")'));assert.equal(r('coins'),37);assert.equal(r('kenzieSubmit(9)'),false);pages();r('saveLocation()');p=boot();r=p.run;assert.equal(r('kenzieQuest.stage'),2);assert.equal(r('downhillProgress.learned.filter(x=>x==="spin2160").length'),1);assert.equal(r('kenzieQuestRows()[0].status'),'Completed');
console.log('PASS calendar D-pad, cancel, wrong date, failed-save rollback, correct reward exactly once, persisted');

// Test otherwise unavailable friends remain accessible when separate quests moving them.
r("kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};robQuestStage=3;robDeparted=true;robTailgateState=3;camTripState='summit';brettQuest.phase='active';brettQuest.deckDeparturePending=false;calebRide={trail:'jamies',phase:'waiting',finish:null};kelsieOuting=1");
Object.assign(loc,{rob:['ticketApproach',250,345],cam:['raySummit',300,120],brett:['terrainParkBase',96,110],caleb:['redsSummit',100,130]});// the real friend, wherever he is
for(const id of ['rob','cam','brett','caleb']){approach(id);assert.equal(r('kenzieFriendOf(nearest())'),id);console.log('PASS availability during other quest: '+id)}
console.log('PASS complete actual Kenzie quest host flow');

// Aubin's requested adults-only planning: no mention option for either child, no stale pending offer, including legacy saves.
for(const stage of [0,1,2])for(const type of ['ollie-kid','rj-mom','rj-farewell']){
 r("close();kenzieQuest={offered:true,stage:"+stage+",asked:[],heard:[],date:null};kenziePending={area,offer:()=>{throw Error('Stale Targhee offer')},frames:2}");
 assert.equal(r("kenzieFriendOf({type:"+JSON.stringify(type)+"})"),null);
 assert.equal(r("kenzieIntercept({type:"+JSON.stringify(type)+",name:'Kid'})"),false);
 assert.equal(r("kenziePending"),null);
 r("kenzieOfferAfterTalk()");
}
r("close();kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};foundItems['targheeTold-ollie']=true;foundItems['targheeTold-rj']=true;saveProgress()");
p=boot();r=p.run;
for(const type of ['ollie-kid','rj-mom','rj-farewell'])assert.equal(r("kenzieIntercept({type:"+JSON.stringify(type)+"})"),false);
r("close();enter('handleTow',138,215);talk({type:'ollie-kid',name:'Ollie'},true)");assert.equal(r("kenziePending"),null);assert.ok(!r("responses.some(x=>/Targhee/.test(x.label))"));
r("close();talk({type:'rj-mom',name:'RJ'},true)");assert.equal(r("kenziePending"),null);assert.ok(!r("responses.some(x=>/Targhee/.test(x.label))"));
assert.equal(r("voiceOf('Two groups are waiting. Go grab a lesson.')"),'Kelly');
console.log('PASS no Targhee option for Ollie or RJ, before/during/after quest and after legacy save reload; normal child dialogue and all eight adult dates retained.');

// Open actual NPC menu without crediting unrelated quests, then exercise alternate topics.
r("close();enter('jakesUpper',150,184);kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};calebShift=2;calebRide=null;coins=37;saveProgress();talk({type:'caleb',name:'Caleb'},true)");
assert.match(r('dialogue[0]'),/^Caleb: Hey/);
click('Talk');for(const label of ['Report rentals sorted','Ask about Targhee'])assert.ok(r('responses.some(q=>q.label==='+JSON.stringify(label)+')'),label);
assert.equal(r('coins'),37);assert.equal(r('calebShift'),2);click('Ask about Targhee');pages();assert.equal(r('calebShift'),2);assert.equal(r('coins'),37);
r("close();talk({type:'caleb',name:'Caleb'},true)");click('Report rentals sorted');pages();assert.equal(r('calebShift'),3);assert.equal(r('coins'),r('37+SUNDANCE_ECONOMY.calebShiftReward'));
r("close();talk({type:'caleb',name:'Caleb'},true)");assert.ok(r("responses.some(q=>q.label==='Ride together')"));click('Talk');for(const label of ['About our ride','Ask about Targhee again'])assert.ok(r('responses.some(q=>q.label==='+JSON.stringify(label)+')'),label);click('About our ride');for(const label of ['Jamie’s','Junior’s','Maybe later.'])assert.ok(r('responses.some(q=>q.label==='+JSON.stringify(label)+')'),label);click('Maybe later.');assert.equal(r('calebRide'),null);
assert.equal(r('kenziePending'),null);
r("close();calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;talk({type:'caleb',name:'Caleb'},true)");
assert.ok(r("responses.some(q=>q.label==='Ride together')"));click('Talk');assert.ok(r("responses.some(q=>q.label==='Ask about Targhee again')"));r('back()');
click('Ride together');pages();r("close();talk({type:'caleb',name:'Caleb'},true)");
assert.ok(r("responses.some(q=>q.label==='Stop riding together')"));click('Talk');assert.ok(r("responses.some(q=>q.label==='Ask about Targhee again')"));
console.log('PASS Caleb greeting + independent report/Targhee/ride/recruit/dismiss topics, no side-effect before selection, reward exactly once, no deferred Targhee.');

// New notes can be read with D-pad without advancing the quest or changing the calendar.
r("close();kenzieQuest={offered:true,stage:1,asked:[...KENZIE_IDS],heard:[],date:null};questView=0;questSelected=groupedQuests().findIndex(q=>q.title===KENZIE_TITLE);screen='questDetail';var testScroll={scrollTop:0,scrollHeight:800,clientHeight:200};overlay.querySelector=(k)=>k==='.scroll-detail'?testScroll:null");
r("change('d')");assert.equal(r('testScroll.scrollTop'),120);r("change('u')");assert.equal(r('testScroll.scrollTop'),0);assert.equal(r('kenzieQuest.stage'),1);
assert.match(r('kenzieDetailHTML(kenzieQuestRows()[0])'),/↑ ↓ Read/);assert.equal(r('kenzieQuestRows()[0].availabilityNotes.length'),8);
console.log('PASS D-pad route through simulated host scroll logic, all notes rendered, no accidental quest completion');
