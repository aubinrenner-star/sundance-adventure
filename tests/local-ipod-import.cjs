const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const mod=require('../dist/assets/audio/local-import.js'),manifest=[{id:'DEMO-1'},{id:'DEMO-2'}];
function wave(){const b=Buffer.alloc(44+320);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);for(let i=44;i<b.length;i+=2)b.writeInt16LE((i%40<20?1:-1)*500,i);return b}
function zip(items){let locals=[],dir=[],offset=0;for(const [name,plain,method] of items){const n=Buffer.from(name),compressed=method===8?zlib.deflateRawSync(plain):plain,crc=mod.crc32(plain),l=Buffer.alloc(30),d=Buffer.alloc(46);l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(method,8);l.writeUInt32LE(crc,14);l.writeUInt32LE(compressed.length,18);l.writeUInt32LE(plain.length,22);l.writeUInt16LE(n.length,26);d.writeUInt32LE(0x02014b50);d.writeUInt16LE(20,4);d.writeUInt16LE(20,6);d.writeUInt16LE(method,10);d.writeUInt32LE(crc,16);d.writeUInt32LE(compressed.length,20);d.writeUInt32LE(plain.length,24);d.writeUInt16LE(n.length,28);d.writeUInt32LE(offset,42);locals.push(l,n,compressed);dir.push(d,n);offset+=30+n.length+compressed.length}const central=Buffer.concat(dir),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(items.length,8);end.writeUInt16LE(items.length,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);return new Blob([...locals,central,end])}
(async()=>{const plain=wave(),file=zip([['songs/DEMO-1_beep.wav',plain,8],['DEMO-2.wav',plain,0],['../../DEMO-1.wav',plain,0],['other.wav',plain,0]]);const rows=await mod.readZip(file,manifest);assert.deepEqual(rows.map(x=>x.id),['DEMO-1','DEMO-2']);for(const a of rows){const b=await mod.extract(file,a);assert.equal(b.type,'audio/wav');assert.deepEqual(Buffer.from(await b.arrayBuffer()),plain)}await assert.rejects(mod.readZip(zip([['DEMO-1.wav',plain,0],['DEMO-1_beep.wav',plain,0]]),manifest),/Duplicate/);await assert.rejects(mod.readZip(zip([['other.wav',plain,0]]),manifest),/No matching/);await assert.rejects(mod.extract(file,{...rows[0],crc:1}),/Damaged/);assert.equal(mod.identify('DEMO-10.wav',manifest),null);console.log('PASS ZIP stored/deflated, recognized track IDs, path/unknown/duplicate/CRC guard, fabricated audio byte-exact')})().catch(e=>{console.error(e);process.exitCode=1});
const host={URL,URLSearchParams,location:{origin:'https://test.local',href:'https://test.local/index.html'},SundanceAudioManifest:{scenes:{},effects:{},assets:{},playlist:[{id:'DEMO-1',title:'Test one',localFile:'songs/DEMO-1.mp3'},{id:'DEMO-2',title:'Test two',localFile:'songs/DEMO-2.mp3'}]},navigator:{},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};
host.window=host.parent=host;vm.runInNewContext(fs.readFileSync('dist/assets/audio/audio.js','utf8'),host);const api=host.SundanceAudio;
assert.equal(api.playlist().length,0);
assert(api.setLocalSongs([['DEMO-1','blob:https://test.local/one'],['DEMO-2','https://unknown.test/two.mp3'],['WRONG','blob:https://test.local/other']]));
assert.deepEqual(Array.from(api.playlist(),t=>t.id),['DEMO-1']);assert.equal(api.playlist()[0].src,'blob:https://test.local/one');
api.setLocalSongs([]);assert.equal(api.playlist().length,0);console.log('PASS real audio engine recognizes only local registered blob IDs, rejects remote and unknown sources');
// Simulated persistent IndexedDB across independent runtime loads; no network reachable.
(async()=>{
 const disk=new Map(),fakeIdb={open(){const req={};setImmediate(()=>{req.result={close(){},transaction(){let tx={objectStore(){return {put(item){disk.set(item.id,item);return {}},getAll(){return {result:[...disk.values()]}},clear(){disk.clear();return {}}}}};setImmediate(()=>tx.oncomplete?.());return tx}};req.onsuccess()});return req}};
 let seq=0;function session(){const installed=[],root={Blob,Response,TextDecoder,Uint8Array,Uint32Array,DataView,DecompressionStream,setTimeout,indexedDB:fakeIdb,URL:{createObjectURL:()=>('blob:https://test.local/'+(++seq)),revokeObjectURL(){}},location:{pathname:'/game/index.html'},navigator:{storage:{persist:async()=>true}},SundanceAudioManifest:{playlist:manifest},SundanceAudio:{setLocalSongs:rows=>{installed.splice(0,installed.length,...rows)},stopIpod(){}}};vm.runInNewContext(fs.readFileSync('dist/assets/audio/local-import.js','utf8'),root);return {lib:root.SundanceLocalAudio,installed}}
 const one=session(),f=zip([['DEMO-1.wav',wave(),8],['DEMO-2.wav',wave(),0]]);Object.defineProperty(f,'name',{value:'private.zip'});
 const r=await one.lib.importFiles([f]);assert.equal(r.saved,2);assert.equal(r.available,2);assert.equal(one.installed.length,2);assert.equal(disk.size,2);
 const two=session();assert.equal(await two.lib.refresh(),2);assert.deepEqual(Array.from(two.installed,x=>x[0]),['DEMO-1','DEMO-2']);
 assert.notEqual(two.installed[0][1],one.installed[0][1]);await two.lib.clear();assert.equal(disk.size,0);assert.equal(await two.lib.refresh(),0);
 console.log('PASS ZIP import, persisted Blob reload in independent session, private clear (simulated IndexedDB)');
})().catch(e=>{console.error(e);process.exitCode=1});

// Every real playlist metadata filename is accepted without placing any recording in the repository.
require('../dist/assets/audio/manifest.js');
const registered=global.SundanceAudioManifest.playlist;
assert.equal(registered.length,83);
const ids=registered.map(t=>mod.identify(t.artist+' — '+t.title+'.mp3',registered)?.id);
assert.deepEqual(ids,registered.map(t=>t.id));
assert.equal(new Set(ids).size,83);
assert.equal(mod.identify("Blink-182 — What's My Age Again -.mp3",registered)?.id,registered.find(t=>t.title==="What’s My Age Again?")?.id||registered.find(t=>t.title==="What's My Age Again?")?.id);
assert.equal(mod.identify('A — B.mp3',[{id:'x',artist:'A',title:'B'},{id:'y',artist:'A',title:'B'}]),null);
for(const f of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 const s=fs.readFileSync('dist/'+f,'utf8');
 assert.ok(!s.includes('iPod: Not found yet'));
 assert.match(s,/\.\.\.\(ownsIpod\(\)\?\[ipodShuffleLabel\(\)\]:\[\]\)/);
}
console.log('PASS all 83 artist-title filename metadata, punctuation and ambiguity guards, discovery-gated Sound menu');
const hostHead=fs.readFileSync(__dirname+'/yurt-split.cjs','utf8').split('let p=boot(),r=p.run;')[0].replace(/^const assert=.*?fs=require\('node:fs'\);/s,'const vm=require("node:vm");');
const {boot}=new Function('require','assert','fs',hostHead+';return {boot}')(require,assert,fs);
const game=boot(),r=game.run;
r("gotReady=true;delete foundItems['found-ipod-classic'];delete foundItems['found-headphones']");
assert.equal(r("audioSettingRows().length"),3);
r("foundItems['found-ipod-classic']=true");assert.equal(r("audioSettingRows().length"),4);
assert.equal(r("audioSettingRows()[3]"),'iPod: Need headphones');
r("foundItems['found-headphones']=true");assert.equal(r("audioSettingRows()[3]"),'iPod: No songs installed');
console.log('PASS actual runtime Sound menu hidden before discovery and headphones gate after discovery');
