const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/banter.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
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
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
const parking={
 car2:'Look beside rear tire',car3:'Check the slushy snow',car4:'Look near the door',
 'boneyard-east-1':'Search beside the tire','boneyard-east-2':'Check windshield wiper','boneyard-east-3':'Look under bumper',
 'boneyard-east-4':'Look at roof rack','boneyard-west-1':'Search by wheel','boneyard-west-2':'Check snowbank',
 'boneyard-west-3':'Check beside the rack','boneyard-west-4':'Search near the car',
 'boneyard-south-1':'Check by the tuning gear','boneyard-south-2':'Look by the door'
};
const expectedFinds={
 car2:'pole',car4:'mitten','boneyard-east-1':'found-lip-balm','boneyard-east-2':'jakesCarDollar',
 'boneyard-east-3':'found-sunglasses','boneyard-west-1':'jakes-found-flask','boneyard-west-2':'mitten',
 'boneyard-west-3':'jakes-lift-sticker','boneyard-west-4':'found-car-keys','boneyard-south-1':'jakes-wax-scraper','boneyard-south-2':'jakes-coffee-voucher'
};
for(const host of hosts){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k.endsWith('-progress')),r=p.run;
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(o=>o.label))'));
 const choose=label=>{assert.ok(labels().includes(label),host+' missing '+label);r('responses.find(o=>o.label==='+JSON.stringify(label)+').action()')};
 const launch=(target)=>r("close();talk(entities.find(e=>e.id==="+JSON.stringify(target)+"||e.exploreId==="+JSON.stringify(target)+"))");
 const snap=()=>r("JSON.stringify({foundItems:Object.fromEntries(Object.entries(foundItems).filter(([k])=>k!=='banter').sort()),carChecked,bookTaken,coins,sun:sunTotal(),sold})");
 const open=area=>r("gotReady=true;dialogueMeasure=()=>()=>true;enter("+JSON.stringify(area)+",110,170);close()");
 open('ticketApproach');
 // Van remains identical, including the legacy preview which uses direct search.
 launch('car1');if(host!=='finale-preview.html'){assert.deepEqual(labels(),['Get Ready','Search']);choose('Search')}
 assert.ok(labels().includes('Keep searching'));choose('Keep searching');choose('Leave it');assert.equal(r("!!foundItems[FLIGHT_HELMET]"),false);
 launch('car1');if(host!=='finale-preview.html')choose('Search');choose('Keep searching');fail=true;choose('Take it');fail=false;assert.equal(r("!!foundItems[FLIGHT_HELMET]"),false);
 launch('car1');if(host!=='finale-preview.html')choose('Search');choose('Keep searching');choose('Take it');
 assert.equal(r("!!foundItems[FLIGHT_HELMET]"),true);assert.equal(r('bookTaken'),false);
 launch('car1');if(host!=='finale-preview.html')choose('Search');r('responses[0].action()');assert.equal(r('bookTaken'),true);
 for(const [id,option] of Object.entries(parking)){
  open(id.startsWith('car')?'ticketApproach':'jakesLower');
  const raw=JSON.stringify(id),expected=id==='boneyard-east-4'?[option,'Read resort stickers','Leave']:[option,'Leave'];
  const initial=snap();launch(id);assert.deepEqual(labels(),expected,host+' '+id);
  choose('Leave');assert.equal(snap(),initial);launch(id);r('back()');assert.equal(snap(),initial);
  launch(id);choose(option);
  if(id==='boneyard-east-4'){
   assert.equal(r('dialogue[0]'),r('explorationById['+raw+'].first[0]'));
   assert.equal(snap(),initial);launch(id);choose('Read resort stickers');
   assert.equal(r('dialogue[0]'),r('explorationById['+raw+'].first[1]'));
   assert.equal(snap(),initial)
  }else if(id==='car2'||id==='car4'){
   r('back()');assert.equal(snap(),initial);
   launch(id);choose(option);fail=true;r('responses[0].action()');fail=false;assert.equal(snap(),initial);
   launch(id);choose(option);r('responses[0].action()');
  }else if(id==='boneyard-east-2'){
   choose('Leave it');assert.equal(snap(),initial);
   launch(id);choose(option);fail=true;choose('Take it');fail=false;assert.equal(snap(),initial);
   launch(id);choose(option);choose('Take it');
  }
  const claimed=snap();if(expectedFinds[id])assert.ok(r('!!foundItems['+JSON.stringify(expectedFinds[id])+']'),id);
  if(id==='car3')assert.equal(r('coins'),JSON.parse(initial).coins+1);
  launch(id);assert.deepEqual(labels(),expected);choose(option);assert.equal(snap(),claimed,id+' repeat no award');
  r('day=2;saveProgress()');launch(id);assert.deepEqual(labels(),expected);choose(option);assert.equal(snap(),claimed,id+' staged day no award');
  r('day=1;saveProgress()');
 }
 const allClaimed=snap();p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k.endsWith('-progress'));r=p.run;
 assert.equal(r("!!foundItems[FLIGHT_HELMET]&&bookTaken"),true);
 for(const [id,option] of Object.entries(parking)){
  open(id.startsWith('car')?'ticketApproach':'jakesLower');
  launch(id);assert.deepEqual(labels(),id==='boneyard-east-4'?[option,'Read resort stickers','Leave']:[option,'Leave']);
  choose(option);assert.equal(snap(),allClaimed,id+' reload no award');
 }
 console.log('PASS',host,'14 vehicles; per-car choices; leave/back; no-loot roof and sticker; book/helmet independence; claim failures; next-day/reload no repeat rewards.');
}
