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

const p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';enter('raySummit',350,88);close();equipped.board=false;equipped.skis=true;equipped.shop_skis=false;equipped.ski_boots=true;equipped.loanerboots=false;mandanHikeMenu()");
assert.ok(r("responses.some(q=>q.label==='Carry skis')"));
assert.equal(r("responses.some(q=>q.label==='Carry board')"),false);
r("responses.find(q=>q.label==='Carry skis').action()");
assert.equal(r("hikeSession.board"),'skis');assert.equal(r("hikeSession.mode"),'carry');assert.equal(r("hikeSession.companionCam"),false);
r("let hikeMessages=[];hikeSession.frame.contentWindow={postMessage:m=>hikeMessages.push(m)};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}})");
assert.equal(r("hikeMessages.find(m=>m.type==='sundance-hike-start').board"),'skis');
r("handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-quit'}})");
assert.equal(r("hikeSession===null"),true);assert.equal(r("area"),'raySummit');assert.equal(r("hasSkis()"),true);
r("equipped.ski_boots=false;equipped.loanerboots=false");
assert.equal(r("startMandanHike('carry')"),false);assert.equal(r("hikeSession===null"),true);
r("close();equipped.skis=false;equipped.board=true;mandanHikeMenu()");
assert.ok(r("responses.some(q=>q.label==='Carry board')"));
r("responses.find(q=>q.label==='Carry board').action()");assert.equal(r("hikeSession.board"),'yard-sale-special');
console.log('PASS actual ski menu, carry session/handshake, leave, boots gate and unchanged snowboard');
