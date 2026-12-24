const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('dist/assets/audio/audio.js','utf8');
const manifest={assets:{music:{file:'tracks/test.mp3'},fx:{file:'sfx/test.mp3'}},scenes:{village:'music',lift:'music'},effects:{coin:'fx'},ambience:[{id:'wind',when:{activity:'run'},assets:['fx']}],playlist:[{id:'song',asset:'music',title:'Song'}]};
function boot({query='',initial={},session=new Map()}={}){
 let count={audio:0,play:0,context:0,resume:0,close:0,paused:0,fetch:0};const listeners={},dl={};
 class Audio{constructor(){count.audio++;this.currentTime=0;}play(){count.play++;return Promise.resolve()}pause(){count.paused++}removeAttribute(){}load(){}addEventListener(){}}
 class AC{constructor(){count.context++;this.state='suspended'}resume(){count.resume++;this.state='running';return Promise.resolve()}close(){count.close++;return Promise.resolve()}createMediaElementSource(){return {connect(){}}}createGain(){return {gain:{value:1},connect(){}}}}
 const store=new Map([['sundance-audio-preferences-v1',JSON.stringify(initial)]]);
 const win={location:{href:'https://g/index.html'+query,origin:'https://g',search:query},navigator:{userAgent:'iPhone'},Audio,AudioContext:AC,addEventListener:(k,f)=>listeners[k]=f,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},setInterval:()=>1,clearInterval:()=>{}};
 win.parent=win;
 const document={hidden:false,currentScript:{src:'https://g/assets/audio/audio.js'},querySelectorAll:()=>[],addEventListener:(k,f)=>dl[k]=f};
 const c=vm.createContext({window:win,document,URL,URLSearchParams,console,SundanceAudioManifest:manifest});vm.runInContext(src,c);
 return{A:win.SundanceAudio,count,session,events:()=>{const A=win.SundanceAudio;A.scene('village');A.setContext({activity:'run'});for(const type of ['pointerdown','touchstart','touchend','click','keydown'])listeners[type]({isTrusted:true,type});A.effect('coin');A.tick();A.scene('lift');A.playIpod('song');listeners.pagehide();listeners.pageshow();dl.visibilitychange();}}
}
for(const options of [{query:'?call=1'},{initial:{muted:true}},{initial:{masterVolume:0}},{initial:{musicOn:false,sfxOn:false,ipodVolume:0}},{initial:{musicVolume:0,sfxVolume:0,voiceVolume:0,ambienceVolume:0,ipodVolume:0}}]){
 const h=boot(options);h.events();assert.equal(h.count.context,0,JSON.stringify(options));assert.equal(h.count.audio,0);assert.equal(h.count.play,0);assert.equal(h.count.resume,0);
}
const h=boot({query:'?call=1'});h.A.setPreferences({muted:false,masterVolume:1});h.events();assert.equal(h.count.play,0);const recovered=boot({session:h.session});recovered.events();assert.equal(recovered.A.callMode(),true);assert.equal(recovered.count.context,0);const normal=boot({query:'?call=0',session:h.session});normal.events();assert.ok(normal.count.play>0);
const live=boot();live.events();assert.ok(live.count.context>0);const before=live.count.play;live.A.setPreferences({muted:true});assert.ok(live.count.close>0);live.events();assert.equal(live.count.play,before);assert.equal(live.A.status().activeTrack,null);
const html=fs.readFileSync('dist/index.html','utf8');assert.ok(!html.includes('new C()')&&!html.includes('createOscillator()'));assert.match(html,/callMode\?\.\(\)/);
console.log('PASS call-safe link and persisted session flag, normal mute/zero, no Audio or AudioContext creations/plays/resumes, shutdown active graph, explicit normal link enables audio, no legacy oscillator');

const carve=fs.readFileSync('dist/carve-runner/index.html','utf8');assert.ok(carve.includes('../assets/audio/audio.js'));assert.ok(!/createOscillator|new (?:window\.)?AudioContext|navigator\.audioSession\.type/.test(carve));
