// Friends on a run must not sit behind Blake, wherever he rides, and must slide rather than jump.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('dist/downhill/game.js','utf8'),i=src.indexOf('function crewLane(');assert.ok(i>0);
const c=vm.createContext({clock:0,performance:{now:()=>c.clock},run:{x:80}});vm.runInContext(src.slice(i,src.indexOf('function drawCrewRiders'))+';this.lane=crewLane',c);
for(const [i,lane] of [[0,-29],[1,29],[2,0]])for(let blake=42;blake<=118;blake+=4){
 c.run={x:blake};for(let t=0;t<120;t++){c.clock+=16;c.lane(i,lane,80)}
 const x=80+c.lane(i,lane,80);assert.ok(Math.abs(x-blake)>=17,'friend '+i+' behind Blake at '+blake+': '+x);
}
c.run={x:40};let last=null;for(let t=0;t<600;t++){c.clock+=16;c.run.x=80+38*Math.sin(t/60);const x=c.lane(2,0,80);if(last!==null)assert.ok(Math.abs(x-last)<6,'jumped '+Math.abs(x-last));last=x}
console.log('PASS friends stay visible beside Blake');
