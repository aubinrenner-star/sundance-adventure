const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


let fail=false;const p=boot('index.html','',k=>fail&&k==='sundance-v10-progress'),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';health=5;coins=30;equipped.board=false;equipped.bindings=false;equipped.boots=false;equipped.skis=true;equipped.shop_skis=false;equipped.ski_boots=true;equipped.loanerboots=false;equipped.jacket=true;equipped.blackpants=true;saveGear();saveProgress()");
const start=(where,mode='carry')=>{r("close();enter("+JSON.stringify(where)+",96,88);close()");assert.equal(r("startMandanHike("+JSON.stringify(mode)+")"),true);r("hikeSession.frame.contentWindow={postMessage:m=>{}};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}})");assert.ok(r("hikeSession.started"))};
const msg=(type,details={},valid=true)=>r("handleHikeMessage({source:"+ (valid?'hikeSession.frame.contentWindow':'{}') +",origin:location.origin,data:"+JSON.stringify({type,...details})+"})");
const reach=leg=>msg('sundance-hike-reached',{progress:100,leg});
const score=(leg,score,exit)=>msg('sundance-hike-score',{progress:100,leg,score,exit});
const before=r("coins");
for(const where of ['raySummit','mandanHikeBase','mandan']){
  start(where);assert.equal(r("hikeSession.board"),'skis');assert.equal(r("hikeSession.mode"),'carry');assert.equal(r("hikeSession.companionCam"),false);const leg=r("hikeSession.startLeg");
  score(leg,9999,'terminal');assert.equal(r("hikeSession.finished"),undefined);
  msg('sundance-hike-reached',{progress:100,leg},false);assert.equal(r("hikeSession.reached"),leg-1);
  reach(leg);assert.equal(r("hikeSession.reached"),leg);
  msg('sundance-hike-quit');assert.equal(r("area"),where);assert.equal(r("coins"),before);
}
start('raySummit');reach(0);reach(1);reach(2);fail=true;score(2,888,'terminal');fail=false;assert.equal(r("coins"),before);assert.equal(r("hikeRecords.carry||0"),0);msg('sundance-hike-complete',{stop:true});assert.equal(r("area"),'mandanHikeBase');
start('mandanHikeBase');reach(0);reach(1);reach(2);score(2,888,'terminal');assert.equal(r("coins"),before+1);assert.equal(r("hikeRecords.carry"),888);score(2,999,'terminal');assert.equal(r("coins"),before+1);msg('sundance-hike-complete',{stop:true});
const q=boot().run;assert.equal(q("hikeRecords.carry"),888);assert.equal(q("coins"),before+1);
start('raySummit');reach(0);score(0,777,'ride');assert.equal(r("coins"),before+1);msg('sundance-hike-complete');assert.ok(r("downhillSession?.sport==='ski'"));assert.equal(r("downhillSession.route.id"),'marmot-gulch');
r("leaveDownhill();close();equipped.skis=false;equipped.shop_skis=true;equipped.ski_boots=false;equipped.loanerboots=true");start('raySummit');assert.equal(r("hikeSession.board"),'skis');msg('sundance-hike-quit');
console.log('PASS both ski items/boot equivalents, three hike entrances, authenticated leg protocol, failed save rollback, unique record coin, reload and ski downhill exit');
