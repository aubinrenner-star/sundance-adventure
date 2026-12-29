'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const M=require('../dist/assets/audio/manifest.js');
const original=[
 ['murmur-a','UI-MURMUR-A','a6e4ccb60e09f70d5fb9d7b976dd4a7aa19c47785b44b382b8fd32b777249fbc'],
 ['murmur-b','UI-MURMUR-B','5c2ba68bf41e714f9e0fc26914df3646a1136cca53ce6fab52ea159a2ce18c4d'],
 ['murmur-c','UI-MURMUR-C','8d9f554c69432cb8a257ad4e8cb6b0dfaef564ff3b032fe8e2afe2f3d516d8df']
];
for(const [effect,asset,sha] of original){
 assert.equal(M.effects[effect],asset);
 const meta=M.assets[asset];assert.equal(meta.loop,false);
 const bytes=fs.readFileSync('dist/assets/audio/'+meta.file);
 // Exact historical 0.104490-second MP3 files, independently decoded.
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha);
 assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./assets/audio/'+meta.file),'offline asset remains listed');
}
assert.equal(new Set(original.map(row=>row[2])).size,3,'each original voice is distinct');
console.log('PASS all three original short murmur effects, exact historical bytes, existing dispatch IDs and offline assets.');
