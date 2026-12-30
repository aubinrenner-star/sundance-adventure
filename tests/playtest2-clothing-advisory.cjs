const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}




for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');k2Noticed=true;close();enter('yurt',104,135)");
 const reset=()=>r("close();for(const g of allGear)equipped[g.id]=false;outfitWarnings=[];rental=null");
 for(const top of ['jacket','gift-tee-teal','gift-hoodie','none'])for(const bottom of ['blackpants','gift-panties','gift-boxers','none']){
  reset();
  if(top!=='none')r("purchased["+JSON.stringify(top)+"]=true;equipped["+JSON.stringify(top)+"]=true");
  if(bottom!=='none')r("purchased["+JSON.stringify(bottom)+"]=true;equipped["+JSON.stringify(bottom)+"]=true");
  for(const accessories of [false,true]){
   r("equipped.boots=equipped.helmet=equipped.goggles=equipped.gloves="+accessories);
   assert.equal(r('appropriatelyDressed()'),top!=='none'&&bottom==='blackpants',host+top+bottom+accessories);
  }
 }
 for(const type of ['yurtMom','yurtCareMom']){
  reset();r("equipped.jacket=equipped.blackpants=true;talk({type:"+JSON.stringify(type)+",name:'Yurt Mom'})");
  assert.equal(r('appropriatelyDressed()'),true);
  if(type==='yurtCareMom')assert.match(r("dialogue.join(' ')"),/Don’t forget your boots, gloves, helmet and goggles/);else assert.doesNotMatch(r("dialogue.join(' ')"),/Don’t forget your/);
  assert.match(r('dialogue[0]'),/hello|hey|hi/i);
  assert.ok(r("!outfitWarnings.includes('"+type+"')"),'advisory not naked');
  reset();r("equipped.jacket=equipped.blackpants=equipped.boots=equipped.gloves=equipped.helmet=equipped.goggles=true;talk({type:"+JSON.stringify(type)+",name:'Yurt Mom'})");
  assert.doesNotMatch(r("dialogue.join(' ')"),/Don’t forget your/);
  reset();r("equipped.blackpants=true;talk({type:"+JSON.stringify(type)+",name:'Yurt Mom'})");
  const wanted=[];for(let i=0;i<8&&r('screen')==='dialog';i++){wanted.push(r('dialogue[0]'));if(r('dialogue[0]').includes('Don’t forget your'))break;r('select()')}
  assert.equal(wanted.some(x=>/Don’t forget your boots/.test(x)),type==='yurtCareMom',wanted.join(' '));
 }
 reset();r("enter('rentals',128,120);equipped.jacket=equipped['gift-panties']=true;purchased['gift-panties']=true;talk({type:'rentalStaff',name:'Shopkeeper'})");
 assert.equal(r('appropriatelyDressed()'),false);assert.match(r('dialogue[0]'),/Hey|Hello/);r('select()');assert.match(r('dialogue[0]'),/underdressed|clothes/i);
 reset();r("equipped.jacket=equipped.blackpants=true;talk({type:'rentalStaff',name:'Shopkeeper'})");
 assert.equal(r('appropriatelyDressed()'),true);assert.doesNotMatch(r('dialogue.join(" ")'),/underdressed|Don’t forget your|Where your clothes/);
 console.log('PASS',host,'32 outer clothing/accessory combinations; only second yurt mom accessory advisory; both greet and notice major underdress; Ski Shop notices underwear-only but not missing accessories');
}
