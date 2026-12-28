const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}
// Fixture deliberately exposes every quest row for UI coverage, not an earned run or live save.
const titles=['Teach Aubin a Bunny Hop','One More Run','Return Last Year’s Rentals','Run the lift','Do a Run with Ollie','Shadow Tag','Lost iPod','Rumor Has It','Getting the Gang Together','Beat Aubin at Gin Rummy','Find Aubin’s ID','Fix the snow for Kelsie','Groom the snow for Kelsie','Race Loose Boot (Optional)','Beat Rob','Psst… Parking Lot Surprise','Fetch Aubin’s Book','Check In with the Kids','Dig RJ out','Find a Wormie','Burn the Worm','Cover Caleb’s Shift','Ride with Caleb','Tame Dog Challenge','Obtain Splitboard','Splitboard with Cam','Report to Ski School','Teach One Lesson','Cocoa Emergency'];
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r,overlay}=boot(host);
 r("gotReady=true;close();enter('schoolApproach',24,192);foundItems.babyPark={accepted:true,found:true,join:'join'};foundItems.finaleInvited=true;oldRentals=1;foundItems.liftOps={stage:1,lift:'ray'};foundItems.ollieShadowStage=3;foundItems.ollieTag=1;tomQuest.stage=1;kaseyQuest={...freshKasey(),stage:1,offered:true};kenzieQuest.stage=1;foundItems.aubinCardsGift=true;foundItems.aubinIdQuest=true;kelsieQuest.stage=4;robTailgateState=2;robQuestStage=2;bookState=1;kidsCheck=1;rjQuestAccepted=true;rjState=1;ollieWormStage=4;calebShift=3;calebRide={trail:'jamies',phase:'waiting'};brettQuest.phase='active';camGearQuestStarted=true;camTourUnlocked=true;staffSent=true;lessonKnown=true;cocoaState=1");
 const rows=JSON.parse(r('JSON.stringify(knownQuests())'));
 for(const title of titles.filter(t=>host!=='finale-preview.html'||!['Teach Aubin a Bunny Hop','Race Loose Boot (Optional)'].includes(t)))assert.ok(rows.some(q=>q.title===title),host+' fixture missing '+title);
 for(const q of rows){
  const title=JSON.stringify(q.title),meta=JSON.parse(r('JSON.stringify(questMeta('+title+'))'));
  assert.ok(meta.name&&meta.icon,host+' missing themed icon '+q.title);
  assert.notEqual(meta.icon,'star',q.title+' generic reward icon');
  const markup=r('itemIcon('+JSON.stringify(meta.icon)+')'),src=/src="([^"]+)"/.exec(markup)?.[1];
  assert.ok(src&&fs.existsSync('dist/'+src),host+' missing asset '+markup);
  for(const phase of ['New Quest','Quest Updated','Quest Completed']){
   const n=JSON.stringify({title:phase+': '+q.title,detail:'Detailed quest instructions and reward',icon:'star'});
   const compact=r('noticeHTML('+n+')'),history=r('noticeHTML('+n+',true)');
   assert.ok(compact.includes(src),host+' inconsistent '+phase+' '+q.title);
   assert.ok(history.includes(src)&&history.includes('Detailed quest instructions and reward'),host+' history detail');
   assert.ok(!compact.includes('Detailed quest instructions and reward'));
   if(phase==='New Quest')assert.doesNotMatch(compact,/New Quest/);
   if(phase==='Quest Completed')assert.ok(compact.includes('Quest Completed!')&&compact.includes(r('htmlEscape('+JSON.stringify(meta.name)+')')));
  }
 }
 for(const view of [0,1]){r("screen='quests';cursor=0;questView="+view+";renderOverlay()");
 for(const q of rows.filter(x=>x.status===(view?'Completed':'Active'))){const meta=JSON.parse(r('JSON.stringify(questMeta('+JSON.stringify(q.title)+'))'));assert.ok(overlay.innerHTML.includes(r('htmlEscape('+JSON.stringify(meta.name)+')')),host+' log row missing '+q.title);}}
 // Loose Boot result must emit common completion once and retain the real reward; replay cannot repeat it.
 r("notices.length=0;noticeHistory.length=0;coins=0;delete foundItems.looseBootWon;finishLooseBoot(20);finishLooseBoot(25)");
 assert.equal(r("noticeHistory.filter(q=>q.title==='Quest Completed: Race Loose Boot (Optional)').length"),1);
 console.log('PASS '+host+': '+rows.length+' actual quest log rows, themed icons and all three notification states; no duplicate Loose Boot notice.');
}
for(const f of ['q-lift.svg','q-shadow.svg','q-heart.svg','q-ollie.svg','q-loose-boot.svg'])assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./assets/items/'+f));
