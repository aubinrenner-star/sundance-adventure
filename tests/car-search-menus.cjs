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
const parking=['car2','car3','car4','boneyard-east-1','boneyard-east-2','boneyard-east-3',
 'boneyard-east-4','boneyard-west-1','boneyard-west-2','boneyard-west-3','boneyard-west-4','boneyard-south-1','boneyard-south-2'];
const expectedFinds={
 car2:'pole',car4:'mitten','boneyard-east-1':'found-lip-balm','boneyard-east-2':'jakesCarDollar',
 'boneyard-east-3':'found-sunglasses','boneyard-west-1':'jakes-found-flask','boneyard-west-2':'mitten',
 'boneyard-west-3':'jakes-lift-sticker','boneyard-west-4':'found-car-keys','boneyard-south-1':'jakes-wax-scraper','boneyard-south-2':'jakes-coffee-voucher'
};
for(const host of hosts){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k.endsWith('-progress')),r=p.run;
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(o=>o.label))'));
 const press=k=>r("revealUntil=0;setHeld('test-'+ "+JSON.stringify(k)+","+JSON.stringify(k)+");release('test-'+ "+JSON.stringify(k)+")");
 const advance=()=>{for(let i=0;i<30&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;press('a')}};
 const choose=label=>{advance();assert.ok(labels().includes(label),host+' missing '+label);r('cursor=responses.findIndex(o=>o.label==='+JSON.stringify(label)+')');press('a')};
 const launch=id=>{
  const target=JSON.stringify(id);
  // Stage only a legitimate standing/facing position, then use the real A input handler.
  assert.equal(r(`(()=>{close();const e=entities.find(e=>e.id===${target}||e.exploreId===${target});if(!e)return false;
    for(let y=e.y-25;y<=e.y+35;y++)for(let x=e.x-35;x<=e.x+35;x++){if(!valid(x,y))continue;player.x=x;player.y=y;
    for(const f of ['u','d','l','r']){player.facing=f;const near=nearest();if((near?.exploreId||near?.id)===${target})return true}}return false})()`),true,host+' unreachable '+id);
  press('a');
 };
 const snap=()=>r("JSON.stringify({foundItems:Object.fromEntries(Object.entries(foundItems).filter(([k])=>k!=='banter').sort()),carChecked,bookTaken,coins,sun:sunTotal(),sold})");
 const open=area=>r("gotReady=true;dialogueMeasure=()=>()=>true;enter("+JSON.stringify(area)+",110,170);close()");
 open('ticketApproach');
 // Van retains its Get Ready/Search menu; ordinary discoveries now grant immediately.
 fail=true;launch('car1');if(host!=='finale-preview.html'){assert.deepEqual(labels(),['Get Ready','Search']);choose('Search')}fail=false;
 assert.equal(r('bookTaken'),false);assert.equal(r("!!foundItems[FLIGHT_HELMET]"),false);
 launch('car1');if(host!=='finale-preview.html')choose('Search');assert.equal(r('bookTaken'),true);assert.equal(labels().length,0);
 fail=true;launch('car1');if(host!=='finale-preview.html')choose('Search');fail=false;assert.equal(r("!!foundItems[FLIGHT_HELMET]"),false);
 launch('car1');if(host!=='finale-preview.html')choose('Search');assert.equal(r("!!foundItems[FLIGHT_HELMET]"),true);assert.equal(labels().length,0);
 for(const id of parking){
  open(id.startsWith('car')?'ticketApproach':'jakesLower');
  const raw=JSON.stringify(id),initial=snap(),optional=id==='boneyard-east-2';
  if(['car2','car4'].includes(id)){fail=true;launch(id);fail=false;assert.equal(snap(),initial,id+' auto pickup rollback')}
  launch(id);
  assert.ok(['dialog','choice'].includes(r('screen')),host+' '+id+' result');
  assert.ok(!labels().some(x=>/^(Look|Search|Check|Read|Leave$)/.test(x)),host+' '+id+' no preliminary menu');
  if(id.startsWith('boneyard')){
   const d=JSON.parse(r('JSON.stringify(explorationById['+raw+'])'));
   const expected=d.first.concat(d.findLine?[d.findLine]:d.sunDollar?['A hidden Sun Dollar!']:[]);
   assert.deepEqual(JSON.parse(r('JSON.stringify(dialogue)')),expected,host+' '+id+' direct result');
   if(id==='boneyard-south-2')assert.deepEqual(expected,['You found a coffee voucher!']);
  }
  if(id==='boneyard-east-4'){
   assert.deepEqual(JSON.parse(r('JSON.stringify(dialogue)')),['Blake: Nothing useful here.']);advance();assert.equal(snap(),initial);
  }else if(optional){
   assert.equal(snap(),initial);press('b');assert.equal(snap(),initial);
   launch(id);advance();assert.equal(r('screen'),'choice');r('cursor=1');press('a');assert.equal(snap(),initial);
   launch(id);advance();fail=true;r('cursor=0');press('a');fail=false;assert.equal(snap(),initial);
   launch(id);advance();r('cursor=0');press('a');
  }
  const claimed=snap();if(expectedFinds[id])assert.ok(r('!!foundItems['+JSON.stringify(expectedFinds[id])+']'),id);
  if(id==='car3')assert.equal(r('coins'),JSON.parse(initial).coins+1);
  launch(id);assert.equal(labels().length,0);assert.equal(snap(),claimed,id+' repeat no award');
  if(id.startsWith('boneyard')&&id!=='boneyard-east-4')assert.equal(r('dialogue[0]'),r('explorationById['+raw+'].repeat[0]'));
  r('day=2;saveProgress()');launch(id);assert.equal(labels().length,0);assert.equal(snap(),claimed,id+' staged day no award');
  r('day=1;saveProgress()');
 }
 const allClaimed=snap();p=boot(host==='new-game.html'?'index.html':host,'',k=>fail&&k.endsWith('-progress'));r=p.run;
 assert.equal(r("!!foundItems[FLIGHT_HELMET]&&bookTaken"),true);
 for(const id of parking){
  open(id.startsWith('car')?'ticketApproach':'jakesLower');
  launch(id);assert.equal(labels().length,0);assert.equal(snap(),allClaimed,id+' reload no award');
 }
 console.log('PASS',host,'14 vehicles via actual A input; direct exterior results, all flavor; optional Sun Dollar decline/rollback and automatic ordinary pickups; independent van book/helmet; next-day/reload no repeat rewards.');
}
