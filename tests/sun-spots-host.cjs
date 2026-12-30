const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');sunTutorialSeen=true;equipped.jacket=true;equipped.blackpants=true;saveGear();saveProgress()");
let spots=JSON.parse(r('JSON.stringify(hiddenSunSpots)'));assert.equal(spots.length,3);
for(const [id,area,x,y] of spots){
 r(`enter('${area}',${area==='bearclawDeck'?120:area==='midway'?104:184},${area==='bearclawDeck'?150:area==='midway'?82:120});close()`);
 const hit=r(`(()=>{const q=[[Math.round(player.x),Math.round(player.y)]],seen=new Set(q.map(v=>v.join(',')));for(let i=0;i<q.length;i++){const [a,b]=q[i];if(Math.hypot(a-${x},b-${y})<=22){player.x=a;player.y=b;for(const f of 'udlr'){player.facing=f;if(nearest()?.sunId==='${id}')return true}}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a1=a+dx,b1=b+dy,k=a1+','+b1;if(valid(a1,b1)&&!seen.has(k)){seen.add(k);q.push([a1,b1])}}}return false})()`);
 assert.ok(hit,id+' unreachable from actual arrival');const before=r('sunTotal()');r('select()');assert.equal(r('screen'),'choice');if(id==='deckDollar')assert.match(r('dialogue[0]'),/on the deck/);
 failProgress=true;r('select()');failProgress=false;assert.equal(r('sunTotal()'),before);assert.ok(!r(`foundItems['${id}']`));r('close();select();select()');assert.equal(r('sunTotal()'),before+1);assert.equal(r(`collectSunDollar('${id}')`),false);r('saveLocation()');
 p=boot();r=p.run;assert.equal(r('sunTotal()'),before+1);assert.ok(r(`foundItems['${id}']`));console.log('PASS actual reachable pickup, failed-save retry, one-time balance, reload: '+id);
}
assert.deepEqual(JSON.parse(r('JSON.stringify(sunIds)')),['sundollar','yurtDollar','fireDollar','cocoaQuestDollar','jakesCarDollar','jakesDollar','deckDollar','midwayDollar']);assert.equal(r('sunTotal()'),3);r("foundItems.sundollar=true;foundItems.yurtDollar=true;foundItems.fireDollar=true;foundItems.cocoaQuestDollar=true");assert.equal(r('sunTotal()'),7);r("foundItems.jakesCarDollar=true");assert.equal(r('sunTotal()'),8);
console.log('PASS all eight one-time Sun Dollars total; no existing items/rewards removed');
