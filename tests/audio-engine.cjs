'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../dist/assets/audio'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const ORIGIN='https://game.test',BASE=ORIGIN+'/assets/audio/';
function harness({storage=new Map(),iphone=false,edit,production=false,noAudio=false}={}){
 const listeners={},docL={},audios=[],timers=new Map(),gains=[];let id=0;
 class FakeAudio{constructor(src){this._src=src;this.currentTime=0;this.duration=100;this.loop=false;this.paused=true;this.events={};this.blessed=false;this.v=1;audios.push(this)}
  set src(v){this._src=v;this.currentTime=0}get src(){return this._src}
  set volume(v){if(!iphone)this.v=v}get volume(){return iphone?1:this.v}
  addEventListener(k,f){this.events[k]=f}fire(k){this.events[k]?.()}
  play(){if(iphone&&!this.blessed&&!inGesture)return Promise.reject(Error('NotAllowed'));this.blessed=true;this.paused=false}pause(){this.paused=true}removeAttribute(){this._src=''}load(){}}
 let inGesture=false;
 class FakeContext{constructor(){this.state='running';this.destination={}}createMediaElementSource(a){return{connect:g=>g.element=a}}createGain(){const g={gain:{value:1},connect(){}};gains.push(g);return g}resume(){}}
 const document={hidden:false,currentScript:{src:BASE+'audio.js'},addEventListener:(k,f)=>docL[k]=f,querySelectorAll:()=>[]};
 const window={location:{origin:ORIGIN,href:ORIGIN+'/index.html',search:''},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},addEventListener:(k,f)=>listeners[k]=f,Audio:noAudio?undefined:FakeAudio,
  setInterval:f=>{timers.set(++id,f);return id},clearInterval:i=>timers.delete(i),navigator:iphone?{userAgent:'iPhone'}:{},AudioContext:iphone?FakeContext:undefined};
 window.parent=window;
 const c=vm.createContext({window,document,URL,URLSearchParams});vm.runInContext(read('manifest.js'),c);
 const m=c.SundanceAudioManifest;
 if(!production){Object.keys(m.scenes).forEach(k=>m.scenes[k]=null);Object.keys(m.effects).forEach(k=>m.effects[k]=null);m.ambience.forEach(q=>q.assets=[]);m.assets={};m.playlist=[];m.playlists=[];
 const add=(k,o={})=>m.assets[k]={file:'tracks/'+k+'.mp3',...o};
 for(const k of ['village','run','rj','stretch','cue','song1','song2','song3','wind','ding'])add(k);
 m.scenes.village='village';m.scenes.downhill='run';
 const rule=i=>m.music.find(r=>r.id===i);rule('rj-riding').assets=['rj'];rule('run-final-stretch').assets=['stretch'];rule('patrol-rescue').assets=['cue'];
 m.ambience.find(r=>r.id==='amb-mountain-wind').assets=['wind'];m.effects.coin='ding';m.effects['quest-new']='ding';
 m.playlist.push({id:'a',asset:'song1',playlists:['Chill']},{id:'b',asset:'song2'},{id:'c',asset:'song3',playlists:['Chill']});
 }
 edit?.(m);vm.runInContext(read('audio.js'),c);
 const A=window.SundanceAudio;
 return{A,m,audios,storage,listeners,docL,document,gains,tap(){inGesture=true;A.unlock(true);inGesture=false},run(){for(let i=0;i<200&&timers.size;i++)for(const f of [...timers.values()])f()},
  playing:()=>audios.filter(a=>!a.paused&&a.src&&!a.src.startsWith('data:')).map(a=>a.src.replace(BASE+'tracks/','').replace('.mp3','')).sort()};
}
const eq=(a,b,msg)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,msg);
let h=harness(),A=h.A;h.tap();
A.scene('village');h.run();eq(h.playing(),['village']);
A.scene('downhill');A.setContext({activity:'run',with:[]});h.run();eq(h.playing(),['run','wind']);
A.setContext({with:['rj']});h.run();eq(h.playing(),['rj','wind'],'companion row beats the place song');
A.state('final-stretch');h.run();eq(h.playing(),['stretch','wind'],'minigame priority beats character');
A.state('ride');A.setContext({with:[]});h.run();eq(h.playing(),['run','wind']);
A.setContext({activity:'explore'});A.scene('village');h.run();eq(h.playing(),['village'],'ambience and overrides stop on leaving');
A.scene('downhill');A.setContext({activity:'run'});A.state('final-stretch');A.companions(['rj']);h.run();eq(h.playing(),['stretch','wind']);
A.setContext({activity:'explore'});A.scene('village');h.run();eq(h.playing(),['village']);assert.equal(A.context().phase,undefined);eq(A.context().with,[]);
console.log('PASS place, companion, phase priority, ambience on/off, no leftovers or stale child context');
// iPod against overrides
A.playIpod('a');h.run();eq(h.playing(),['song1']);const song=h.audios.find(a=>a.src.includes('song1')&&!a.paused);song.currentTime=42;
A.scene('downhill');A.setContext({activity:'run'});h.run();eq(h.playing(),['song1','wind'],'iPod survives a scene change');
A.state('final-stretch');h.run();eq(h.playing(),['song1','wind'],'a row without overIpod leaves the iPod alone');
A.state('ride');A.setContext({with:['rj']});h.run();eq(h.playing(),['song1','wind'],'no iPod takeover without explicit approval');
assert.ok(h.m.music.every(r=>r.overIpod===false));
assert.deepEqual(JSON.parse(JSON.stringify(h.m.playlists)),[]);
h.m.music.find(r=>r.id==='rj-riding').overIpod=true;
h.m.music.find(r=>r.id==='patrol-rescue').overIpod=true;
A.setContext({with:[]});A.setContext({with:['rj']});h.run();eq(h.playing(),['rj','wind']);assert.equal(A.ipodState().interrupted,true);
A.setContext({with:[]});h.run();eq(h.playing(),['song1','wind']);assert.equal(h.audios.find(a=>a.src.includes('song1')&&!a.paused).currentTime,42,'resumes where it stopped');
A.pauseIpod();A.setContext({with:['rj']});h.run();eq(h.playing(),['rj','wind']);A.setContext({with:[]});h.run();eq(h.playing(),['wind'],'paused iPod stays paused after an override');
A.state('rescue');h.run();eq(h.playing(),['cue','wind']);h.audios.find(a=>a.src.includes('cue')&&!a.paused).fire('ended');h.run();eq(h.playing(),['wind'],'one-shot cue does not repeat');
A.state('ride');
for(let i=0;i<20;i++){A.scene(i%2?'village':'downhill');A.setContext({with:i%3?['rj']:[]})}h.run();assert.ok(h.playing().filter(x=>x!=='wind').length<=1,'rapid changes leave one music track');assert.equal(A.status().fading,0);
console.log('PASS iPod override, position resume, paused state, one-shot cue, rapid state changes');
// queue, shuffle, repeat, playlists, favorites
A.stopAll();A.scene('village');A.playIpod('a');const end=()=>{h.run();h.audios.filter(a=>!a.paused&&a.src.includes('song')).at(-1).fire('ended');h.run()};
assert.equal(A.setRepeat('one'),true);end();assert.equal(A.ipodState().trackId,'a');
A.setRepeat('all');end();end();end();assert.equal(A.ipodState().trackId,'a');
A.setRepeat('off');assert.equal(A.setPlaylist('list:Chill'),false);A.playIpod('a');end();assert.equal(A.ipodState().trackId,'b');end();assert.equal(A.ipodState().trackId,'c');end();assert.equal(A.ipodState().trackId,null);eq(h.playing(),['village']);
A.setPlaylist('all');A.setShuffle(true);A.playIpod('a');const seen=new Set(['a']);A.setRepeat('all');for(let i=0;i<2;i++){A.nextIpod();seen.add(A.ipodState().trackId)}assert.equal(seen.size,3,'shuffle visits each song once');
assert.equal(A.toggleFavorite('b'),false);assert.deepEqual(Array.from(A.playlists(),l=>l.id),['all']);assert.equal(A.setPlaylist('favorites'),false);assert.equal(A.ipodState().playlist,'all');
console.log('PASS repeat one/all/off, single library, shuffle, rejection of old categories');
// persistence
A.setShuffle(false);A.playIpod('b');h.run();h.audios.filter(a=>!a.paused&&a.src.includes('song2')).at(-1).currentTime=17;h.document.hidden=true;h.docL.visibilitychange();eq(h.playing(),[]);
let h2=harness({storage:h.storage});assert.equal(h2.A.ipodState().trackId,null,'reload never starts playback');assert.equal(h2.A.ipodState().lastTrackId,'b');h2.tap();h2.A.playIpod();h2.run();assert.equal(h2.audios.at(-1).currentTime,17);assert.equal(h2.A.ipodState().repeat,'all');
h2=harness({storage:new Map([['sundance-audio-preferences-v1','{"musicVolume":0.3,"sfxVolume":0.5,"muted":true}'],['sundance-audio-ipod-v1','{broken']])});assert.equal(h2.A.preferences().ipodVolume,.3);assert.equal(h2.A.preferences().muted,true);
console.log('PASS hidden page silent, iPod restored after reload, old and damaged settings');
// missing files, volumes, voices, ducking
h=harness();A=h.A;h.tap();A.scene('village');h.run();const v=h.audios.at(-1);
A.setPreferences({masterVolume:.5});h.run();assert.ok(Math.abs(v.v-.325)<1e-9);
for(let i=0;i<10;i++)A.effect('coin');assert.equal(A.status().activeEffects,6);
A.stopAll();A.scene('village');h.run();const v2=h.audios.filter(a=>a.src.includes('village')).at(-1);A.effect('quest-new');assert.ok(v2.v<.2,'music ducks');h.audios.at(-1).fire('ended');assert.ok(Math.abs(v2.v-.325)<1e-9);
v2.fire('error');h.run();eq(h.playing(),[]);assert.equal(A.status().missing.length,1);assert.equal(A.scene('village'),true);assert.equal(A.effect('jump'),false,'empty slot is silent');
console.log('PASS volumes, voice limit, ducking, missing file');
// simulated iPhone: volume is read-only and only tapped elements may play
h=harness({iphone:true});A=h.A;h.tap();const made=h.audios.length;A.scene('village');h.run();eq(h.playing(),['village']);
A.scene('downhill');h.run();eq(h.playing(),['run']);A.playIpod('a');h.run();eq(h.playing(),['song1']);
for(let i=0;i<30;i++){A.scene(i%2?'village':'downhill');h.run()}assert.equal(h.audios.length,made,'elements are reused, not created');
A.setPreferences({ipodVolume:.25});h.run();assert.ok(h.gains.some(g=>Math.abs(g.gain.value-.25)<1e-9),'volume goes through Web Audio');
console.log('PASS simulated iPhone element reuse and gain volume');
// Three consecutive failures are bounded; installed tracks can retry without opening an external preview.
h=harness({edit:m=>{for(const [i,id] of ['a','b','c'].entries())m.assets['song'+(i+1)].file='songs/'+id+'.mp3'}});A=h.A;h.tap();A.scene('village');A.setAutoIpod(true);A.setShuffle(false);A.setRepeat('all');A.playIpod('a');h.run();
const bad=id=>{const m=h.audios.find(a=>!a.paused&&a.src.endsWith('/songs/'+id+'.mp3'));assert.ok(m,'active '+id);m.fire('error');h.run()};
bad('a');assert.equal(A.ipodState().trackId,'a');bad('a');assert.equal(A.ipodState().trackId,'b');assert.equal(A.ipodState().lastTrackId,'b');assert.ok(A.library().find(t=>t.id==='a').retry);
bad('b');bad('b');assert.equal(A.ipodState().trackId,'c');bad('c');bad('c');assert.equal(A.ipodState().trackId,null);assert.equal(A.autoIpod(),false);
h.listeners.online();assert.ok(A.library().every(t=>t.available));assert.ok(A.playIpod('c'));h.run();A.setRepeat('off');h.audios.find(a=>!a.paused&&a.src.endsWith('/songs/c.mp3')).fire('ended');h.run();assert.equal(A.ipodState().trackId,null);assert.equal(A.autoIpod(),false);h.listeners.online();assert.equal(A.autoIpod(),false);assert.ok(A.playIpod('a'));
console.log('PASS one retry, persisted next track, bounded failures, online recovery, and repeat-off rest');
// Offline byte ranges in the service worker
(async()=>{const sw=fs.readFileSync(path.join(dir,'../../sw.js'),'utf8');const fn=sw.slice(sw.indexOf('async function ranged'),sw.indexOf('async function offline'));
 const ranged=new Function('Response',fn+'return ranged')(Response),req=r=>({headers:new Headers(r?{range:r}:{})}),hit=()=>new Response(new Uint8Array([0,1,2,3,4,5]));
 let r=await ranged(req('bytes=1-3'),hit());assert.equal(r.status,206);eq([...new Uint8Array(await r.arrayBuffer())],[1,2,3]);assert.equal(r.headers.get('Content-Range'),'bytes 1-3/6');
 r=await ranged(req('bytes=-2'),hit());eq([...new Uint8Array(await r.arrayBuffer())],[4,5]);assert.equal((await ranged(req(),hit())).status,200);assert.equal((await ranged(req('bytes=9-'),hit())).status,416);
 console.log('PASS offline range requests')})().catch(e=>{console.error(e);process.exitCode=1});

// Shipped user-supplied files: local-only URLs, settings and real manifest assignments.
{
 const h=harness({production:true}),A=h.A;
 assert.equal(Object.keys(h.m.assets).length,346); // separate new shared Hailey and Blake cues in this review
 for(const a of Object.values(h.m.assets))assert.ok(fs.existsSync(path.join(dir,a.file)),a.file);
 assert.equal(A.library().length,83);assert.equal(A.playlist().length,0);
 h.tap();A.scene('village');h.run();assert.ok(h.playing().some(x=>x.includes('Cocoa-Stroll')));
 A.scene('downhill');A.setContext({activity:'run'});h.run();assert.ok(h.playing().some(x=>x.includes('Easy-Turns')));assert.ok(h.playing().some(x=>x.includes('Ridge-wind')));
 A.setPreferences({musicOn:false});h.run();assert.ok(!h.playing().some(x=>x.includes('Easy-Turns')));assert.ok(h.playing().some(x=>x.includes('Ridge-wind')));
 A.setPreferences({sfxOn:false});h.run();assert.equal(h.playing().length,0);assert.equal(A.effect('coin'),false);
 A.setPreferences({musicOn:true,sfxOn:true});h.tap();h.run();assert.ok(h.playing().some(x=>x.includes('Easy-Turns')));assert.ok(A.effect('coin'));assert.ok(A.effect('carve-scream'));
 A.setContext({activity:'explore',area:'lockerYurt',zone:''});A.scene('locker-search');h.run();assert.ok(h.playing().some(x=>x.includes('LOCKER-MUSIC-01')));
 A.scene('locker-polaroid');h.run();assert.ok(h.playing().some(x=>x.includes('LOCKER-MUSIC-02')));
 for(const id of ['locker-dial','locker-stuck','locker-unlock','locker-open','locker-close','locker-paper','locker-clothes','locker-skis','locker-wallet','locker-bag'])assert.ok(A.effect(id),id);
 A.scene('yurt');h.run();assert.ok(!h.playing().some(x=>x.includes('LOCKER-MUSIC')));A.setPreferences({muted:true});h.run();assert.equal(A.effect('locker-dial'),false);assert.equal(h.playing().length,0);
 console.log('PASS user supplied locker search/Polaroid transitions, ten effects, exit and mute');
 A.setPreferences({muted:false});h.tap();A.scene('outfit-sneak');h.run();assert.ok(h.playing().some(x=>x.includes('OUTFIT-MUSIC-01')));
 for(const id of ['outfit-hanger','outfit-cloth','outfit-boots','outfit-board','outfit-snap','outfit-off','outfit-tada','outfit-caught'])assert.ok(A.effect(id),id);
 A.scene('village');h.run();assert.ok(!h.playing().some(x=>x.includes('OUTFIT-MUSIC')));A.setPreferences({muted:true});h.run();assert.equal(A.effect('outfit-caught'),false);
 console.log('PASS supplied tiptoe music, eight outfit effects, scene restoration and mute');
 console.log('PASS all 169 supplied audio asset paths, 83 unavailable song metadata entries, real scene assignments, independent music/SFX toggles');
}

// Returning to the game must bring the music back, however the browser reports it.
{const h=harness();h.tap();h.A.scene('village');h.run();const on=()=>h.audios.filter(a=>!a.paused&&a.src.includes('village')).length;assert.equal(on(),1);
 h.document.hidden=true;h.docL.visibilitychange();h.listeners.pagehide();assert.equal(on(),0);
 h.document.hidden=false;h.docL.visibilitychange();h.listeners.pageshow();assert.equal(on(),1);
 h.audios.find(a=>!a.paused&&a.src.includes('village')).pause();assert.equal(on(),0);h.tap();assert.equal(on(),1);
 console.log('PASS music returns after switching apps and after a system pause.')}

// Regression: mute a fading outgoing music track immediately, and never leak a failed voice.
{const h=harness();h.tap();h.A.scene('village');h.run();h.A.scene('downhill');assert.ok(h.A.status().fading>0);h.A.setPreferences({musicOn:false});assert.deepEqual(h.playing(),[],'music off stops BOTH tracks before fading timer runs');h.A.setPreferences({musicOn:true});h.run();assert.ok(h.playing().includes('run'));console.log('PASS music mute during crossfade and resume')}
{const h=harness({noAudio:true});h.tap();assert.equal(h.A.effect('quest-new'),false);assert.equal(h.A.status().activeEffects,0,'failed element creation removes voice and duck state');console.log('PASS failed voice cannot leak an active entry')}

{const h=harness({production:true}),A=h.A;h.tap();A.scene('village');h.run();
 const talk=()=>h.audios.filter(a=>!a.paused&&a.src.includes('Murmur-'));
 assert.ok(A.effect('murmur-a'));assert.equal(talk().length,1);
 const first=talk()[0];assert.ok(A.effect('dialogue-confirm'));assert.ok(A.effect('murmur-b'));assert.ok(first.paused);assert.equal(talk().length,1);
 const second=talk()[0];assert.ok(A.effect('murmur-b'));assert.ok(second.paused);assert.equal(talk().length,1,'same variant replays on a rapid A press, not layered');
 assert.ok(A.effect('murmur-c'));assert.equal(talk().length,1);assert.equal(A.stopMurmur(),true);assert.equal(talk().length,0,'leaving dialogue cuts off speech');assert.ok(h.audios.some(a=>!a.paused&&a.src.includes('UI-SFX-03')),'click is separate');
 A.effect('murmur-c');A.setPreferences({sfxOn:false});assert.equal(talk().length,0);assert.equal(A.effect('murmur-c'),false);
 console.log('PASS longer murmur: rapid A restarts same/different variants, no overlapping murmurs, independent confirm click, close/mute immediate') }

{const h=harness({production:true}),A=h.A;h.tap();A.scene('map-owlInterior');h.run();
 const laughing=()=>h.audios.filter(a=>!a.paused&&/HAILEY-SFX-(?:04|03)/.test(a.src));
 assert.ok(A.effect('hailey-shared-laugh'));assert.ok(A.effect('blake-laugh'));assert.equal(laughing().length,2,'two distinct current voices can overlap');
 A.stopEffect('hailey-shared-laugh');A.stopEffect('blake-laugh');assert.equal(laughing().length,0,'shared interaction cancellation stops both');
 A.setPreferences({sfxOn:false});assert.equal(A.effect('hailey-shared-laugh'),false);assert.equal(A.effect('blake-laugh'),false);
 assert.ok(h.m.assets['HAILEY-SFX-03'].approved===true&&h.m.assets['HAILEY-SFX-04'].approved===true,'both selected temporary cues are approved');
 console.log('PASS separate Hailey and Blake laugh voices, overlap, cancel and mute')
}
