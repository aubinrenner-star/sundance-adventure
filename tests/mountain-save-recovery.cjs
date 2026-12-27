const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


// Invalid historical load coordinates inside Midway's lift terminal previously
// left Blake unable to take even one ordinary movement step. Use the same
// station spawn fallback as other mountain hubs, without changing valid saves.
for (const [areaName,x,y,recover] of [
 ['midway',130,35,true],['midway',-10,400,true],['midway',328,77,true],['midway',280,77,false],
 ['redsBase',-10,500,true],['jakesUpper',1000,400,true]
]) {
 cache.clear();let p=boot(),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;saveGear();saveProgress()");
 r(`enter(${JSON.stringify(areaName)},${x},${y});saveLocation()`);
 assert.equal(r('valid(player.x,player.y)'),!recover);
 p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);
 assert.equal(r('area'),areaName);assert.equal(r('valid(player.x,player.y)'),true);
 const expected=recover?JSON.parse(r('JSON.stringify(hubPoint(area))')):{x,y};
 assert.equal(r('player.x'),expected.x);assert.equal(r('player.y'),expected.y);
 const saved=JSON.parse(cache.get('sundance-v10-location'));assert.equal(saved.x,expected.x);assert.equal(saved.y,expected.y);
 // Another reload remains at the valid position, and normal directional
 // movement takes effect (not just direct position assignment).
 p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);
 assert.equal(r('valid(player.x,player.y)'),true);
 r('move(1,0,8)');assert.ok(r('player.x')>expected.x||r('screen')!=='world');
}
console.log('PASS invalid Midway lift-terminal and out-of-bounds location saves recover to walkable station spawn; valid Midway arrivals unchanged; repeat reload and ordinary movement; other mountain recovery preserved.');

// Legacy Boot Hill hike landing and Cam descent anchor were physically on
// the sign face. Restore both to the same walkable point in front of it.
cache.clear();let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;saveGear();camTripState='descending';camDescentLocation={area:'mandan',x:280,y:121};enter('mandan',280,121);saveProgress();saveLocation()");
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);
assert.equal(r('player.x'),298);assert.equal(r('player.y'),145);assert.equal(r('valid(player.x,player.y)'),true);
assert.equal(r('camDescentLocation.x'),298);assert.equal(r('camDescentLocation.y'),145);
assert.equal(r("camRideDown().length"),1);
assert.equal(r("entities.find(e=>e.route==='boot-hill').y"),142);
assert.ok(r("Math.hypot(player.x-entities.find(e=>e.route==='boot-hill').x,player.y-entities.find(e=>e.route==='boot-hill').y)<10"));
console.log('PASS old Boot Hill position and Cam descent save recover to walkable sign front; same route remains offered.');

// Rollers is a connected segment, not a standalone destination. Prove the
// actual authenticated completion follows Ray's Run back to the village.
r("close();camTripState='none';camDescentLocation=null;enter('raySummit',212,152);equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;close()");
assert.equal(r("launchDownhill('','navajo-green','rollers',true)"),true);
let child=frames.at(-1);p.msg('handleDownhillMessage',child,{type:'sundance-run-ready'});let init=events.at(-1).m;
assert.equal(init.route.startSegment,'rollers');
p.msg('handleDownhillMessage',child,{type:'sundance-run-start',runId:init.runId});
p.msg('handleDownhillMessage',child,{type:'sundance-run-complete',runId:init.runId,health:5,result:{routeId:init.route.id,health:5,coins:0,score:20,stats:{terminalId:'rays-run',visited:['rollers','stampede-low-link','lower-stampede','rays-run']}}});
assert.equal(r('downhillSession.paid'),true);r('leaveDownhill()');
assert.equal(r('area'),'schoolApproach');assert.equal(r('player.x'),344);assert.equal(r('player.y'),105);
console.log('PASS authenticated Rollers to Stampede, Lower Stampede, Ray’s Run finish returns village 344,105.');
