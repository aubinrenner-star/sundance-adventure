const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const w={};
new Function('window','globalThis',fs.readFileSync('dist/assets/audio/manifest.js','utf8'))(w,w);
const m=w.SundanceAudioManifest,cache=JSON.parse(fs.readFileSync('dist/sw.js','utf8').match(/const FILES=(\[.*?\]);/)[1]);
assert.ok(Object.keys(m.assets).length>=139);
for(const a of Object.values(m.assets)){assert.ok(fs.existsSync(path.join('dist/assets/audio',a.file)),a.file);assert.ok(cache.includes('./assets/audio/'+a.file),a.file);}
for(const v of [...Object.values(m.effects),...Object.values(m.scenes)].flat())if(v)assert.ok(m.assets[v],v);
const keys=Object.keys(m.scenes).filter(k=>/^(map|lift|run)-/.test(k));assert.equal(m.scenes['lift-operator'],m.scenes['lift-ray'],'approved Chair Bounce reuse');const distinct=keys.filter(k=>k!=='lift-operator');assert.equal(new Set(distinct.map(k=>m.scenes[k])).size,distinct.length);
for(const k of ['map-deliInterior','map-redsSummit','map-flatheadUpper','map-cafe','map-rayBase','lift-reds','lift-jakes','lift-flathead','lift-ray','run-stampede','run-outlaw-trail','rental-shift','mandan-tour','avalanche','carve-runner','ollie-simon','gin-rummy'])assert.ok(m.scenes[k],k);
assert.ok(m.playlist.every(t=>!t.src&&!t.asset),'unprovided songs must not play');
console.log('PASS '+distinct.length+' distinct map/lift/run tracks, all supplied paths cached, no external recordings');
