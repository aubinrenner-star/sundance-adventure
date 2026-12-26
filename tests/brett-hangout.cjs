const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000,failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready')");
const bretts=()=>r("JSON.stringify(brettWorldEntities([{type:'brett',name:'Brett',x:103,y:117}]).filter(e=>e.type==='brett').map(e=>[e.x,e.y]))");
const venues={creekside:'cafe',bearclaw:'bearclawInterior',owl:'owlInterior'};
for(const [venue,area] of Object.entries(venues)){
 r(`brettQuest={...brettQuest,phase:'complete',venue:'${venue}',outcome:'win'}`);assert.ok(r('saveProgress()'));
 for(const other of ['bearclawDeck','schoolApproach',...Object.values(venues).filter(a=>a!==area)]){r(`area='${other}'`);assert.equal(bretts(),'[]',venue+' not at '+other)}
 r(`area='${area}'`);assert.notEqual(bretts(),'[]',venue);assert.equal(r('brettAtHangout()'),true);
 p=boot();r=p.run;assert.equal(r('brettQuest.venue'),venue,'survives reload');r(`area='${area}'`);assert.notEqual(bretts(),'[]');
}
// Older saves finished without a recorded choice keep him where he was.
r("brettQuest={...brettQuest,phase:'complete',venue:null};area='bearclawDeck'");assert.equal(bretts(),'[[103,117]]');assert.equal(r('brettAtHangout()'),true);
// Conceding and buying the beer: the Tame Dog lesson is offered where he now sits.
r("brettQuest={...brettQuest,phase:'complete',venue:'bearclaw',outcome:'concede',taughtAfterBeer:false,wins:[]};area='bearclawInterior'");assert.equal(r('learnBrettAfterBeer()'),true);assert.ok(r("downhillProgress.learned.includes('tamedog')"));
console.log('PASS Brett stays where the beer was chosen, across areas and reload; older saves unchanged');
