'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../dist/assets/audio'),manifestJS=fs.readFileSync(path.join(dir,'manifest.js'),'utf8'),audioJS=fs.readFileSync(path.join(dir,'audio.js'),'utf8');
const ORIGIN='https://game.test',BASE=ORIGIN+'/assets/audio/';
function harness({configured=false,embedded=false,storage=new Map(),noAudio=false}={}){
 const listeners={},documentListeners={},frames=[],messages=[],audios=[];
 class FakeAudio{constructor(src){this.src=src;this.currentTime=0;this.volume=1;this.loop=false;this.paused=true;this.calls=0;this.events={};audios.push(this)}addEventListener(k,fn){this.events[k]=fn}play(){this.calls++;this.paused=false}pause(){this.paused=true}removeAttribute(){this.src=''}load(){}fire(k){this.events[k]?.()}}
 const document={hidden:false,currentScript:{src:BASE+'audio.js'},addEventListener(k,fn){documentListeners[k]=fn},querySelectorAll:q=>q==='iframe'?frames:[]};
 const parent={location:{origin:ORIGIN},SundanceAudio:{preferences:()=>({musicVolume:.2,sfxVolume:.7,muted:false})},postMessage:(d,o)=>messages.push({d,o})};
 const window={location:{origin:ORIGIN,href:ORIGIN+'/downhill/index.html',search:embedded?'?embedded=1':''},parent:null,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},addEventListener:(k,fn)=>listeners[k]=fn};window.parent=embedded?parent:window;if(!noAudio)window.Audio=FakeAudio;
 const context=vm.createContext({window,document,URL,URLSearchParams});vm.runInContext(manifestJS,context);
 let m=context.SundanceAudioManifest;
 Object.keys(m.scenes).forEach(k=>m.scenes[k]=null);Object.keys(m.effects).forEach(k=>m.effects[k]=null);m.ambience.forEach(q=>q.assets=[]);m.assets={};m.playlist=[];m.playlists=[];
 if(configured){Object.assign(m.scenes,{village:'tracks/village.ogg',park:'tracks/park.m4a',downhill:'../bad.mp3',pipeline:'https://other.test/evil.mp3',lift:'broken.wav'});Object.assign(m.effects,{coin:'effects/coin.wav',crash:'effects/crash.mp3',door:'/remote.wav',pickup:'effects/missing.wav'});m.playlist.push({id:'one',title:'First',artist:'Artist',src:'tracks/one.mp3'},{id:'two',title:'Second',src:'tracks/two.ogg'},{id:'bad',src:'../bad.mp3'},{id:'one',src:'tracks/duplicate.mp3'},{id:'empty',src:null})}
 vm.runInContext(audioJS,context);
 return {a:window.SundanceAudio,m,window,document,listeners,documentListeners,frames,messages,audios,storage,addFrame:source=>{let f={contentWindow:source,isConnected:true,hidden:false};frames.push(f);return f},msg:(d,source,origin=ORIGIN)=>listeners.message({data:d,source,origin})}
}
const plain=x=>JSON.parse(JSON.stringify(x));
// The engine now has more volume channels; these checks cover the original three.
const core=q=>({musicVolume:q.musicVolume,sfxVolume:q.sfxVolume,muted:q.muted});
let h=harness(),a=h.a;assert.equal(Object.keys(h.m.scenes).length>=18,true);assert.equal(Object.values(h.m.scenes).every(v=>v===null),true);assert.equal(Object.values(h.m.effects).every(v=>v===null),true);assert.deepEqual(plain(a.playlist()),[]);assert.deepEqual(core(a.preferences()),{musicVolume:.65,sfxVolume:.8,muted:false});a.scene('title');a.effect('coin');a.unlock();assert.equal(h.audios.length,0);assert.equal(a.playIpod('unknown'),false);assert.equal(a.nextIpod(),false);assert.equal(a.scene('unknown'),false);
h=harness({configured:true});a=h.a;let storage=h.storage;
assert.deepEqual(plain(a.playlist()).map(x=>x.id),['one','two']);a.scene('village');let v=h.audios.at(-1);assert.equal(v.src,BASE+'tracks/village.ogg');assert.equal(v.loop,true);assert.ok(v.paused);assert.equal(a.effect('coin'),false);
h.listeners.pointerdown({isTrusted:false});assert.equal(v.calls,0);h.listeners.pointerdown({isTrusted:true});assert.equal(v.calls,1);assert.equal(v.paused,false);a.scene('village');a.unlock();assert.equal(v.calls,1,'same scene and unlock must not duplicate playback');
a.scene('park');let p=h.audios.at(-1);assert.equal(v.paused,true);assert.equal(p.src,BASE+'tracks/park.m4a');assert.equal(p.calls,1);a.scene('downhill');assert.equal(p.paused,true);assert.equal(a.status().activeTrack,null);a.scene('pipeline');assert.equal(a.status().activeTrack,null);a.scene('park');p=h.audios.at(-1);
a.setPreferences({musicVolume:.3,sfxVolume:.2,muted:false});assert.equal(p.volume,.3);for(let i=0;i<10;i++)a.effect('coin');assert.equal(a.status().activeEffects,6);const e=h.audios.at(-1);assert.equal(e.volume,.2);assert.equal(e.loop,false);e.fire('ended');assert.equal(a.status().activeEffects,5);a.setPreferences({sfxVolume:.55});assert.equal(h.audios.at(-2).volume,.55);assert.equal(a.effect('door'),false);
a.setPreferences({muted:true,musicVolume:2,sfxVolume:-2});assert.deepEqual(core(a.preferences()),{musicVolume:1,sfxVolume:0,muted:true});assert.equal(p.paused,true);assert.equal(a.status().activeEffects,0);a.setPreferences({muted:false,sfxVolume:.2});a.unlock();p=h.audios.at(-1);assert.equal(p.paused,false);a.setPreferences({musicVolume:'not numeric',muted:'not bool'});assert.equal(a.preferences().musicVolume,1);assert.equal(a.preferences().muted,false);
assert.equal(a.setPreferences({musicVolume:.4,sfxVolume:.6}).musicVolume,.4);
let re=harness({configured:true,storage});assert.deepEqual(core(re.a.preferences()),{musicVolume:.4,sfxVolume:.6,muted:false});
h.document.hidden=true;h.documentListeners.visibilitychange();assert.ok(p.paused);assert.equal(a.effect('coin'),false);h.document.hidden=false;h.documentListeners.visibilitychange();assert.equal(p.paused,false);a.effect('crash');h.listeners.pagehide();assert.equal(a.status().activeEffects,0);assert.equal(p.paused,true);h.listeners.pageshow();assert.equal(p.paused,false);
console.log('PASS empty manifest, safe missing slots, trusted gesture unlock, single looping track, URL restrictions, bounded polyphony, preferences, visibility/pause/resume');
assert.equal(a.playIpod('one'),true);let one=h.audios.at(-1);assert.equal(one.loop,false);assert.equal(p.paused,true);assert.equal(one.src,BASE+'tracks/one.mp3');one.currentTime=12;a.scene('village');assert.equal(h.audios.at(-1),one);assert.equal(a.ipodState().trackId,'one');a.pauseIpod();assert.equal(one.paused,true);assert.equal(a.ipodState().position,12);a.playIpod('one');assert.equal(h.audios.at(-1),one);assert.equal(one.paused,false);assert.equal(one.currentTime,12);a.nextIpod();let two=h.audios.at(-1);assert.equal(two.src,BASE+'tracks/two.ogg');assert.equal(two.loop,false);two.fire('ended');assert.equal(a.ipodState().trackId,null);assert.equal(h.audios.at(-1).src,BASE+'tracks/village.ogg');a.playIpod('one');let track=h.audios.at(-1);track.fire('ended');assert.equal(a.ipodState().trackId,'two');a.stopIpod();assert.equal(a.ipodState().trackId,null);a.playIpod('two');a.nextIpod();assert.equal(a.ipodState().trackId,'one');a.stopIpod();
a.scene('lift');let bad=h.audios.at(-1);bad.fire('error');assert.equal(a.status().activeTrack,null);let n=h.audios.length;a.scene('lift');assert.equal(h.audios.length,n);a.effect('pickup');let miss=h.audios.at(-1);miss.fire('error');assert.equal(a.effect('pickup'),false);assert.equal(h.audios.at(-1),miss);
console.log('PASS iPod playlist filtering, override, pause/resume position, next/end/stop scene restore; failing media is silent and not retried');
h=harness({configured:true});a=h.a;a.unlock();const child={};let attached=h.addFrame(child);const cue={type:'sundance-audio-event',kind:'scene',id:'park'};h.msg(cue,{},ORIGIN);assert.equal(a.status().scene,null);h.msg(cue,child,'https://untrusted.test');assert.equal(a.status().scene,null);attached.hidden=true;h.msg(cue,child);assert.equal(a.status().scene,null);attached.hidden=false;attached.isConnected=false;h.msg(cue,child);assert.equal(a.status().scene,null);attached.isConnected=true;h.msg({...cue,id:'__proto__'},child);assert.equal(a.status().scene,null);h.msg(cue,child);assert.equal(a.status().scene,'park');h.msg({type:'sundance-audio-event',kind:'effect',id:'coin'},child);assert.equal(a.status().activeEffects,1);h.msg({type:'sundance-audio-event',kind:'preference',id:'muted'},child);assert.equal(a.preferences().muted,false);
let emb=harness({embedded:true,configured:true});assert.equal(emb.a.status().embedded,true);emb.a.scene('park');emb.a.effect('coin');emb.a.scene('park');emb.a.unlock();assert.equal(emb.audios.length,0);assert.deepEqual(emb.messages.map(x=>plain(x)),[{d:{type:'sundance-audio-event',kind:'scene',id:'park'},o:ORIGIN},{d:{type:'sundance-audio-event',kind:'effect',id:'coin'},o:ORIGIN}]);const nested={};emb.addFrame(nested);emb.msg({type:'sundance-audio-event',kind:'effect',id:'crash'},nested);assert.equal(emb.messages.length,3);assert.equal(emb.messages.at(-1).d.id,'crash');assert.equal(emb.a.setPreferences({muted:true}).muted,false);assert.equal(emb.storage.size,0);assert.equal(emb.a.playIpod('one'),false);
assert.doesNotThrow(()=>{const x=harness({noAudio:true,configured:true});x.a.unlock();x.a.scene('park');x.a.effect('coin')});
console.log('PASS attached same-origin child validation, nested relay, no child preference/progress writes, no Audio environment');
(async()=>{
 const q=harness({configured:true}),a=q.a;a.scene('village');const v=q.audios.at(-1);let attempts=0;
 v.play=()=>{attempts++;if(attempts===1)return Promise.reject(new Error('Autoplay denied'));v.paused=false;return Promise.resolve()};
 a.unlock();await Promise.resolve();assert.equal(v.calls,0);assert.equal(a.status().activeTrack.playing,false);assert.equal(attempts,1);
 q.listeners.keydown({isTrusted:true});await Promise.resolve();assert.equal(attempts,2);assert.equal(a.status().activeTrack.playing,true);
 a.setPreferences({muted:true});assert.equal(v.paused,true);console.log('PASS autoplay rejection caught, next gesture can safely retry');
})().catch(e=>{console.error(e);process.exitCode=1})

{const h=harness({configured:true}),child={};h.m.effects['murmur-a']='effects/speech.wav';h.addFrame(child);h.a.unlock();
 const cue={type:'sundance-audio-event',kind:'effect',id:'murmur-a'},stop={type:'sundance-audio-event',kind:'stop-murmur',id:'dialogue'};
 h.msg(cue,child);assert.equal(h.a.status().activeEffects,1);
 h.msg(stop,{},ORIGIN);assert.equal(h.a.status().activeEffects,1,'unattached frame cannot stop speech');
 h.msg(stop,child,'https://untrusted.test');assert.equal(h.a.status().activeEffects,1,'wrong origin cannot stop speech');
 h.msg(stop,child);assert.equal(h.a.status().activeEffects,0);
 const em=harness({configured:true,embedded:true});assert.equal(em.a.stopMurmur(),true);assert.deepEqual(plain(em.messages.at(-1)),{d:stop,o:ORIGIN});
 console.log('PASS child speech cancellation uses authenticated same-origin audio relay') }
