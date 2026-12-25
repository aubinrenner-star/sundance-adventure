const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/mogul-review/moguls.js','utf8')+'\n'+['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
// Load the real parent message handlers. Simulate font readiness, no painting.
let receive=[];
function boot(){
 receive=[];
 const window={addEventListener(k,fn){if(k==='message')receive.push(fn)}};const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 doc.fonts={load:()=>({then(fn){fn([{status:"loaded"}]);return {catch:noop}}})};
 const c=vm.createContext({window,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},sessionStorage:{getItem:k=>k==='sundance-skip-title-once'&&cache.has('sundance-v10-ready')?'yes':null,setItem(){},removeItem(){}},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p,r;
function setup(trail='juniors'){
 cache.clear();p=boot();r=p.run;
 r("select();cursor=titleItems().indexOf('New Game');select();gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';coins=20;calebShift=3;enter('jakesUpper',150,184);close()");
 assert.equal(r("chooseCalebRun("+JSON.stringify(trail)+")"),true);
 r("close();enter('jakesLower',218,190);close()");
 assert.equal(r('calebRide.phase'),'following');
}
for(const room of ['rentals','smoInterior']){
 setup();r("enter("+JSON.stringify(room)+",100,135);close()");
 assert.equal(r('calebRide.phase'),'waiting',room+' should send Caleb to the agreed trail');
 assert.equal(r('calebWorldEntities([]).length'),0,room+' should not render an active escort');
 p=boot();r=p.run;assert.equal(r('calebRide.phase'),'waiting');
 r("enter('flatheadUpper',320,168);close()");
 assert.equal(r('calebWorldEntities([]).filter(x=>x.type==="caleb").length'),1);
 assert.equal(r("calebRunTarget(SUNDANCE_TRAIL_ROUTES_V35['juniors'],'','snowboard')"),'juniors');
}
setup('jamies');r("enter('smoInterior',100,135);close();enter('redsSummit',72,120);close()");
assert.equal(r('calebRide.phase'),'waiting');
assert.equal(r('calebWorldEntities([]).filter(x=>x.type==="caleb").length'),1);
console.log('PASS Caleb detour into both Lower Village Ski Shop and SMO 2.0 waits at the selected moguls instead of following indoors; save/reload, both trails, and one waiting actor preserved.');
