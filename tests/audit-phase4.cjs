const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const f of ['index','new-game','sprite-repair-v14']){const s=fs.readFileSync('dist/'+f+'.html','utf8');
 assert.match(s,/function tick\(t\)\{requestAnimationFrame\(tick\);/,f);assert.equal(s.split('requestAnimationFrame(tick)').length-1,2,f+' schedules one frame per tick');assert.match(s,/dataset\?\.ginReady/,f)}
assert.match(fs.readFileSync('dist/gin-rummy/game.js','utf8'),/dataset\.ginReady='1'/);
console.log('PASS game loop reschedules first and Gin reports readiness.');
const code=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
function boot(cache){let now=1000,raf=[];const noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const c=new Set();return {style:{},classList:{add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k),toggle:(k,on)=>{on??=!c.has(k);on?c.add(k):c.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const els=new Map(),document={querySelector:k=>els.get(k)||els.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:f=>raf.push(f),navigator:{},performance:{now:()=>now},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),step:ms=>{now+=ms;raf.splice(0).forEach(f=>f(now))},scheduled:()=>raf.length}}
const ready="gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;saveGear();";


const p=boot(new Map());
p.run(ready+"enter('cafe',104,135);close();foundItems.aubinCardsGift=true;");
assert.equal(p.scheduled(),1);
p.run("var originalRender=render;render=()=>{render=originalRender;throw Error('one-frame test failure')}");
assert.throws(()=>p.step(17),/one-frame test failure/);
assert.equal(p.scheduled(),1,'frame scheduled before rendering');
p.step(17);assert.equal(p.scheduled(),1,'single next frame survives failure');
p.run("bookState=2");
assert.equal(p.run("startGin()"),true);p.step(4200);
p.run("setHeld('phase4-menu','m')");
assert.equal(p.run("ginSession===null&&screen==='world'"),true,'unloaded Gin exits back to host');
assert.equal(p.run("startGin()"),true);
p.run("ginSession.frame.contentDocument={documentElement:{dataset:{ginReady:'1'}}};ginSession.frame.contentWindow={postMessage(){}}");
p.step(4200);p.run("setHeld('phase4-b','b')");
assert.equal(p.run("screen==='gin-rummy'"),true,'ready Gin receives normal B rather than parent fallback');
console.log('PASS real tick survives one thrown render; missing Gin script recovers; ready Gin keeps normal controls.');
