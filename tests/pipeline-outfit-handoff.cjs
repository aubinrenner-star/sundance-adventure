'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),P=require('../dist/pipeline/engine.js');
const sent=[],handlers={},nodes=new Map(),drawn=[],pending=[],origin='https://game.local';
const ctx=new Proxy({drawImage(im){drawn.push(im.src)}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>ctx,classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []}});return nodes.get(id)}
const parent={postMessage:m=>sent.push(m)},window={parent,addEventListener:(k,h)=>handlers[k]=h};
class ImageMock{set src(v){this._src=v;this.complete=!v.startsWith('data:image/png');this.naturalWidth=this.complete?80:0;this.naturalHeight=this.complete?80:0;if(!this.complete)pending.push(this)}get src(){return this._src}finish(ok=true){this.complete=true;this.naturalWidth=ok?80:0;this.naturalHeight=ok?80:0;ok?this.onload():this.onerror()}}
let raf;const c=vm.createContext({Pipeline:P,window,location:{origin,search:'?embedded=1'},URLSearchParams,document:{getElementById:el,querySelectorAll:()=>[]},Image:ImageMock,localStorage:{getItem(){throw Error('no standalone storage')},setItem(){throw Error('no standalone storage')}},performance:{now:()=>1000},requestAnimationFrame:f=>raf=f});
vm.runInContext(fs.readFileSync('dist/pipeline/game.js','utf8'),c);const r=x=>vm.runInContext(x,c),send=(data,source=parent,o=origin)=>handlers.message({source,origin:o,data}),tap=key=>{send({type:'sundance-pipeline-key',key,down:true});send({type:'sundance-pipeline-key',key,down:false})};
const keys=Array.from(r('outfitKeys')),frames=Object.fromEntries(keys.map(k=>[k,'data:image/png;base64,EQUIPPED_'+k]));
const init={type:'sundance-pipeline-init',frames,learned:P.TRICKS.map(x=>x.id),slots:['ollie','front180','nosepress','tailpress']};
send(init,{},origin);assert.equal(r('parentReady'),false);
send(init,parent,'https://wrong.local');assert.equal(r('parentReady'),false);
send(init);assert.equal(r('outfitPending'),true);assert.equal(pending.length,keys.length);assert.match(el('overlay').innerHTML,/Getting your gear ready/);
tap('a');assert.equal(r('state.phase'),'intro');
raf(1050);assert.equal(drawn.length,0,'do not flash default art while decoding');
pending.slice(0,-1).forEach(x=>x.finish());assert.equal(r('outfitPending'),true);assert.doesNotMatch(r('art.ollie.src'),/EQUIPPED/);
pending.at(-1).finish();assert.equal(r('outfitPending'),false);assert.deepEqual(Array.from(r('outfitFailures')),[]);
for(const k of keys){assert.equal(r('art['+JSON.stringify(k)+'].src'),frames[k]);assert.equal(r('pipePreview('+JSON.stringify(k)+')'),frames[k])}
assert.equal(r('pipePreview("tamedog")'),frames['tamedog-invert']);
tap('a');assert.match(el('overlay').innerHTML,/TRICK PICKER/);assert.match(r('pipePreview("ollie")'),/EQUIPPED_ollie/);tap('b');assert.equal(r('state.phase'),'ride');
r('render()');assert.ok(drawn.includes(frames.downhill));
r('state.crash=1;render()');assert.ok(drawn.includes(frames.wipeout));
r('state.crash=0;state.slideUntil=2;render()');assert.ok(drawn.includes(frames.penguinslide));
for(const k of keys){r('image('+JSON.stringify(k)+',0,0,80,80)');assert.equal(drawn.at(-1),frames[k])}
console.log('PASS authenticated asynchronous all 15 outfit images installed atomically, actual glide/wipeout/Penguin render, all pose drawing and picker preview, no default flash while loading.');
r('ipodOut=true;state.air=null;state.slideUntil=0;state.crash=0;state.distance=IPOD_AT+1;state.x=.95;takeIpod(IPOD_AT-1)');assert.equal(r('ipodOut'),true);
r('state.x=0;takeIpod(IPOD_AT-1)');assert.equal(r('ipodOut'),false);
assert.equal(sent.filter(m=>m.type==='sundance-pipeline-ipod').length,1);
r('takeIpod(IPOD_AT-1)');assert.equal(sent.filter(m=>m.type==='sundance-pipeline-ipod').length,1);
console.log('PASS visible Pipeline pickup requires crossing halfway within reach and emits once.');
