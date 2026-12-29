const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let calls=[];const context=new Proxy({drawImage:(i,...a)=>calls.push([i.src,...a])},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const ctx=vm.createContext({Image:class{constructor(){this.complete=true;this.naturalWidth=86;this.naturalHeight=100}},ctx:context});
vm.runInContext(fs.readFileSync('dist/assets/lift-ride-v35.js','utf8'),ctx);
const deco=(phase,elapsed)=>{calls=[];vm.runInContext('SundanceLiftRide.draw(ctx,'+JSON.stringify({phase,elapsed,duration:10000})+')',ctx);return calls.filter(x=>/bra-tree|mardi-gras-beads-tree/.test(x[0]))};
for(const [phase,name,x] of [['reds-up','mardi-gras-beads-tree',0],['flathead-up','bra-tree',120]]){assert.equal(deco(phase,0).length,0);const middle=deco(phase,5000);assert.equal(middle.length,1);assert.ok(middle[0][0].endsWith(name+'.png'));assert.equal(middle[0][1],x);assert.equal(middle[0][2],53);assert.equal(deco(phase,10000).length,0)}
for(const phase of ['approach','midway','summit','to-reds','reds-base','reds-arrival','flathead-arrival','jakes-up','from-reds','descend'])assert.equal(deco(phase,5000).length,0);
console.log('PASS Red’s Mardi Gras tree and Flathead bra tree only midway through uphill animation');

for(const phase of ['summit','continue','to-reds','from-reds']){calls=[];vm.runInContext('SundanceLiftRide.draw(ctx,'+JSON.stringify({phase,elapsed:phase==='summit'?10000:5000,duration:10000})+')',ctx);assert.ok(!calls.some(x=>x[0].endsWith('reds-continuation-sign.png')),'no extra Red’s sign at Ray’s Summit')}

for(const [phase,elapsed,expected] of [['jakes-up',3500,true],['jakes-mid-up',0,true],['jakes-mid-up',10000,false],['jakes-arrival',10000,false]]){
 calls=[];vm.runInContext('SundanceLiftRide.draw(ctx,'+JSON.stringify({phase,elapsed,duration:10000})+')',ctx);assert.equal(calls.some(x=>/jakes-midload/.test(x[0])),expected,phase+' '+elapsed);
}
console.log('PASS Jake’s whole-lift ride passes mid-load, mid-load boarding starts there, both finish at upper station');
for(const [phase,arrival,sprite] of [['continue','summit','rays-summit'],['jakes-up','jakes-arrival','jakes-upper'],['jakes-mid-up','jakes-mid-arrival','jakes-upper'],['flathead-up','flathead-arrival','flathead-upper'],['reds-up','reds-arrival','reds-summit']]){
 const get=(p,t)=>{calls=[];vm.runInContext('SundanceLiftRide.draw(ctx,'+JSON.stringify({phase:p,elapsed:t,duration:10000})+')',ctx);return calls.filter(c=>c[0].endsWith(sprite+'-liftie.png'))};
 assert.equal(get(phase,0).length,0,phase+' not visible at base');
 const approach=get(phase,9600);assert.equal(approach.length,1,phase+' on approach');
 const stopped=get(arrival,10000);assert.equal(stopped.length,1,arrival+' visible at unloading terminal');assert.equal(stopped[0][1],31);assert.equal(stopped[0][2],17);
}
console.log('PASS all summit attendants enter with their actual upper terminal and remain at the stopped arrival');

for(const [phase,id,name,side] of [['reds-up','found-mardi-gras-beads','mardi-gras-beads',-1],['flathead-up','found-bra','bra',1]]){
 const points=[0,.25,.5,.75,1].map(progress=>{calls=[];vm.runInContext('SundanceLiftRide.draw(ctx,'+JSON.stringify({phase,elapsed:5000+progress*1300,duration:10000,treeThrow:{id,progress}})+')',ctx);const draw=calls.filter(x=>x[0].endsWith('/lost-found/'+name+'.png'));assert.equal(draw.length,5,'four outline shadows plus crisp visible item');assert.deepEqual(draw.at(-1).slice(-2),[20,20]);return draw.at(-1).slice(1,3)});
 assert.ok((points.at(-1)[0]-points[0][0])*side>30,'toward correct tree');assert.ok(points[1][1]<points[0][1],'visible upward arc');assert.ok(points.at(-1)[1]>points[1][1],'landing onto canopy');
}
console.log('PASS both high-contrast 20×20 native throw arcs, outline passes, matching tree directions and canopy endpoint.');
