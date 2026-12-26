// Equipped Avalanche Pack saves the last heart once in the pipeline and terrain park; 2160 Grab jumps higher.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..','dist',f),'utf8');
const park=require('../dist/terrain-park/park-engine.js');
assert(park.configureScoring,'park engine loads');
for(const [p,want] of [[{pack:true},true],[{pack:false},false]]){const s={};park.configureScoring(s,p);assert.equal(s.packSave,want)}
const s={};park.configureScoring(s,{pack:true});s.packSave=false;park.configureScoring(s,{landings:{}});assert.equal(s.packSave,false,'a refresh without pack info does not rearm it');
const game=read('downhill/game.js');
for(const t of ["packReady=m.pack===true","if(packReady&&health<=1){usePack()","spin2160'?3200","Math.round(jump.peak*1.7)","sundance-pipeline-pack","sundance-run-pack-used"])assert(game.includes(t),t);
for(const f of ['index.html','new-game.html','finale-preview.html','sprite-repair-v14.html']){const h=read(f);
  for(const t of ['"equipmentSlot":"pack"','pack:"Pack"',"sundance-park-pack","sundance-pack-used","!p.gateRun?.packUsed"])assert(h.includes(t),f+' '+t);}
console.log('PASS avalanche pack last-heart save and bigger 2160 jump');
// Exercise actual missed-jump paths instead of only string markers.
const P=require('../dist/pipeline/engine.js'),K=require('../dist/terrain-park/park-engine.js');
const tap=(E,s,k)=>{E.input(s,k,true);E.input(s,k,false)};
const pipe=P.create(['ollie','front180','nosepress','tailpress'],10);P.configureScoring(pipe,{gear:{pack:true}});P.start(pipe);pipe.health=1;
function missPipe(){pipe.crash=0;pipe.x=.81;pipe.speed=50;pipe.armed=true;P.input(pipe,'right',true);for(let i=0;i<80&&!pipe.air;i++)P.tick(pipe,.01);P.input(pipe,'right',false);assert(pipe.air);for(let i=0;i<500&&pipe.air;i++)P.tick(pipe,.01)}
missPipe();assert.equal(pipe.health,1);assert.equal(pipe.packSave,false);assert.equal(pipe.packUsed,true);missPipe();assert.equal(pipe.health,0);assert.equal(pipe.phase,'rescue');
const parkRun=K.create();K.configureScoring(parkRun,{pack:true});K.chooseLine(parkRun,0);tap(K,parkRun,'a');tap(K,parkRun,'b');parkRun.run.health=1;
function missPark(){parkRun.run.x=45;parkRun.run.y=170;parkRun.run.used.clear();parkRun.run.completed.clear();parkRun.run.used.add(0);parkRun.run.speed=34;parkRun.run.feature=null;parkRun.run.takeoffArmed=false;K.tick(parkRun,.05);tap(K,parkRun,'a');assert.equal(parkRun.mode,'trick');K.select(parkRun,0);for(let n=0;n<160&&['ride','takeoff'].includes(parkRun.mode);n++)K.tick(parkRun,.05);tap(K,parkRun,'a');tap(K,parkRun,'b');}
missPark();assert.equal(parkRun.run.health,1);assert.equal(parkRun.packSave,false);assert.equal(parkRun.packUsed,true);
assert.match(game,/send\('sundance-pack-used'\)/,'exact parent event matches consumed pack');
console.log('PASS real Pipeline crash protection, one-use expiry, and real park crash protection');
