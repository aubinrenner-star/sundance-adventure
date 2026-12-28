'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
require(path.join(root,'dist/assets/audio/manifest.js'));
const m=globalThis.SundanceAudioManifest;
for(const [cue,asset] of [['hailey-laugh','HAILEY-SFX-01'],['hailey-bong-rip','HAILEY-SFX-02']]){
 assert.equal(m.effects[cue],asset);
 const v=m.assets[asset];assert.equal(v.category,'effect');assert.equal(v.loop,false);
 assert.ok(fs.statSync(path.join(root,'dist/assets/audio',v.file)).size>1000);
}
const dir=path.join(root,'dist/assets/world/hailey-owlbar');
function png(name,w,h){
 const b=fs.readFileSync(path.join(dir,name));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);assert.equal(b[25],6);
}
png('idle.png',64,64);png('laugh-sheet.png',256,64);png('rip-sheet.png',384,128);
const a=JSON.parse(fs.readFileSync(path.join(dir,'animation.json')));
assert.deepEqual(a.cell,[64,64]);assert.equal(a.laugh.sound,'hailey-laugh');assert.equal(a.rip.sound,'hailey-bong-rip');assert.ok(a.rip.order.every(n=>n>=0&&n<12));
require(path.join(root,'dist/assets/visual-effects/sundance-woozy-fx.js'));
assert.equal(typeof globalThis.SundanceWoozyFX.render,'function');
console.log('Hailey images, metadata, two actual registered sound assets, and standalone effect OK');
