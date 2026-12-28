const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map(),visibilityHandlers=[];
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:(k,fn)=>{if(k==='visibilitychange')visibilityHandlers.push(fn)}};
let ctx;function boot(){ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});vm.runInContext(source,ctx);}

const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

// All game mutations in this fresh route via the keyboard event handlers.
function tap(key){run('onkeydown({key:'+JSON.stringify(key)+',preventDefault(){}});onkeyup({key:'+JSON.stringify(key)+'})')}
function choose(labels,label){let idx=Array.from(labels).findIndex(x=>x.includes(label));assert.ok(idx>=0,JSON.stringify({labels,label}));for(let i=0;run('cursor')!==idx&&i<100;i++)tap(run('screen')==='dress'?'ArrowRight':run('cursor')>idx?'ArrowUp':'ArrowDown');assert.equal(run('cursor'),idx);tap('Enter')}
function decision(label){for(let i=0;run('screen')==='dialog'&&i<20;i++)tap('Enter');assert.equal(run('screen'),'choice',JSON.stringify(run('dialogue')));let labels=run('responses.map(x=>x.label)');if(!Array.from(labels).some(x=>x.includes(label))&&run("dialogue.topicHubView==='root'")){choose(labels,'Talk');assert.equal(run("dialogue.topicHubView"),'topics');labels=run('responses.map(x=>x.label)')}choose(labels,label)}
function closeDialogue(){for(let i=0;['dialog','choice'].includes(run('screen'))&&i<12;i++)tap('Escape');assert.equal(run('screen'),'world')}
function walkTo(type){
 let route=run('('+String(type=>{
 const from={x:player.x,y:player.y,facing:player.facing};const step=isMountainHub()&&area!=='mandan'&&area!=='mandanHikeBase'&&hasBoard()&&hasBindings()&&!hasSkis()?1.26:2;
 const key=(x,y)=>x+','+y,point=(x,y)=>[from.x+x*step,from.y+y*step];const q=[[0,0]],seen=new Map([['0,0',null]]);let end=null;
 for(let i=0;i<q.length;i++){const [a,b]=q[i],[x,y]=point(a,b);player.x=x;player.y=y;const last=seen.get(key(a,b));if(last)player.facing=last.facing;else player.facing=from.facing;if(typeof type==='object'?Math.hypot(x-type.x,y-type.y)<=1.5:(nearest()?.id===type||nearest()?.type===type)){end=[a,b];break}
 for(const [dx,dy,facing,k] of [[0,-1,'u','ArrowUp'],[0,1,'d','ArrowDown'],[-1,0,'l','ArrowLeft'],[1,0,'r','ArrowRight']]){const [nx,ny]=point(a+dx,b+dy),id=key(a+dx,b+dy);if(!seen.has(id)&&valid(nx,ny)&&valid(nx-.001,ny-.001)&&valid(nx+.001,ny+.001)){seen.set(id,{prev:[a,b],facing,k});q.push([a+dx,b+dy])}}}
 Object.assign(player,from);if(!end)return null;let keys=[];while(seen.get(key(...end))){const p=seen.get(key(...end));keys.push(p.k);end=p.prev}return keys.reverse()
 })+')('+JSON.stringify(type)+')');
 assert.ok(route,type+' path from '+run('area'));for(const k of route){tap(k);assert.equal(run('screen'),'world','walking to '+type)}if(typeof type==='string'){assert.ok(run('nearest()?.type')===type||run('nearest()?.id')===type);tap('Enter')}
}
const key='sundance-v10-progress',flags={aubinIdReturned:true,aubinOwlVisit:true,aubinOwlCheers:true,aubinWalkAt:true,aubinAtBar:true,kidsSentOff:true,ollieSentOff:true,ollieCalebHandoff:true,ollieShadowStage:4,ollieTag:2};
function seed(progress,loc={area:'cafe',x:104,y:165,facing:'u'}){
 cache.clear();for(const k of ['ready','pass','report-done','lesson-done','lesson-cleared'])cache.set('sundance-v10-'+k,'yes');
 cache.set(key,JSON.stringify(progress));cache.set('sundance-v10-location',JSON.stringify(loc));cache.set('sundance-v10-equipment',JSON.stringify({jacket:true,blackpants:true,board:true,bindings:true,boots:true}));boot();if(run('screen')==='title'){tap('Enter');tap('Enter')}console.log('boot',run('[area,screen,player.x,player.y,coins,crewIds()]'));
}
const legacy={bookState:2,kidsCheck:2,rjState:2,ollieChecked:true,ollieWormStage:4,coins:0,health:2,wornPass:'pass',foundItems:flags};
const livePeople=()=>run("kenzieAvailable(rjWorldEntities(kelsieFollowerEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebEntities(aubinEntities(entities)))))))))).map(e=>[e.type,e.who||e.name,e.x,e.y])");
seed(legacy);assert.equal(run('area'),'cafe');console.log('legacy family',livePeople());
for(const [type,name] of [['aubin','Aubin'],['rj-mom','RJ'],['ollie-kid','Ollie']]){assert.equal(livePeople().filter(x=>x[0]===type).length,1);walkTo(type);console.log('interact',name,run('dialogue'),run('responses.map(x=>x.label)'));closeDialogue()}
assert.equal(run('coins'),0);assert.equal(run('health'),2);
assert.equal(run("['aubinOwlVisit','aubinAtBar','kidsSentOff','ollieSentOff','ollieCalebHandoff'].some(k=>k in foundItems)"),false);
console.log('PASS legacy removed flags and all 3 real interactions, no wallet or health changes');
const ids=['cam','brett','rob','caleb','kelsie','tom','kasey','kenzie','aubin','rj','ollie'],completed={...legacy,rjDeparted:true,camTripCompleted:true,camTrickTaught:true,camTripState:'none',robTailgateState:3,calebShift:3,calebRide:{trail:'jamies',phase:'completed',finish:{area:'flatheadLower',x:200,y:120}},kenzieQuest:{stage:2,asked:['brett','cam','tom','kasey','rob','caleb','aubin','kelsie'],date:9},tomQuest:{stage:3,rode:true},kaseyQuest:{stage:2},kelsieQuest:{stage:4,snow:['no-excuse','snow-stake'],groom:['no-excuse','snow-stake']},brettQuest:{phase:'complete',version:2,wins:['green','blue','black'],outcome:'win'},foundItems:{...flags,calebHelicopterTaught:true,kaseyGifts:true,tomIndyTaught:true,crewIds:ids}};
seed(completed);console.log('gates',run('Object.fromEntries(Object.keys(crewGates).map(id=>[id,crewGates[id]()]))'),run('KENZIE_IDS'));console.log('party',livePeople());
assert.equal(run('crewIds().length'),11);assert.equal(run('finaleReady()'),true);
let invalids=[],overlaps=[],missing=[];
for(const [key,count] of [['ArrowRight',25],['ArrowUp',32],['ArrowRight',25],['ArrowDown',55],['ArrowLeft',35],['ArrowDown',10]]){
 for(let i=0;i<count;i++){tap(key);frame();if(run('screen')!=='world')closeDialogue();let p=livePeople().filter(x=>x[0]==='crew');let bad=p.filter(x=>!run('valid('+x[2]+','+x[3]+')'));if(bad.length)invalids.push({area:run('area'),pos:run('[player.x,player.y]'),key,i,bad});if(p.length!==11)missing.push({area:run('area'),pos:run('[player.x,player.y]'),key,i,count:p.length});let close=p.flatMap((a,j)=>p.slice(j+1).filter(b=>Math.hypot(a[2]-b[2],a[3]-b[3])<5).map(b=>[a[1],b[1]]));if(close.length)overlaps.push({area:run('area'),pos:run('[player.x,player.y]'),key,i,close})}
}
console.log('11 party walking invalid',invalids.length,JSON.stringify(invalids.slice(0,3)),'missing',missing.length,JSON.stringify(missing.slice(0,2)),'overlapping',overlaps.length,JSON.stringify(overlaps.slice(0,2)));
assert.equal(missing.length,0,'all eleven roster members remain represented');
assert.equal(invalids.length,0,'followers remain on valid walkable positions');
assert.equal(overlaps.length,0,'followers must not collapse into the same interaction position');
// Continue the same uninterrupted walking trace through the actual door interaction.
for(let i=0;i<4;i++)tap('ArrowRight');for(let i=0;i<30;i++)tap('ArrowDown');
assert.equal(run('nearest()?.type'),'exit');tap('Enter');for(let i=0;i<45;i++)frame();
assert.equal(run('area'),'schoolApproach');assert.equal(livePeople().filter(x=>x[0]==='crew').length,11);
boot();assert.equal(run('area'),'schoolApproach');assert.equal(run('crewIds().length'),11);
assert.equal(livePeople().filter(x=>x[0]==='crew').length,11);
console.log('PASS actual Creekside exit, 11 followers and reload');

// Invite RJ in the older save, dismiss using the actor, then find him again at home.
seed(legacy);walkTo('rj-mom');decision('Ride together');closeDialogue();
assert.deepEqual(Array.from(run('crewIds()')),['rj']);assert.equal(livePeople().filter(e=>e[1]==='rj').length,1);
tap('ArrowRight');assert.equal(run('nearest()?.who'),'rj');tap('Enter');decision('Stop riding together');closeDialogue();
assert.equal(run('crewIds().length'),0);assert.equal(livePeople().filter(e=>e[0]==='rj-mom').length,1);
walkTo('rj-mom');decision('Ride together');closeDialogue();assert.deepEqual(Array.from(run('crewIds()')),['rj']);
boot();assert.deepEqual(Array.from(run('crewIds()')),['rj']);assert.equal(livePeople().filter(e=>e[1]==='rj').length,1);
console.log('PASS migrated RJ actual invite/dismiss/reinvite and reload');
// Village walking turns around the existing building/prop collision map.
seed(completed,{area:'schoolApproach',x:103,y:309,facing:'d'});
let maxGap=0,schoolOverlap=0;
for(const [key,count] of [['ArrowDown',12],['ArrowRight',135],['ArrowUp',45],['ArrowLeft',110]])for(let i=0;i<count;i++){
 tap(key);frame();if(run('screen')!=='world')closeDialogue();
 const party=livePeople().filter(x=>x[0]==='crew'),[x,y]=run('[player.x,player.y]');
 assert.equal(party.length,11);
 maxGap=Math.max(maxGap,...party.map(p=>Math.hypot(p[2]-x,p[3]-y)));
 if(party.some((a,j)=>party.slice(j+1).some(b=>Math.hypot(a[2]-b[2],a[3]-b[3])<5)))schoolOverlap++;
}
assert.equal(schoolOverlap,0);
assert.ok(maxGap<180,'large party must keep following around turns, not strand at the start');
console.log('PASS school walk, 11 riders, max gap',Math.round(maxGap),'overlapping frames',schoolOverlap);
for(const count of [8,9,10]){
 seed({...completed,foundItems:{...completed.foundItems,crewIds:ids.slice(0,count)}});
 for(const [key,n] of [['ArrowRight',25],['ArrowUp',32],['ArrowRight',25],['ArrowDown',55],['ArrowLeft',35]])for(let i=0;i<n;i++){
  tap(key);frame();if(run('screen')!=='world')closeDialogue();const party=livePeople().filter(x=>x[0]==='crew');
  assert.equal(party.length,count);assert.ok(!party.some((a,j)=>party.slice(j+1).some(b=>Math.hypot(a[2]-b[2],a[3]-b[3])<5)));
 }
 console.log('PASS actual movement with',count,'followers');
}
