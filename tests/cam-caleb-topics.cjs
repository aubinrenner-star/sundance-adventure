const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const common=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','caleb-quest','banter','kenzie-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
let page=process.env.QA_PAGE||'index.html';
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(common+fs.readFileSync('dist/'+page,'utf8').split('<script>')[1].split('</script>')[0],c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}




// Explicit branch fixtures, not an earned playthrough. All menu actions go through the real host select/back.
let p=boot(),r=p.run,failures=[];
function check(name,fn){try{fn();console.log('PASS '+name)}catch(e){failures.push(name);console.error('FAIL '+name+': '+e.message)}}
function fresh(code=''){cache.clear();page=process.env.QA_PAGE||'index.html';p=boot();r=p.run;r("gotReady=true;titleSplash=false;gameFontsReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;k2Noticed=true;coins=37;kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};saveGear();saveProgress();"+code)}
function labels(){return JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'))}
function click(label){if(label==='Talk'&&r("dialogue.topicHubView==='topics'"))return;for(let j=0;j<40&&r('dialogueMore()');j++)r('select()');const i=labels().indexOf(label);assert.ok(i>=0,label+' missing: '+labels());r('cursor='+i+';select()')}
function pages(){for(let i=0;i<30&&r("screen==='dialog'");i++)r('select()')}
function open(id,area){r("enter("+JSON.stringify(area)+",150,184);close();talk({type:"+JSON.stringify(id)+",name:"+JSON.stringify(id)+"})")}
function includes(...wanted){for(const label of wanted)assert.ok(labels().includes(label),label+' missing: '+labels())}
check('Cam splitboard follows the greeting directly; no second hello or premature quest',()=>{
 fresh();open('cam','landmarks');assert.match(r('dialogue[0]'),/^Cam: Hey, Blake/);assert.equal(r('dialogue.topicHubView'),'topics');includes('Splitboard run','Ask about Targhee');
 click('Splitboard run');assert.equal(r('dialogue[0]'),r("dialogueText('camFire.invite')"));assert.ok(!r("dialogue.join(' ').includes('Hey, Cam')"));
 includes('Yeah, I’m down.','Maybe later.');assert.equal(r('camGearQuestStarted'),false);click('Maybe later.');assert.equal(r('camTripState'),'none');assert.equal(r('camGearQuestStarted'),false);pages();
 open('cam','landmarks');assert.ok(labels().includes('Splitboard run'));click('Splitboard run');assert.doesNotMatch(r('dialogue.join(" ")'),/Hey, Cam|Hi, Cam|Hey, Blake/);
});
check('Cam active summit topic offers hike + cancel alongside Targhee, no quest mutation on greeting',()=>{
 fresh("camTripState='summit';");open('cam','raySummit');assert.equal(r('dialogue.topicHubView'),'topics');includes('Let’s splitboard.','Cancel the trip','Ask about Targhee');assert.equal(r('camTripState'),'summit');click('Ask about Targhee');pages();assert.equal(r('camTripState'),'summit');
});
check('Caleb initial shift offer is accessible without unrelated nested topic',()=>{
 fresh();open('caleb','jakesUpper');assert.equal(r('dialogue.topicHubView'),'topics');assert.match(r('dialogue.join(" ")'),/sort the rentals/);includes('Offer to cover','Ask about Targhee');assert.equal(r('calebShift'),0);click('Offer to cover');assert.equal(r('dialogue[0]'),'Blake: I can cover for you.');let lines=[];for(let j=0;j<30&&r("screen==='dialog'");j++){lines.push(r('dialogue[0]'));r('select()')}assert.ok(lines.includes('Blake: I can cover for you.'));assert.ok(lines.includes('Caleb: Really?'));includes('Deal.');r('back()');assert.equal(r('calebShift'),0);
});
check('Cam scripted hike confirmation is truthful and cancel preserves companions',()=>{
 fresh("camTripState='summit';camTripCompleted=false;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;foundItems.crewIds=['caleb'];enter('raySummit',212,152);close();startMandanHike('tour')");
 includes('Hike with Cam','Stay together');assert.ok(!labels().includes('Hike alone'));click('Stay together');assert.equal(r('camTripState'),'summit');assert.equal(r('hikeWaiting().length'),0);r('mandanHikeMenu()');includes('Choose hike gear','Stay together');click('Stay together');assert.equal(r('camTripState'),'summit');
});
for(const id of ['cam','caleb'])check(id+' recruited Polaroid reply matches NPC and hub topics remain independent',()=>{
 fresh("camTripCompleted=true;camTrickTaught=true;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;foundItems['aubin-polaroid']=true;purchased['gift-playing-cards']=true;foundItems.crewIds=['"+id+"'];enter('landmarks',250,220);close();player.facing='d';crewEntities(entities)");
 for(const k of Array.from({length:16},(_,i)=>i%4===0?'ArrowDown':i%4===1?'ArrowUp':i%4===2?'ArrowLeft':'ArrowRight').flatMap(k=>Array(10).fill(k))){if(r('nearest()?.type===\'crew\'&&nearest()?.who===\''+id+'\''))break;r('onkeydown({key:'+JSON.stringify(k)+',preventDefault(){}});onkeyup({key:'+JSON.stringify(k)+'})')}
 assert.equal(r('nearest()?.who'),id,'actual recruited actor reachable: '+r('JSON.stringify([area,player,crewEntities(entities).filter(e=>e.type===\'crew\'),nearest()])'));assert.equal(r('showPhoto()'),true);assert.equal(r('dialogue[1]'),r('PHOTO_LINES["'+id+'"]'));r('close();talk(nearest())');includes('Stop riding together','Talk');click('Talk');includes('Offer cards','Ask about Targhee');assert.ok(!labels().includes('Show Polaroid'));click('Offer cards');assert.equal(r('dialogue[0]'),r('CARD_LINES["'+id+'"]'));assert.equal(r("purchased['gift-playing-cards']"),true);pages();r("close();openBagAt('aubin-polaroid');select();cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf('Show photo')");assert.ok(r('cursor>=0'));r('select()');assert.equal(r('dialogue[1]'),r('PHOTO_LINES["'+id+'"]'));r('close();saveProgress();saveLocation()');page='index.html';p=boot();r=p.run;assert.ok(r('crewRoster().includes("'+id+'")'));
});
check('Cam no-rush line resolves to Cam, not unattributed',()=>{fresh();assert.equal(r("voiceOf(dialogueText('camFire.no'))"),'Cam')});
check('Completed Cam quest cannot reopen splitboard trip through direct topic',()=>{
 fresh("camTripCompleted=true;camTrickTaught=true;camGearQuestStarted=true;camGearQuestCompleted=true;camTourUnlocked=true;");
 open('cam','landmarks');click('Talk');assert.ok(!labels().includes('Splitboard run'));assert.ok(!labels().includes('Learn a trick'));assert.equal(r('camTripState'),'none');
});
if(failures.length){console.error(failures.length+' failed');process.exitCode=1}
