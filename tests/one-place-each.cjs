// Everybody is always in exactly one place, whatever order Blake does things in; and nothing tells him where to go.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const boot=fs.readFileSync('tests/multi-quest-softlocks.cjs','utf8').split('// Four ways Blake')[0];
const {run,again}=new Function('require','console',boot+';return {run:s=>run(s),again(){booted=boot();run=booted.run}}')(require,console);
run("gotReady=true;hasPass=true;lessonDone=reportDone=true;equipped.jacket=equipped.pants=equipped.board=equipped.bindings=equipped.boots=true;saveGear();saveProgress()");
const census=()=>run(`function placesOf(){const at={},keep=[area,screen];screen='census';for(const a of Object.keys(scenes)){if(a==='chair'||/^bunny/.test(a))continue;area=a;for(const e of kenzieAvailable(rjWorldEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebWorldEntities(aubinEntities(scenes[a].entities)))))))))){const id=/^rob-/.test(e.type)?'rob':/^rj-/.test(e.type)?'rj':({'ollie-kid':'ollie',aubin:'aubin',cam:'cam',brett:'brett',caleb:'caleb'})[e.type];if(id)(at[id]??=[]).push(a)}}[area,screen]=keep;return at}`);census();
const where=()=>JSON.parse(run('JSON.stringify(placesOf())'));
const only=(id,place,why)=>assert.deepEqual(where()[id],[place],id+': '+why);
// RJ: the rescue run was quit, so he says goodbye where Blake landed, then he is with Mom.
run("rjState=2;rjQuestAccepted=true;rjDeparted=false;rjFarewellLocation=null;saveProgress();enter('redsSummit',150,130);close();finaleInviteNotice()");
assert.equal(run('maybeRJFarewell()'),true);assert.match(run('dialogue[0]'),/find Mom/);run('back()');only('rj','cafe','after a quit rescue run');
run("rjDeparted=false;rjFarewellLocation={area:'flatheadLower',x:200,y:120};enter('cafe',128,200);close();finaleInviteNotice()");only('rj','cafe','goodbye missed');
// Friends out on their own quests are not also standing at home while Kenzie plans the trip.
run("kenzieQuest={...kenzieQuest,stage:1,asked:[]};robQuestStage=3;robDeparted=true;robTailgateState=1;camTripState='summit';calebShift=3;calebRide={trail:'jamies',phase:'waiting',finish:null};brettQuest={version:2,phase:'return',wins:[]};enter('schoolApproach',300,200);close()");
only('rob','ticketApproach','at his tailgate');only('cam','raySummit','at the hike');only('caleb','redsSummit','waiting');only('brett','terrainParkBase','at the park');
run("robTailgateState=2");only('rob','raySummit','race day');run("robTailgateState=3");only('rob','ticketApproach','back at the tailgate');
run("robRaceAtFinish=true;enter('cafe',128,200);close();robWorldEntities([])");only('rob','ticketApproach','after the race chat is closed any way');
run("brettQuest.phase='lesson'");only('brett','schoolApproach','teaching his group lesson');run("brettQuest.phase='complete';kenzieQuest={...kenzieQuest,stage:2}");
// Safe kids stay at Creekside with Aubin, whatever an older save did with them.
run("camTripState='none';bookState=2;kidsCheck=2;ollieChecked=true;ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.ollieTag=2;Object.assign(foundItems,{aubinIdReturned:true,aubinOwlVisit:true,aubinAtBar:true,kidsSentOff:true,ollieSentOff:true,ollieCalebHandoff:true});calebRide={trail:'jamies',phase:'completed',finish:{area:'flatheadLower',x:200,y:120}};saveProgress()");again();run('saveWritesPaused=false');census();
const home=why=>{for(const id of ['aubin','ollie','rj'])only(id,'cafe',why);only('caleb','flatheadLower',why)};home('Build 346 save that had sent everyone away');
assert.equal(run("['aubinOwlVisit','aubinAtBar','kidsSentOff','ollieSentOff','ollieCalebHandoff'].some(k=>k in foundItems)"),false);
run("ollieCompanion=true;saveProgress()");only('aubin','cafe','while Ollie rides with Blake');
run("ollieFindsMom();close()");home('Ollie goes back');again();run('saveWritesPaused=false');census();home('after reload');run("enter('schoolApproach',300,200);close()");
// No hand-holding.
const src=['dist/index.html','dist/downhill/game.js','dist/pipeline/game.js','dist/terrain-park/park.js',...['dialogue-sheet','caleb-quest','kasey-quest','kenzie-quest','tom-quest'].map(f=>'dist/assets/'+f+'.js')].map(f=>fs.readFileSync(f,'utf8')).join('\n');
for(const bad of ['Learn from ','find Nadia','Find Nadia','Try the General Store','The Ski Shop has them','Where’s Ski School?','Follow the signs','to learn Helicopter','Meet Rob at','misses>=3','to discover new tricks'])assert.ok(!src.includes(bad),'hint left in: '+bad);
console.log('PASS everyone is in exactly one place in every quest state checked, and no location or trick hints');
