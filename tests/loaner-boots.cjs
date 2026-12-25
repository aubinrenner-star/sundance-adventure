// Sold snowboard boots must be recoverable from the yurt locker, like the board and bindings.
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const file of ['dist/index.html','dist/new-game.html','dist/sprite-repair-v14.html']){
 const source=fs.readFileSync(file,'utf8');
 const ids=source.match(/const recoveryGearIds=\(\)=>(\[[^\]]*\])/)[1];
 const restore=source.match(/emergencyLoaned=Object\.fromEntries\((\[[^\]]*\])/)[1];
 assert.ok(ids.includes("'boots'"),file+' offers loaner boots');
 assert.ok(restore.includes("'boots'"),file+' keeps loaner boots after reload');
}
console.log('loaner boots ok');
