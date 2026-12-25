const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','lift-down'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}




const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=false;reportDone=true;saveProgress()");
for(const id of ['raySummit','midway','redsSummit','jakesUpper','flatheadUpper','redsBase']){
 const point=JSON.parse(r('JSON.stringify(hubPoint('+JSON.stringify(id)+'))'));
 assert.ok(point,id);
 r(`enter(${JSON.stringify(id)},${point.x},${point.y});close()`);
 assert.ok(r("!entities.some(e=>e.type==='liftDown')"),id+' no invented Lift Down or To Ray’s sign');
 r("openMenu()");assert.ok(!r("mainItems.includes('Return by chairlift')"),id+' no return travel option');
 assert.equal(r("typeof takeWayDown"),'undefined');assert.equal(r("typeof liftDownTalk"),'undefined');
 // Only saved rides that were in progress before the removal are allowed to finish.
 r("close();enter('chair',80,90);chairPhase=DOWN_RIDES["+JSON.stringify(id)+"].phase;chairStarted=performance.now();saveLocation()");
 assert.equal(r('area'),'chair');let phase=r('chairPhase');assert.equal(phase,r("DOWN_RIDES["+JSON.stringify(id)+"].phase"));
 const initial=r('JSON.stringify(currentMapMarker())');now+=4000;assert.notEqual(r('JSON.stringify(currentMapMarker())'),initial);
 r('advanceChairArrival('+now+')');assert.equal(r('area'),'chair');
 r('saveLocation()');assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),phase);
 now+=20000;r('advanceChairArrival('+now+')');
 if(id==='redsBase'){assert.equal(r('chairPhase'),'summit-return');r("chairDisembark('raySummit',summitSpawn.x,summitSpawn.y)")}
 assert.equal(r('area'),r("DOWN_RIDES["+JSON.stringify(id)+"].to"));assert.ok(r('valid(player.x,player.y)'),id+' landing collision');
 console.log('PASS',id,phase,'no return option, legacy in-flight save compatibility, partial animation, reload and landing');
}
r("enter('schoolApproach',326,104);close();openMenu()");assert.ok(!r("mainItems.includes('Return by chairlift')"),'no fake route in the village');
const rideSrc=fs.readFileSync('dist/assets/lift-ride-v35.js','utf8');
const g=vm.createContext({Image:class{constructor(){this.complete=true;this.naturalWidth=86;this.naturalHeight=100}},ctx:ctxCanvas});
vm.runInContext(rideSrc,g);
for(const phase of ['rays-down','midway-down','reds-down','jakes-down','flathead-down']){
 let old=Infinity;for(let time=0;time<=10000;time+=1000){
 const data=vm.runInContext(`SundanceLiftRide.phasePose('${phase}',${time},10000)`,g);
 assert.ok(data.worldMs<=old,phase+' downhill direction');old=data.worldMs;
 vm.runInContext(`SundanceLiftRide.draw(ctx,{phase:'${phase}',elapsed:${time},duration:10000})`,g);
 }console.log('PASS',phase,'reverse terrain movement and render at eleven frames');
}
