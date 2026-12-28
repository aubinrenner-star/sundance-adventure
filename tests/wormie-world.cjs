// Build 353 V6 Wormie and ski-shop stairs regression.
// Setup uses fresh/legacy-shaped save fixtures, not a personal player save.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','tom-quest','caleb-quest','kenzie-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



const reach=r=>r("enter('rentals',213,168);close();move(-1,0,17);move(0,-1,78);move(1,0,27);move(0,-1,3)");
let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');saveProgress()");
for(const path of ["move(-1,0,17);move(0,-1,78);move(1,0,27)","move(-1,0,17);move(0,-1,78);move(1,0,36);move(-1,0,9)","move(-1,0,17);move(0,-1,75);move(1,0,27)"]){
 r("enter('rentals',213,168);close();"+path+";move(0,-1,3);move(0,-1,3)");assert.equal(r('area'),'rentals');r("select()");assert.equal(r('screen'),'browseDetail');assert.equal(r('browseList()[browseIndex].id'),'wormie');r("back()");assert.equal(r('screen'),'browse');assert.equal(r('coins'),0);
}
assert.equal(r("valid(223,72)"),false);
reach(r);assert.equal(r('area'),'rentals');assert.equal(r('player.facing'),'u');
r("move(0,-1,3);select()");assert.equal(r('screen'),'browseDetail');assert.equal(r('browseList()[browseIndex].id'),'wormie');
r("select()");now+=5000;r("select()");assert.equal(r('coins'),0);assert.equal(r('!!purchased.wormie'),false);
r("close();coins=6;saveProgress();select();select()");now+=5000;r("select()");assert.equal(r('coins'),3);assert.equal(r('!!purchased.wormie'),true);
r("close();saveLocation();saveProgress()");p=boot();r=p.run;assert.equal(r('area'),'rentals');assert.equal(r('coins'),3);assert.equal(r('!!purchased.wormie'),true);
r("close();move(0,-1,3);select()");assert.notEqual(r('screen'),'browseDetail');assert.equal(r('coins'),3);
r("close();enter('rentals',220,155);saveLocation();saveProgress()");p=boot();r=p.run;r("close();move(0,-1,3)");assert.equal(r('area'),'cafe');
r("enter('rentals',213,168);close();move(0,-1,15)");assert.equal(r('area'),'cafe');
r("enter('rentals',196,168);close();move(0,-1,78);move(1,0,27);move(0,-1,3)");assert.equal(r('area'),'rentals');
assert.equal(r("catalog.find(e=>e.id==='wormie').room.anchor[1]"),350);
console.log('PASS Wormie approach, repeat UP, actual A purchase, zero coins, saved inventory, stair-boundary reload and ordinary stair return');

// Exercise neighboring shelf targets and both sides of the stairs trigger.
p=boot();r=p.run;r("close();enter('rentals',213,168);move(-1,0,17);move(0,-1,78);move(1,0,11);move(0,-1,3);select()");
assert.equal(r('area'),'rentals');assert.equal(r('screen'),'dialog');assert.ok(r("dialogue.length>0"));
r("close();enter('rentals',213,168);move(-1,0,17);move(0,-1,78);move(1,0,27);move(0,-1,3);select()");
assert.equal(r('screen'),'dialog'); // purchased marker is absent; ordinary shelf still reacts.
for(const x of [207,213,220,229]) {
  r("close();enter('rentals',"+x+",168);move(0,-1,30)");
  assert.equal(r('area'),'cafe','held/boost step must not skip stairs at x='+x);
}
for(const x of [217,223,225]){
 r("close();enter('rentals',"+x+",99);move(0,-1,60)");
 assert.equal(r('area'),'rentals');assert.ok(r("player.y>=86&&valid(player.x,player.y)"));
}
console.log('PASS adjacent shelves still react, purchased marker restores ordinary shelf interaction, long held-UP steps and collision respected');
