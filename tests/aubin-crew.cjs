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

const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('cafe',104,137);close()");
const gate=()=>r("crewGates.aubin()");
assert.equal(gate(),false);
r("bookState=2;kidsCheck=2;rjState=2;ollieChecked=true;foundItems.aubinIdReturned=true;foundItems.kidsSentOff=true;foundItems.ollieCalebHandoff=true;foundItems.aubinCardsGift=true;foundItems.aubinGinWon=true");
assert.equal(gate(),false,'still needs to visit the bar');
r("foundItems.aubinOwlVisit=true;foundItems.aubinWalkAt=playSeconds");
assert.equal(gate(),false,'cannot recruit while she is walking independently');
r("playSeconds+=100;enter('owlInterior',135,110);close()");
assert.equal(gate(),true);
for(const expr of ['bookState','kidsCheck','rjState','ollieChecked','foundItems.aubinIdReturned','foundItems.kidsSentOff','foundItems.ollieCalebHandoff','foundItems.aubinGinWon']){
 const before=r(expr);r(expr+'=false');assert.equal(gate(),false,expr);r(expr+'='+JSON.stringify(before));
}
const actor="aubinEntities(entities).find(e=>e.type==='aubin')";
r("talk("+actor+",true)");
assert.ok(r("responses.some(x=>x.label==='Invite to ride')"));
r("responses.find(x=>x.label==='Talk / replay').action()");
assert.ok(r("responses.some(x=>x.label==='Play Gin Rummy')"));
r("close();talk("+actor+",true);responses.find(x=>x.label==='Invite to ride').action();close()");
assert.equal(r("crewIds().join(',')"),'aubin');
assert.equal(r("crewJoin('aubin')"),false);
assert.equal(r("FLASK_ADULTS.includes('aubin')"),true);
assert.equal(r("crewLine('aubin','join').startsWith('Aubin:')"),true);
r("robTailgateState=3;crewJoin('rob');close()");
assert.equal(r("crewRunIds({}).join(',')"),'aubin,rob');
assert.equal(r("chairPassengerIds().includes('aubin')"),true);
assert.equal(r("crewEntities(aubinEntities(entities)).filter(e=>crewId(e)==='aubin').length"),1);
r("enter('raySummit',210,117);close();village()");
assert.ok(r("followerMotion.has('aubin')"));
assert.equal(r("followerOnSnow('aubin')"),true);
const pose=r("followerPose({motionId:'aubin',x:100,y:100},100).mode");
assert.equal(pose,'glide');
r("saveProgress()");
const q=boot().run;assert.equal(q("crewIds().join(',')"),'aubin,rob');
q("enter('owlInterior',135,110);close();village()");
assert.equal(q("crewEntities(aubinEntities(entities)).filter(e=>crewId(e)==='aubin').length"),1);
q("talk(crewEntities(aubinEntities(entities)).find(e=>e.type==='crew'&&e.who==='aubin'),true)");
assert.ok(q("responses.some(x=>x.label==='Stop riding together')"));
q("responses.find(x=>x.label==='Stop riding together').action();close()");
assert.equal(q("crewIds().join(',')"),'rob');
assert.equal(q("aubinEntities(entities).filter(e=>e.type==='aubin').length"),1);
assert.equal(q("FINALE_CREW.filter(x=>x==='aubin').length"),1);
assert.equal(q("FINALE_FRIEND_IDS.includes('aubin')"),false);
assert.equal(q("FINALE_CREW.length"),12);
for(const path of ['downhill/game.js','terrain-park/park.js','pipeline/game.js']){
 const s=fs.readFileSync('dist/'+path,'utf8');
 assert.match(s,/aubin:'assets\/characters\/finale\/aubin-ride.png'/);
}
console.log('PASS Aubin all quest gates, original Gin replay, optional recruitment, duplicate prevention, shared crew, movement, lift and run roster, persistent save, dismissal, unchanged finale');
