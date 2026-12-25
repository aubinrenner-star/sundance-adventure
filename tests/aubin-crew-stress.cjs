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
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();bookState=2;kidsCheck=2;rjState=2;ollieChecked=true;foundItems.aubinIdReturned=true;foundItems.kidsSentOff=true;foundItems.ollieCalebHandoff=true;foundItems.aubinCardsGift=true;foundItems.aubinGinWon=true;foundItems.aubinOwlVisit=true;foundItems.aubinWalkAt=playSeconds;playSeconds+=100;enter('owlInterior',135,110);close();saveProgress()");
blocked=true;assert.equal(r("crewJoin('aubin')"),false);assert.equal(r("crewIds().includes('aubin')"),false);
blocked=false;r("close();crewJoin('aubin');close()");assert.ok(r("crewIds().includes('aubin')"));
blocked=true;assert.equal(r("crewLeave('aubin')"),false);assert.ok(r("crewIds().includes('aubin')"));blocked=false;r("close()");
assert.equal(r("crewJoin('aubin')"),false);
r("robTailgateState=3;crewJoin('rob');close();foundItems.baileys=true");
assert.ok(r("walkingFriends().includes('aubin')"));assert.ok(r("flaskFriends().includes('aubin')"));assert.equal(r("photoSubjectId({type:'crew',who:'aubin'})"),'aubin');
assert.equal(r("crewRunIds({clinic:'ollie'}).includes('aubin')"),false);
// Max crew rendering and filtering with completed quest fixtures. Exercise many mountain and interior hubs.
r("for(const id of Object.keys(crewGates))crewGates[id]=()=>true;for(const id of Object.keys(CREW_NAMES))if(!crewIds().includes(id))crewJoin(id);close()");
const maps=JSON.parse(r("JSON.stringify(Object.keys(scenes).filter(x=>!['chair','bunnyLesson','bunnyLong'].includes(x)))"));
let total=0, count=0, missing=[];
for(const m of maps){
  const result=JSON.parse(r(`JSON.stringify((()=>{const s=scenes[${JSON.stringify(m)}];let at=null;for(let x=20;x<s.w-10&&!at;x+=8)for(let y=25;y<s.h-10&&!at;y+=8){area=${JSON.stringify(m)};if(valid(x,y))at=[x,y]}if(!at)return null;enter(${JSON.stringify(m)},...at);close();const list=crewEntities(aubinEntities(entities)),crew=list.filter(e=>e.type==='crew');return {crew:crew.map(e=>e.who),valid:crew.every(e=>valid(e.x,e.y)),aubin:list.filter(e=>crewId(e)==='aubin').length}})())`));
  if(!result)continue;count++;total+=result.crew.length;assert.equal(new Set(result.crew).size,result.crew.length,m);
  assert.ok(result.valid,m+' invalid follower position');assert.ok(result.aubin<=1,m+' duplicate Aubin');if(!result.crew.includes('aubin'))missing.push(m);
}
console.log('PASS all available crew, duplicate test across '+count+' maps; '+total+' visible actors; temporarily absent in '+missing.join(', '));
// Test the actual lift handoff and downhill init.
r("close();enter('schoolApproach',326,104);startRun('ray')");
assert.equal(r("area"),'chair');assert.equal(r("chairPassengerIds().filter(id=>id==='aubin').length"),1);
assert.equal(r("chairPassengerIds().filter(id=>id==='rob').length"),1);
r("mountainDisembark('raySummit');close();launchDownhill('','stampede',null,true)");
assert.ok(r("!!downhillSession"));
r("let messages=[];downhillSession.frame.contentWindow={postMessage:m=>messages.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
assert.equal(r("messages.find(m=>m.type==='sundance-run-init').crew.filter(id=>id==='aubin').length"),1);
r("leaveDownhill();close();crewLeave('aubin');close();enter('owlInterior',135,110)");
assert.equal(r("crewIds().includes('aubin')"),false);assert.equal(r("aubinEntities(entities).filter(e=>e.type==='aubin').length"),1);
console.log('PASS invite/dismiss save failure, sharing, photo, clinic exclusion, lift and real run init / return');
