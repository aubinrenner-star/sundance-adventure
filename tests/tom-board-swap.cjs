'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const dir='dist/tom-goes-first/';
require('../'+dir+'js/levels.js');
require('../'+dir+'js/engine.js');
require('../'+dir+'js/routes.js');
const T=require('../'+dir+'js/session.js');
function boot(embedded=false,artReady=true) {
 const nodes=new Map(),events={},hostEvents={},messages=[],sounds=[],rendererEvents=[],images=[];
 const classes=()=>{const s=new Set();return {add:k=>s.add(k),remove:k=>s.delete(k),contains:k=>s.has(k),toggle:(k,v)=>{if(v)s.add(k);else s.delete(k)}}};
 function el(id){if(nodes.has(id))return nodes.get(id);const o={classList:classes(),dataset:{},addEventListener:(k,f)=>{o[k]=f},getContext:()=>({}),querySelectorAll:()=>[],innerHTML:'',hidden:false};nodes.set(id,o);if(id==='ui')o.querySelectorAll=()=>[...o.innerHTML.matchAll(/data-cmd="([^"]+)" class="([^"]*)"/g)].map(m=>({dataset:{cmd:m[1]},classList:{contains:()=>m[2]==='selected',add(){},remove(){}}}));return o}
 const parent={postMessage:m=>messages.push(m)},window={TGF:{...T,presentNativeFrame(){},createRenderer:()=>({draw(){rendererEvents.push('run')},drawBoardSwap(_l,m,t){rendererEvents.push([m,t])}})},addEventListener:(k,h)=>hostEvents[k]=h,dispatchEvent:e=>messages.push(e),SundanceAudio:{effect:id=>sounds.push(id),stopMurmur:()=>sounds.push('stop-murmur'),scene(){}}};
 window.parent=embedded?parent:window;
 let raf;
 const c={window,document:{documentElement:{classList:classes()},createElement:()=>({getContext:()=>({})}),getElementById:el,querySelectorAll:()=>[],addEventListener(){},hidden:false},location:{origin:'https://sundance.test',search:embedded?'?embedded=1':''},Image:class {constructor(){this.complete=artReady;this.naturalWidth=artReady?1:0;this.naturalHeight=artReady?1:0;images.push(this)}},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail}},requestAnimationFrame:f=>raf=f,addEventListener:(k,h)=>events[k]=h};
 vm.runInNewContext(fs.readFileSync(dir+'js/app.js','utf8'),c);
 const api=window.TomGoesFirst,d=api.debug;
 const step=n=>{for(let j=0;j<n;j++)d.tick(1/60)};
 const key=k=>{events.keydown({key:k,code:k,preventDefault(){}});events.keyup({key:k,code:k,preventDefault(){}})};
 const init=()=>{hostEvents.message({source:parent,origin:c.location.origin,data:{type:'sundance-rj-init',session:'host1'}})};
 const host=(m)=>hostEvents.message({source:parent,origin:c.location.origin,data:{session:'host1',...m}});
 return {api,d,step,key,el,init,host,messages,sounds,rendererEvents,finishArt:()=>images.forEach(i=>{i.complete=true;i.naturalWidth=i.naturalHeight=1}),frame:t=>raf(t)};
}
let p=boot(),d=p.d;
d.act('story');const before={...d.run().state};d.act('go');assert.equal(d.state().mode,'swap-crash');
p.frame(0);assert.equal(p.rendererEvents.at(-1)[0],'swap-crash');
p.step(60);assert.equal(d.state().mode,'swap-dialog');assert.match(p.el('ui').innerHTML,/switched boards again/);assert.equal(p.sounds.filter(s=>s==='murmur-b').length,1,'Tom speaks when the board-swap dialogue appears');
assert.deepEqual(d.run().state,before,'no actual collision or run movement');
p.step(180);assert.equal(d.state().mode,'swap-dialog','dialogue waits for player');assert.equal(p.sounds.filter(s=>s==='murmur-b').length,1,'waiting and redraw do not repeat dialogue');
p.key('Escape');assert.equal(d.state().mode,'pause');assert.equal(p.sounds.at(-1),'stop-murmur','pause cancels speech');const t=d.state().swapTime;p.step(180);assert.equal(d.state().swapTime,t);
d.act('resume');assert.equal(d.state().mode,'swap-dialog');assert.equal(p.sounds.filter(s=>s==='murmur-b').length,1,'resume does not repeat the line');p.key('a');assert.equal(d.state().mode,'swap-boards');assert.equal(p.sounds.at(-1),'stop-murmur','A cancels speech');
p.frame(16);assert.equal(p.rendererEvents.at(-1)[0],'swap-boards');p.step(103);assert.equal(d.state().mode,'play');
assert.deepEqual(d.run().state,before,'full health and original first level state at handover');
assert.equal(p.sounds.filter(s=>s==='game-start').length,1);assert.ok(!p.sounds.includes('health-loss'));
p.step(1);assert.ok(d.state().t>0,'actual run starts normally');
p.key('Escape');d.act('retry');d.act('go');assert.equal(d.state().mode,'play','no rerun of gag after retry');
d.act('title');d.act('practice');d.act('p0');d.act('go');assert.equal(d.state().mode,'play','practice never interrupted');
d.act('again');d.act('story');d.act('go');assert.equal(d.state().mode,'swap-crash');p.key('b');assert.equal(d.state().mode,'play','B skips as advertised');
assert.equal(d.state().hearts,3);assert.equal(d.state().hits,0);
// Embedded parent sends the same controls; pause must freeze the cutscene,
// authenticated B should skip, and abort cannot grant a reward.
p=boot(true);d=p.d;p.init();d.act('story');d.act('go');p.step(10);
p.host({type:'sundance-rj-pause',paused:true});const held=d.state().swapTime;p.step(180);assert.equal(d.state().swapTime,held);assert.equal(d.state().mode,'pause');
p.host({type:'sundance-rj-pause',paused:false});d.act('resume');p.step(60);assert.equal(d.state().mode,'swap-dialog');
assert.equal(p.sounds.at(-1),'murmur-b','embedded child requests the approved cue');p.host({type:'sundance-rj-key',key:'a',down:true});p.host({type:'sundance-rj-key',key:'a',down:false});assert.equal(d.state().mode,'swap-boards');assert.equal(p.sounds.at(-1),'stop-murmur','embedded A requests cancellation');
p.host({type:'sundance-rj-key',key:'b',down:true});p.host({type:'sundance-rj-key',key:'b',down:false});assert.equal(d.state().mode,'play');assert.equal(d.state().hearts,3);
p.api.quit();assert.ok(p.messages.some(e=>e.type==='sundance-rj-complete'&&e.outcome==='quit'));assert.ok(!p.messages.some(e=>e.type==='sundance-tom-won'));
// Skip and explicit quit from the dialogue both cancel the pending cue.
for(const action of ['skip-swap','quit']){
 p=boot();d=p.d;d.act('story');d.act('go');p.step(60);
 assert.equal(p.sounds.at(-1),'murmur-b');
 d.act(action);assert.ok(p.sounds.includes('stop-murmur'));assert.ok(p.sounds.lastIndexOf('stop-murmur')>p.sounds.lastIndexOf('murmur-b'));
}
// Slow or failed art downloads never advance or trap the race.
p=boot(false,false);d=p.d;d.act('story');d.act('go');assert.equal(d.state().mode,'swap-load');p.step(60);assert.equal(d.state().t,0);
p.finishArt();p.step(1);assert.equal(d.state().mode,'swap-crash');assert.equal(d.state().hearts,3);
p=boot(false,false);d=p.d;d.act('story');d.act('go');p.step(181);assert.equal(d.state().mode,'play');assert.equal(d.state().t,0);assert.equal(d.state().hearts,3);
console.log('PASS actual app board-switch state machine, dialogue, renderer dispatch, keyboard and embedded keys, host pause, no game penalty, retry, practice, replay/reset and quit.');
