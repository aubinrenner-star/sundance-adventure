const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

const expected=['cam:penguinslide','brett:tamedog','rob:back360','caleb:helicopter','kelsie:tripod','kasey:cattrackflap','kenzie:spin2160','tom:indy','aubin:quadcork1800grab','aubin:laidoutwildcat'];
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);
 const sig=(d='{}',ids='crewRunIds({})')=>JSON.parse(r('JSON.stringify(crewSignatureMoves('+d+','+ids+').map(v=>v.id+":"+v.move))')).sort();
 r("foundItems.crewIds=['cam','brett','rob','caleb','kelsie','tom','kasey','kenzie','aubin','rj','ollie'];downhillProgress.learned=['penguinslide','tamedog','back360','helicopter','tripod','indy','cattrackflap','spin2160','quadcork1800grab','laidoutwildcat','fullmoon']");
 assert.deepEqual(sig(),[],'locked quests must not perform');
 // Completed-quest fixtures exercise actual host guards and payload. Do not fake progress in playthroughs.
 r("camTripCompleted=true;camTrickTaught=true;camTripState='none';brettQuest.phase='complete';brettQuest.outcome='concede';brettQuest.taughtAfterBeer=true;robTailgateState=3;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;kelsieQuest.stage=4;foundItems.looseBootWon=true;tomQuest.stage=3;foundItems.tomIndyTaught=true;kaseyQuest={...freshKasey(),stage:2};foundItems.kaseyGifts=true;kenzieQuest={...freshKenzie(),stage:2,asked:[...KENZIE_IDS],date:KENZIE_ANSWER};bookState=2;foundItems.aubinIdReturned=true;kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.babyPark={found:true,accepted:true,join:'join',clean:[...BABY_MOVES],done:true,moonAccepted:true,moonDone:true}");
 // On legacy preview Aubin's exact crew eligibility may depend on prior kids state; use same actual gate.
 r("if(!crewGates.aubin()){ollieChecked=true;foundItems.finaleComplete=true}");
 assert.deepEqual(sig(),[...expected].sort(),host);
 assert.deepEqual(sig("{clinic:'ollie'}"),[]);assert.deepEqual(sig("{finale:true}"),[]);
 assert.deepEqual(sig('{}',"['rob']"),['rob:back360']); // actual one-rider payload
 r("foundItems.hikeMeet=['cam'];kelsieOuting=1;foundItems.kaseyGifts=false");
 assert.ok(!sig().some(k=>/cam:|kelsie:|kasey:/.test(k)),'waiting/scripted/legacy lesson gate');
 r("foundItems.hikeMeet=[];kelsieOuting=0;foundItems.kaseyGifts=true;downhillProgress.learned=downhillProgress.learned.filter(k=>k!=='back360')");
 assert.ok(!sig().includes('rob:back360'),'completed quest, unread learned ID');
 r("downhillProgress.learned.push('back360');foundItems.babyPark.done=false");
 assert.ok(!sig().some(k=>k.startsWith('aubin:')),'unfinished Aubin lesson, no signature');
 r("foundItems.babyPark.done=true;downhillProgress.learned=downhillProgress.learned.filter(k=>k!=='laidoutwildcat')");
 assert.ok(sig().includes('aubin:quadcork1800grab')&&!sig().includes('aubin:laidoutwildcat'));
 // Actual run ready bridge: no cosmetic reward; no duplicate crew/move records.
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;health=5;enter('midway',44,86);equipped.board=equipped.bindings=equipped.boots=equipped.jacket=equipped.blackpants=true;close();launchDownhill('','stampede',null,true);var signatureMessages=[];downhillSession.frame.contentWindow={postMessage:m=>signatureMessages.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
 assert.deepEqual(JSON.parse(r("JSON.stringify(signatureMessages.find(m=>m.type==='sundance-run-init').crewSignatures.map(v=>v.id+':'+v.move))")).sort(),sig('downhillSession'));
 assert.equal(r("signatureMessages.find(m=>m.type==='sundance-run-init').crewSignatures.some(v=>v.id==='tom'&&v.move==='indy')"),true);
 assert.equal(r("signatureMessages.find(m=>m.type==='sundance-run-init').crewSignatures.some(v=>v.move==='fullmoon')"),false);
 r('foundItems.tomIndyTaught=false');assert.ok(!sig().includes('tom:indy'),'unearned Tom lesson cannot appear');
 console.log('PASS '+host+' actual host gates, missing learned state, scripted/waiting companions, partial/complete Aubin lesson, no finale/clinic, authenticated run-init payload');
}
