/* One soundtrack owner per game window; same-origin child games forward cues. */
(function(root,factory){
 'use strict';
 const win=typeof window==='object'?window:root;
 const api=factory(win,typeof document==='object'?document:null,root.SundanceAudioManifest||win.SundanceAudioManifest||{scenes:{},effects:{},playlist:[]});
 win.SundanceAudio=api;root.SundanceAudio=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:this,function(win,doc,manifest){
'use strict';
const KEY='sundance-audio-preferences-v1', DEFAULT={musicVolume:.65,sfxVolume:.8,muted:false}, MAX_VOICES=6;
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o||{},k);
const scenes=manifest.scenes||{},effects=manifest.effects||{};
let origin='',base='',embedded=false;
try{
 origin=win.location.origin||'';
 base=new URL('.',doc?.currentScript?.src||new URL('assets/audio/audio.js',win.location.href)).href;
 if(win.parent&&win.parent!==win){
  try{embedded=win.parent.location.origin===origin&&!!win.parent.SundanceAudio}catch{}
  if(!embedded&&new URLSearchParams(win.location.search).get('embedded')==='1'){
   try{embedded=win.parent.location.origin===origin}catch{}
  }
 }
}catch{}
const validVolume=v=>typeof v==='number'&&Number.isFinite(v);
const clamp=v=>Math.min(1,Math.max(0,v));
function safePrefs(o,prior=DEFAULT){
 const n={...prior};if(!o||typeof o!=='object')return n;
 for(const k of ['musicVolume','sfxVolume'])if(validVolume(o[k]))n[k]=clamp(o[k]);
 if(typeof o.muted==='boolean')n.muted=o.muted;return n
}
function readPrefs(){try{return safePrefs(JSON.parse(win.localStorage.getItem(KEY)||'null'))}catch{return {...DEFAULT}}}
let prefs=readPrefs(),unlocked=false,hidden=!!doc?.hidden,sceneId=null,music=null,ipod=null,voiceSet=new Set(),failed=new Set();
function source(v){
 if(v&&typeof v==='object')v=v.src;
 if(typeof v!=='string'||!v||!base||v.includes('\\')||v.includes('%')||v.includes('?')||v.includes('#')||v.startsWith('/')||v.split('/').some(p=>p==='..')||!/^[-_a-zA-Z0-9 .\/]+\.(mp3|m4a|ogg|wav)$/i.test(v))return null;
 try{let u=new URL(v,base);return u.origin===origin&&u.href.startsWith(base)?u.href:null}catch{return null}
}
function playlist(){
 let seen=new Set(),p=[];
 for(const t of Array.isArray(manifest.playlist)?manifest.playlist:[]){
  if(!t||typeof t.id!=='string'||!t.id||seen.has(t.id)||!source(t.src))continue;
  seen.add(t.id);p.push({id:t.id,title:typeof t.title==='string'?t.title:t.id,artist:typeof t.artist==='string'?t.artist:'',src:t.src})
 }return p
}
function prefCopy(){if(embedded){try{return win.parent.SundanceAudio.preferences()}catch{}}return {...prefs}}
function relay(kind,id){
 if(!embedded)return false;
 try{win.parent.postMessage({type:'sundance-audio-event',kind,id},origin);return true}catch{return false}
}
function pause(a){try{a.pause()}catch{}}
function volume(a,n){try{a.volume=n}catch{}}
function removeVoice(v){if(!voiceSet.has(v))return;voiceSet.delete(v);pause(v.audio);try{v.audio.removeAttribute('src');v.audio.load()}catch{}}
function stopVoices(){for(const v of [...voiceSet])removeVoice(v)}
function releaseMusic(){if(!music)return;let m=music;music=null;m.active=false;pause(m.audio);try{m.audio.removeAttribute('src');m.audio.load()}catch{}}
function makeAudio(src){if(!src||failed.has(src)||typeof win.Audio!=='function')return null;try{const a=new win.Audio(src);a.preload='auto';return a}catch{return null}}
function bind(a,event,fn){try{a.addEventListener(event,fn)}catch{try{a['on'+event]=fn}catch{}}}
function canMusic(){return unlocked&&!hidden&&!prefs.muted&&prefs.musicVolume>0&&!ipod?.paused}
function musicWanted(){
 if(ipod){let t=playlist().find(t=>t.id===ipod.id);return t?{kind:'ipod',id:t.id,src:source(t.src),loop:false}:null}
 let src=source(scenes[sceneId]);return src?{kind:'scene',id:sceneId,src,loop:true}:null
}
function tryPlay(m){
 if(!m||m.playing||m.pending||!canMusic())return;
 try{m.pending=true;let p=m.audio.play();if(p&&typeof p.then==='function'){p.then(()=>{m.pending=false;if(!m.active||!canMusic())pause(m.audio);else m.playing=true},()=>{m.pending=false;m.playing=false})}else{m.pending=false;m.playing=true}}
 catch{m.pending=false;m.playing=false}
}
function pauseMusic(m){if(!m)return;pause(m.audio);m.playing=false}
function updateMusic(){
 if(embedded)return;
 let wanted=musicWanted();
 if(!wanted||!wanted.src||failed.has(wanted.src)){releaseMusic();return}
 if(!music||music.src!==wanted.src||music.kind!==wanted.kind||music.id!==wanted.id){
  releaseMusic();const a=makeAudio(wanted.src);if(!a)return;
  let m=music={...wanted,audio:a,active:true,playing:false,pending:false};a.loop=wanted.loop;
  bind(a,'error',()=>{failed.add(m.src);if(music===m){releaseMusic();if(ipod&&m.kind==='ipod')ipod=null;updateMusic()}});
  bind(a,'ended',()=>{if(music!==m||m.kind!=='ipod')return;const p=playlist(),i=p.findIndex(t=>t.id===m.id);if(i>=0){const next=p.slice(i+1).find(t=>!failed.has(source(t.src)));if(next&&playIpod(next.id))return}stopIpod()});
 }
 if(!music)return;volume(music.audio,prefs.musicVolume);
 if(canMusic())tryPlay(music);else pauseMusic(music);
}
function unlock(){if(embedded)return true;unlocked=true;updateMusic();return true}
function scene(id){
 if(!own(scenes,id))return false;
 if(embedded){if(sceneId===id)return true;sceneId=id;return relay('scene',id)}
 if(sceneId!==id){sceneId=id;updateMusic()}else if(!music||!music.playing)updateMusic();return true
}
function effect(id){
 if(!own(effects,id))return false;if(embedded)return relay('effect',id);
 const src=source(effects[id]);if(!src||!unlocked||hidden||prefs.muted||prefs.sfxVolume<=0)return false;
 const a=makeAudio(src);if(!a)return false;
 if(voiceSet.size>=MAX_VOICES)removeVoice(voiceSet.values().next().value);
 const v={audio:a};voiceSet.add(v);volume(a,prefs.sfxVolume);a.loop=false;
 bind(a,'ended',()=>removeVoice(v));bind(a,'error',()=>{failed.add(src);removeVoice(v)});
 try{let p=a.play();if(p&&typeof p.then==='function')p.then(()=>{if(!voiceSet.has(v))pause(v.audio)},()=>removeVoice(v));return true}catch{removeVoice(v);return false}
}
function setPreferences(p){if(embedded)return prefCopy();prefs=safePrefs(p,prefs);try{win.localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}if(prefs.muted||prefs.sfxVolume===0)stopVoices();else for(const v of voiceSet)volume(v.audio,prefs.sfxVolume);updateMusic();return {...prefs}}
function playIpod(id){
 if(embedded)return false;
 if(typeof id!=='string')id=ipod?.id||playlist()[0]?.id;
 const t=playlist().find(x=>x.id===id);
 if(!t||failed.has(source(t.src)))return false;
 if(ipod?.id===id)ipod.paused=false;else ipod={id,paused:false};
 updateMusic();return true
}
function pauseIpod(){if(embedded||!ipod)return false;ipod.paused=true;updateMusic();return true}
function stopIpod(){if(embedded||!ipod)return false;ipod=null;updateMusic();return true}
function nextIpod(){if(embedded)return false;const p=playlist().filter(t=>!failed.has(source(t.src)));if(!p.length)return false;const i=p.findIndex(x=>x.id===ipod?.id);return playIpod(p[(i+1)%p.length].id)}
function ipodState(){if(embedded){try{return win.parent.SundanceAudio.ipodState()}catch{}}return {trackId:ipod?.id||null,paused:!ipod||ipod.paused,playing:!!ipod&&!ipod.paused&&!!music?.playing,position:music?.kind==='ipod'&&Number.isFinite(music.audio.currentTime)?music.audio.currentTime:0}}
function status(){return {scene:sceneId,embedded,unlocked,hidden,muted:prefs.muted,activeTrack:music?{id:music.id,kind:music.kind,playing:music.playing,loop:music.loop}:null,activeEffects:voiceSet.size,ipod:ipodState()}}
function attachedSource(source){if(!source||!doc?.querySelectorAll)return false;try{return Array.from(doc.querySelectorAll('iframe')).some(frame=>frame.contentWindow===source&&frame.isConnected!==false&&!frame.hidden)}catch{return false}}
function receive(e){
 const d=e?.data;if(!d||e.origin!==origin||!attachedSource(e.source)||d.type!=='sundance-audio-event')return;
 if(d.kind==='scene'&&own(scenes,d.id)){
  // The owner may have requested the same scene in its own API. A direct valid
  // child event is still a fresh request; nested frames forward it once.
  if(embedded){sceneId=d.id;relay('scene',d.id)}else scene(d.id)
 }else if(d.kind==='effect'&&own(effects,d.id))effect(d.id)
}
try{win.addEventListener('message',receive);if(!embedded){
 const trusted=e=>{if(e?.isTrusted)unlock()};
 for(const kind of ['pointerdown','touchstart','keydown'])win.addEventListener(kind,trusted,{passive:true,capture:true});
 doc?.addEventListener('visibilitychange',()=>{hidden=!!doc.hidden;if(hidden)stopVoices();updateMusic()});
 win.addEventListener('pagehide',()=>{hidden=true;stopVoices();updateMusic()});
 win.addEventListener('pageshow',()=>{hidden=!!doc?.hidden;updateMusic()});
}}catch{}
return Object.freeze({unlock,scene,effect,setPreferences,preferences:prefCopy,playlist,playIpod,pauseIpod,stopIpod,nextIpod,ipodState,status});
});
