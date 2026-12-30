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

const BASELINE=process.env.SUNDANCE_SUN_DECLINE_BASELINE==='1';
const spots=[
 ['sundollar','ticketApproach','sunDollar'],['fireDollar','schoolApproach','sunDollar'],
 ['jakesDollar','jakesUpper','sunDollar'],['deckDollar','bearclawDeck','sunDollar'],
 ['midwayDollar','midway','sunDollar'],['yurtDollar','lockerYurt','otherLocker'],
 ['jakesCarDollar','jakesLower','car']
];
for(const host of hosts){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k.endsWith('-progress')),r=p.run;
 const press=k=>r("revealUntil=0;setHeld('test-'+ "+JSON.stringify(k)+","+JSON.stringify(k)+");release('test-'+ "+JSON.stringify(k)+")");
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(o=>o.label))'));
 const advance=()=>{for(let i=0;i<30&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;press('a')}};
 const choose=label=>{advance();assert.ok(labels().includes(label));r('cursor=responses.findIndex(o=>o.label==='+JSON.stringify(label)+')');press('a')};
 r("gotReady=true;saveFlag('sundance-v10-ready');sunTutorialSeen=true;equipped.jacket=true;equipped.blackpants=true;saveGear();saveProgress()");
 for(const [id,where,type] of spots){
  r("enter("+JSON.stringify(where)+",110,170);close();dialogueMeasure=()=>()=>true");
  const match=type==='car'?"e.id==='boneyard-east-2'||e.exploreId==='boneyard-east-2'":type==='otherLocker'?"e.type==='otherLocker'":"e.type==='sunDollar'&&(e.sunId||'sundollar')==="+JSON.stringify(id);
  const position=r(`(()=>{const target=entities.find(e=>${match});if(!target)return null;for(let y=target.y-30;y<=target.y+35;y++)for(let x=target.x-35;x<=target.x+35;x++){if(!valid(x,y))continue;player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e&&(${match}))return {x,y,f}}}return null})()`);
  assert.ok(position,host+' '+id+' reachable interaction');
  const launch=()=>{r("close();player.x="+position.x+";player.y="+position.y+";player.facing="+JSON.stringify(position.f));press('a');advance()};
  const old=r('sunTotal()');launch();const take=type==='car'?'Take it':'Add to Bag',leave=type==='car'?'Leave it':'Leave';
  assert.equal(r('screen'),'choice');assert.equal(r('sunTotal()'),old);assert.ok(labels().includes(take));
  if(BASELINE&&type!=='car'){assert.ok(!labels().includes(leave));press('b');assert.equal(r('sunTotal()'),old);console.log('REPRODUCED missing explicit decline',host,id);continue}
  assert.deepEqual(labels(),[take,leave]);choose(leave);assert.equal(r('screen'),'world');assert.equal(r('sunTotal()'),old);assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),false);
  launch();press('b');assert.equal(r('sunTotal()'),old);
  launch();fail=true;choose(take);fail=false;assert.equal(r('sunTotal()'),old);assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),false);
  launch();choose(take);assert.equal(r('sunTotal()'),old+1);assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),true);
  // Attempting a direct replay is harmless; normal nearest excludes the collected ground find.
  assert.equal(r("collectSunDollar("+JSON.stringify(id)+")"),false);assert.equal(r('sunTotal()'),old+1);
  console.log('PASS explicit take/leave, B, failed-write and one-time balance',host,id);
 }
 if(!BASELINE){const n=r('sunTotal()');assert.equal(n,spots.length);p=boot(host==='new-game.html'?'index.html':host);r=p.run;assert.equal(r('sunTotal()'),n);console.log('PASS reload',host,n)}
}
