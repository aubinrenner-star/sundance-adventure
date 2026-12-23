const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
function boot(cache){let now=1000,raf=[];const noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const c=new Set();return {style:{},classList:{add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k),toggle:(k,on)=>{on??=!c.has(k);on?c.add(k):c.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const els=new Map(),document={querySelector:k=>els.get(k)||els.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:f=>raf.push(f),navigator:{},performance:{now:()=>now},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),step:ms=>{now+=ms;raf.splice(0).forEach(f=>f(now))}}}
const ready="gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;saveGear();";

// Conceding, or riding Maverick again during the lesson step, must not break rendering.
let p=boot(new Map());
p.run(ready+"brettQuest={version:2,phase:'lesson',wins:[],venue:null,outcome:'concede',attempted:true,deckDeparturePending:false};enter('jakesUpper',hubPoint('jakesUpper').x,hubPoint('jakesUpper').y);downhillSession={parkGate:true,parkSuspended:true,paused:true,frame:{classList:{},remove(){}}}");
assert.equal(p.run('atBrettParkGate()'),true);
assert.ok(Array.isArray(p.run('brettWorldEntities(entities)')));
p.run('render()');

// A pending Cam farewell must not strand Blake on a stopped chair.
for(const phase of ['midway','summit','summit-return']){
 const cache=new Map();p=boot(cache);
 p.run(ready+"enter('chair',80,90);camTripCompleted=true;camTrickTaught=true;camFarewellPending=true;chairPhase='"+phase+"';chairStarted=performance.now()-20000;saveProgress();saveLocation()");
 p=boot(cache);
 for(let i=0;i<12&&p.run("screen!=='world'");i++){p.run("screen==='choice'&&isLiftChoice()?0:select()");p.step(60);if(p.run('isLiftChoice()&&screen===\"choice\"&&!camFarewellPending'))break}
 p.step(60);assert.equal(p.run("area==='chair'&&screen==='choice'&&responses.length>0"),true,phase+' offers a way off');
}
// Build 177 automatically disembarks at terminal stations, including Flathead.
for(const [phase,destination] of [['reds-base','redsBase'],['reds-arrival','redsSummit'],['jakes-arrival','jakesUpper'],['flathead-arrival','flatheadUpper']]){
 p=boot(new Map());
 p.run(ready+"enter('chair',80,90);chairPhase='"+phase+"';chairStarted=null;close()");
 p.step(60);
 p.step(5000);
 assert.equal(p.run('area'),destination,phase+' auto disembarks');
}
console.log('PASS Brett park gate renders, stopped intermediate chairs restore choices, and terminal stations auto-disembark.');
