const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['finale-art','finale-scene','caleb-quest','tom-quest','kenzie-quest','kasey-quest','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 g.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)});g.createLinearGradient=()=>({addColorStop:noop});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,Image:class{constructor(){this.complete=true;this.naturalWidth=34;this.naturalHeight=41}},localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}
let failWrites=false;const p=boot('index.html','',k=>failWrites&&k==='sundance-v10-progress'),r=p.run;
assert.equal(r('finaleReady()'),false);r('openCrewMenu()');assert.equal(r("responses.some(q=>q.label==='Who’s missing?')"),false);r("camTripCompleted=true;camTrickTaught=true;camTripState='none';openCrewMenu()");assert.equal(r("responses.some(q=>q.label==='Who’s missing?')"),false);r("close();enter('raySummit',184,120);finaleRideOffer()");assert.match(r('dialogue.join(" ")'),/I want everybody here/);assert.doesNotMatch(r('dialogue.join(" ")'),/missing|last seen|Tom|Rob|Kasey|Caleb/);r('close()');
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');coins=21;equipped.board=true;equipped.boots=true;equipped.bindings=true;equipped.skis=false;equipped.shop_skis=false;camTripCompleted=true;camTrickTaught=true;camTripState='none';robTailgateState=3;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;kenzieQuest={...freshKenzie(),stage:2,asked:[...KENZIE_IDS],date:KENZIE_ANSWER};tomQuest={stage:3,rode:true};kaseyQuest={...freshKasey(),stage:2};kelsieQuest.stage=4;brettQuest.phase='complete';brettQuest.outcome='won';kidsCheck=2;bookState=2;ollieChecked=true;rjState=2;rjDeparted=false;rjFarewellLocation={area:'cafe',x:104,y:150};ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.aubinIdReturned=true;foundItems.crewIds=['rob'];enter('raySummit',210,117);close();saveProgress()");
assert.equal(r('finaleReady()'),true);
assert.equal(r('finaleInviteNotice();foundItems.finaleInvited'),true);assert.equal(r('rjDeparted'),true,'a missed goodbye never hides RJ from the finale');
assert.equal(r("knownQuests().find(q=>q.title==='One More Run').status"),'Active');
r('openCrewMenu()');assert.equal(r("responses.some(q=>q.label==='One More Run')"),true);
r("foundItems.crewIds=['rob','ollie']");assert.equal(r('finaleGathered()'),false);r('finaleRideOffer()');assert.match(r('dialogue.join(" ")'),/I want everybody here/);assert.equal(r('launchFinale()'),false,'the finale waits for everyone');r('foundItems.crewIds=FINALE_RIDERS.slice()');assert.equal(r('crewIds().length'),11,'all eleven can ride');assert.equal(r('finaleGathered()'),true);
r("close();enter('raySummit',210,117);finaleRideOffer()");assert.match(r('dialogue.join(" ")'),/Everybody meet at Bearclaw/);assert.equal(r('launchFinale()'),false);r("showSummitTrail(summitTrails.find(t=>t.id==='navajo-green'))");assert.match(r('dialogue.join(" ")'),/Navajo/);r("close();enter('redsSummit',205,150);mountainTrail({route:'bear-claw'})");assert.match(r('dialogue.join(" ")'),/One more run/);
r('finaleRideOffer()');assert.equal(r("responses.some(q=>q.label==='Ride with everyone')"),true);
const guests=JSON.parse(r("JSON.stringify(finaleSummitGuests(125,75,[{type:'crew',who:'rob',x:190,y:130}]).filter(x=>x.type==='finale-guest'))"));
assert.ok(guests.length>=8,'clear visible room for the summit speakers');assert.equal(new Set(guests.map(g=>g.who)).size,guests.length);
assert.ok(guests.every(g=>r("valid("+g.x+","+g.y+")")));for(let i=0;i<guests.length;i++)for(let j=i+1;j<guests.length;j++)assert.ok(Math.abs(guests[i].x-guests[j].x)>=18||Math.abs(guests[i].y-guests[j].y)>=26);
r('close()');assert.equal(r('finaleSummitGuests(125,75,[])'),null);r('finaleRideOffer()');

assert.equal(r('launchFinale()'),true);
assert.equal(r('downhillSession.route.id'),'one-more-run');
assert.equal(r("downhillSession.route.segments.every(x=>!x.hazards.length&&!x.features.length&&!x.coins.length)"),true);
assert.equal(r('FINALE_CREW.length'),12);
const route=JSON.parse(r('JSON.stringify(downhillSession.route)'));
const crew=JSON.parse(r('JSON.stringify(FINALE_CREW)'));
r('leaveDownhill()');assert.equal(r('area'),'redsSummit');assert.equal(r('!!foundItems.finaleComplete'),false);
// Use the actual host readiness handshake for each optional lesson state.
const gate=state=>{
 r('foundItems.babyPark='+JSON.stringify(state)+';launchFinale();var finalePacket=null;downhillSession.frame.contentWindow={postMessage:m=>{if(m.type==="sundance-run-init")finalePacket=m}};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:"sundance-run-ready"}})');
 assert.ok(r('finalePacket.finale'));
 const packet=JSON.parse(r('JSON.stringify(finalePacket)'));
 r('leaveDownhill();close()');return packet;
};
for(const state of [{},{accepted:false,done:true,clean:['quadcork1800grab','laidoutwildcat']},{accepted:true,done:true,clean:['quadcork1800grab']},{accepted:true,done:false,clean:['quadcork1800grab','laidoutwildcat']}])assert.equal(gate(state).bunnyHopLessonCompleted,false);
const completedPacket=gate({accepted:true,done:true,clean:['quadcork1800grab','laidoutwildcat']});assert.equal(completedPacket.bunnyHopLessonCompleted,true);
r('delete foundItems.babyPark;launchFinale();var finalePacket=null;downhillSession.frame.contentWindow={postMessage:m=>{if(m.type==="sundance-run-init")finalePacket=m}};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:"sundance-run-ready"}});beginDownhillGear(downhillSession)');
const skippedPacket=JSON.parse(r('JSON.stringify(finalePacket)'));assert.equal(skippedPacket.bunnyHopLessonCompleted,false);
assert.equal(r("bankFinale(downhillSession,{routeId:'stampede',stats:{terminalId:'rays-run'}})"),false);
assert.equal(r("bankFinale(downhillSession,{routeId:'one-more-run',stats:{terminalId:'stampede-upper'}})"),false);
const before=r('JSON.stringify({coins,health,downhillProgress,crew:crewIds(),runMarks})');
const listeners={},events=[],sounds=[],no=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||no,set:(o,k,v)=>(o[k]=v,true)}),els=new Map();
const el=id=>{if(!els.has(id))els.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add:no,remove:no,toggle:no}});return els.get(id)};
const drawn=[],signatureDraws=new Map();g.drawImage=(im,...args)=>{if(im?.src?.includes('dottie-sled'))drawn.push(args);if(im?.src?.includes('/finale/tricks/')){const id=im.src.split('/').at(-1).split('.')[0],frames=signatureDraws.get(id)||new Set();frames.add(args[0]/144);signatureDraws.set(id,frames)}};const origin='https://game.test',parent={postMessage:(m,o)=>{assert.equal(o,origin);events.push(JSON.parse(JSON.stringify(m)))}};let t=1000;
const spoken=new Set(),host={appendChild:p=>{host.panel=p}},makeCanvas=()=>{const c={style:{},width:1,height:1};c.getContext=()=>({drawImage:(im)=>{c.src=im.src},imageSmoothingEnabled:false});return c};g.canvas={width:320,height:288};
const child=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>host,createElement:makeCanvas},SundanceSprites:{blake:no},Image:class{constructor(){this.complete=true;this.naturalWidth=34;this.naturalHeight=41}},parent,window:{SundanceAudio:{effect:id=>sounds.push(id),scene:id=>sounds.push(id)}},location:{origin},addEventListener:(k,h)=>listeners[k]=h,requestAnimationFrame:no,performance:{now:()=>t},console});
const FT=require('../dist/assets/cat-track-flap.js'),flapViews=new Set();child.SundanceCatTrackFlap={...FT,draw:(_g,view,x,y,scale,elapsed,eq,actor,mirror)=>{assert.equal(actor,'kasey');assert.ok(['front','three-quarter','profile'].includes(view),'forward camera uses approved approaching/lateral art');if(view==='front')assert.equal(mirror,false);flapViews.add(view);const f=signatureDraws.get(actor)||new Set();f.add(FT.frameIndex(elapsed));signatureDraws.set(actor,f);return true}};
for(const f of ['dist/assets/finale-art.js','dist/assets/finale-ride.js','dist/downhill/game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),child);
const run=s=>vm.runInContext(s,child);const runId=r('downhillSession.id');
listeners.message({origin,source:parent,data:{...skippedPacket,runId,route,crew,health:4,equipment:{},progress:{}}});
assert.match(el('ui').innerHTML,/No scores. No rush/);
assert.equal(run('crewRiders.length'),12);
run("press('a')");
for(let i=0;i<7500&&run('mode')!=='finish';i++){t+=50;if(run('mode')==='fork')run("press('a')");run('loop('+t+')');if(host.panel?.innerHTML&&!host.panel.hidden)spoken.add(host.panel.innerHTML)}
assert.ok(spoken.size>=20,'most farewell conversations play on a complete ride');assert.ok([...spoken].some(t=>t.includes('I’m glad we got to ride together.')));assert.ok(![...spoken].some(t=>t.includes('Thanks for teaching me the bunny hop.')));assert.ok([...spoken].some(t=>t.includes('Can I ride right next to you?')));assert.ok([...spoken].some(t=>t.includes('Yes, stay right beside me.')));assert.ok([...spoken].some(t=>t.includes('The longest.')));assert.ok([...spoken].some(t=>t.includes('BEST FRIENDS FOREVER')),'last ride line plays');assert.ok(drawn.length>0,'the sled is actually drawn in the finale RAF loop');assert.ok(drawn.every(a=>a[3]===17),'baby remains proportionally smaller');assert.equal(run('mode'),'finish');assert.equal(run('health'),4);assert.equal(run('run.coins'),0);assert.equal(run('run.penalties'),0);
assert.deepEqual(JSON.parse(run('JSON.stringify(FinaleRide.signatureHistory())')),['rob','cam','kelsie','brett','caleb','kenzie','kasey','tom'],'all eight signature tricks reach the actual finale RAF');assert.equal(signatureDraws.size,8);assert.ok(flapViews.has('front'),'straight section uses forward cel');assert.equal(run('FinaleRide.SIGNATURES.find(m=>m.id==="kasey").name'),'Cat Track Flap');for(const [id,frames] of signatureDraws)assert.ok(frames.size>=4,id+' shows all four distinct key poses');
const result=events.find(e=>e.type==='sundance-run-complete').result;
assert.deepEqual(result.stats.visited,['bear-claw-upper','bear-claw-top','bear-claw-shared','bear-claw-snow-junction','bear-claw-middle','bear-claw-before-split','bear-claw-split','bear-claw-inner','bear-claw-inner-lower','bear-claw-rejoin','last-chance','roundup-east-return','roundup-upper','roundup-merge','stampede-after-roundup','stampede-main','lower-stampede','rays-run']);
assert.equal(result.coins,0);assert.equal(result.score,0);assert.equal(result.sunEligible,false);
assert.ok(sounds.includes('run-one-more-run'));
failWrites=true;assert.equal(r('bankFinale(downhillSession,'+JSON.stringify(result)+')'),false);assert.equal(r('!!foundItems.finaleComplete'),false);assert.equal(r('downhillSession.paid'),false);failWrites=false;
assert.equal(r('bankFinale(downhillSession,'+JSON.stringify(result)+')'),true);
assert.equal(r('bankFinale(downhillSession,'+JSON.stringify(result)+')'),false);
assert.equal(r('JSON.stringify({coins,health,downhillProgress,crew:crewIds(),runMarks})'),before);
r('leaveDownhill()');assert.equal(r('area'),'schoolApproach');
r('openFinaleCredits()');assert.equal(r('screen'),'finale-credits');assert.match(r('finaleCreditHTML()'),/That was a good first day/);assert.equal(r('FinaleScene.PAGES.length'),27);let photo=0,epi=0;const captions=[];for(let i=0;i<27;i++){r('finaleCreditPage='+i);const h=r('finaleCreditHTML()');assert.match(h,/class="fs/);if(h.includes('fs-polaroid')){const page=r('FinaleScene.PAGES['+i+']');if(page.kind==='photo')captions.push(page.caption)}if(h.includes('assets/characters/finale/group-photo.png'))photo++;if(h.includes('fs-epi'))epi++;}assert.equal(photo,1);assert.deepEqual(captions,['Best friends forever','Together forever','Red pants crew forever','Sundance forever']);r('finaleCreditPage=24');assert.match(r('finaleCreditHTML()'),/sundance-crew-forever\.png/);r('finaleCreditPage=25');assert.match(r('finaleCreditHTML()'),/sundance-forever\.png/);assert.ok(epi>=5);r('finaleCreditPage=0');assert.equal(run("crewRiders.includes('dottie')"),true);assert.equal(run("crewRiderArt.dottie.src"),'assets/characters/finale/dottie-sled.png');
// B walks back one page at a time through Polaroids and credits; only page one offers to leave.
const B=()=>r('finaleTurned=-1e4;back()');
r('finaleCreditPage=FinaleScene.PAGES.length-1');for(let i=25;i>=0;i--){B();assert.equal(r('finaleCreditPage'),i);assert.equal(r('finaleExitArmed'),false)}
r('finaleTurned=performance.now();back();back()');assert.equal(r('finaleExitArmed'),false,'mashing B never arms the exit');B();assert.equal(r('finaleExitArmed'),true);r('select()');assert.equal(r('finaleExitArmed'),false);
assert.equal(r('foundItems.finaleCreditPage'),0,'the page is remembered going back');
failWrites=true;r('finaleCreditPage=5');B();assert.equal(r('finaleCreditPage'),5,'a failed save keeps the page');failWrites=false;
assert.match(r('finaleCreditPage=26;finaleCreditHTML()'),/MERRY CHRISTMAS BLAKE[\s\S]*2026/);r('finaleCreditPage=0');
const together=r('FinaleScene.SUMMIT.join()+FinaleScene.PAGES.map(q=>q.line||"").join()')+run('FinaleRide.BEATS.map(q=>q[2]).join()');
assert.equal(together.match(/We go together/g).length,1,'Tom says it once');assert.equal(together.match(/You go first/g).length,1);assert.doesNotMatch(together,/Historical sites|beside me, Blake|I’m really here|Any tips\?|You’re stuck with us/);
for(const line of ['Look at us, queen.','Who has schoochleg?','Remember to steer with your front foot!','I’ll teach lessons till I’m 90.','I love you guys!','Me, Kels, and Blake share a bed tonight.','Can I ride right next to you?','Yes, stay right beside me.','Is forever a really long time?','The longest.','I’m glad we got to ride together.'])assert.ok(together.includes(line),'approved dialogue: '+line);
const credits=r('FinaleScene.PAGES.flatMap(q=>q.rows||[]).map(q=>q[2]).join("|")');
for(const line of ['Slayed the slopes.','Mad about the snow, happy about the friends.','Lightens up the whole mountain.','The glue that keeps everyone together.','Finally finished 1984, had too many tequila sunrises, and was ready to take a crack at snowboarding.','Quickly outpaced Blake on skis. A total speed demon.','No pizza, only French fries.','Always found the untouched snow.'])assert.ok(credits.includes(line),'approved credit: '+line);

// Interrupted ending is checkpointed, with confirmation before an intentional pause.
r('nextFinaleCredit();nextFinaleCredit();leaveFinaleCredits()');assert.equal(r('finaleExitArmed'),true);assert.equal(r('screen'),'finale-credits');r('select()');assert.equal(r('finaleExitArmed'),false);assert.equal(r('finaleCreditPage'),2);
const resumed=boot('index.html','').run;resumed("close();finaleInviteNotice()");assert.equal(resumed('screen'),'finale-credits');assert.equal(resumed('finaleCreditPage'),2);
r('leaveFinaleCredits();back()');assert.equal(r('screen'),'world');assert.equal(r('foundItems.finaleCreditsDeferred'),true);r('finaleInviteNotice()');assert.equal(r('screen'),'world');
const deferred=boot('index.html','').run;deferred('close();finaleInviteNotice()');assert.equal(deferred('screen'),'world');deferred('openFinaleCredits()');assert.equal(deferred('finaleCreditPage'),2);
r('openFinaleCredits()');assert.equal(r('finaleCreditPage'),2);failWrites=true;r('nextFinaleCredit()');assert.equal(r('finaleCreditPage'),2);failWrites=false;
for(let i=0;i<25;i++)r('nextFinaleCredit()');assert.equal(r('screen'),'world');assert.equal(r('foundItems.finaleCreditsSeen'),true);
assert.equal(r("knownQuests().find(q=>q.title==='One More Run').status"),'Completed');
const reload=boot('index.html','').run;assert.equal(reload('foundItems.finaleComplete'),true);assert.equal(reload('foundItems.finaleCreditsSeen'),true);assert.equal(reload('area'),'schoolApproach');
console.log('PASS cinematic module: '+spoken.size+' conversations, 27 pages, approved group photo and sled; finale unlock, opt-in, abort, actual RAF descent, full crew, correct route, zero reward/health change, credits, postgame and reload');

// On a new finale with a genuinely completed lesson, the initial rendered
// line changes, and no dialogue is carried over to the next run.
run('initialized=false;paused=false;run=null;mode="set"');
listeners.message({origin,source:parent,data:{...completedPacket,runId:'lesson-complete',route,crew,health:5,equipment:{},progress:{}}});
run("press('a')");
for(let i=0;i<600&&!host.panel?.innerHTML?.includes('Thanks for teaching me the bunny hop.');i++){t+=50;run('loop('+t+')')}
assert.match(host.panel.innerHTML,/Thanks for teaching me the bunny hop\./);
assert.equal(run('FinaleRide.BEATS[0][2]'),'Thanks for teaching me the bunny hop.');
run('initialized=false;paused=false;run=null;mode="set"');
listeners.message({origin,source:parent,data:{...skippedPacket,runId:'lesson-skipped-again',route,crew,health:5,equipment:{},progress:{}}});
assert.equal(run('FinaleRide.BEATS[0][2]'),'I’m glad we got to ride together.');
console.log('PASS host lesson completion gate (skipped, incomplete, malformed, complete); correct rendered finale dialogue and no stale lesson text.');
