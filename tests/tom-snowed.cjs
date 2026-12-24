const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),window={};
vm.runInNewContext(fs.readFileSync(__dirname+'/../dist/tom-tree-review/snowed.js','utf8'),{window});
const create=()=>window.TomTreeGames.snowed({assets:{}}),lanes=[30,55,80,105,130];
let g=create(),s,frames=0;
while((s=g.getState()).phase==='play'&&frames++<3600){
 const target=lanes[s.remaining[0].gaps[0]],delta=target-s.x,held=new Set();
 if(Math.abs(delta)>2)held.add(delta>0?'right':'left');
 g.update(1/60,held)
}
assert.equal(g.getState().phase,'win');assert.equal(g.getState().score,14);assert.ok(g.getState().elapsed>25&&g.getState().elapsed<45);
console.log('Perfect run',g.getState().elapsed.toFixed(1)+'s');
g.reset();frames=0;while(g.getState().phase==='play'&&frames++<3600)g.update(1/60,new Set(['left']));assert.equal(g.getState().phase,'lose');assert.equal(g.getState().health,0);
g.reset();assert.equal(g.getState().phase,'play');assert.equal(g.getState().score,0);
let draws=0;g.draw({fillStyle:'',fillRect(){draws++},fillText(){draws++},font:''});assert.ok(draws>20);
console.log('PASS win, loss, reset, draw fallback and 30s timing.');
