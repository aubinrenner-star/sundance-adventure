const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root='dist/ollie-simon',draws=[],fills=[];let color='';
const g=new Proxy({setTransform(){},drawImage(im,...args){draws.push([im.src,...args])},fillRect(...args){fills.push([color,...args])}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>{if(k==='fillStyle')color=v;o[k]=v;return true}});
class Image{set src(p){this.path=p;const bytes=fs.readFileSync(path.resolve(root,p));this.naturalWidth=bytes.readUInt32BE(16);this.naturalHeight=bytes.readUInt32BE(20);this.complete=true}get src(){return this.path}}
const noop=()=>{},elements=new Map(),el=()=>({style:{},classList:{add:noop,remove:noop},querySelectorAll:()=>[],getContext:()=>g,addEventListener:noop,setAttribute:noop});
const document={getElementById:k=>elements.get(k)||elements.set(k,el()).get(k),documentElement:el(),querySelectorAll:()=>[]},window={addEventListener:noop};window.parent=window;
const v=vm.createContext({Image,window,document,location:{search:'',origin:'https://example.test'},URLSearchParams,performance:{now:()=>0},requestAnimationFrame:noop,console});
vm.runInContext(fs.readFileSync(root+'/engine.js','utf8')+'\n'+fs.readFileSync(root+'/game.js','utf8'),v);
for(const pose of ['a','b']){
 draws.length=0;fills.length=0;vm.runInContext("state.phase='answer';state.round=0;state.index=0;state.time=Math.PI/8;state.timer=3.2;state.pose="+JSON.stringify(pose)+";render()",v);
 const ollie=draws.find(a=>a[0].includes('Ollie'));
 assert.deepEqual(ollie,pose==='a'?['../assets/characters/Ollie-Ski-Wedge.png',0,0,83,96,73,67,36,42]:['../assets/characters/Ollie-Standing-on-Skis.png',0,0,56,83,77,67,28,42]);
 if(pose==='b'){
  const pink=fills.filter(a=>a[0]==='#e84985');assert.ok(pink.some(a=>a[1]===81&&a[2]===106));assert.ok(pink.some(a=>a[1]===92&&a[2]===107));assert.ok(fills.some(a=>a[0]==='#f38cbb'&&a[1]===86&&a[2]===109));
 }
}
const E=require('../dist/ollie-simon/engine.js');const state=E.create(353);E.start(state);for(let n=0;n<20000&&!state.done;n++){if(state.phase==='answer'){const k=state.rounds[state.round][state.index];E.input(state,k,true);E.input(state,k,false)}else E.tick(state,.08)}assert.equal(state.done,true);assert.equal(state.score,E.MAX);
assert.equal(E.GOAL,150);assert.equal(E.MAX,180);
console.log('PASS exact approved front-facing fries art, ski-tip clip anchors, preserved wedge sprite and authentic four-round 180-point engine completion');
