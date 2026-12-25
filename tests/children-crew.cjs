const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


let blocked=false;const p=boot('index.html','',k=>blocked&&k==='sundance-v10-progress'),r=p.run;
const flush=()=>{for(let i=0;i<30&&r("screen")!=="world";i++)r('revealUntil=0;select()')};
const choose=label=>{assert.ok(r("responses.some(q=>q.label==="+JSON.stringify(label)+")"),label);r("responses.find(q=>q.label==="+JSON.stringify(label)+").action()")};
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('cafe',110,140);close()");
assert.equal(r("crewJoin('ollie')"),false);assert.equal(r("crewJoin('rj')"),false);
r("ollieWormStage=4;ollieChecked=true;foundItems.ollieShadowStage=4;foundItems.ollieTag=1;rjState=2;rjDeparted=false");
assert.equal(r("crewJoin('ollie')"),false,'Shadow Tag still unfinished');assert.equal(r("crewJoin('rj')"),false,'farewell not complete');
r("foundItems.ollieTag=2;rjDeparted=true;close()");
assert.ok(r("crewInvite({type:'ollie-kid',name:'Ollie'})"));assert.ok(r("responses.some(q=>q.label==='Talk / replay')"));choose('Talk / replay');assert.ok(r("responses.some(q=>q.label==='Shadow Tag')"));
r("close();crewInvite({type:'ollie-kid',name:'Ollie'})");blocked=true;choose('Invite to ride');assert.ok(!r("crewIds().includes('ollie')"));blocked=false;
r("close();crewInvite({type:'ollie-kid',name:'Ollie'})");choose('Invite to ride');r("close();crewInvite({type:'rj-mom',name:'RJ'})");choose('Invite to ride');r("close()");
assert.equal(r("crewIds().join(',')"),'ollie,rj');assert.ok(r("kidWatching()"));
r("foundItems.baileys=true");assert.equal(r("flaskFriends().some(isCrewKid)"),false);assert.ok(r("snackFriends('cookie').includes('rj')"));
r("kenzieQuest.stage=1;crewInvite({type:'crew',who:'rj'})");assert.ok(!r("responses.some(q=>q.label.includes('Targhee'))"));
r("close();bookState=2;kidsCheck=2;foundItems.aubinIdReturned=true;foundItems.aubinOwlVisit=true;foundItems.ollieCalebHandoff=true;foundItems.kidsSentOff=true;foundItems.aubinGinWon=true;playSeconds+=100;enter('raySummit',210,117);close();crewJoin('aubin');close()");
assert.equal(r("crewIds().join(',')"),'ollie,rj,aubin');assert.equal(r("chairPassengerIds().join(',')"),'ollie,rj,aubin');assert.equal(r("crewRunIds({}).join(',')"),'ollie,rj,aubin');assert.equal(r("crewRunIds({clinic:'ollie'}).length"),0);
r("village()");assert.ok(r("followerMotion.has('ollie')&&followerMotion.has('rj')&&followerMotion.has('aubin')"));
assert.equal(r("FINALE_CREW.length"),12);assert.equal(r("FINALE_FRIEND_IDS.length"),8);
r("saveProgress()");const q=boot().run;assert.equal(q("crewIds().join(',')"),'ollie,rj,aubin');
r("close();enter('landmarks',152,173);foundItems.owlIdShown=true");
assert.equal(r("enterOwl()"),false);assert.equal(r("area"),'landmarks');assert.ok(r("responses.some(q=>q.label==='Stop riding with the kids')"));
blocked=true;choose('Stop riding with the kids');assert.equal(r("area"),'landmarks');assert.equal(r("crewIds().join(',')"),'ollie,rj,aubin');blocked=false;
r("close();enterOwl()");choose('Stop riding with the kids');assert.equal(r("area"),'owlInterior');assert.equal(r("crewIds().join(',')"),'aubin');assert.ok(!r("kidWatching()"));
r("close();enter('jakesUpper',150,180);close()");const home=r("rjWorldEntities(ollieWorldEntities(entities)).filter(e=>e.type==='rj-mom'||e.type==='ollie-kid').map(e=>e.type).join(',')");assert.ok(home.includes('rj-mom'));
r("crewJoin('ollie');close();crewJoin('rj');close();enter('cafe',110,140);foundItems.kidsSentOff=false;delete foundItems.ollieCalebHandoff;delete foundItems.ollieSentOff;sendKidsToCaleb(close,true)");flush();
assert.equal(r("crewIds().includes('ollie')||crewIds().includes('rj')"),false);assert.ok(r("foundItems.kidsSentOff&&foundItems.ollieCalebHandoff"));
assert.ok(r("foundItems.crewIds.includes('aubin')"));
console.log('PASS child post-quest gates, original replay, failed save rollback, all three family members, no Targhee prompts for kids, lifts/runs, save/reload, Owl Bar safety and transactional Caleb handoff');
