'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const BASE='https://game.test/assets/audio/',ORIGIN='https://game.test',read=n=>fs.readFileSync('dist/assets/audio/'+n,'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function boot({buffers=false}={}){
 const requests=[],pending=[],elements=[],docL={},winL={},timers=new Map(),decoded=[],playedBuffers=[];let timerId=0;let fail=null;
 class Audio{
  constructor(src){this.src=src;this.currentTime=0;this.duration=100;this.paused=true;this.ended=false;this.events={};elements.push(this)}
  addEventListener(k,f){this.events[k]=f}
  removeAttribute(){this.src=''} load(){}
  pause(){this.paused=true}
  play(){this.paused=false;if(this.src?.startsWith('data:'))return Promise.resolve();
   return new Promise((resolve,reject)=>pending.push({a:this,src:this.src,resolve,reject,done:false}))}
 }
 class Ctx{
  constructor(){this.state='running';this.destination={}}
  createMediaElementSource(){return {connect(){}}} createGain(){return {gain:{value:1},connect(){}}}
  resume(){return Promise.resolve()} close(){return Promise.resolve()}
  decodeAudioData(bytes,ok){decoded.push(bytes);ok(bytes)}
  createBufferSource(){return {connect(){},start(){playedBuffers.push(this.buffer)},stop(){}}}
 }
 const doc={hidden:false,currentScript:{src:BASE+'audio.js'},addEventListener:(k,f)=>docL[k]=f,querySelectorAll:()=>[]};
 const win={location:{href:ORIGIN+'/index.html',origin:ORIGIN,search:''},navigator:{userAgent:'iPhone'},Audio,AudioContext:Ctx,
  localStorage:{getItem:()=>null,setItem(){}},addEventListener:(k,f)=>winL[k]=f,
  setInterval:f=>{timers.set(++timerId,f);return timerId},clearInterval:i=>timers.delete(i)};
 if(buffers)win.fetch=async url=>{requests.push(url);if(url.endsWith('installed.json'))return {ok:true,json:async()=>[]};if(fail&&url.includes(fail)){fail=null;return {ok:false,status:503};}return{ok:true,status:200,arrayBuffer:async()=>url}};
 win.parent=win;const c=vm.createContext({window:win,document:doc,URL,URLSearchParams});vm.runInContext(read('manifest.js'),c);vm.runInContext(read('audio.js'),c);
 const A=win.SundanceAudio,M=c.SundanceAudioManifest;
 const latest=part=>pending.filter(p=>!p.done&&p.src.includes(part)).at(-1);
 function resolve(p){assert.ok(p);assert.equal(p.done,false);p.done=true;p.resolve()}
 function reject(p,name){assert.ok(p);p.done=true;p.reject(Object.assign(new Error(name),{name}))}
 async function settle(){for(let i=0;i<8;i++){for(const p of pending.filter(p=>!p.done))resolve(p);await flush();for(const f of [...timers.values()])f()}for(let i=0;i<25;i++)for(const f of [...timers.values()])f()}
 return {A,M,requests,elements,decoded,playedBuffers,latest,resolve,reject,settle,doc,docL,winL,pending,failOnce:s=>fail=s};
}
const tasks=[];
function check(name,fn){tasks.push([name,fn])}
check('stale shop music promise cannot stop new Owl Bar deck',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();A.scene('map-rentals');const old=h.latest('Gear-Counter');
 A.scene('map-owlInterior');const now=h.latest('map-owl');assert.ok(old&&now);assert.equal(old.a,now.a,'rapid transition reuses the same iPhone element');
 h.resolve(now);await flush();assert.equal(A.status().activeTrack.playing,true);h.resolve(old);await flush();
 assert.equal(now.a.paused,false,'old promise must not pause current Owl music');
 const count=h.pending.filter(p=>p.src.includes('map-owl')).length;for(let i=0;i<20;i++)A.setContext({area:'owlInterior',activity:'explore',talking:i%2?'rob':''});await flush();assert.equal(h.pending.filter(p=>p.src.includes('map-owl')).length,count,'no restart in stable bar source');
});
check('stopped changing-room SFX cannot pause a newer pooled voice',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();A.effect('outfit-cloth');const old=h.latest('Pull-on');A.stopEffect('outfit-cloth');
 A.effect('menu-confirm');const now=h.latest('UI-SFX');assert.ok(old&&now);assert.equal(old.a,now.a,'voice uses same freed iPhone element');
 h.resolve(now);await flush();h.resolve(old);await flush();assert.equal(now.a.paused,false,'stale clothing promise cannot silence confirm sound');
});
check('AbortError defers until a later interaction, not a restart loop',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();A.scene('map-owlInterior');const old=h.latest('map-owl'),count=h.pending.length;
 h.reject(old,'AbortError');await flush();assert.equal(h.pending.length,count,'no immediate recursive retries');
 A.unlock(true);const now=h.latest('map-owl');assert.ok(now);h.resolve(now);await flush();assert.equal(now.a.paused,false);
});
check('pending same-owner play returns after hiding/resuming once',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();A.scene('map-owlInterior');const old=h.latest('map-owl');
 h.doc.hidden=true;h.docL.visibilitychange();assert.equal(old.a.paused,true);
 h.doc.hidden=false;h.docL.visibilitychange();h.winL.pageshow();h.reject(old,'AbortError');await flush();
 const now=h.latest('map-owl');assert.ok(now,'explicit resume while paused pending requests one new attempt');h.resolve(now);await flush();assert.equal(now.a.paused,false);
 A.setPreferences({muted:true});assert.equal(now.a.paused,true);await flush()
});
check('transient Web Audio failure does not blacklist the clothing cue',async()=>{
 const h=boot({buffers:true}),{A}=h;A.unlock(true);await flush();h.failOnce('Pull-on');
 assert.equal(A.effect('outfit-cloth'),true);await flush();assert.equal(h.playedBuffers.some(s=>s.includes('Pull-on')),false);
 assert.ok(A.effect('outfit-cloth'),'next interaction should retry, not permanently mark missing');await flush();
 assert.ok(h.playedBuffers.some(s=>s.includes('Pull-on')),'successful retry plays buffer');
});
check('shop entry preloads existing clothing and menu sounds',async()=>{
 const h=boot({buffers:true}),{A}=h;A.unlock(true);await flush();A.scene('map-rentals');await flush();
 assert.ok(h.requests.some(s=>s.includes('Pull-on')),'first equip in ski shop should be warm');
 A.scene('map-owlInterior');await h.settle();assert.ok(h.elements.some(a=>a.src.includes('map-owl')&&!a.paused));
 A.setContext({area:'owlInterior',activity:'explore'});await h.settle();
 assert.ok(h.elements.some(a=>a.src.includes('Indoor-chatter')&&!a.paused));
 A.setPreferences({musicOn:false});await h.settle();assert.ok(!h.elements.some(a=>a.src.includes('map-owl')&&!a.paused));assert.ok(h.elements.some(a=>a.src.includes('Indoor-chatter')&&!a.paused));
 A.setPreferences({musicOn:true});await h.settle();assert.ok(h.elements.some(a=>a.src.includes('map-owl')&&!a.paused));
 A.setPreferences({sfxOn:false});await h.settle();assert.equal(A.effect('outfit-cloth'),false);assert.ok(!h.elements.some(a=>a.src.includes('Indoor-chatter')&&!a.paused));
 A.setPreferences({muted:true});await h.settle();assert.ok(!h.elements.some(a=>a.src&&!a.paused&&!a.src.startsWith('data:')));
});
check('network MediaError in Owl Bar can retry on later input',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();A.scene('map-owlInterior');await h.settle();const old=h.elements.find(a=>a.src.includes('map-owl')&&!a.paused);
 old.error={code:2};old.events.error();await flush();
 A.unlock(true);await h.settle();assert.ok(h.elements.some(a=>a.src.includes('map-owl')&&!a.paused),'network error must not blacklist bar song');
});
check('Bear Claw wind instead of fire, other locations preserved',async()=>{
 const h=boot(),{A}=h;A.unlock(true);await flush();
 A.setContext({area:'bearclawDeck',activity:'explore'});A.scene('map-bearclawDeck');await h.settle();
 assert.ok(h.elements.some(a=>a.src.includes('Ridge-wind')&&!a.paused));assert.ok(!h.elements.some(a=>a.src.includes('Cabin-fire')&&!a.paused));
 A.setContext({area:'bearclawInterior',activity:'explore'});A.scene('map-bearclawInterior');await h.settle();
 assert.ok(!h.elements.some(a=>a.src.includes('Ridge-wind')&&!a.paused));assert.ok(!h.elements.some(a=>a.src.includes('Cabin-fire')&&!a.paused));
 A.setContext({area:'schoolApproach',zone:'fire-pit',activity:'explore'});A.scene('village');await h.settle();
 assert.ok(h.elements.some(a=>a.src.includes('FIRE-MUSIC-01')&&!a.paused),'village fire-pit music preserved');
});
(async()=>{let failed=0;for(const [name,fn] of tasks){try{await fn();console.log('PASS',name)}catch(e){failed++;console.log('FAIL',name,e.message)}}if(failed)process.exitCode=1})()
