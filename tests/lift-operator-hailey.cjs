const test=require('node:test'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
const {loadImage}=require('@napi-rs/canvas');
const R=require('../dist/lift-operator/js/roster.js');
test('approved Hailey joins normal roster, fits the seat and caches for offline use',async()=>{
 const h=R.RIDERS.hailey;assert.equal(h.name,'HAILEY');assert.equal(h.tier,0);assert.equal(h.speed,34);assert.equal(h.height,30);
 const p=path.join(__dirname,'../dist/lift-operator/assets/riders/hailey.png');
 const im=await loadImage(p);assert.equal(im.width,30);assert.equal(im.height,60);assert.ok(im.width/im.height*h.height<=h.seat);
 const sw=fs.readFileSync(path.join(__dirname,'../dist/sw.js'),'utf8');assert.equal((sw.match(/\.\/lift-operator\/assets\/riders\/hailey\.png/g)||[]).length,1);
 for(let seed=1;seed<=1000;seed++){const shifts=R.makeShift(seed);assert.equal(shifts.length,24);assert.deepEqual(shifts[0][1],['blake','tom']);assert.deepEqual(shifts[1][1],['kelly','kenz']);assert.ok(shifts.some(c=>c[1].includes('hailey')));for(const [_,ids,tier] of shifts)assert.ok(R.canLoad(ids,tier))}
});
