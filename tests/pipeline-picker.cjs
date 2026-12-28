'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),Pipeline=require('../dist/pipeline/engine.js');
const origin='https://game.test',source=fs.readFileSync('dist/pipeline/game.js','utf8');
function boot(){
 const events=[],listeners={},nodes=new Map(),parent={postMessage:m=>events.push(m)},g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const el=id=>nodes.get(id)||nodes.set(id,{getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}}).get(id);
 const window={parent,addEventListener:(k,h)=>(listeners[k]??=[]).push(h)},c=vm.createContext({Pipeline,document:{getElementById:el,querySelectorAll:()=>[]},window,Image:class{constructor(){this.complete=true;this.naturalWidth=80}},location:{origin,search:'?embedded=1'},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>1000},requestAnimationFrame(){},console});
 const run=s=>vm.runInContext(s,c);vm.runInContext(source,c);
 const send=(data,source=parent,o=origin)=>{for(const h of listeners.message)h({source,origin:o,data})};
 const tap=key=>{send({type:'sundance-pipeline-key',key,down:true});send({type:'sundance-pipeline-key',key,down:false})};
 return {events,el,parent,run,send,tap};
}
const learned=['ollie','front180','nosepress','tailpress','tripod','tamedog'],slots=['ollie','nosepress','tailpress','tripod'];
let w=boot();assert.equal(w.run('parentReady'),false);
w.send({type:'sundance-pipeline-init',learned,slots},w.parent,'https://wrong.test');assert.equal(w.run('parentReady'),false);
w.send({type:'sundance-pipeline-init',learned,slots,tamedogLocked:true});w.tap('a');assert.equal(w.run('state.phase'),'prepare');assert.deepEqual(JSON.parse(w.run('JSON.stringify(preparedSlots)')),slots);assert.equal((w.el('overlay').innerHTML.match(/data-slot=/g)||[]).length,4);
w.tap('a');assert.equal(w.run('state.phase'),'library');for(let i=0;i<Pipeline.TRICKS.length&&w.run('P.TRICKS[libraryCursor].id')!=='tamedog';i++)w.tap('down');
assert.match(w.el('overlay').innerHTML,/Tame Dog · LOCKED/);w.tap('a');assert.equal(w.run('state.phase'),'library');assert.equal(w.run('preparedSlots.includes("tamedog")'),false);w.tap('b');assert.equal(w.run('state.phase'),'prepare');
w=boot();w.send({type:'sundance-pipeline-init',learned,slots,landings:{tamedog:3}});w.tap('a');w.tap('a');for(let i=0;i<Pipeline.TRICKS.length&&w.run('P.TRICKS[libraryCursor].id')!=='tamedog';i++)w.tap('down');
assert.match(w.el('overlay').innerHTML,/tamedog-invert\.png/);assert.doesNotMatch(w.el('overlay').innerHTML,/tamedog-pop\.png/);w.tap('a');assert.equal(w.run('state.phase'),'prepare');assert.equal(w.run('preparedSlots.filter(x=>x==="tamedog").length'),1);assert.equal(w.run('preparedSlots.filter(Boolean).length'),4);assert.match(w.el('overlay').innerHTML,/Tame Dog/);
w.tap('a');while(w.run('P.TRICKS[libraryCursor].id')!=='nosepress')w.tap('down');w.tap('a');assert.equal(w.run('new Set(preparedSlots).size'),4,'already set move exchanges slots');
w.tap('b');assert.equal(w.run('state.phase'),'ride');assert.equal(w.run('state.slots.length'),4);w.run('state.phase="finish"');w.tap('a');assert.equal(w.run('state.finishPage'),1,'results turn a page before leaving');w.tap('a');assert.equal(w.events.at(-1).type,'sundance-pipeline-complete');assert.equal(w.events.at(-1).slots.length,4);
w=boot();w.send({type:'sundance-pipeline-init',learned:[],slots:[]});w.tap('a');assert.equal(w.run('preparedSlots.filter(Boolean).length'),0);assert.equal((w.el('overlay').innerHTML.match(/data-slot=/g)||[]).length,4);w.tap('b');assert.equal(w.run('state.phase'),'ride');assert.equal(w.run('state.slots.filter(Boolean).length'),0);
console.log('PASS authenticated learned-only four-slot prep, locked Tame Dog rejection, approved invert in library and equipped slot, exchange without duplicates, changed loadout returned, neutral zero-move ride');

w=boot();w.send({type:'sundance-pipeline-init',learned:[...learned,'back360'],slots});w.tap('a');w.tap('a');while(w.run('P.TRICKS[libraryCursor].id')!=='spin2160')w.tap('down');assert.match(w.el('overlay').innerHTML,/2160 Grab · LOCKED/);w.tap('a');assert.equal(w.run('state.phase'),'library');while(w.run('P.TRICKS[libraryCursor].id')!=='back360')w.tap('up');assert.match(w.el('overlay').innerHTML,/back360\.png/);w.tap('a');assert.equal(w.run('preparedSlots.filter(x=>x==="back360").length'),1);w.tap('b');assert.equal(w.run('state.slots.length'),4);
console.log('PASS Rob 360 selectable with approved PNG; Kenzie 2160 remains locked in Pipeline.');

w=boot();w.send({type:'sundance-pipeline-init',learned:[...learned,'quadcork1800grab'],slots:['quadcork1800grab','ollie',null,null]});w.tap('a');assert.match(w.el('overlay').innerHTML,/cork-name">Quadruple Cork/);assert.equal(w.run("preparedSlots[0]"),'quadcork1800grab');assert.match(w.run("airRows({order:['quadcork1800grab'],usable:[true]})"),/cork-name">Quadruple Cork/);console.log('PASS renamed Quadruple Cork in actual Pipeline prepare/air pickers, legacy ID preserved');
