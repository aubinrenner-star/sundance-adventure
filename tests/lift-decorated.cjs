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
