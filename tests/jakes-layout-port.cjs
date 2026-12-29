const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}



const js=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=150;hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');pantsOwned=true;equipped.board=equipped.bindings=equipped.boots=equipped.jacket=equipped.pants=equipped.gloves=true;saveGear();saveProgress();enter('jakesLower',300,410);close()");
 assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('!!scenes.smoInterior'),false);
 assert.equal(r("mountainHub().art.some(a=>a.file.includes('/smo.png'))"),false);
 assert.equal(r("mountainHub().parking.length"),0);assert.equal(r("mountainHub().w"),448);assert.equal(r("mountainHub().h"),576);
 assert.equal(r('valid(210,108)'),true);assert.equal(r('valid(275,108)'),false);assert.equal(r('valid(150,520)'),false);assert.equal(r('valid(150,380)'),true);
 const routes=js(r,`Object.entries(SUNDANCE_TRAIL_ROUTES_V35).flatMap(([key,route])=>route.segments.filter(s=>s.destination?.area==='jakesLower').map(s=>[key,s.id]))`);
 assert.ok(routes.length>=7);for(const [key,id] of routes)for(const sport of ['ski','snowboard']){
  r("enter('jakesLower',300,410);close()");const spot=js(r,`mountainDestination({area:'jakesLower',x:352,y:24},${JSON.stringify(id)})`);assert.deepEqual(spot,{area:'jakesLower',x:300,y:410});
  assert.equal(r(`beginRunArrival(${JSON.stringify(sport)},${JSON.stringify(id)})`),true);
  assert.equal(r(`runArrival.points.every((p,i)=>!i||Array.from({length:101},(_,j)=>valid(runArrival.points[i-1].x+(p.x-runArrival.points[i-1].x)*j/100,runArrival.points[i-1].y+(p.y-runArrival.points[i-1].y)*j/100)).every(Boolean))`),true);
  assert.deepEqual(js(r,'[player.x,player.y]'),[300,410]);assert.equal(r("runArrivalPose(runArrival.start+runArrival.duration+1)"),null);
 }
 // Normal Jake's coordinates persist across reload; old map/SMO saves migrate exactly once.
 let q=js(r,"({area:'jakesLower',x:142,y:125,facing:'u',rideMode:'',villageReturn:{area:'jakesLower',x:142,y:125}})");
 cache.set('sundance-v10-location',JSON.stringify(q));assert.equal(r('restoreLocation()'),true);assert.deepEqual(js(r,'[area,player.x,player.y]'),['jakesLower',300,410]);
 r("enter('jakesLower',310,404);saveLocation()");assert.equal(r('restoreLocation()'),true);assert.deepEqual(js(r,'[player.x,player.y]'),[310,404]);
 assert.equal(JSON.parse(cache.get('sundance-v10-location')).jakesLayoutVersion,10);
 cache.set('sundance-v10-location',JSON.stringify({area:'smoInterior',x:104,y:186,facing:'u',rideMode:''}));assert.equal(r('restoreLocation()'),true);assert.deepEqual(js(r,'[area,player.x,player.y,coins]'),['jakesLower',300,410,150]);
 // Both native lift entry hooks operate with ordinary pass and gear rules (not private-preview blockers).
 for(const key of ['jakes','jakes-mid']){
  r("enter('jakesLower',300,410);close();foundItems.liftOps={stage:2};wornPass='pass'");
  r(`mountainLiftTalk(${JSON.stringify(key)})`);
  assert.equal(r("responses.some(q=>q.label==='Board lift')"),true);
  // Actual choice invokes the production boarding function, responsive to pass/gear gates.
  r("responses.find(q=>q.label==='Board lift').action()");
  assert.equal(r('area'),'chair');assert.equal(r('chairPhase'),key==='jakes'?'jakes-up':'jakes-mid-up');r('finishChair()');assert.equal(r('chairPhase'),'jakes-arrival');r('advanceChairArrival(chairStarted+UPPER_AUTO_ARRIVAL_DWELL_MS)');assert.equal(r('area'),'jakesUpper');assert.equal(r('valid(player.x,player.y)'),true);
 }
 console.log('PASS',host,routes.length*2,'arrival variants and saved terminal, road crossing collision, SMO legacy location and versioned reload, both lift hooks');
}
