// Ski School no longer lends replacement gear from the locker. Saves that already borrowed keep it after reload.
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const file of ['dist/index.html','dist/new-game.html','dist/sprite-repair-v14.html','dist/finale-preview.html']){
 const source=fs.readFileSync(file,'utf8');
 assert.ok(!source.includes('reclaimEmergencyGear'),file+' offers no borrowed gear');
 const restore=source.match(/emergencyLoaned=Object\.fromEntries\((\[[^\]]*\])/)[1];
 assert.ok(restore.includes("'boots'"),file+' keeps earlier loaner boots after reload');
}
console.log('no borrow ok');
