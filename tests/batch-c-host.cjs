const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

run('render()');assert.equal(run('screen'),'dress');assert.equal(run('dressItems().length'),8);assert.equal((overlay.innerHTML.match(/data-dress="/g)||[]).length,9);
run("cursor=dressItems().findIndex(it=>it.id==='jacket');select()");assert.equal(run('equipped.jacket'),false);assert.equal(run('dressPick'),0);run('render()');assert.match(overlay.innerHTML,/dress-popup/);run('select()');assert.equal(run('equipped.jacket'),true);
for(const id of ['blackpants','board','boots','bindings']){run("cursor=dressItems().findIndex(it=>it.id==='"+id+"');select();select()");assert.ok(run("equipped['"+id+"']"))}
run('back()');assert.equal(run('screen'),'world');
run("enter('lockerYurt',118,62);lockerUnlocked=true;lockerTake('pants');lockerTake('skis');lockerTake('photo');openWardrobe();render()");assert.ok(run("dressItems().some(x=>x.id==='pants')"));assert.ok(run("dressItems().some(x=>x.id==='blackpants')"));assert.match(overlay.innerHTML,/Staff-Issued Reds/);run("cursor=dressItems().findIndex(it=>it.id==='pants');select();select();back()");assert.equal(run('equipped.pants'),true);assert.equal(run('equipped.blackpants'),false);
run("enter('rentals',128,120);coins=100;openBrowse('buy');render()");assert.equal((overlay.innerHTML.match(/data-browse="/g)||[]).length,run('browseList().length'));assert.doesNotMatch(overlay.innerHTML,/class="wall-sold/);for(const [,src] of overlay.innerHTML.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync('dist/'+src),src);let first=run('cursor');run("change('r')");assert.equal(run('cursor'),first+1);run("change('d')");assert.equal(run('cursor'),first+4);
run("purchased.ski_helmet=true;basis.ski_helmet=10;previousKey='';render()");assert.match(overlay.innerHTML,/wall-sold[^>]*">Sold/);
run("close();enter('schoolApproach',creek20.lodgeX-villageSplit-2,creek20.lodgeY+20);creekExitGuard=false");assert.equal(run('checkDoor(1,0)'),true);assert.equal(run('area'),'cafe');
run("exitBuilding(true)");assert.equal(run('area'),'schoolApproach');assert.equal(run('checkDoor(0,-1)'),false,'exit guard prevents immediate reentry');run("checkDoor(0,1)");
run("beginTravel({to:'cafe',x:128,y:210});advanceTravel(performance.now()+109)");assert.equal(run('area'),'schoolApproach');run('advanceTravel(performance.now()+110)');assert.equal(run('area'),'cafe');assert.ok(run('pendingTravel'));run('advanceTravel(performance.now()+300)');assert.equal(run('pendingTravel'),null);
run("activeLesson={};area='bunnyLesson';screen='world';renderHealthHud()");assert.equal(uiElements.get('.health-hud').hidden,true);
console.log('PASS actual wardrobe grid and detail/confirm/exclusive pants, scrollable shop cells and 4-way selection, sale ownership, side Creekside entry + exit guard, 300ms door transition, lesson hearts hidden');
