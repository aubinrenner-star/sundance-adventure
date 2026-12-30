const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;
// State left by closing the game during the ride down from the hike.
for(const [at,route] of [[{area:'mandanHikeBase',x:96,y:88},'roundup'],[{area:'mandan',x:280,y:121},'boot-hill'],[{area:'mandan',x:120,y:128},'marmot-gulch']]){
 cache.clear();p=boot();r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';purchased.splitboard=true;purchased.avalanche_pack_kit=true;camPackClaimed=true;camGearQuestStarted=true;equipped.splitboard=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();camTripState='descending';camDescentLocation="+JSON.stringify(at)+";saveProgress();enter('"+at.area+"',"+at.x+","+at.y+");camMeetTalk()");
 assert.equal(r('camTripGear()'),true);assert.equal(r('responses.map(c=>c.label).join("|")'),'Ride together|Cancel the trip|Maybe later.');
 r("responses.find(c=>c.label==='Maybe later.').action()");assert.equal(r('camTripState'),'descending');r('camMeetTalk()');
 r('responses[0].action()');assert.equal(r('downhillSession.route.id'),route);assert.equal(r('downhillSession.companionCam'),true);r('leaveDownhill()');assert.equal(r('camTripState'),'descending');

}
// The top of Ray's has its own trail signs, so no extra button is offered there.
cache.clear();p=boot();r=p.run;r("camTripState='descending';camDescentLocation={area:'raySummit',x:350,y:88};enter('raySummit',350,88);camMeetTalk()");assert.equal(r('responses.map(c=>c.label).join("|")'),'Cancel the trip|Maybe later.');
console.log('PASS Cam can resume the interrupted ride down from each hike junction');
