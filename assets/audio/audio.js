/* One soundtrack owner per game window; same-origin child games forward cues.
   All sound choices live in manifest.js (the master catalogue). This file only plays them. */
(function(root,factory){
 'use strict';
 const win=typeof window==='object'?window:root;
 const api=factory(win,typeof document==='object'?document:null,root.SundanceAudioManifest||win.SundanceAudioManifest||{scenes:{},effects:{},playlist:[]});
 win.SundanceAudio=api;root.SundanceAudio=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:this,function(win,doc,manifest){
'use strict';
const KEY='sundance-audio-preferences-v1',IPOD_KEY='sundance-audio-ipod-v1',MAX_VOICES=6,MAX_AMBIENCE=3;
const DEFAULT={masterVolume:1,musicVolume:.65,ipodVolume:.65,sfxVolume:.8,ambienceVolume:.6,voiceVolume:.9,muted:false,musicOn:true,sfxOn:true};
const VOLUMES=['masterVolume','musicVolume','ipodVolume','sfxVolume','ambienceVolume','voiceVolume'];
const PRIORITY={general:10,location:20,ipod:30,quest:40,character:50,minigame:60,critical:70,cinematic:80};
const SILENCE='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>v==null?[]:Array.isArray(v)?v:[v];
const word=v=>typeof v==='string'&&/^[a-zA-Z0-9:_-]{1,48}$/.test(v);
const scenes=manifest.scenes||{},effects=manifest.effects||{},assets=manifest.assets||{};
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
/* iPhone/iPad ignore element.volume and only let elements that were started by a tap play later. */
// Call-safe link disables audio at its source, not just the output volume.
let forcedCall=false;
try{const q=new URL(win.location.href).searchParams.get('call');if(q==='1'||q==='0'){forcedCall=q==='1';try{win.sessionStorage.setItem('sundance-call-mode-v1',forcedCall?'1':'0')}catch{}}else forcedCall=win.sessionStorage?.getItem('sundance-call-mode-v1')==='1'}catch{}
const nav=win.navigator||{},apple=/iP(hone|ad|od)/.test(nav.userAgent||'')||(/Macintosh/.test(nav.userAgent||'')&&nav.maxTouchPoints>1);
const clamp=v=>Math.min(1,Math.max(0,v));
function safePrefs(o,prior=DEFAULT){
 const n={...prior};if(!o||typeof o!=='object')return n;
 for(const k of VOLUMES)if(typeof o[k]==='number'&&Number.isFinite(o[k]))n[k]=clamp(o[k]);
 for(const k of ['muted','musicOn','sfxOn'])if(typeof o[k]==='boolean')n[k]=o[k];return n
}
function readJSON(k){try{return JSON.parse(win.localStorage.getItem(k)||'null')}catch{return null}}
function writeJSON(k,v){try{win.localStorage.setItem(k,JSON.stringify(v))}catch{}}
function readPrefs(){const s=readJSON(KEY),p=safePrefs(s);if(s&&typeof s.ipodVolume!=='number')p.ipodVolume=p.musicVolume;return p}
let prefs=readPrefs(),unlocked=false,hidden=!!doc?.hidden,sceneId=null,music=null,ipod=null,failed=new Set(),ducks=0,ac=null;
const silent=()=>forcedCall||prefs.muted||prefs.masterVolume<=0||!(prefs.musicOn&&prefs.musicVolume>0||prefs.sfxOn&&(prefs.sfxVolume>0||prefs.ambienceVolume>0||prefs.voiceVolume>0)||ipod&&!ipod.paused&&prefs.ipodVolume>0);
const voiceSet=new Set(),fading=new Set(),ambient=new Map(),buffers=new Map(),positions=new Map(),finished=new Set(),turns=new Map(),pool=[],events=[];
let host={},child={},listenerAt=null,order=null;
const saved=readJSON(IPOD_KEY)||{};
const box={trackId:word(saved.trackId)?saved.trackId:null,position:Number.isFinite(saved.position)?Math.max(0,saved.position):0,shuffle:!!saved.shuffle,auto:!!saved.auto,rest:!!saved.rest,repeat:['off','all','one'].includes(saved.repeat)?saved.repeat:'off',playlist:'all',clicker:saved.clicker!==false};
let remoteProvider=null,remoteIds=new Set(),remoteMetadata=new Map(),remoteSongs=new Map(),remoteExpires=new Map(),remotePending=null,remoteEpoch=0,remoteError='';
const note=(what,detail)=>{events.push({what,detail});if(events.length>60)events.shift()};
/* ---------- asset registry ---------- */
function source(v){
 if(v&&typeof v==='object')v=v.src??v.file;
 if(typeof v!=='string'||!v||!base)return null;
 if([...remoteSongs.values()].includes(v))return v; // only authenticated signed stream URLs registered by the provider
 if(v.startsWith('blob:'+origin+'/'))return v; // developer panel test tones only
 if(v.includes('\\')||v.includes('%')||v.includes('?')||v.includes('#')||v.startsWith('/')||v.split('/').some(p=>p==='..')||!/^[-_a-zA-Z0-9 .\/]+\.(mp3|m4a|ogg|wav|aac|mp4)$/i.test(v))return null;
 try{let u=new URL(v,base);return u.origin===origin&&u.href.startsWith(base)?u.href:null}catch{return null}
}
/* A slot may hold an asset ID, a file path, or a list of either. */
function asset(ref){
 if(typeof ref!=='string'&&(!ref||typeof ref!=='object'))return null;
 const a=typeof ref==='object'?ref:own(assets,ref)?assets[ref]:null,src=source(a?(a.file??a.src):ref);
 if(!src||failed.has(src)||(a&&a.available===false))return null;
 return {id:typeof ref==='string'&&a?ref:src,src,volume:a&&Number.isFinite(a.volume)?clamp(a.volume):1,loop:a?.loop,fadeIn:a?.fadeIn,fadeOut:a?.fadeOut,start:Number(a?.start)||0,end:Number(a?.end)||0}
}
function pick(key,refs,mode){
 const usable=list(refs).map(asset).filter(Boolean);if(!usable.length)return null;
 let i=turns.get(key)??-1;i=mode==='random'?Math.floor(Math.random()*usable.length):(i+1)%usable.length;turns.set(key,i);return usable[i]
}
/* ---------- context and assignments ---------- */
function context(){
 if(embedded){try{return win.parent.SundanceAudio.context()}catch{return {}}}
 const c={...host,...child,scene:sceneId};
 c.with=[...new Set([...list(host.with),...list(child.with)])];return c
}
function matches(when,c){
 for(const [k,v] of Object.entries(when||{})){const have=list(c[k]);if(!list(v).some(x=>have.includes(x)))return false}
 return true
}
function rules(rows){
 const c=context();
 return list(rows).filter(r=>r&&r.id&&r.when&&Object.keys(r.when).length&&matches(r.when,c))
  .sort((a,b)=>(PRIORITY[b.priority]||0)-(PRIORITY[a.priority]||0)||Object.keys(b.when).length-Object.keys(a.when).length)
}
/* ---------- playback primitives ---------- */
function pause(a){try{a.pause()}catch{}}
function graph(){if(silent())return null;if(ac)return ac;const C=win.AudioContext||win.webkitAudioContext;if(!C)return null;try{ac=new C()}catch{}return ac}
function setLevel(a,n){
 n=clamp(n);
 if(apple&&graph()){try{if(!a._gain){const s=ac.createMediaElementSource(a);a._gain=ac.createGain();s.connect(a._gain);a._gain.connect(ac.destination)}a._gain.gain.value=n;return}catch{}}
 try{a.volume=n}catch{}
}
function level(m){
 const channel=m.kind==='ipod'?prefs.ipodVolume:m.kind==='ambience'?prefs.ambienceVolume:prefs.musicVolume;
 return prefs.masterVolume*channel*(m.volume??1)*(m.gain??1)*(m.fade??1)*(ducks>0?.35:1)
}
function apply(m){setLevel(m.audio,level(m))}
function ramp(m,to,ms,done){
 if(m.timer){win.clearInterval(m.timer);m.timer=null}
 if(!(ms>0)||typeof win.setInterval!=='function'||hidden){m.fade=to;apply(m);done?.();return}
 const from=m.fade??1,steps=Math.max(1,Math.round(ms/40));let i=0;
 m.timer=win.setInterval(()=>{i++;m.fade=from+(to-from)*Math.min(1,i/steps);apply(m);if(i>=steps){win.clearInterval(m.timer);m.timer=null;done?.()}},40)
}
function bind(a,event,fn){try{a.addEventListener(event,fn)}catch{try{a['on'+event]=fn}catch{}}}
function takeElement(src){
 if(silent()||!src||typeof win.Audio!=='function')return null;
 try{
  let a=apple?pool.pop():null;const remote=[...remoteSongs.values()].includes(src);if(remote){a??=new win.Audio();a.crossOrigin='anonymous';a.src=src}else if(a){try{a.removeAttribute('crossorigin')}catch{}a.src=src}else a=new win.Audio(src);
  a.preload='auto';return a
 }catch{return null}
}
function freeElement(a){
 pause(a);a._owner=null;
 if(silent()){try{a.removeAttribute('src')}catch{}return}
 if(apple){if(/^https:\/\//.test(a.src||'')&&new URL(a.src).origin!==origin){try{a.removeAttribute('src');a.load()}catch{}}if(pool.length<4&&!pool.includes(a))pool.push(a);return}
 try{a.removeAttribute('src');a.load()}catch{}
}
function deck(spec){
 const a=takeElement(spec.src);if(!a)return null;
 const m={...spec,audio:a,active:true,playing:false,pending:false,fade:1};a._owner=m;a.loop=!!spec.loop&&!spec.end;
 if(!a._bound){a._bound=true;
  bind(a,'error',()=>a._owner?.onerror?.());bind(a,'ended',()=>a._owner?.onended?.());
  bind(a,'timeupdate',()=>{const o=a._owner;if(o?.end&&a.currentTime>=o.end){if(o.loop){a.currentTime=o.start;}else o.onended?.()}});
 }
 const at=spec.at??spec.start;if(at>0){try{a.currentTime=at}catch{}bind(a,'loadedmetadata',()=>{if(a._owner===m&&a.currentTime<at-1)try{a.currentTime=at}catch{}})}
 return m
}
function drop(m,ms=0){
 if(!m||!m.active)return;m.active=false;
 const end=()=>{fading.delete(m);if(m.timer){win.clearInterval(m.timer);m.timer=null}if(m.audio._owner===m)freeElement(m.audio)};
 if(ms>0&&m.playing&&typeof win.setInterval==='function'&&!hidden){fading.add(m);if(fading.size>2){const old=fading.values().next().value;fading.delete(old);if(old.timer)win.clearInterval(old.timer);freeElement(old.audio)}ramp(m,0,ms,end)}else end()
}
function tryPlay(m,allowed){
 // A phone call or another app can pause the element without telling the game.
 if(m?.playing&&m.audio.paused===true&&!m.audio.ended)m.playing=false;
 if(!m||!m.active||m.audio._owner!==m||m.playing||!allowed())return;
 // An explicit resume may arrive while an earlier pause is still settling.
 // Remember that single request rather than recursively retrying AbortError.
 if(m.pending){if(m.audio.paused===true)m.resumePending=true;return}
 const a=m.audio;m.resumePending=false;
 const settle=(error=null)=>{
  m.pending=false;const retry=m.resumePending;m.resumePending=false;
  // Apple reuses primed elements. A stale promise from a retired owner must
  // never pause an element now playing another scene or effect.
  if(a._owner!==m){if(!a._owner)pause(a);return}
  if(!m.active||!allowed()){pause(a);m.playing=false;return}
  m.playing=!error&&!(a.paused===true&&!a.ended);
  if(error)note('play-rejected',m.id);
  if(!m.playing&&retry)tryPlay(m,allowed)
 };
 try{m.pending=true;let p=a.play();if(p&&typeof p.then==='function')p.then(()=>settle(),settle);else settle()}
 catch(e){settle(e)}
}
// MediaError 1 (aborted) and 2 (network) are recoverable, not missing media.
const transientMediaError=a=>[1,2].includes(a?.error?.code);
/* ---------- iPod library ---------- */
const installed=new Set(list(win.SundanceInstalledSongs).filter(word)),localSongs=new Map();
// Private catalogue is supplied by the authenticated Worker; it never lives in public source.
function clearRemotePending(){remoteEpoch++;remotePending?.controller?.abort();remotePending=null}
function remoteFresh(id){return remoteSongs.has(id)&&(remoteExpires.get(id)||0)>Date.now()+10000}
function setRemoteSongs(provider){
 if(embedded||forcedCall)return false;
 clearRemotePending();const wasRemote=ipod&&remoteIds.has(ipod.id)&&!localSongs.has(ipod.id);
 if(wasRemote)stopIpod();for(const m of [...fading])if(m.kind==='ipod'&&[...remoteSongs.values()].includes(m.src)){fading.delete(m);if(m.timer)win.clearInterval(m.timer);m.timer=null;if(m.audio._owner===m)freeElement(m.audio)}
 for(const u of remoteSongs.values()){failed.delete(u);strikes.delete(u)}
 remoteSongs.clear();remoteExpires.clear();remoteMetadata.clear();remoteProvider=null;remoteIds.clear();remoteError='';order=null;
 if(provider&&Array.isArray(provider.tracks)&&typeof provider.load==='function'&&/^https:\/\/[-_A-Za-z0-9.]+$/.test(provider.origin||'')){
  remoteProvider=provider;for(const t of provider.tracks.slice(0,100)){if(!t||typeof t.id!=='string'||!/^[-_A-Za-z0-9]{1,120}$/.test(t.id)||remoteMetadata.has(t.id)||typeof t.title!=='string'||!t.title||t.title.length>180||typeof t.artist!=='string'||t.artist.length>180)continue;remoteIds.add(t.id);remoteMetadata.set(t.id,{id:t.id,title:t.title,artist:t.artist,volume:Math.max(0,Math.min(1,Number(t.volume)||0))})}
 }
 updateMusic();return true
}
function trimRemote(id){for(const [k,u] of [...remoteSongs]){if(remoteSongs.size<=2)break;if(k===id)continue;remoteSongs.delete(k);remoteExpires.delete(k);failed.delete(u);strikes.delete(u)}}
function requestRemote(id){
 if(!remoteProvider||!remoteIds.has(id))return false;
 clearRemotePending();const epoch=remoteEpoch,provider=remoteProvider,controller=typeof AbortController==='function'?new AbortController():null;
 remotePending={id,controller};remoteError='';
 Promise.resolve().then(()=>provider.load(id,controller?.signal)).then(row=>{
  if(epoch!==remoteEpoch||provider!==remoteProvider)return;
  remotePending=null;const u=new URL(row?.url);if(u.origin!==provider.origin||u.pathname!=='/stream'||u.hash||u.username||u.password||u.searchParams.size!==1||!/^[-_A-Za-z0-9]+\.[a-f0-9]{64}$/.test(u.searchParams.get('cap')||'')||!Number.isFinite(row.expires)||row.expires<=Date.now()+10000||row.expires>Date.now()+16*60000)throw Error('Invalid private audio.');
  remoteSongs.set(id,u.href);remoteExpires.set(id,row.expires);failed.delete(u.href);strikes.delete(u.href);playIpod(id);trimRemote(id)
 }).catch(()=>{if(epoch!==remoteEpoch)return;remotePending=null;remoteError='Private music unavailable. Try again.';blockedByFailures=true;order=null;updateMusic()});return true
}

function setLocalSongs(entries){
 if(embedded||!Array.isArray(entries))return false;const ids=new Set((manifest.playlist||[]).map(t=>t.id)),next=new Map();
 for(const row of entries)if(Array.isArray(row)&&ids.has(row[0])&&typeof row[1]==='string'&&row[1].startsWith('blob:'+origin+'/'))next.set(row[0],row[1]);
 if(next.size===localSongs.size&&[...next].every(([id,u])=>localSongs.get(id)===u))return true;
 for(const u of localSongs.values()){failed.delete(u);strikes.delete(u)}for(const u of next.values()){failed.delete(u);strikes.delete(u)}
 localSongs.clear();for(const [id,u] of next)localSongs.set(id,u);order=null;misses=0;blockedByFailures=false;updateMusic();return true
}
// Only the private, locally supplied recordings listed by the installer are playable.
function loadInstalledSongs(){if(embedded||typeof win.fetch!=='function'||!base||installed.size>=(manifest.playlist||[]).length)return;try{Promise.resolve(win.fetch(new URL('songs/installed.json',base).href,{cache:'no-store',credentials:'same-origin'})).then(r=>r.ok?r.json():[]).then(ids=>{if(Array.isArray(ids))for(const id of ids)if(word(id))installed.add(id);order=null;updateMusic()}).catch(()=>{})}catch{}}
const strikes=new Map();let misses=0,blockedByFailures=false;
function playlist(){
 return library().filter(t=>t.available).map(({available,retry,...t})=>t)
}
/* Every registered song, including ones whose file has not been supplied yet. */
function library(){
 let seen=new Set(),p=[];
 for(const t of [...(Array.isArray(manifest.playlist)?manifest.playlist:[]),...remoteMetadata.values()]){
  if(!t||typeof t.id!=='string'||!t.id||seen.has(t.id))continue;
  const a=own(assets,t.asset)?assets[t.asset]:null,file=localSongs.get(t.id)??remoteSongs.get(t.id)??t.src??a?.file??(installed.has(t.id)&&t.localFile==='songs/'+t.id+'.mp3'?t.localFile:null),url=source(file);
  seen.add(t.id);p.push({id:t.id,title:t.title||a?.title||t.id,artist:t.artist||a?.artist||'',album:t.album||a?.album||'',src:file||'',volume:Number.isFinite(t.volume)?t.volume:Number.isFinite(a?.volume)?a.volume:1,available:(!!url&&!failed.has(url)||!url&&remoteIds.has(t.id))&&a?.available!==false,retry:!!url&&failed.has(url)&&a?.available!==false})
 }return p
}
const playable=()=>playlist().filter(t=>!failed.has(source(t.src)));
function playlists(){return [{id:'all',name:'All Songs',tracks:playlist().map(t=>t.id)}]}
function currentList(){return playlists()[0]}
function queue(){
 const ids=currentList().tracks.filter(id=>playable().some(t=>t.id===id));
 if(!box.shuffle)return ids;
 if(!order||order.length!==ids.length||order.some(id=>!ids.includes(id))){order=[...ids];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}
 return order
}
function saveBox(){writeJSON(IPOD_KEY,box)}
function rememberIpod(){
 if(!ipod)return;
 if(music?.kind==='ipod'&&music.id===ipod.id&&Number.isFinite(music.audio.currentTime))ipod.at=music.audio.currentTime;
 box.trackId=ipod.id;box.position=ipod.at||0;saveBox()
}
/* ---------- music decision ---------- */
function chosenRule(){
 const found=rules(manifest.music);
 for(const id of finished)if(!found.some(r=>r.id===id))finished.delete(id);
 for(const r of found){
  if(finished.has(r.id)||(ipod&&(!r.overIpod||!prefs.musicOn)))continue;
  const usable=list(r.assets).map(asset).filter(Boolean);if(!usable.length)continue;
  const a=(music?.rule===r.id&&usable.find(x=>x.id===music.id))||pick('music:'+r.id,r.assets,r.order);
  return {kind:'rule',rule:r.id,...a,loop:r.loop??a.loop??true,resume:!!r.resume,fadeIn:r.fadeIn??a.fadeIn??600,fadeOut:r.fadeOut??a.fadeOut??600,after:r.then||'resume'}
 }
 return null
}
/* iPod Shuffle yields to a minigame's own song while game music is on, then picks up where it left off. */
const GAME_SCENES=new Set(['rental-shift','mandan-tour','lift-operator','pipeline','park','baby-park','ollie-simon','rj-rescue','boot-hill','mandan','nacho','ski-utah','snow-cannon','trail-lab','tamedog-lab','gin-rummy','rob-race','snowcat','avalanche','carve-painter','tom-goes-first','shadow-tag','carve-runner','powder-pinball']);
let rest=box.rest;
const yielding=()=>box.auto&&prefs.musicOn&&prefs.musicVolume>0&&GAME_SCENES.has(sceneId)&&!!asset(list(scenes[sceneId])[0]);
function musicWanted(){
 const rule=chosenRule(),placed=!!asset(list(scenes[sceneId])[0]);
 // A 'general' row only fills in where the place has no song of its own.
 if(rule&&!(placed&&rule.priority==='general'))return rule;
 if(ipod&&!yielding()){const t=playlist().find(t=>t.id===ipod.id);if(t&&remoteIds.has(t.id)&&!localSongs.has(t.id)&&!remoteFresh(t.id)&&music?.id!==t.id){if(!ipod.paused&&!remotePending&&!blockedByFailures)requestRemote(t.id)}else if(t&&source(t.src)&&!failed.has(source(t.src)))return {kind:'ipod',id:t.id,src:source(t.src),volume:t.volume,loop:false,at:ipod.at||0,fadeIn:300,fadeOut:300}}
 const ref=scenes[sceneId];if(!ref)return null;
 const a=(music?.kind==='scene'&&list(ref).map(asset).find(x=>x&&x.id===music.asset))||pick('scene:'+sceneId,ref);
 return a?{kind:'scene',...a,id:sceneId,asset:a.id,loop:true,resume:false,fadeIn:a.fadeIn??500,fadeOut:a.fadeOut??500}:null
}
const musicAllowed=()=>!silent()&&unlocked&&!hidden&&!prefs.muted&&!!music&&(prefs.musicOn||music.kind==='ipod')&&level({...music,fade:1})>0&&!(music.kind==='ipod'&&ipod?.paused);
function releaseMusic(ms){
 if(!music)return;const m=music;music=null;
 if(Number.isFinite(m.audio.currentTime)){if(m.resume)positions.set(m.id,m.audio.currentTime);if(m.kind==='ipod'&&ipod&&m.id===ipod.id)ipod.at=m.audio.currentTime}
 drop(m,ms)
}
function updateMusic(){
 if(embedded)return;if(silent()){shutdownAudio();return}
 const wanted=musicWanted();
 if(!wanted){releaseMusic(music?.fadeOut);updateAmbience();return}
 if(!music||music.src!==wanted.src||music.kind!==wanted.kind||music.id!==wanted.id||music.rule!==wanted.rule){
  const prior=music,interrupting=prior?.kind==='ipod'&&wanted.kind==='rule';
  if(interrupting&&ipod)ipod.after=wanted.after;
  if(prior?.kind==='rule'&&wanted.kind==='ipod'&&ipod){
   if(ipod.after==='restart')ipod.at=wanted.at=0;
   else if(ipod.after==='next'){const q=queue(),n=q[(q.indexOf(ipod.id)+1)%q.length];if(n&&n!==ipod.id){if(remoteIds.has(n)&&!source(library().find(t=>t.id===n)?.src)){ipod.after=null;requestRemote(n);return}ipod={id:n,paused:ipod.paused,at:0};return updateMusic()}}
  }
  releaseMusic(prior?.fadeOut);
  if(wanted.kind==='rule'&&wanted.resume&&positions.has(wanted.id))wanted.at=positions.get(wanted.id);
  if(wanted.kind==='ipod')wanted.at=ipod.at||0;
  const m=deck(wanted);if(!m){updateAmbience();return}
  music=m;note('music',(m.rule||m.id)+' ['+m.kind+']');
  m.onerror=()=>{
   if(music!==m||!m.active)return;
   if(m.kind!=='ipod'){const retry=transientMediaError(m.audio);if(!retry){note('missing-file',m.src);failed.add(m.src)}releaseMusic();if(retry){note('media-retry',m.id);updateAmbience()}else updateMusic();return}
   note('missing-file',remoteIds.has(m.id)?m.id:m.src);
   if(!ipod){failed.add(m.src);releaseMusic();updateMusic();return}
   strikes.set(m.src,(strikes.get(m.src)||0)+1);releaseMusic();
   if(strikes.get(m.src)<2){if(remoteIds.has(m.id)&&!localSongs.has(m.id)&&!remoteFresh(m.id)){if(!remotePending)requestRemote(m.id);return}updateMusic();return}
   const q=queue(),i=q.indexOf(ipod.id),next=q[i+1]??(box.repeat==='all'?q[0]:null);
   failed.add(m.src);order=null;misses++;
   if(next&&next!==ipod.id&&misses<3){if(remoteIds.has(next)&&!source(library().find(t=>t.id===next)?.src)){ipod=null;box.position=0;requestRemote(next);return}ipod={id:next,paused:ipod.paused,at:0};box.trackId=next;box.position=0;saveBox()}
   else{blockedByFailures=true;ipod=null}
   updateMusic()
  };
  m.onended=()=>{
   if(music!==m)return;
   if(m.kind==='rule'){finished.add(m.rule);positions.delete(m.id);updateMusic();return}
   if(m.kind!=='ipod')return;
   misses=0;strikes.delete(m.src);
   if(box.repeat==='one'){m.audio.currentTime=0;m.playing=false;tryPlay(m,musicAllowed);return}
   const q=queue(),i=q.indexOf(m.id),next=q[i+1]??(box.repeat==='all'?q[0]:null);
   box.position=0;ipod.at=0;
   if(next===m.id){m.audio.currentTime=0;m.playing=false;tryPlay(m,musicAllowed)}else if(!(next&&playIpod(next)))restIpod()
  };
  if(m.fadeIn>0&&prior&&prior.playing){m.fade=0;apply(m);ramp(m,1,m.fadeIn)}
 }
 if(!music.timer)apply(music);
 if(musicAllowed())tryPlay(music,musicAllowed);else{pause(music.audio);music.playing=false}
 updateAmbience()
}
/* ---------- ambience and simple positional sound ---------- */
function updateAmbience(){
 if(silent())return;
 const wanted=new Map();
 for(const r of rules(manifest.ambience)){const a=pick('amb:'+r.id,r.assets,'rotate');if(a)wanted.set(r.id,{a,gain:r.volume??1})}
 if(listenerAt)for(const e of list(manifest.emitters)){
  if(!e||e.area!==listenerAt.area||!(e.radius>0))continue;
  const near=1-Math.hypot(e.x-listenerAt.x,e.y-listenerAt.y)/e.radius;if(near<=0||!matches(e.when,context()))continue;
  const a=list(e.assets).map(asset).find(Boolean);if(a)wanted.set(e.id,{a,gain:near*(e.volume??1)})
 }
 const keep=new Set([...wanted.keys()].slice(0,MAX_AMBIENCE));
 for(const [id,m] of ambient)if(!keep.has(id)){ambient.delete(id);drop(m,400)}
 const allowed=()=>unlocked&&!hidden&&!prefs.muted&&prefs.sfxOn&&prefs.ambienceVolume>0&&prefs.masterVolume>0;
 for(const id of keep){
  const {a,gain}=wanted.get(id);let m=ambient.get(id);
  if(!m){m=deck({...a,kind:'ambience',loop:true});if(!m)continue;m.onerror=()=>{if(transientMediaError(m.audio))note('media-retry',m.id);else failed.add(m.src);ambient.delete(id);drop(m)};ambient.set(id,m)}
  m.gain=gain;apply(m);if(allowed())tryPlay(m,allowed);else{pause(m.audio);m.playing=false}
 }
}
/* ---------- effects and voice ---------- */
function duck(on){ducks=Math.max(0,ducks+on);for(const m of [music,...ambient.values()])if(m&&!m.timer)apply(m)}
function removeVoice(v){
 if(!voiceSet.has(v))return;voiceSet.delete(v);if(v.ducked)duck(-1);
 if(v.node){try{v.node.onended=null;v.node.stop()}catch{}return}
 if(v.audio){if(apple){freeElement(v.audio)}else{pause(v.audio);try{v.audio.removeAttribute('src');v.audio.load()}catch{}}}
}
function stopVoices(){for(const v of [...voiceSet])removeVoice(v)}
function voiceLevel(v){return prefs.masterVolume*(v.voice?prefs.voiceVolume:prefs.sfxVolume)*v.volume}
function startElement(v){
 const a=takeElement(v.src);if(!a){removeVoice(v);return false}v.audio=a;a.loop=false;setLevel(a,voiceLevel(v));
 v.onended=()=>removeVoice(v);v.onerror=()=>{if(transientMediaError(v.audio))note('media-retry',v.id);else{failed.add(v.src);note('missing-file',v.src)}removeVoice(v)};a._owner=v;
 if(!a._bound){a._bound=true;bind(a,'ended',()=>a._owner?.onended?.());bind(a,'error',()=>a._owner?.onerror?.())}
 try{let p=a.play();if(p&&typeof p.then==='function')p.then(()=>{if(!voiceSet.has(v)&&(!a._owner||a._owner===v))pause(a)},()=>removeVoice(v));return true}catch{removeVoice(v);return false}
}
function loadBuffer(src){
 if(!buffers.has(src)){
  if(buffers.size>=32)buffers.delete(buffers.keys().next().value);
  const expected=ac;let missing=false;
  const request=Promise.resolve().then(()=>win.fetch(src)).then(r=>{if(!r.ok){missing=r.status===404||r.status===410;throw Error('media unavailable')}return r.arrayBuffer()}).then(b=>expected!==ac||silent()?null:new Promise((ok,no)=>expected.decodeAudioData(b,ok,no))).catch(()=>{
   if(buffers.get(src)===request)buffers.delete(src);
   if(expected===ac&&!silent()){if(missing){failed.add(src);note('missing-file',src)}else note('buffer-retry',src)}
   return null
  });
  buffers.set(src,request)
 }return buffers.get(src)
}
function startBuffer(v){
 const asked=Date.now();
 loadBuffer(v.src).then(b=>{
  if(!voiceSet.has(v))return;if(!b||Date.now()-asked>500||hidden){removeVoice(v);return}
  try{const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=voiceLevel(v);n.connect(g);g.connect(ac.destination);v.node=n;v.gainNode=g;n.onended=()=>removeVoice(v);n.start(0,v.start||0)}catch{removeVoice(v)}
 });return true
}
function stopEffect(id){if(embedded)relay('stop-effect',id);for(const v of [...voiceSet])if(v.id===id)removeVoice(v)}
const murmurIds=['murmur-a','murmur-b','murmur-c'];
function stopMurmur(){if(embedded)return relay('stop-murmur','dialogue');for(const v of [...voiceSet])if(murmurIds.includes(v.id))removeVoice(v);return true}

function preloadEffect(id){if(!own(effects,id)||!unlocked||hidden||silent()||prefs.muted||!prefs.sfxOn||typeof win.fetch!=='function'||!graph())return false;for(const ref of list(effects[id])){const a=asset(ref);if(a&&!a.src.startsWith('blob:'))loadBuffer(a.src)}return true}
// A short, original cartoon siren: two smooth wee-woo sweeps, not a song.
function patrolSiren(){
 if(embedded||silent()||!unlocked||hidden||!prefs.sfxOn||prefs.sfxVolume<=0)return false;
 const c=graph();if(!c||c.state!=='running')return false;
 if([...voiceSet].some(v=>v.id==='patrol-siren'))return false;
 if(voiceSet.size>=MAX_VOICES)removeVoice(voiceSet.values().next().value);
 const v={id:'patrol-siren',volume:.26,voice:false};voiceSet.add(v);
 try{
  const rate=c.sampleRate,duration=1.28,b=c.createBuffer(1,Math.round(rate*duration),rate),samples=b.getChannelData(0);let phase=0;
  for(let i=0;i<samples.length;i++){
   const t=i/rate,cycle=t/.64,u=cycle-Math.floor(cycle);
   const freq=390+410*(.5-.5*Math.cos(2*Math.PI*u));
   phase+=2*Math.PI*freq/rate;
   const envelope=Math.min(1,t/.035,(duration-t)/.09)*(.82+.18*Math.cos(2*Math.PI*(u-.5)));
   samples[i]=envelope*(.82*Math.sin(phase)+.12*Math.sin(2*phase)+.06*Math.sin(3*phase));
  }
  const n=c.createBufferSource(),g=c.createGain();n.buffer=b;g.gain.value=voiceLevel(v);n.connect(g);g.connect(c.destination);
  v.node=n;v.gainNode=g;n.onended=()=>removeVoice(v);note('effect',v.id);n.start(0);return true;
 }catch{removeVoice(v);return false}
}
function effect(id){
 if(id==='patrol-siren')return patrolSiren();
 if(!own(effects,id))return false;if(embedded)return relay('effect',id);
 // New speech supersedes the previous line, even on a very fast A press.
 if(murmurIds.includes(id))stopMurmur();
 const own_=manifest.sceneEffects?.[sceneId]?.[id];
 const voice=list(manifest.voiceEffects).includes(id),a=(own_&&pick('fx:'+own_,own_))||pick('fx:'+id,effects[id]);
 if(silent()||!a||!unlocked||hidden||prefs.muted||!prefs.sfxOn)return false;
 const v={id,src:a.src,volume:a.volume,start:a.start,voice};if(voiceLevel(v)<=0)return false;
 if(voiceSet.size>=MAX_VOICES)removeVoice(voiceSet.values().next().value);
 voiceSet.add(v);if(voice||list(manifest.duckingEffects).includes(id)){v.ducked=true;duck(1)}
 note('effect',id);
 return typeof win.fetch==='function'&&graph()&&!a.src.startsWith('blob:')?startBuffer(v):startElement(v)
}
/* ---------- public control ---------- */
function prefCopy(){if(embedded){try{return win.parent.SundanceAudio.preferences()}catch{}}return {...prefs,...(forcedCall?{muted:true}:{} )}}
function relay(kind,id){
 if(!embedded)return false;
 try{win.parent.postMessage({type:'sundance-audio-event',kind,id},origin);return true}catch{return false}
}
/* iPhone only lets sound start from a finished tap (touchend, click, key), not from a finger going down.
   Spare elements must be readied inside one, or later songs wait for another tap and seem to start late. */
let primed=false;
/* The game follows the iPhone silent switch. Browsers without the Audio Session API ignore this. */
function quietWithPhone(){try{const s=nav.audioSession;if(s&&s.type!=='ambient')s.type='ambient'}catch{}}
function unlock(tapped=nav.userActivation?.isActive===true){
 if(embedded)return true;if(silent())return false;
 quietWithPhone();
 if(apple&&!tapped&&!unlocked)return false;
 unlocked=true;
 if(apple){
  if(graph()&&ac.state!=='running')try{ac.resume()?.catch?.(()=>{})}catch{}
  if(tapped&&!primed&&typeof win.Audio==='function'){primed=true;for(let i=pool.length;i<4;i++){try{const a=new win.Audio(SILENCE);a.play()?.then?.(()=>{if(silent()||!a._owner)pause(a)},()=>{const n=pool.indexOf(a);if(n>=0)pool.splice(n,1);primed=false});pool.push(a)}catch{}}}
 }
 updateMusic();preloadVoices(sceneId);return true
}
function scene(id,force=false){
 if(!own(scenes,id))return false;
 if(embedded){if(sceneId===id&&!force)return true;sceneId=id;sentPhase='';sentWith='';return relay('scene',id)}
 if(sceneId!==id){stopEffect('patrol-siren');sceneId=id;child={};note('scene',id);updateMusic()}else if(!music||!music.playing)updateMusic();preloadVoices(id);return true
}
/* A one-off scream dropped for loading late is never heard again, so fetch it as the run begins. */
function preloadVoices(id){
 if(!unlocked||hidden||prefs.muted||!prefs.sfxOn||prefs.masterVolume<=0||typeof win.fetch!=='function'||!graph())return;
 const shop=['map-rentals','map-smoInterior','map-giftInterior','ski-shop','shop','general-store'].includes(id);
 const shopFx=shop&&prefs.sfxVolume>0?['outfit-hanger','outfit-cloth','outfit-boots','outfit-board','outfit-snap','outfit-off','outfit-tada','step-in-click','equip','buy','sell','menu-confirm','menu-back']:[];
 const ready=[...(prefs.sfxVolume>0?murmurIds:[]),...shopFx,...(/^(downhill|carve-runner|run-)/.test(id)&&prefs.voiceVolume>0?list(manifest.voiceEffects):[])];
 for(const fx of new Set(ready))for(const ref of list(effects[fx])){const a=asset(ref);if(a&&!a.src.startsWith('blob:'))loadBuffer(a.src)}
 // Chase start/coin/result sounds can occur before the first asynchronous load finishes.
 // Warm the existing scene-specific clips, not just the common effect equivalents.
 if(id==='boot-hill'&&prefs.sfxVolume>0){
  const ownFx=manifest.sceneEffects?.[id]||{};
  for(const fx of ['game-start','coin','game-success','game-fail','button','brake','snowboard-carve'])for(const ref of list(ownFx[fx]||effects[fx])){const a=asset(ref);if(a&&!a.src.startsWith('blob:'))loadBuffer(a.src)}
 }
}
/* The master game describes what is happening: {area, activity, with:[..], talking, quest:[..]} */
let hostKey='';
function setContext(patch){
 if(embedded||!patch||typeof patch!=='object')return false;
 const next={...host,...patch},key=JSON.stringify(next);
 if(key===hostKey)return true;if(next.activity!==host.activity)child={};hostKey=key;host=next;updateMusic();return true
}
/* Games report their own phase ('intro','play','final-stretch') and who is riding along. */
let sentPhase='',sentWith='';
function state(phase){
 if(!word(phase))return false;
 if(embedded){if(phase===sentPhase)return true;sentPhase=phase;return relay('phase',phase)}
 if(child.phase!==phase){child={...child,phase};note('phase',phase);updateMusic()}return true
}
function companions(ids){
 const clean=list(ids).filter(word).slice(0,6),key=clean.join(',');
 if(embedded){if(key===sentWith)return true;sentWith=key;return relay('with',key||'-')}
 if(list(child.with).join(',')!==key){child={...child,with:clean};updateMusic()}return true
}
function listener(area,x,y){if(embedded||!list(manifest.emitters).length)return false;listenerAt={area,x,y};updateAmbience();return true}
function setPreferences(p){
 if(embedded||forcedCall)return prefCopy();prefs=safePrefs(p,prefs);writeJSON(KEY,prefs);if(silent()){shutdownAudio();return prefCopy()}
 // Outgoing decks are still audible until their fade ends. Apply channel toggles immediately.
 for(const m of [...fading]){const enabled=m.kind==='ipod'?prefs.ipodVolume>0:m.kind==='ambience'?prefs.sfxOn&&prefs.ambienceVolume>0:prefs.musicOn&&prefs.musicVolume>0;if(!enabled){fading.delete(m);if(m.timer)win.clearInterval(m.timer);m.timer=null;if(m.audio._owner===m)freeElement(m.audio)}else apply(m);}
 if(prefs.muted||!prefs.sfxOn||prefs.masterVolume===0)stopVoices();
 else for(const v of [...voiceSet]){if(voiceLevel(v)<=0)removeVoice(v);else if(v.gainNode)v.gainNode.gain.value=voiceLevel(v);else if(v.audio)setLevel(v.audio,voiceLevel(v))}
 if(!unlocked&&nav.userActivation?.isActive)unlock(true);else updateMusic();return {...prefs}
}
function playIpod(id){
 if(embedded)return false;
 if(remotePending&&(remotePending.id===id||typeof id!=='string'))return true;
 if(remotePending)clearRemotePending();
 if(typeof id==='string'){const retry=library().find(t=>t.id===id&&t.retry);if(retry){const u=source(retry.src);failed.delete(u);strikes.delete(u);order=null}}
 if(typeof id!=='string')id=ipod?.id||(playable().some(t=>t.id===box.trackId)?box.trackId:queue()[0]);
 const t=playlist().find(x=>x.id===id);
 if(!t||failed.has(source(t.src)))return false;
 if(remoteIds.has(id)&&!localSongs.has(id)&&!remoteFresh(id))return requestRemote(id);
 remoteError='';
 blockedByFailures=false;misses=0;rest=box.rest=false;if(ipod?.id===id)ipod.paused=false;else ipod={id,paused:false,at:id===box.trackId?box.position:0};
 box.trackId=id;saveBox();updateMusic();return true
}
function pauseIpod(){if(embedded)return false;if(remotePending){clearRemotePending();rest=box.rest=true;saveBox();if(!ipod)return true}if(!ipod)return false;ipod.paused=true;rest=box.rest=true;updateMusic();rememberIpod();return true}
function stopIpod(){if(embedded)return false;const pending=!!remotePending;if(pending)clearRemotePending();if(!ipod)return pending;rememberIpod();ipod=null;updateMusic();return true}
/* The Audio settings switch: shuffle every song behind the game until it is switched off. */
function setAutoIpod(on){
 if(embedded||forcedCall||on&&!playlist().length)return false;box.auto=!!on;blockedByFailures=false;misses=0;rest=box.rest=false;
 if(!on){saveBox();stopIpod();return false}
 box.shuffle=true;box.repeat='all';box.playlist='all';order=null;saveBox();
 const id=ipod?.id||queue()[0];if(id)playIpod(id);return true
}
/* Brings the shuffle back after the title screen or a reload. Never overrides a pause he chose. */
/* Three missing files in a row means the songs are not installed: stop trying. */
function autoIpod(){return !embedded&&!forcedCall&&box.auto&&!rest&&!ipod&&!remotePending&&!blockedByFailures&&queue().length?playIpod():false}
function restIpod(){if(embedded)return false;rest=box.rest=true;saveBox();return stopIpod()}
function step(by){
 if(embedded)return false;const q=queue();if(!q.length)return false;
 const i=q.indexOf(remotePending?.id??ipod?.id??box.trackId),id=q[i<0?0:(i+by+q.length)%q.length];
 if(!source(library().find(t=>t.id===id)?.src)&&remoteIds.has(id)){box.position=0;return requestRemote(id)}
 if(ipod?.id===id){ipod.at=0;if(music?.kind==='ipod')music.audio.currentTime=0}else{ipod={id,paused:false,at:0}}
 box.trackId=id;box.position=0;return playIpod(id)
}
const nextIpod=()=>step(1);
function previousIpod(){if(embedded)return false;if(music?.kind==='ipod'&&music.audio.currentTime>3){music.audio.currentTime=0;return true}return step(-1)}
function setShuffle(on){if(embedded)return false;box.shuffle=!!on;order=null;saveBox();return box.shuffle}
function setRepeat(mode){if(embedded||!['off','all','one'].includes(mode))return false;box.repeat=mode;saveBox();return true}
function setPlaylist(id){if(embedded||id!=='all')return false;box.playlist='all';order=null;saveBox();return true}
function toggleFavorite(){return false} // No favorites or separate playlists in this player.

function seekIpod(seconds){
 if(embedded||!ipod||!Number.isFinite(seconds))return false;
 const live=music?.kind==='ipod'?music.audio:null,end=live&&Number.isFinite(live.duration)?live.duration:Infinity,at=Math.max(0,Math.min(end-.5,seconds));
 ipod.at=at;if(live)try{live.currentTime=at}catch{}
 rememberIpod();return true
}
function setClicker(on){if(embedded)return false;box.clicker=!!on;saveBox();return box.clicker}
/* The wheel's click: an original few-millisecond snap like an old piezo clicker, so it needs no sound file. */
let clickSound=null;
function tick(){
 if(embedded||silent()||!box.clicker||!unlocked||hidden||prefs.muted||!prefs.sfxOn||prefs.masterVolume*prefs.sfxVolume<=0||!graph())return false;
 const volume=prefs.masterVolume*prefs.sfxVolume*.35;if(!(volume>0))return false;
 try{
  if(!clickSound){const n=Math.ceil(ac.sampleRate*.006);clickSound=ac.createBuffer(1,n,ac.sampleRate);const d=clickSound.getChannelData(0);for(let i=0;i<n;i++){const t=i/ac.sampleRate;d[i]=Math.sin(2*Math.PI*3600*t)*Math.exp(-t*1400)}}
  const src=ac.createBufferSource(),g=ac.createGain();src.buffer=clickSound;g.gain.value=volume;src.connect(g);g.connect(ac.destination);src.start();return true
 }catch{return false}
}
function ipodState(){
 if(embedded){try{return win.parent.SundanceAudio.ipodState()}catch{}}
 const live=music?.kind==='ipod'?music.audio:null,time=n=>Number.isFinite(n)?n:0;
 return {remoteLoading:remotePending?.id||null,remoteError,auto:!!box.auto,trackId:ipod?.id||null,lastTrackId:box.trackId,paused:!ipod||ipod.paused,playing:!!ipod&&!ipod.paused&&!!live&&!!music.playing,interrupted:!!ipod&&!!music&&music.kind!=='ipod',position:live?time(live.currentTime):time(ipod?ipod.at:box.position),duration:live?time(live.duration):0,shuffle:box.shuffle,repeat:box.repeat,clicker:box.clicker,playlist:currentList().id,playlistName:currentList().name,favorites:[]}
}
function status(){return {scene:sceneId,embedded,unlocked,hidden,muted:prefs.muted||forcedCall,callMode:forcedCall,silent:silent(),context:context(),activeTrack:music?{id:music.id,kind:music.kind,rule:music.rule||null,playing:music.playing,loop:!!music.loop}:null,fading:fading.size,ambience:[...ambient.keys()],activeEffects:voiceSet.size,missing:[...failed].map(u=>[...remoteSongs].find(([,url])=>url===u)?.[0]||u),events:events.slice(),ipod:ipodState()}}
function shutdownAudio(){
 // Do not create a context, media element, or play silence while the game is quiet.
 if(!music&&!ambient.size&&!voiceSet.size&&!fading.size&&!pool.length&&!ac){unlocked=false;primed=false;return}
 rememberIpod();unlocked=false;primed=false;stopVoices();
 for(const m of [...fading]){fading.delete(m);if(m.timer)win.clearInterval(m.timer);freeElement(m.audio)}
 releaseMusic(0);for(const m of ambient.values())drop(m);ambient.clear();
 for(const a of pool.splice(0)){pause(a);a._owner=null;try{a.removeAttribute('src')}catch{}}
 const prev=ac;ac=null;clickSound=null;buffers.clear();try{prev?.close?.()?.catch?.(()=>{})}catch{}
}
function stopAll(){clearRemotePending();stopVoices();for(const m of [...fading]){fading.delete(m);if(m.timer)win.clearInterval(m.timer);freeElement(m.audio)}ipod=null;releaseMusic(0);for(const m of ambient.values())drop(m);ambient.clear();sceneId=null;host={};hostKey='';child={};finished.clear();listenerAt=null}
/* Developer panel: retry files that failed and re-read the catalogue. */
function recover(){if(embedded)return;for(const u of [...failed])if(u.includes('/songs/'))failed.delete(u);strikes.clear();misses=0;blockedByFailures=false;order=null;}
function refresh(){failed.clear();strikes.clear();misses=0;blockedByFailures=false;order=null;buffers.clear();finished.clear();turns.clear();updateMusic()}
function attachedSource(source){if(!source||!doc?.querySelectorAll)return false;try{return Array.from(doc.querySelectorAll('iframe')).some(frame=>frame.contentWindow===source&&frame.isConnected!==false&&!frame.hidden)}catch{return false}}
function receive(e){
 const d=e?.data;if(!d||e.origin!==origin||!attachedSource(e.source)||d.type!=='sundance-audio-event')return;
 if(d.kind==='scene'&&own(scenes,d.id)){
  // The owner may have requested the same scene in its own API. A direct valid
  // child event is still a fresh request; nested frames forward it once.
  if(embedded){sceneId=d.id;relay('scene',d.id)}else scene(d.id)
 }else if(d.kind==='effect'&&own(effects,d.id))effect(d.id);
 else if(d.kind==='stop-murmur'&&d.id==='dialogue')stopMurmur();
 else if(d.kind==='stop-effect'&&own(effects,d.id))stopEffect(d.id);
 else if(d.kind==='phase'&&word(d.id)){if(embedded)relay('phase',d.id);else state(d.id)}
 else if(d.kind==='with'&&typeof d.id==='string'&&d.id.length<200){if(embedded)relay('with',d.id);else companions(d.id.split(',').filter(x=>x&&x!=='-'))}
}
function visibility(isHidden){
 // Returning to the page can fire visibilitychange and pageshow together. The second must not cancel the first's restart.
 if(!isHidden&&!hidden){updateMusic();return}
 hidden=isHidden;if(hidden){rememberIpod();stopVoices();for(const m of [...fading]){fading.delete(m);if(m.timer)win.clearInterval(m.timer);freeElement(m.audio)}}else if(!silent()&&ac&&unlocked&&ac.state!=='running')try{ac.resume()?.catch?.(()=>{})}catch{}if(music){music.playing=false;pause(music.audio)}for(const m of ambient.values()){m.playing=false;pause(m.audio)}updateMusic()}
try{win.addEventListener('message',receive);if(!embedded){
 const trusted=e=>{if(e?.isTrusted)unlock(!['pointerdown','touchstart'].includes(e.type))};
 for(const kind of ['pointerdown','pointerup','touchstart','touchend','click','keydown'])win.addEventListener(kind,trusted,{passive:true,capture:true});
 doc?.addEventListener('visibilitychange',()=>{if(!doc.hidden)recover();visibility(!!doc.hidden)});
 win.addEventListener('pagehide',()=>visibility(true));
 win.addEventListener('pageshow',()=>{recover();visibility(!!doc?.hidden)});
 win.addEventListener('online',()=>{recover();if(!installed.size)loadInstalledSongs();updateMusic()});
}}catch{}
loadInstalledSongs();
return Object.freeze({unlock,scene,effect,stopEffect,stopMurmur,preloadEffect,setPreferences,preferences:prefCopy,callMode:()=>forcedCall,silent,library,setLocalSongs,setRemoteSongs,setAutoIpod,autoIpod,restIpod,seekIpod,setClicker,tick,playlist,playlists,playIpod,pauseIpod,stopIpod,nextIpod,previousIpod,setShuffle,setRepeat,setPlaylist,toggleFavorite,ipodState,status,context,setContext,state,companions,listener,stopAll,refresh});
});
