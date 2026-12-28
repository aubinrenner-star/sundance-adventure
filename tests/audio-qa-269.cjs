// Regression checks for the Build 269 audio QA repairs. No packages needed.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const D=path.join(__dirname,'..','dist'),read=f=>fs.readFileSync(path.join(D,f),'utf8');
const sandbox={};sandbox.window=sandbox;vm.runInNewContext(read('assets/audio/manifest.js'),sandbox);const M=sandbox.SundanceAudioManifest;

// Downhill runs: the trail song is requested after the trail is known, never before.
for(const f of ['downhill/game.js','mogul-review/rider.js']){const s=read(f);assert(!s.includes('initialized=true;downhillAudioScene();'),f+' asks for music before the course is set');assert(s.includes('course=normalizeRoute(m.route);downhillAudioScene();'),f+' does not ask for the trail song')}

// Bear Claw deck uses existing ridge wind while exploring, not fireplace crackle.
const deck=M.ambience.find(r=>r.id==='amb-bearclaw-wind');assert.strictEqual(deck.when.area,'bearclawDeck');assert.strictEqual(deck.when.activity,'explore');assert.deepEqual(Array.from(deck.assets),['AMB-SFX-01']);assert(!M.ambience.some(r=>r.when.area==='bearclawDeck'&&r.assets.includes('AMB-SFX-02')));
// Level outliers are turned down.
for(const [id,v] of [['MOON-SFX-01',.4],['MOON-SFX-02',.3],['SUMMIT-RAYS-NEW',.6],['LIFT-RAY-BOUNCE',.6],['LOCKER-MUSIC-02',.6]])assert.strictEqual(M.assets[id].volume,v,id);
// Every file the manifest names exists.
for(const a of Object.values(M.assets))assert(fs.existsSync(path.join(D,'assets/audio',a.file)),a.file);

for(const page of ['index.html','new-game.html','sprite-repair-v14.html']){
 const s=read(page);
 // One item sound per purchase or locker pickup; pickups on their own still play.
 const line=s.split('\n').find(l=>l.startsWith('const lastFx=new Map();'));assert(line,page+' audioFx');
 let now=1000;const played=[],box={performance:{now:()=>now},audioApi:()=>({effect:id=>{played.push(id);return true}})};
 vm.runInNewContext(line+';this.fx=audioFx',box);
 box.fx('buy');box.fx('pickup');now+=500;box.fx('locker-bag');box.fx('pickup');now+=500;box.fx('pickup');
 assert.deepStrictEqual(played,['buy','locker-bag','pickup'],page+' doubled pickup');
 now+=500;box.audioApi=()=>({effect:id=>{played.push(id);return id!=='buy'}});box.fx('buy');box.fx('pickup');assert.deepStrictEqual(played.slice(-2),['buy','pickup'],page+' unsuccessful prior effect must not suppress pickup');
 assert(s.includes("a.setContext?.({area:'',activity:'minigame',zone:'',talking:'',with:[]})"),page+' replay context');
 assert(s.includes("foundItems.owlIdShown=true;saveProgress();audioFx('locker-wallet');"),page+' wallet sound');
 assert(s.includes("audioFx('sip');say(['You top up the flask"),page+' flask sound');
}

// Unmuting from a tap starts the music at once.
{
 const made=[];class Audio{constructor(src){this.src=src;this.paused=true;made.push(this)}play(){this.paused=false;return {then:ok=>ok()}}pause(){this.paused=true}addEventListener(){}removeAttribute(){}load(){}}
 const store={'sundance-audio-preferences-v1':JSON.stringify({muted:true})},win={Audio,navigator:{userActivation:{isActive:true}},location:{href:'https://x.test/index.html',origin:'https://x.test'},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},sessionStorage:{getItem:()=>null,setItem(){}},addEventListener(){},setInterval:()=>1,clearInterval(){},SundanceAudioManifest:M};
 win.window=win;win.parent=win;
 vm.runInNewContext(read('assets/audio/audio.js'),Object.assign(win,{URL,URLSearchParams,self:win}));
 const A=win.SundanceAudio;A.scene('title');assert(!made.some(a=>!a.paused),'muted game must stay quiet');
 A.setPreferences({muted:false});assert(made.some(a=>!a.paused&&/TITLE-MUSIC-01/.test(a.src)),'music should start on unmute');
}
console.log('audio QA 269 checks passed');
