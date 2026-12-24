// iPhone: spare audio elements are readied only inside a finished tap, never on finger-down.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let made=0;const on={};
const win={location:{origin:'https://g',href:'https://g/index.html'},navigator:{userAgent:'iPhone'},localStorage:{getItem:()=>null,setItem(){}},
 addEventListener:(k,f)=>{on[k]=f},setInterval(){},clearInterval(){},Audio:function(){made++;this.play=()=>Promise.resolve();this.pause=()=>{};this.addEventListener=()=>{}}};
win.parent=win;
const c=vm.createContext({window:win,URL,URLSearchParams,module:{exports:{}},SundanceAudioManifest:{scenes:{},effects:{},playlist:[]}});
vm.runInContext(fs.readFileSync(__dirname+'/../dist/assets/audio/audio.js','utf8'),c);
on.touchstart({isTrusted:true,type:'touchstart'});on.pointerdown({isTrusted:true,type:'pointerdown'});assert.equal(made,0,'finger down is too early');
on.touchend({isTrusted:true,type:'touchend'});assert.equal(made,4);on.click({isTrusted:true,type:'click'});assert.equal(made,4,'only once');
console.log('PASS iPhone audio is readied on a finished tap');
