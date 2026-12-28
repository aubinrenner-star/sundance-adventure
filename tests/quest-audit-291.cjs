const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','caleb-quest','banter','kenzie-quest','tom-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;hasPass=true;equipped.jacket=true;equipped.blackpants=true;equipped.bindings=true;saveGear();enter('schoolApproach',326,104);close()");
failProgress=true;
r("k2Noticed=false;talk({type:'kelly'},true)");
assert.match(r('dialogue[0]'),/Hey, Blake!/);assert.match(r('dialogue[1]'),/K2 step-ins/);
r('for(let i=0;i<6&&screen!=="world"&&dialogue.some(v=>v.includes("K2 step-ins"));i++)select()');
assert.ok(r('screen')==='world'||!r('dialogue.some(v=>v.includes("K2 step-ins"))'),'save failure must not loop the K2 greeting');
assert.equal(r('k2Noticed'),false,'failed persistence does not claim success');
failProgress=false;r("close();k2Noticed=true;enter('jakesLower',182,193);for(const id of LIFT_OPS_IDS)recordLiftRide(id);notices.length=0;liftOpsGate('jakes');responses[0].action();responses[0].action()");
assert.equal(r('foundItems.liftOps.stage'),1);
assert.equal(r('notices.filter(n=>n.title==="New Quest: Run the lift").length'),1);
r("close();liftOpsGate('jakes')");
assert.equal(r('notices.filter(n=>n.title==="New Quest: Run the lift").length'),1);
assert.equal(r('voiceOf("The snow sucks this year.")'),'Kelsie');
assert.equal(r('voiceOf("I want to ride the lift!")'),'Ollie');
assert.equal(r('voiceOf("Want to ride Jamie’s or Junior’s together?")'),'Caleb');
assert.equal(r('voiceOf("Hey! How was your run?")'),'Aubin');
r("close();enter('jakesUpper',150,168);calebShift=3;calebRide={trail:'jamies',phase:'following',finish:null};calebTalk()");
assert.ok(r('responses.some(x=>x.label==="Stop riding together")'));
failProgress=true;assert.equal(r('calebStopRide()'),false);assert.equal(r('calebRide.trail'),'jamies');assert.equal(r('foundItems.calebRideStopped'),undefined);
failProgress=false;assert.equal(r('calebStopRide()'),true);assert.equal(r('calebRide'),null);assert.equal(r('calebQuestRows().find(q=>q.title==="Ride with Caleb").status'),'Active');
p=boot();r=p.run;assert.equal(r('foundItems.calebRideStopped'),true);assert.equal(r('calebRide'),null);
failProgress=true;assert.equal(r('chooseCalebRun("juniors")'),false);assert.equal(r('foundItems.calebRideStopped'),true);
failProgress=false;assert.equal(r('chooseCalebRun("juniors")'),true);assert.equal(r('foundItems.calebRideStopped'),undefined);assert.equal(r('calebRide.trail'),'juniors');
r("close();enter('terrainParkBase',150,150);brettQuest={...brettQuest,phase:'celebrate',venue:'owl',outcome:'win'};brettTalk();for(let i=0;i<10&&!responses.length&&screen==='dialog';i++)select()");
assert.ok(r('responses.some(x=>x.label==="Stop riding together")'));
failProgress=true;assert.equal(r('brettStopRide()'),false);assert.equal(r('brettQuest.phase'),'celebrate');
failProgress=false;assert.equal(r('brettStopRide()'),true);assert.equal(r('brettQuest.phase'),'return');assert.equal(r('brettTamedogEarned()'),true);assert.equal(r('mainItems.includes("Riding Crew")'),false);
r("close();brettTalk();for(let i=0;i<10&&!responses.length&&screen==='dialog';i++)select()");assert.ok(r('responses.length>=2'),'Brett can choose venue again');
r("close();camTripState='lift';foundItems.camDeparted=true;enter('jakesLower',182,193);close();camWorldEntities(entities)");
assert.equal(r('camTripState'),'summit');
r("enter('raySummit',318,93);close()");assert.equal(r('camWorldEntities(entities).filter(e=>e.type==="cam").length'),1);
console.log('PASS quest repair: failed-save K2, once-only lift banner, speaker labels, Caleb & Brett stop/rejoin and rollback, Cam detour, no Riding Crew menu row');

// Reverse QA overlap: the Cam quest offers direct boarding, so the lift lock
// must apply there too. An unsuccessful write must not start or lose the trip.
r("close();enter('schoolApproach',326,104);wornPass='pass';hasPass=true;purchased.splitboard=true;purchased.avalanche_pack_kit=true;equipped.board=false;equipped.splitboard=true;equipped.boots=true;equipped.bindings=true;equipped.jacket=true;equipped.blackpants=true;saveGear();camTripState='lift';delete foundItems.camDeparted;foundItems.liftOps={stage:1,lift:'rays'};saveProgress();camMeetTalk()");
assert.ok(r('responses.length>0'));
r('responses[0].action()');
assert.equal(r('area'),'schoolApproach','Cam cannot bypass the operator lock');
assert.equal(r('camTripState'),'lift');
assert.ok(r('responses.some(q=>q.label==="Run the lift")'));
r("foundItems.liftOps={stage:2,lift:'rays'};close();camMeetTalk()");
failProgress=true;r('responses[0].action()');
assert.equal(r('area'),'schoolApproach','failed storage write must not start chair');
assert.equal(r('camTripState'),'lift');
assert.equal(r('foundItems.camDeparted'),undefined);
failProgress=false;r("close();camMeetTalk();responses[0].action()");
assert.equal(r('area'),'chair');
assert.equal(r('camTripState'),'riding');
assert.equal(r('chairCompanion.id'),'cam');
console.log('PASS Cam direct boarding respects lift operator lock and trip-save rollback.');

// Reverse QA: after Caleb's target run, his old walking sprite remains cached.
// Low-health warnings must use actual current companion state, not that cache.
r("close();camTripState='none';kelsieOuting=0;brettQuest.phase='complete';ollieCompanion=false;foundItems.crewIds=[];calebRide={trail:'jamies',phase:'completed',finish:{area:'flatheadLower',x:229,y:116}};calebFollower={area:'redsSummit',x:220,y:112};enter('raySummit',220,117);health=2;camAidCharges=3;close();launchDownhill('','beyond-edge')");
assert.equal(r('followerName()'),'','Caleb is no longer accompanying Blake');
assert.equal(r('responses[0].label'),'Ride anyway','no phantom aid offer');
r("close();calebRide={trail:'jamies',phase:'following',finish:null};calebFollower=null;launchDownhill('','beyond-edge')");
assert.equal(r('followerName()'),'Caleb','a valid escort works even before rendering/loading sprite');
assert.equal(r('responses[0].label'),'Yeah, probably a good idea.');
console.log('PASS low-health aid is based on current escort state, not stale render state.');
