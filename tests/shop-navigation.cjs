const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}


run("gotReady=true;enter('rentals',128,120);openBuy(0);renderOverlay()");
assert.match(run('counterHints.browse'),/↑ ↓ ← →/);
const n=run('browseList().length');assert.ok(n>=4);
run("cursor=0;change('l');change('u')");assert.equal(run('cursor'),0);
run("cursor=2;change('r')");assert.equal(run('cursor'),2);
run("cursor=3;change('l')");assert.equal(run('cursor'),3);
run('cursor=browseList().length-1;change("d");change("r")');assert.equal(run('cursor'),n-1);
run('cursor=0;renderOverlay()');
const target={dataset:{browse:'0',browseKey:'splitboard|item'},closest(selector){return selector.includes('data-browse')?this:null}};
const touch={pointerType:'touch',pointerId:1,clientX:20,clientY:20,target,type:'pointerdown'};
const call=fn=>{ctx.evt=touch;run(fn+'(evt)')};
call('shelfPointerDown');touch.clientY=88;call('shelfPointerMove');touch.type='pointerup';call('shelfPointerEnd');call('overlay.onclick');assert.equal(run('screen'),'browse');
touch.clientY=20;touch.type='pointerdown';call('shelfPointerDown');touch.type='pointerup';call('shelfPointerEnd');call('overlay.onclick');assert.equal(run('screen'),'browseDetail');assert.equal(run('browseList()[browseIndex].id'),'splitboard');
run("openBrowse('sell');pantsOwned=true;cursor=browseList().findIndex(i=>i.id==='pants');inspectBrowse();renderOverlay()");
assert.match(overlay.innerHTML,/Red ski-school pants. Required for teaching./);
assert.match(overlay.innerHTML,/trade-body/);
console.log('PASS correct four-direction shelf cue, no row or edge wraps, touch scroll never clicks, stable item identity, complete sell description.');
