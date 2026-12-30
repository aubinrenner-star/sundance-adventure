const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 for(const outfit of ['pants','gift-panties','gift-boxers']){
  cache.clear();let p=boot(host),r=p.run;
  r("gotReady=true;saveFlag('sundance-v10-ready');Object.keys(equipped).forEach(k=>equipped[k]=false);Object.assign(equipped,{jacket:true,boots:true,gloves:true,["+JSON.stringify(outfit)+"]:true});saveGear();enter('ticketApproach',234,160);close();saveLocation();saveProgress()");
  p=boot(host==='new-game.html'?'index.html':host);r=p.run;r("gotReady=true;restoreLocation();close();gameFontsReady=true");
  const x0=r('player.x'),y0=r('player.y');
  // Find a clear straight segment at the saved start or a nearby walkable start,
  // excluding doors and traffic. Move far enough to observe the held B speed.
  r("var start=null;for(let y=140;y<=210&&!start;y+=5)for(let x=210;x<=260&&!start;x+=5)if(Array.from({length:45},(_,i)=>valid(x+i,y)).every(Boolean))start=[x,y];if(start){player.x=start[0];player.y=start[1]}");
  assert.ok(r('!!start'));r("setHeld('right','r')");const first=r('player.x');for(let i=0;i<4;i++)p.frame();r("release('right')");const walk=r('player.x')-first;
  r("player.x=start[0];player.y=start[1];setHeld('boost','b');setHeld('right','r')");const second=r('player.x');assert.equal(r("down('b')&&down('r')"),true);for(let i=0;i<4;i++)p.frame();r("release('right');release('boost')");const run=r('player.x')-second;
  assert.ok(walk>0&&run>=walk*1.5,JSON.stringify({host,outfit,walk,run,start:r('start')}));assert.equal(r("down('b')"),false);console.log('PASS',host,outfit,'saved/reloaded walk',walk,'run',run);
 }
}
