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
 const reach=JSON.parse(r(`JSON.stringify((()=>{
 let q=[[Math.round(player.x),Math.round(player.y)]],seen=new Set([q[0].join(',')]);
 const target=entities.find(e=>e.type==='liftDown');if(!target)return null;
 for(let i=0;i<q.length;i++){const [x,y]=q[i];player.x=x;player.y=y;if(Math.hypot(x-target.x,y-target.y)<26){
 for(const facing of ['d','u','r','l']){player.facing=facing;const n=nearest();if(n?.type==='liftDown')return {x,y,facing}}
 }
 for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}
 return null})())`));
 assert.ok(reach,id+' sign reachable');
 r("talk(nearest())");assert.equal(r('screen'),'choice');
 r("cursor=0;select()");
 assert.equal(r('area'),'chair');let phase=r('chairPhase');assert.equal(phase,r("DOWN_RIDES["+JSON.stringify(id)+"].phase"));
 const initial=r('JSON.stringify(currentMapMarker())');now+=4000;assert.notEqual(r('JSON.stringify(currentMapMarker())'),initial);
 r('advanceChairArrival('+now+')');assert.equal(r('area'),'chair');
 r('saveLocation()');assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),phase);
 now+=20000;r('advanceChairArrival('+now+')');
 if(id==='redsBase'){assert.equal(r('chairPhase'),'summit-return');r("chairDisembark('raySummit',summitSpawn.x,summitSpawn.y)")}
 assert.equal(r('area'),r("DOWN_RIDES["+JSON.stringify(id)+"].to"));assert.ok(r('valid(player.x,player.y)'),id+' landing collision');
 console.log('PASS',id,phase,'actual nearest sign, no-pass descent, partial animation, reload and landing');
}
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
