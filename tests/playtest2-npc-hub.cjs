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

// Deliberate fixture states for broad menu coverage; qa4-fresh-journey separately earns actual family quests.
const cases=[['cam','schoolApproach','cam'],['brett','bearclawDeck','brett'],['rob','ticketApproach','rob-parking'],['caleb','jakesUpper','caleb'],['kelsie','lockerYurt','kelsie'],['tom','raySummit','tom'],['kasey','flatheadLower','kasey'],['kenzie','deliInterior','kenzie'],['aubin','cafe','aubin'],['ollie','cafe','ollie-kid'],['rj','cafe','rj-mom']];
const parse=(r,expr)=>JSON.parse(r('JSON.stringify('+expr+')'));
function base(r){r("close();gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.jacket=equipped.blackpants=equipped.boots=true;saveGear();k2Noticed=true;coins=37;foundItems={};bookState=0;kidsCheck=0;rjState=0;rjDeparted=false;ollieChecked=false;ollieWormStage=0;ollieCompanion=false;camTripCompleted=false;camTrickTaught=false;camTripState='none';camGearQuestStarted=false;brettQuest.phase='unoffered';robTailgateState=0;robQuestStage=0;calebShift=0;calebRide=null;kelsieOuting=0;kelsieQuest.stage=0;tomQuest.stage=0;kaseyQuest={...freshKasey(),stage:0};kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};baileysUntil=0;saveProgress()")}
function earned(r){r("camTripCompleted=true;camTrickTaught=true;camTripState='none';brettQuest.phase='complete';brettQuest.outcome='land';robTailgateState=3;robQuestStage=3;robDeparted=true;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;kelsieQuest.stage=4;foundItems.looseBootWon=true;tomQuest.stage=3;foundItems.tomIndyTaught=true;kaseyQuest.stage=2;bookState=2;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;ollieWormStage=4;foundItems.aubinIdReturned=true;foundItems.ollieShadowStage=4;foundItems.ollieTag=2;foundItems.babyPark={accepted:true,found:true,join:'join',done:true,clean:['quadcork1800grab','laidoutwildcat']};saveProgress()")}
function talk(r,a,type,id){r('close();enter('+JSON.stringify(a)+',150,137);close();talk({type:'+JSON.stringify(type)+',name:'+JSON.stringify(id)+',x:150,y:137})')}
function click(r,label){const i=r('responses.findIndex(q=>q.label==='+JSON.stringify(label)+')');assert.ok(i>=0,label+' missing from '+r("responses.map(q=>q.label).join(',')"));r('cursor='+i+';select()')}
const labels=r=>parse(r,'responses.map(q=>q.label)');
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let {run:r}=boot(host);let checked=0;
 for(const [id,area,type] of cases){
  if(['ollie','rj'].includes(id))continue; // these two have unique early quests; their ordinary post-quest hub is below.
  base(r);talk(r,area,type,id);if(id==='tom'){for(let i=0;i<10&&r("screen==='dialog'");i++)r('select()');assert.ok(labels(r).includes('Yeah, sure.'));assert.ok(labels(r).includes('Ask about Targhee'));click(r,'No, thanks.');assert.equal(r('tomQuest.stage'),0);checked++;continue}assert.equal(r('dialogue.topicHubView'),'root',host+' '+id);
  assert.deepEqual(labels(r),['Talk'],host+' premature Ride together '+id);
  assert.equal(r('coins'),37);assert.equal(r('kenzieQuest.asked.length'),0);click(r,'Talk');assert.equal(r('dialogue.topicHubView'),'topics');
  assert.ok(!labels(r).includes('How’s it going?'),id);
  if(id!=='kenzie'){assert.ok(labels(r).includes('Ask about Targhee'),id);assert.equal(r('kenziePending'),null)}
  else assert.ok(labels(r).includes('Targhee progress'));
  if(id==='aubin')assert.ok(labels(r).includes('Talk about your day'));
  const prior=r('JSON.stringify(foundItems)');r('back()');assert.equal(r('dialogue.topicHubView'),'root');assert.deepEqual(labels(r),['Talk']);r('back()');assert.equal(r('screen'),'world');assert.equal(r('JSON.stringify(foundItems)'),prior);
  checked++;
 }
 for(const [id,area,type] of cases){
  base(r);earned(r);if(id==='kenzie')r("kenzieQuest.stage=2");
  assert.equal(r('crewGates['+JSON.stringify(id)+']()'),true,id);
  talk(r,area,type,id);assert.deepEqual(labels(r),['Ride together','Talk'],host+' '+id);
  click(r,'Talk');assert.equal(r('dialogue.topicHubView'),'topics');assert.ok(!labels(r).includes('How’s it going?'));
  if(!['kenzie','ollie','rj'].includes(id))assert.ok(labels(r).includes('Ask about Targhee'),id);
  if(id==='ollie'||id==='rj')assert.ok(!labels(r).some(x=>/Targhee/.test(x)));
  if(id==='aubin'){assert.ok(labels(r).includes('Ask about photos'));assert.ok(labels(r).includes('Learn another trick'))}
  r('back()');click(r,'Ride together');if(r("screen==='dialog'&&!crewRoster().includes("+JSON.stringify(id)+")"))r('select()');
  assert.ok(r('crewRoster().includes('+JSON.stringify(id)+')'),id+' actual join');r('close()');
  r('close();talk({type:"crew",who:'+JSON.stringify(id)+',name:'+JSON.stringify(id)+',x:150,y:137})');
  assert.ok(labels(r).includes('Stop riding together'),id);assert.ok(labels(r).includes('Talk'),id);assert.ok(!labels(r).includes('Ride together'),id);
  click(r,'Stop riding together');r('close()');assert.ok(!r('crewRoster().includes('+JSON.stringify(id)+')'),id+' actual dismissal');checked++;
 }
 // Caleb shift-earned but no ride yet: do not force a choice. Both entry routes retain a real Maybe later.
 base(r);r('calebShift=3;saveProgress()');talk(r,'jakesUpper','caleb','caleb');assert.deepEqual(labels(r),['Ride together','Talk']);click(r,'Ride together');
 assert.deepEqual(labels(r),['Jamie’s','Junior’s','Maybe later.']);click(r,'Maybe later.');assert.equal(r('calebRide'),null);assert.equal(r('screen'),'world');
 talk(r,'jakesUpper','caleb','caleb');click(r,'Talk');assert.ok(labels(r).includes('Ask about Targhee'));assert.ok(labels(r).includes('About our ride'));click(r,'About our ride');click(r,'Maybe later.');assert.equal(r('calebRide'),null);
 r('saveProgress()');r=boot(host==='new-game.html'?'index.html':host).run;talk(r,'jakesUpper','caleb','caleb');click(r,'Ride together');click(r,'Jamie’s');assert.equal(r('calebRide.trail'),'jamies');assert.equal(r('calebRide.phase'),'following');
 // Old Tom completion with untaught trick cannot ride yet but has immediate Targhee and the explicit owed lesson.
 base(r);r("tomQuest.stage=3;delete foundItems.tomIndyTaught");talk(r,'raySummit','tom','tom');assert.deepEqual(labels(r),['Talk']);click(r,'Talk');assert.ok(labels(r).includes('Learn the trick'));assert.ok(labels(r).includes('Ask about Targhee'));assert.ok(!r('foundItems.tomIndyTaught'));
 // Aubin's first root invite opens the Creekside bunny proposal, can decline, then an ordinary invite and an optional explicit return under Talk.
 base(r);r("bookState=2;kidsCheck=2;rjState=2;rjDeparted=true;ollieChecked=true;foundItems.aubinIdReturned=true");talk(r,'cafe','aubin','aubin');click(r,'Ride together');assert.match(r("dialogue.join(' ')"),/Can you teach me a bunny hop/);click(r,'Maybe later.');assert.equal(r('babyProgress().accepted'),false);
 talk(r,'cafe','aubin','aubin');click(r,'Ride together');r('select()');assert.ok(r("crewRoster().includes('aubin')"));r('close()');talk(r,'cafe','aubin','aubin');click(r,'Talk');assert.ok(labels(r).includes('Teach Aubin a bunny hop'));
 // Service/clinic/child story menus keep their immediate actions, not a fake crew invitation.
 base(r);talk(r,'ticketApproach','ticket','clerk');assert.ok(!r('dialogue.topicHubView'));assert.ok(labels(r).length>1);
 talk(r,'giftInterior','giftStaff','clerk');assert.ok(!r('dialogue.topicHubView'));assert.ok(labels(r).length>0);
 talk(r,'schoolApproach','dani','Dani');assert.ok(labels(r).includes('Yeah, teach me!'));assert.ok(labels(r).includes('Maybe later.'));
 talk(r,'handleTow','ollie-kid','Ollie');assert.ok(!r('dialogue.topicHubView'));assert.ok(!labels(r).includes('Ride together'));
 console.log('PASS',host,checked,'pre-/post-quest contextual crew menus with actual D-pad selection, Talk topics and B back/exit, earned gate and actual join/dismiss, Caleb decline/reload/reinvite, old Tom reward gate, Aubin first lesson/retry, service and child quest direct menus.');
}
