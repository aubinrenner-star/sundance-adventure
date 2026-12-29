const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
for(const host of hosts){
 cache.clear();const {run:r}=boot(host);
 // Physical artwork and interactions are unaffected: only the visible world-sign records disappear.
 r("gotReady=true;gameFontsReady=true;equipped.jacket=true;equipped.blackpants=true;close()");
 assert.equal(r("Object.values(scenes).flatMap(s=>s.signs).some(s=>/changing room/i.test(s.text))"),false);
 assert.deepEqual(JSON.parse(r("JSON.stringify(scenes.rentals.entities.filter(e=>e.type==='changing').map(e=>[e.x,e.y]))")),[[65,193],[42,222]]);
 assert.deepEqual(JSON.parse(r("JSON.stringify(scenes.lockerYurt.entities.filter(e=>e.type==='changing').map(e=>[e.x,e.y]))")),[[153,112]]);
 // All three door interaction anchors must still be reachable from a legal stand position and open the actual wardrobe via A.
 for(const [room,gx,gy] of [['rentals',65,193],['rentals',42,222],['lockerYurt',153,112]]){
  r('enter('+JSON.stringify(room)+',120,145);close()');
  const stand=r(`(()=>{for(let y=${gy}-18;y<=${gy}+18;y+=2)for(let x=${gx}-18;x<=${gx}+18;x+=2){if(!valid(x,y))continue;player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e?.type==='changing'&&e.x===${gx}&&e.y===${gy})return true}}return false})()`);
  assert.ok(stand,host+' '+room+' changing room access');
  const saved=r("JSON.stringify([area,player.x,player.y,coins,foundItems,equipped])");
  r('select()');assert.equal(r('screen'),'dress');assert.ok(r('dressItems().length'));
  r('back()');assert.equal(r('screen'),'world');assert.equal(r("JSON.stringify([area,player.x,player.y,coins,foundItems,equipped])"),saved);
 }
 // Unrelated outdoor signs still exist; all authored art is retained.
 assert.ok(r('Object.values(scenes).flatMap(s=>s.signs).length>0'));
 console.log('PASS',host,'no changing room world signs; all three actual A/B wardrobe entry anchors reachable and unchanged state on return.');
}
