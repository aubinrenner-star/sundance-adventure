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
const d=boot('dist/downhill/game.js');d.r('initialize({runId:"audio",route:{id:"audio",name:"Audio test",segments:[{id:"rays-run",name:"Ray",length:240,centerline:[{x:80,y:0},{x:80,y:240}],features:[{id:"j",y:150,kind:"jump",offset:0,width:12}],coins:[{id:"c",x:80,y:50}]}]},progress:{version:8,learned:["ollie"],slots:["ollie"]},health:5});start()');
d.r('run.x=80;checkTerrain(80,40,80,60);checkTerrain(80,40,80,60)');assert.equal(n(d.effects,'coin'),1);
d.r('checkFeature(140,146,1000);commit(1000);landTrick(jump.at+performDuration()*.79);updateChoice(jump.at+performDuration())');assert.equal(n(d.effects,'jump'),1);assert.equal(n(d.effects,'land'),1);assert.equal(n(d.effects,'trick-select'),1);
d.r('wipeout("rock");wipeout("rock")');assert.equal(n(d.effects,'crash'),1);d.r('finish();finish()');assert.equal(n(d.effects,'run-complete'),1);assert.ok(d.scenes.every(s=>s==='downhill'||s==='run-practice-angled'));assert.ok(d.scenes.length);
const p=boot('dist/pipeline/game.js',{Pipeline});assert.deepEqual(p.scenes,['pipeline']);
p.r('state.phase="ride";state.x=.85;state.speed=50;state.armed=true;let audioBefore=pipeAudioSnapshot();state.held.add("right");P.tick(state,.05);pipeAudioChanges(audioBefore);audioBefore=pipeAudioSnapshot();pipeAudioChanges(audioBefore)');assert.equal(n(p.effects,'jump'),1);
p.r('audioBefore=pipeAudioSnapshot();state.landed++;state.coins.add(1);pipeAudioChanges(audioBefore);audioBefore=pipeAudioSnapshot();pipeAudioChanges(audioBefore)');assert.equal(n(p.effects,'land'),1);assert.equal(n(p.effects,'coin'),1);
p.r('audioBefore=pipeAudioSnapshot();state.phase="rescue";state.falls++;pipeAudioChanges(audioBefore);audioBefore=pipeAudioSnapshot();pipeAudioChanges(audioBefore)');assert.equal(n(p.effects,'rescue'),1);assert.equal(n(p.effects,'crash'),1);
const k=boot('dist/terrain-park/park.js',{ParkEngine});assert.deepEqual(k.scenes,['park']);k.r('P.chooseLine(s,0);P.prepare(s);s.slots=s.available.slice(0,P.slotCount(s)).map(t=>t.id);P.start(s);parkAudioChanges();s.run.flatHop=.38;parkAudioChanges();parkAudioChanges()');assert.equal(n(k.effects,'jump'),1);
k.r('s.run.passes++;s.run.coins.add(0);parkAudioChanges();parkAudioChanges();s.run.falls++;s.mode="rescue";parkAudioChanges();parkAudioChanges()');assert.equal(n(k.effects,'land'),1);assert.equal(n(k.effects,'coin'),1);assert.equal(n(k.effects,'crash'),1);assert.equal(n(k.effects,'rescue'),1);
const l=boot('dist/tamedog-lab/game.js',{TameDogLab});assert.deepEqual(l.scenes,['tamedog-lab']);l.r('P.start(s);labAudioChanges();s.y=95;s.x=80;P.press(s,"a");while(s.phase==="ride")P.tick(s,.05);labAudioChanges();labAudioChanges();s.air.t=s.air.duration*.8;P.press(s,"b");while(s.phase==="air")P.tick(s,.05);labAudioChanges();labAudioChanges()');assert.equal(n(l.effects,'jump'),1);assert.equal(n(l.effects,'land'),1);assert.equal(n(l.effects,'run-complete'),1);
console.log('PASS optional semantic audio hooks fire once per jump/land/crash/coin/result/rescue and scene selection, with no repeat on render/tick');
