'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),Pipeline=require('../dist/pipeline/engine.js'),ParkEngine=require('../dist/terrain-park/park-engine.js'),TameDogLab=require('../dist/tamedog-lab/engine.js');
require('../dist/assets/audio/manifest.js');const manifest=global.SundanceAudioManifest;
function boot(file,extra={}){
 const effects=[],scenes=[],nodes=new Map(),listeners={},parent={postMessage(){}},origin='https://game.test',ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>ctx,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},append(){}});return nodes.get(id)};
 const win={addEventListener:(k,h)=>listeners[k]=h,SundanceAudio:{effect:id=>effects.push(id),scene:id=>{if(!manifest.scenes[id])return false;scenes.push(id);return true}}};let raf;
 const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({getContext:()=>ctx})},SundanceSprites:{blake(){}},Image:class{},parent,window:win,location:{origin,search:''},URLSearchParams,addEventListener:(k,h)=>listeners[k]=h,requestAnimationFrame:h=>raf=h,performance:{now:()=>1000},localStorage:{getItem:()=>null,setItem(){}},console,...extra});
 vm.runInContext(fs.readFileSync(file,'utf8'),c);return{r:s=>vm.runInContext(s,c),effects,scenes,parent,origin,listeners,frame:t=>raf(t)};
}
const n=(arr,id)=>arr.filter(x=>x===id).length;

for(const move of ['ollie','front180','tailpress']){
 const d=boot('dist/downhill/game.js');d.r('initialize({runId:"clinic",clinicMove:'+JSON.stringify(move)+',route:{id:"clinic",name:"Clinic",segments:[{id:"clinic",name:"Clinic",length:385,centerline:[{x:80,y:0},{x:80,y:385}],features:[{id:"j",y:95,kind:"jump",offset:0,width:60}]}]},progress:{version:8,learned:[],slots:[]},health:3})');
 assert.equal(d.r('heartHUD()'),'');d.r('start()');for(let i=0;i<8;i++)d.r('run.crash=0;wipeout("rock")');assert.equal(d.r('health'),3);assert.notEqual(d.r('mode'),'rescue');
}
console.log('PASS Dani three clinics have no hearts or health loss across repeated wipeouts');
