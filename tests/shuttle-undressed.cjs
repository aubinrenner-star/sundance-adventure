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





const line='Guess you’re really committed to traveling light!';
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run,legacy=host==='finale-preview.html';
 r("gotReady=true;gameFontsReady=true;saveFlag('sundance-v10-ready');k2Noticed=true;coins=17;close()");
 const sites=['ticketApproach','landmarks','jakesLower'];
 const reset=()=>r("close();for(const g of allGear)equipped[g.id]=false;outfitWarnings=[];rental=null");
 const outfit=(top,bottom,accessories)=>{
  reset();for(const id of [top,bottom].filter(q=>q!=='none'))r("purchased["+JSON.stringify(id)+"]=true;equipped["+JSON.stringify(id)+"]=true");
  r("equipped.boots=equipped.helmet=equipped.goggles=equipped.gloves="+accessories);
 };
 const stand=area=>r("{const q=shuttleArrival(shuttleStops["+JSON.stringify(area)+"]);enter("+JSON.stringify(area)+",q.x,q.y);close()}");
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(x=>x.label))'));
 const menu=area=>{stand(area);assert.equal(r('nearest()?.type'),'shuttle',host+area);r('select()');assert.equal(r('screen'),'choice');};
 const select=label=>{for(let i=0;i<20&&r('dialogueMore()');i++)r('select()');r("cursor=responses.findIndex(x=>x.label==="+JSON.stringify(label)+");revealUntil=0");assert.ok(r('cursor>=0'),host+label);r('select()')};
 for(const area of sites)for(const top of ['jacket','gift-tee-teal','gift-hoodie','none'])for(const bottom of ['blackpants','gift-panties','gift-boxers','none'])for(const accessories of [false,true]){
  outfit(top,bottom,accessories);menu(area);
  const expected=top==='none'||bottom!=='blackpants',text=r("dialogue.join(' ')");
  assert.equal(r('appropriatelyDressed()'),!expected);
  assert.equal(text.includes(line),expected,host+' '+area+' '+top+' '+bottom+' '+accessories+' '+text);
  assert.equal(text.split(line).length-1,Number(expected),'one quip per conversation');
  assert.match(text,/Where to\?/);
  assert.deepEqual(labels(),sites.filter(s=>s!==area).map(s=>r("shuttleStops["+JSON.stringify(s)+"].name")));
  assert.equal(r('coins'),17);r('back()');assert.equal(r('screen'),'world');
 }
 // Each route is still free and accessible with equivalent dressed and undressed gear.
 for(const from of sites)for(const to of sites)if(from!==to){
  for(const [top,bottom] of [['jacket','blackpants'],['none','blackpants'],['jacket','gift-panties'],['none','gift-boxers'],['none','none']]){
   outfit(top,bottom,false);r("hasPass=false;reportDone=false;lessonDone=false;dayPassDay=-1;wornPass=''");
   menu(from);select(r("shuttleStops["+JSON.stringify(to)+"].name"));
   if(legacy&&to==='jakesLower'){assert.equal(r('pendingTravel'),null);assert.match(r('dialogue.join(" ")'),/valid lift pass/);r('close();hasPass=true;reportDone=true');menu(from);select(r("shuttleStops["+JSON.stringify(to)+"].name"));}
   assert.equal(r('pendingTravel.to'),to);r('advanceTravel(performance.now()+6000)');
   assert.equal(r('area'),to);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('coins'),17);assert.equal(r('lessonDone'),false);
  }
 }
 // No automatic quip on the road offer, no new interruptions while a movement input is held.
 if(!legacy){outfit('none','none',false);r("enter('ticketApproach',42,259);close();move(0,1,15)");assert.match(r('dialogue.join(" ")'),/long walk/);assert.ok(!r("dialogue.join(' ').includes("+JSON.stringify(line)+")"));const prior=r('dialogue.join(" ")');r('move(0,1,15)');assert.equal(r('dialogue.join(" ")'),prior);r('cursor=1;select();move(0,1,15)');assert.equal(r('screen'),'world');}
 console.log('PASS',host,'96 greeting outfit/stop combinations; 30 reciprocal dressed/undressed boardings; one quip, no charge or changed pass gate');
}
