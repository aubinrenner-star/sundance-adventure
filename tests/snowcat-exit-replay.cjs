// Real Snowcat controller click/keyboard/parent input paths; engine clock, not fabricated result messages.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),E=require('../dist/snowcat-territory/engine.js');
const code=fs.readFileSync('dist/snowcat-territory/game.js','utf8'),origin='https://game.local',noop=()=>{};
function boot(search){
 let state,raf,now=0,posts=[],handlers={},nodes=new Map(),choices=[];
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}},window={parent,addEventListener:(k,h)=>handlers[k]=h},g=new Proxy({},{get:()=>noop,set:()=>true});
 function el(id){if(!nodes.has(id)){const node={getContext:()=>g,querySelectorAll:s=>id==='ui'&&s==='[data-choice]'?choices:[],classList:{add:noop,remove:noop},getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true,textContent:''};let html='';Object.defineProperty(node,'innerHTML',{get:()=>html,set:v=>{html=v;if(id==='ui')choices=[...v.matchAll(/data-choice="(\d+)"[^>]*>([^<]+)<\/button>/g)].map(m=>({dataset:{choice:m[1]},label:m[2]}))}});nodes.set(id,node)}return nodes.get(id)}
 const c=vm.createContext({SnowTerritory:{...E,create:()=>state=E.create(7)},document:{getElementById:el,querySelector:el,querySelectorAll:()=>[]},window,parent,location:{origin,search},URLSearchParams,Image:class{complete=true;naturalWidth=100;naturalHeight=100},performance:{now:()=>now},requestAnimationFrame:f=>raf=f,SundanceAudio:{},console});
 vm.runInContext(code,c);
 const click=i=>{const b=choices.find(v=>+v.dataset.choice===i);assert.ok(b,'actual rendered choice '+i);b.onclick()};
 const key=k=>{handlers.keydown({key:k,preventDefault:noop,repeat:false});handlers.keyup({key:k})};
 const remote=k=>{for(const down of [true,false])handlers.message({source:parent,origin,data:{type:'sundance-kelsie-key',session:'cat',key:k,down}})};
 const step=(dt=50)=>{now+=dt;raf(now)};
 const exits=()=>posts.filter(m=>m.type==='sundance-kelsie-result'||m.type==='sundance-replay-leave');
 return {state,el,click,key,remote,step,exits,posts,handlers};
}
const quest='?quest=no-excuse&session=cat';
// Allows independent reproduction of the reward-display regression on the unpatched engine.
if(process.argv.includes('--reward-only')){const h=boot('?replay=1');h.click(0);groom(h);assert.doesNotMatch(h.el('ui').innerHTML,/alt="Sun Dollar"/);console.log('PASS independent practice reward display check');process.exit(0)}

let h=boot(quest);h.click(0);assert.equal(h.state.phase,'play');h.remote('menu');assert.equal(h.state.phase,'pause');h.click(0);assert.equal(h.state.phase,'play');assert.equal(h.exits().length,0);
h.remote('menu');h.click(2);assert.deepEqual(JSON.parse(JSON.stringify(h.exits())),[{type:'sundance-kelsie-result',session:'cat',result:'quit'}],'tap Leave must return to original downhill just like remote A');
console.log('PASS quest clickable Leave returns authenticated quit; Resume does not exit');
h=boot(quest);h.click(0);for(let i=0;i<810&&h.state.phase==='play';i++)h.step();assert.equal(h.state.phase,'result');assert.equal(h.state.won,false);
h.click(0);assert.equal(h.state.phase,'play');assert.equal(h.exits().length,0);for(let i=0;i<810&&h.state.phase==='play';i++)h.step();assert.equal(h.state.won,false);h.click(1);assert.equal(h.exits()[0]?.result,'quit','loss Back actually returns to original run');
console.log('PASS natural timeout, Retry, second timeout and clickable Back with zero reward');
h=boot(quest);h.remote('b');assert.equal(h.exits()[0]?.result,'quit');
h=boot(quest);h.key('x');assert.equal(h.exits()[0]?.result,'quit');
h=boot(quest);h.click(0);h.remote('menu');h.remote('down');h.remote('down');h.remote('a');assert.equal(h.exits()[0]?.result,'quit');
h=boot(quest);h.click(0);h.key('m');h.key('ArrowDown');h.key('ArrowDown');h.key('Enter');assert.equal(h.exits()[0]?.result,'quit');
console.log('PASS equivalent parent D-pad, keyboard, and intro B exit');
h=boot('?replay=1');h.click(0);h.key('m');h.click(2);assert.equal(h.exits()[0]?.type,'sundance-replay-leave','practice Leave returns to replay host');
console.log('PASS practice clickable Leave returns to replay list');
// Genuine controller coverage using held inputs and the real tick, never set a win flag or percent.
function groom(b){
 const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},K={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};let cur=null;
 for(let n=0;n<1000&&b.state.phase==='play';n++){
 const s=b.state,Q=[[s.p.x,s.p.y,null]],seen=new Set([E.key(s.p.x,s.p.y)]);let next=null;
 while(Q.length&&!next){const [x,y,f]=Q.shift();for(const [d,[dx,dy]] of Object.entries(D)){const a=x+dx,c=y+dy,i=E.key(a,c);if(a<0||a>=E.W||c<0||c>=E.H||seen.has(i)||s.grid[i]===3)continue;seen.add(i);if(s.grid[i]===0){next=f||d;break}Q.push([a,c,f||d])}}
 if(next!==cur){if(cur)b.handlers.keyup({key:K[cur]});if(next)b.handlers.keydown({key:K[next],repeat:false,preventDefault:noop});cur=next}
 b.step(25);
 }if(cur)b.handlers.keyup({key:K[cur]});assert.equal(b.state.phase,'result');assert.equal(b.state.won,true,'earned coverage win '+E.percent(b.state));
}
h=boot('?replay=1');h.click(0);groom(h);assert.doesNotMatch(h.el('ui').innerHTML,/alt="Sun Dollar"/,'practice must not display a real award the replay host does not pay');assert.equal(h.exits().length,0);h.click(0);assert.equal(h.state.phase,'play');
console.log('PASS practice actual coverage win, no misleading Sun Dollar, Retry');
h=boot(quest);h.click(0);groom(h);assert.equal(h.exits().length,0);h.remote('a');assert.equal(h.exits().length,0,'victory cannot skip the minimum hold');for(let i=0;i<40;i++)h.step();assert.equal(h.exits().length,1);assert.equal(h.exits()[0].result,'won');h.remote('a');assert.equal(h.exits().length,1);
console.log('PASS quest earned coverage, victory hold and exactly one authenticated win receipt');
h=boot('?quest=snow-stake&session=cat&replay=1');h.click(0);assert.equal(h.state.difficulty,'easy','completed slope replay still allows easy');groom(h);for(let i=0;i<12;i++)h.step();h.remote('a');assert.equal(h.exits().length,1);assert.equal(h.exits()[0].result,'won');assert.doesNotMatch(h.el('ui').innerHTML,/alt="Sun Dollar"/);console.log('PASS completed-slope replay preserves easy choice, early Continue and no extra award display');
