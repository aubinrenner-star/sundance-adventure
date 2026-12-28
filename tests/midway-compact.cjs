const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


// Compact actual Midway. Route start fixture only; use production movement and route menu.
const start=()=>{cache.clear();const p=boot();p.run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();saveProgress()");return p};
for(const [x,y] of [[64,82],[128,96],[224,77]])for(const dx of [-1,1]){
 const p=start(),r=p.run;r("enter('midway',"+x+","+y+");close()");
 assert.equal(r('valid(player.x,player.y)'),true);
 r("move(0,1,"+(96-y)+"/.63)");assert.ok(Math.abs(r('player.y')-96)<.01);
 const distance=dx<0?x-14:242-x;
 for(let i=0;i<90&&r('screen')==='world';i++)r("move("+dx+",0,3/.63)");
 assert.equal(r('screen'),'choice');assert.ok(Math.abs(r('player.x')-(dx<0?14:242))<=3);
 r("select()");assert.equal(r('downhillSession.route.id'),dx<0?'outlaw-trail':'stampede');
 console.log('PASS Midway arrival '+x+','+y+' to '+(dx<0?'Outlaw':'Stampede')+'; horizontal distance '+distance);
}
// Map and sign still physically approachable from the compact central aisle.
{
 const p=start(),r=p.run;r("enter('midway',128,96);close();move(-1,0,10/.63);move(0,-1,18/.63)");
 assert.equal(r('nearest()?.type'),'board');
 r("close();enter('midway',169,96);move(0,-1,20/.63)");
 assert.equal(r('nearest()?.type'),'trailPost');r('select()');
 assert.match(r('dialogue.join(" ")'),/Outlaw Trail/);assert.match(r('dialogue.join(" ")'),/Stampede/);
}
for(const [x,y,nx] of [[80,82,64],[160,96,128],[280,77,224],[305,96,244]]){
 const p=start(),r=p.run;r("enter('midway',128,96);saveLocation()");
 const q=JSON.parse(cache.get('sundance-v10-location'));delete q.midwayLayoutVersion;
 Object.assign(q,{x,y,facing:'r',villageReturn:{area:'midway',x:280,y:77}});cache.set('sundance-v10-location',JSON.stringify(q));
 const r2=boot().run;assert.equal(r2('restoreLocation()'),true);
 assert.equal(r2('area'),'midway');assert.equal(r2('player.x'),nx);assert.equal(r2('player.y'),y);assert.equal(r2('player.facing'),'r');assert.equal(r2('villageReturn.x'),224);
 assert.ok(r2('valid(player.x,player.y)'));assert.equal(JSON.parse(cache.get('sundance-v10-location')).midwayLayoutVersion,2);
 const r3=boot().run;assert.equal(r3('restoreLocation()'),true);assert.equal(r3('player.x'),nx);
}
{
 const p=start(),r=p.run;
 const routes=JSON.parse(r('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)'));
 const destinations=Object.values(routes).flatMap(route=>route.segments).filter(seg=>seg.destination?.area==='midway');
 assert.ok(destinations.length>1);for(const d of destinations){assert.ok([64,224].includes(d.destination.x));r("enter('midway',"+d.destination.x+","+d.destination.y+")");assert.ok(r('valid(player.x,player.y)'))}
 assert.equal(r("hubPoint('midway').x"),64);assert.equal(r("hubPoint('midway','montoya').x"),224);
}
console.log('PASS both real route endpoints and shore entry, four pre-compact save positions and village return migrations, stable repeat reload, map/sign reachability');
