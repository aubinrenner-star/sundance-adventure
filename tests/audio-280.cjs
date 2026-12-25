// iPod Shuffle switch. No packages needed.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const D=path.join(__dirname,'..','dist'),read=f=>fs.readFileSync(path.join(D,f),'utf8');
const box={};box.window=box;vm.runInNewContext(read('assets/audio/manifest.js'),box);
const M=JSON.parse(JSON.stringify(box.SundanceAudioManifest));
M.playlist=[{id:'a',title:'A',src:'tracks/TITLE-MUSIC-02_Sundance-Morning.mp3'},{id:'b',title:'B',src:'tracks/TITLE-MUSIC-01_First-Chair.mp3'}];
const made=[];class Audio{constructor(src){this.src=src;this.paused=true;made.push(this)}play(){this.paused=false;return {then:ok=>ok()}}pause(){this.paused=true}addEventListener(){}removeAttribute(){}load(){}}
const store={},win={Audio,URL,URLSearchParams,navigator:{userActivation:{isActive:true}},location:{href:'https://x.test/index.html',origin:'https://x.test'},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},sessionStorage:{getItem:()=>null,setItem(){}},addEventListener(){},setInterval:()=>1,clearInterval(){},SundanceAudioManifest:M};
win.window=win.parent=win.self=win;vm.runInNewContext(read('assets/audio/audio.js'),win);
const A=win.SundanceAudio,now=()=>A.status().activeTrack?.kind;
A.unlock?.();A.scene('map-cafe');assert.equal(now(),'scene');
A.setAutoIpod(true);assert.equal(now(),'ipod','shuffle replaces area music');assert(A.ipodState().auto);
A.scene('gin-rummy');assert.equal(now(),'scene','a minigame keeps its song');A.scene('map-cafe');assert.equal(now(),'ipod','and the iPod returns');
A.setPreferences({musicOn:false});A.scene('gin-rummy');assert.equal(now(),'ipod','game music off: iPod keeps playing');
A.setPreferences({musicOn:true});A.scene('map-cafe');
const first=A.ipodState().trackId;A.nextIpod();assert.notEqual(A.ipodState().trackId,first,'skip');
A.pauseIpod();A.restIpod();A.autoIpod();assert.equal(now(),'scene','a chosen pause sticks');
A.playIpod();A.stopIpod();assert(A.autoIpod(),'returns after the title screen');
A.setAutoIpod(false);assert.equal(now(),'scene');assert(!A.autoIpod());
for(const p of ['index.html','new-game.html','sprite-repair-v14.html']){const s=read(p);for(const bit of ['ipodShuffleLabel()]',"mainItems.splice(1,0,'iPod')","openIpod(toggleDownhillPause)",'a.autoIpod?.()'])assert(s.includes(bit),p+' '+bit)}
console.log('audio 280 checks passed');
// All 83 songs have a place to go and a level that sits with the game's music.
const songs=box.SundanceAudioManifest.playlist,names=JSON.parse(fs.readFileSync(path.join(__dirname,'..','tools','ipod-songs.json'),'utf8'));
assert.strictEqual(songs.length,83);assert.strictEqual(Object.values(names).sort().join(),Array.from(songs,t=>t.id).sort().join());
for(const t of songs){assert.strictEqual(t.localFile,'songs/'+t.id+'.mp3');assert(t.volume>0&&t.volume<.5,t.id+' level')}
console.log('83 songs registered');

// Local installation discovery never treats absent songs as playable or fetches outside the game.
;(async()=>{
 const registered=box.SundanceAudioManifest.playlist,ids=registered.slice(0,2).map(t=>t.id);
 function newSession(installed,store={},call=false){
  const requested=[],w={...win,SundanceAudioManifest:box.SundanceAudioManifest,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},location:{href:'https://x.test/index.html?call='+(call?'1':'0'),origin:'https://x.test'},fetch:async u=>{requested.push(u);assert.equal(u,'https://x.test/assets/audio/songs/installed.json');return {ok:true,json:async()=>installed}}};
  w.window=w.parent=w.self=w;vm.runInNewContext(read('assets/audio/audio.js'),w);
  return {api:w.SundanceAudio,requested}
 }
 const saved={},p=newSession(ids,saved);await new Promise(r=>setImmediate(r));
 assert.equal(p.api.library().length,83);assert.equal(p.api.playlist().length,2);assert.deepEqual(Array.from(p.api.playlist(),t=>t.id),ids);
 assert.equal(p.api.playIpod(registered[2].id),false);p.api.unlock(true);p.api.scene('map-cafe');assert(p.api.setAutoIpod(true));assert.equal(p.api.status().activeTrack.kind,'ipod');
 p.api.seekIpod(42);p.api.scene('gin-rummy');assert(p.api.ipodState().interrupted);p.api.scene('map-cafe');assert.equal(p.api.ipodState().position,42);
 p.api.pauseIpod();p.api.restIpod();const restored=newSession(ids,saved);await new Promise(r=>setImmediate(r));assert.equal(restored.api.autoIpod(),false,'explicit pause persists after reload');assert(restored.api.playIpod());
 const empty=newSession([]);await new Promise(r=>setImmediate(r));assert.equal(empty.api.library().length,83);assert.equal(empty.api.playlist().length,0);assert.equal(empty.api.setAutoIpod(true),false);
 const silent=newSession(ids,{},true);await new Promise(r=>setImmediate(r));const before=made.length;assert.equal(silent.api.setAutoIpod(true),false);silent.api.unlock(true);silent.api.scene('map-cafe');assert.equal(made.length,before);
 const local=path.join(D,'assets/audio/songs/installed.json');if(fs.existsSync(local)){const actual=JSON.parse(fs.readFileSync(local,'utf8'));assert(actual.every(id=>registered.some(t=>t.id===id)&&fs.statSync(path.join(D,'assets/audio/songs',id+'.mp3')).size>10000));console.log(actual.length+' private audio files validated; '+(83-actual.length)+' unavailable')}
 // Synchronous private install registry also works when the JSON request is unavailable.
 const registry=registered.map(t=>t.id),oldPrefs={'sundance-audio-ipod-v1':JSON.stringify({playlist:'friend:RJ',favorites:[registry[0]],trackId:registry[0],position:22})};
 const preloaded={...win,SundanceAudioManifest:box.SundanceAudioManifest,SundanceInstalledSongs:registry,localStorage:{getItem:k=>oldPrefs[k]||null,setItem:(k,v)=>oldPrefs[k]=v},fetch:async()=>{throw Error('offline JSON')}};
 preloaded.window=preloaded.parent=preloaded.self=preloaded;vm.runInNewContext(read('assets/audio/audio.js'),preloaded);
 assert.equal(preloaded.SundanceAudio.library().filter(t=>t.available).length,83);
 assert.deepEqual(Array.from(preloaded.SundanceAudio.playlists(),p=>p.id),['all']);assert.equal(preloaded.SundanceAudio.ipodState().playlist,'all');
 assert.deepEqual(Array.from(preloaded.SundanceAudio.ipodState().favorites),[]);
 assert(registered.every(t=>!('friends' in t)&&!('playlists' in t)));
 if(fs.existsSync(local)){const script={};script.globalThis=script;vm.runInNewContext(read('assets/audio/songs/installed.js'),script);assert.deepEqual(Array.from(script.SundanceInstalledSongs).sort(),JSON.parse(fs.readFileSync(local,'utf8')).sort())}
 console.log('PASS all 83 private files recognized synchronously; legacy lists and favorites reset.');
 console.log('PASS local file discovery, missing file gate, shuffle resume, explicit pause persistence and call-safe');
})().catch(e=>{console.error(e);process.exitCode=1});
