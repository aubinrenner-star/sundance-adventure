const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('dist/downhill/game.js','utf8');
const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function boot(learned=[],extra={}){
 const events=[],listeners={},elements=new Map();
 const el=id=>{
  if(!elements.has(id))elements.set(id,{style:{},getContext:()=>g,querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},querySelectorAll(sel){if(sel!=='[data-row]')return [];return [...(this.innerHTML||'').matchAll(/data-row="(\d+)"/g)].map(m=>({dataset:{row:m[1]}})).map(b=>(this.rows??=[]).push(b)&&b)}});
  return elements.get(id)
 };
 // Rendered rows are recreated exactly as show() replaces its markup.
 Object.defineProperty(el('ui'),'innerHTML',{get(){return this.html},set(v){this.html=v;this.rows=[]}});
 const parent={postMessage:m=>events.push(m)},origin='https://game.test';
 const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>listeners[k]=h,requestAnimationFrame(){},performance:{now:()=>1000},console});
 vm.runInContext(source,c);
 const r=s=>vm.runInContext(s,c),send=m=>listeners.message({source:parent,origin,data:m});
 send({type:'sundance-run-init',runId:'lock-test',route:{id:'fixture',name:'Fixture',difficulty:'green'},progress:{version:8,learned,slots:learned},health:5,...extra});
 const tap=i=>{const b=el('ui').rows.find(q=>+q.dataset.row===i);assert.ok(b?.onclick,'rendered row has click action');b.onclick()};
 const key=k=>{send({type:'sundance-run-key',runId:'lock-test',key:k,down:true});send({type:'sundance-run-key',runId:'lock-test',key:k,down:false})};
 return {r,tap,key,events,el};
}
let q=boot();
assert.match(q.el('ui').innerHTML,/Locked slot/);
assert.match(q.el('hint').textContent,/B Ride/);
for(const i of [0,0,3,3,1,1,2,2]){
 q.tap(i);assert.equal(q.r('mode'),'library');assert.equal(q.r('slot'),i);q.key('a');assert.equal(q.r('mode'),'library','a locked trick cannot be assigned');
 assert.match(q.el('ui').innerHTML,/Explore to unlock tricks/);assert.equal(q.events.filter(e=>e.type==='sundance-run-start').length,0);q.key('b');assert.equal(q.r('mode'),'set')
}
q.key('b');assert.equal(q.r('mode'),'ride');assert.equal(q.events.filter(e=>e.type==='sundance-run-start').length,1);
q=boot(['ollie']);
q.tap(1);assert.equal(q.r('slot'),1);assert.equal(q.r('mode'),'library');assert.match(q.el('ui').innerHTML,/LOCKED/);q.key('b');
q.tap(0);assert.equal(q.r('mode'),'library');q.key('b');assert.equal(q.r('mode'),'set');q.key('b');assert.equal(q.r('mode'),'ride');
q=boot([], {sport:'ski'});q.key('a');assert.equal(q.r('mode'),'ride');
console.log('PASS actual locked-row click handlers: selected/repeated/other rows never start; B deliberately rides; equipped rows and ski start preserved.');
