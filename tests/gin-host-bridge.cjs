const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','kenzie-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
// Load the real parent message handlers. Simulate font readiness, no painting.
let receive=[];
function boot(){
 receive=[];
 const window={addEventListener(k,fn){if(k==='message')receive.push(fn)}};const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 doc.fonts={load:()=>({then(fn){fn([{status:"loaded"}]);return {catch:noop}}})};
 const c=vm.createContext({window,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},sessionStorage:{getItem:k=>k==='sundance-skip-title-once'&&cache.has('sundance-v10-ready')?'yes':null,setItem(){},removeItem(){}},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// External QA using the Build 173 Aubin fixture above. Methods stage positions.
// Use the normal selection actions at each counter and dialogue.
let run=boot().run;
if(run('titleSplash')){run("select();cursor=titleItems().indexOf('New Game');select()");assert.equal(run('screen'),'dress');}
function resume(){run=boot().run;assert.ok(run('restoreLocation()'));run('close()');run("if(area==='owlInterior'){player.x=150;player.y=124}")}
function deny(action){
 const before=cache.get('sundance-v10-progress');
 run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
 try{run(action)}finally{run('localStorage.setItem=originalWrite')}
 assert.match(run('dialogue[0]'),/could not save/i);
 assert.equal(cache.get('sundance-v10-progress'),before);
}
function choose(label){if(label==='Talk'&&run("dialogue.topicHubView==='topics'"))return;
 let i=run('responses.findIndex(x=>x.label==='+JSON.stringify(label)+')');
 if(i<0&&run("dialogue.topicHubView==='root'")){let t=run("responses.findIndex(x=>x.label==='Talk')");assert.ok(t>=0);run('cursor='+t+';select()');assert.equal(run('dialogue.topicHubView'),'topics');i=run('responses.findIndex(x=>x.label==='+JSON.stringify(label)+')')}
 assert.ok(i>=0,label+' should be present');run('cursor='+i+';select()')
}
run("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();coins=6;bookState=2;foundItems.aubinBeerMoney=true;saveProgress();enter('giftInterior',205,160);close()");
assert.equal(run('nearest()?.type'),'aubinIdPickup');
deny('select()');assert.ok(!run("foundItems['aubin-id']"));
run('close();select();close();select();close()');
assert.equal(run("inventory().filter(it=>it.id==='aubin-id').length"),1);
assert.ok(!run('foundItems.aubinIdQuest'));
run("openGiftBrowse('gifts');cursor=browseList().findIndex(it=>it.id==='gift-playing-cards');select();select();select();select();select();close();saveLocation()");
resume();assert.ok(run("coins===0 && purchased['gift-playing-cards'] && foundItems['aubin-id']"));
console.log('PASS early ID before quest, denied pickup and retry, unique inventory, exact six-coin purchase and reload');
run("kidsCheck=2;rjState=2;rjDeparted=true;ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.kidsSentOff=true;foundItems.ollieSentOff=true;enter('cafe',104,151);select()");
choose('Talk');assert.equal(run('responses[0].label'),'Return her ID');
run('select();select();select()');deny('select()');assert.ok(run("foundItems['aubin-id'] && !foundItems.aubinIdReturned"));
run('close();select()');choose('Return her ID');choose('Here you go!');run('select();select()');
assert.ok(run("!foundItems['aubin-id'] && foundItems.aubinIdReturned && foundItems.aubinIdQuest"));
run("close();kidsCheck=2;rjState=2;ollieChecked=true;saveProgress();aubinInvite();select()");assert.match(run("dialogue.join(' ')"),/Let’s ride!/);assert.match(run("dialogue.join(' ')"),/wait here with your hot chocolate/);assert.ok(run("crewIds().includes('aubin')"),'invitation actually joins Aubin');assert.doesNotMatch(run("dialogue.join(' ')"),/Gin Rummy/);run('close()');assert.equal(run('area'),'cafe');
console.log('PASS failed ID return and the Creekside invitation');
// The revised invitation actually adds Aubin to the crew, so the old
// café-coordinate assumption would target a different NPC after reload.
// End the optional outing through the existing dismissal action before the
// separate café card-game bridge test.
resume();assert.ok(run("crewIds().includes('aubin')"));assert.ok(run("crewLeave('aubin')"));run("close();enter('cafe',104,151);select()");
assert.equal(run('nearest()?.type'),'aubin');choose('Talk');assert.ok(run("responses.some(q=>q.label==='Give playing cards')"));
run("cursor=responses.findIndex(q=>q.label==='Give playing cards')");
deny('select()');assert.ok(run("purchased['gift-playing-cards'] && !foundItems.aubinCardsGift"));
resume();run('select()');choose('Give playing cards');choose('Later');
resume();run('select()');choose('Play Gin Rummy');assert.equal(run('screen'),'gin-rummy');
// Connect the parent and child at message boundaries. Timers and delivery
// are stepped by the test. This is not a browser or a touch screen.
const start=require('./gin-regression-helpers/frame.cjs');
function sendToParent(frame,type){
 for(const fn of receive)fn({source:frame.contentWindow,origin,data:{type}});
}
function connect(){
 const frame=frames.at(-1),child=start();
 assert.equal(run('ginSession.frame.src'),'gin-rummy/');
 assert.equal(run('gameFontsReady'),true);
 assert.equal(events.length,0);
 function press(key,hold=false){
  run('onkeydown({key:'+JSON.stringify(key)+',preventDefault(){}})');
  if(hold)run('onkeydown({key:'+JSON.stringify(key)+',repeat:true,preventDefault(){}})');
  assert.equal(events.length,1,'parent should forward one action');
  const {frame:f,m}=events.shift();
  assert.equal(f,frame);
  assert.equal(m.type,'sundance-gin-key');
  child.key(m.key);
  while(child.messages.length)sendToParent(frame,child.messages.shift());
  run('onkeyup({key:'+JSON.stringify(key)+'})');
 }
 return {frame,child,press};
}
// Aubin plays at Creekside only.
for(const room of ['cafe','cafe']){
 const {frame,child,press}=connect();
 assert.equal(run('area'),room);
 assert.equal(child.run('phase'),'ai');
 press('Enter',true);
 assert.equal(run('screen'),'gin-rummy','A while Aubin thinks must keep the game open in '+room);
 assert.ok(!frame.removed);
 child.advance();
 press('Escape');assert.ok(!frame.removed);assert.equal(child.run('confirmExit'),true);press('ArrowRight');press('Enter');
 assert.ok(frame.removed);
 assert.ok(run("ginSession===null && screen==='world' && coins===0 && foundItems.aubinCardsGift && !purchased['gift-playing-cards']"));
 resume();
 assert.ok(run('foundItems.aubinCardsGift && coins===0'));
 run("player.x=104;player.y=151");
 run('select()');choose('Play Gin Rummy');
 sendToParent(frame,'sundance-gin-exit');
 assert.equal(run('screen'),'gin-rummy','old iframe must not close a fresh match');
 const repeat=connect();
 assert.equal(repeat.child.run('score.join()'),'0,0');
 repeat.press('m');assert.ok(!repeat.frame.removed);assert.equal(repeat.child.run('confirmExit'),true);repeat.press('ArrowRight');repeat.press('Enter');
 assert.ok(repeat.frame.removed);
 assert.equal(run('screen'),'world');
 {run('select()');choose('Play Gin Rummy')}
 console.log('PASS',room,'extra A, opponent response, deliberate exit, reload, gift retention, stale frame and MENU');
}
