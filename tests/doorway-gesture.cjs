const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+'';
let now=1000,failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(host){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const code=source+fs.readFileSync('dist/'+host,'utf8').split('<script>')[host==='finale-preview.html'?2:1].split('</script>')[0];
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/'+host},console});if(host==="finale-preview.html"){c.window=c;c.globalThis=c;c.addEventListener=noop}vm.runInContext(code,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();now=1000;let p=boot(host),r=p.run;
 r("gotReady=true;gameFontsReady=true;equipped.jacket=true;equipped.blackpants=true;saveGear();saveFlag('sundance-v10-ready');foundItems.owlIdShown=true;enter('schoolApproach',320,160);close()");
 function stage(area,x,y,woozy=false){r('clear();close();baileysUntil='+(woozy?'Number.MAX_SAFE_INTEGER':'0')+';enter('+JSON.stringify(area)+','+x+','+y+');close();last='+now);assert.ok(r('valid(player.x,player.y)'),area+' staged valid position')}
 function key(k){r('setHeld("door-'+k+'","'+k+'")')}
 function release(k){r('release("door-'+k+'")')}
 function tick(n){const visited=[r('area')];for(let i=0;i<n;i++){now+=16;r('tick('+now+')');const a=r('area');if(visited.at(-1)!==a)visited.push(a)}return visited}
 function until(area,n=100){for(let i=0;i<n&&r('area')!==area;i++)tick(1);assert.equal(r('area'),area,host+' target area')}
 for(const room of ['lockerYurt','yurt']){
  const door=JSON.parse(r('JSON.stringify(scenes.schoolApproach.entities.find(e=>e.type==='+JSON.stringify(room)+'))'));
  stage('schoolApproach',door.x+7,door.y);key('l');key('d');const path=tick(300);
  assert.deepEqual(path,['schoolApproach',room],host+' one entry despite continued diagonal hold');assert.equal(r('screen'),'world');
  // A fresh deliberate direction, still with B held, may leave promptly.
  release('l');release('d');key('b');r('player.x=104;player.y=145');key('d');until('schoolApproach');assert.equal(r('player.x'),door.x+7);assert.equal(r('player.y'),door.y);release('d');release('b');
  // Touch events at the threshold may arrive one at a time. Adding Down to
  // a still-held Left after its immediate entry must not undo that crossing.
  stage('schoolApproach',door.x+3,door.y);key('l');assert.equal(r('area'),room);key('d');assert.deepEqual(tick(100),[room]);release('d');release('l');
  // Reverse loop from the other side: same two held inputs must not re-enter.
  stage(room,104,145);key('l');key('d');const out=tick(300);assert.ok(out.length<=2);assert.equal(r('area'),'schoolApproach');release('l');release('d');
  // Woozy movement still drifts, but pure Down is not a leftward doorway command.
  now=Math.ceil(now/(Math.PI*1200))*Math.PI*1200+1000;stage('schoolApproach',door.x+5,door.y-5,true);key('d');tick(20);assert.equal(r('area'),'schoolApproach');release('d');
  // Fresh left press at exterior returns normally.
  stage('schoolApproach',door.x+7,door.y);key('l');until(room);release('l');r('player.x=104;player.y=145');key('d');until('schoolApproach');release('d');
 }
 const cafe=JSON.parse(r('JSON.stringify({x:creek20.doorX-villageSplit,y:creek20.returnY})'));
 stage('schoolApproach',cafe.x,cafe.y);key('b');key('u');until('cafe');release('u');r('player.x=128;player.y=227');key('d');until('schoolApproach');assert.equal(r('player.y'),cafe.y);release('d');release('b');
 // All original East Village front doors, including the ID gate, and returns.
 for(const [kind,room] of [['gift','giftInterior'],['deli','deliInterior'],['owl','owlInterior']]){
  const door=JSON.parse(r('JSON.stringify(scenes.landmarks.entities.find(e=>e.type==='+JSON.stringify(kind)+'))'));
  stage('landmarks',door.x,door.y+13);if(kind==='owl'){r('delete foundItems.owlIdShown');key('u');tick(45);assert.equal(r('area'),'landmarks');assert.equal(r('screen'),'dialog');r('clear();close();foundItems.owlIdShown=true');stage('landmarks',door.x,door.y+13)}
  key('u');until(room);release('u');r('player.x=128;player.y='+(kind==='deli'?179:182));key('d');until('landmarks');assert.equal(r('player.y'),door.y+13);release('d');
 }
 // Opposite-direction stairs retain authored spawn and quick deliberate return.
 stage('cafe',213,150);key('d');until('rentals');release('d');assert.equal(r('player.x'),213);assert.equal(r('player.y'),168);key('u');until('cafe');release('u');assert.equal(r('player.y'),166);
 console.log('PASS '+host+' yurt and locker held-direction reverse latch, fresh direction/B, woozy drift, cafe and stairs, three east doors and ID gate.');
}
