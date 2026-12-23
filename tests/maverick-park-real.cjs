const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;saveGear();downhillProgress.learned=['ollie'];downhillProgress.slots=['ollie',null,null,null];enter('jakesUpper',250,210)");
assert.equal(r('nearest()?.route'),'maverick');r('select()');assert.equal(r('dialogue[0]'),'Maverick');assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['Start downhill','Keep exploring']);r('cursor=0;select()');assert.ok(r('downhillSession'));
const f=frames.at(-1),id=r('downhillSession.id'),childListeners={},childEvents=[];
const childParent={postMessage:m=>{childEvents.push(m);p.msg('handleDownhillMessage',f,m)}};
const dispatch=m=>{for(const h of childListeners.message||[])h({source:childParent,origin,data:m})};
f.contentWindow.postMessage=dispatch;
const nodes=new Map(),el=k=>nodes.get(k)||nodes.set(k,elem()).get(k);
const child=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:elem},SundanceSprites:{blake(){}},Image:class{},parent:childParent,window:{},location:{origin},addEventListener:(k,h)=>(childListeners[k]??=[]).push(h),requestAnimationFrame:noop,performance:{now:()=>now},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),child);const c=s=>vm.runInContext(s,child);
assert.equal(c('course.id'),'maverick');const key=(k,down)=>r('sendRun({type:"sundance-run-key",key:'+JSON.stringify(k)+',down:'+down+'})');
const tap=k=>{key(k,true);key(k,false)};tap('b');assert.equal(c('mode'),'ride');
let steering=null,framesDriven=0;
while(!r('downhillSession.parkOffered')&&framesDriven++<1200){
 if(c('mode')==='air'){if(steering){key(steering,false);steering=null}tap('b')}
 if(c('mode')==='ride'){const dx=c('center(Math.min(END,run.y+10))-run.x'),next=dx>4?'right':dx< -4?'left':null;if(next!==steering){if(steering)key(steering,false);if(next)key(next,true);steering=next}}
 now+=50;c('loop('+now+')')
}
assert.ok(framesDriven<1200);assert.equal(r('screen'),'choice');assert.equal(r('dialogue[0]'),'Terrain Park?');assert.equal(f.hidden,true);assert.equal(c('segment.id'),'maverick-upper');assert.equal(c('paused'),true);assert.equal(c('run.y'),215);assert.ok(framesDriven*0.05>=5.9);
r('cursor=1;select()');assert.equal(c('paused'),false);assert.equal(r('screen'),'downhill');assert.equal(f.hidden,false);
assert.equal(childEvents.filter(e=>e.type==='sundance-maverick-park').length,1);console.log('PASS actual Jake’s Upper Maverick sign A → real embedded D-pad and RAF descent → visible Terrain Park choice → skip resumes same original run');
