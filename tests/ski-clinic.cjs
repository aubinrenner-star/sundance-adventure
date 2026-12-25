/* Jerry's ski clinic: tricks, save handling and engine support. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','dist',f),'utf8');
const T=require('../dist/assets/ski-tricks.js'),ids=['spreadeagle','mutegrab','ski360'];
assert.deepEqual(T.LIST.map(t=>t.id),ids);
for(const page of ['index.html','new-game.html','finale-preview.html','sprite-repair-v14.html']){
 const s=read(page);
 for(const bit of ["add(s,129,86,'rentalStaff','Ski Shop counter');add(s,176,128,'jerry','Jerry')","case 'jerry':jerryTalk();break;",'assets/ski-tricks.js','function launchSkiClinic','Land two at Jerry’s ski clinic in the Ski Shop.'])assert.ok(s.includes(bit),page+' missing '+bit);
 for(const t of T.LIST)assert.ok(s.includes("['"+t.id+"','"+t.name+"',"+t.points+','),page+' trick log points match '+t.id);
}
// Jerry asks for skis AND ski boots before offering anything.
const main=read('index.html'),gear=main.slice(main.indexOf('function jerryGear(){'),main.indexOf('function launchSkiClinic'));
for(const [skis,boots,ok] of [[false,false,false],[true,false,false],[false,true,false],[true,true,true]]){
 const said=[],c=vm.createContext({hasSkis:()=>skis,hasSkiBoots:()=>boots,say:x=>said.push(x),dialogueText:k=>k});
 vm.runInContext(gear,c);assert.equal(vm.runInContext('jerryGear()',c),ok);assert.equal(said.length,ok?0:1);
}
// Downhill keeps learned ski tricks and their landings, and never puts them in board slots.
const down=read('downhill/game.js'),clean=down.slice(down.indexOf('const defaultProgress='),down.indexOf('let state=cleanProgress()'));
const c=vm.createContext({SundanceSkiTricks:T,Image:class{},MOVES:[{id:'ollie'},{id:'indy'}]});vm.runInContext(clean,c);
const p=vm.runInContext("cleanProgress({version:8,learned:['spreadeagle','ollie','ski360'],slots:['ollie',null,null,null],landings:{spreadeagle:3}})",c);
assert.equal(JSON.stringify(p.slots),'["ollie",null,null,null]');assert.deepEqual([...p.learned],['spreadeagle','ollie','ski360']);assert.equal(p.landings.spreadeagle,3);
// Park: a skier picks, jumps and lands each ski trick.
globalThis.SundanceSkiTricks=T;
const Park=require('../dist/terrain-park/park-engine.js');
assert.deepEqual(Park.SKI.map(t=>t.id),ids);
const s=Park.create(1,[]);s.ski=true;s.available=Park.SKI.slice();Park.prepare(s);assert.deepEqual([...s.slots].sort(),[...ids].sort());
Park.openLibrary(s);assert.equal(s.mode,'prepare','board library stays closed on skis');Park.start(s);assert.ok(s.run);
// Pipeline: same three tricks are valid and score.
const Pipe=require('../dist/pipeline/engine.js');
assert.deepEqual(Pipe.SKI.map(t=>t.id),ids);
const q=Pipe.create(ids,7);q.slotCount=ids.length;Pipe.start(q);assert.equal(q.phase,'ride');
for(const id of ids){assert.ok(Pipe.coreValue(q,id)>0,id);assert.ok(Pipe.LAND_MS[id]===undefined&&Pipe.find(id).land>0,id)}
console.log('PASS Jerry ski clinic: gear check, save handling, downhill, park and pipeline tricks');
