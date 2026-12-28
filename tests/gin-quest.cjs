const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},setAttribute:noop,remove:noop,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
// Load the real parent message handlers. Simulate font readiness, no painting.
let receive=[];
function boot(){
 receive=[];
 const window={addEventListener(k,fn){if(k==='message')receive.push(fn)}};const elements=new Map(),doc={body:{append:noop},querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 doc.fonts={load:()=>({then(fn){fn([{status:"loaded"}]);return {catch:noop}}})};
 const c=vm.createContext({window,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},sessionStorage:{getItem:k=>k==='sundance-skip-title-once'&&cache.has('sundance-v10-ready')?'yes':null,setItem(){},removeItem(){}},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// External QA using the Build 173 Aubin fixture above. Methods stage positions.
// Use the normal selection actions at each counter and dialogue.
let run=boot().run;
if(run('titleSplash')){run("select();cursor=titleItems().indexOf('New Game');select()");assert.equal(run('screen'),'dress');}
function resume(){run=boot().run;assert.ok(run('restoreLocation()'));run('close()')}
function deny(action){
 const before=cache.get('sundance-v10-progress');
 run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
 try{run(action)}finally{run('localStorage.setItem=originalWrite')}
 assert.match(run('dialogue[0]'),/could not save/i);
 assert.equal(cache.get('sundance-v10-progress'),before);
}
function choose(label){
 let i=run('responses.findIndex(x=>x.label==='+JSON.stringify(label)+')');
 assert.ok(i>=0,label+' should be present');run('cursor='+i+';select()')
}

const start=require('./gin-regression-helpers/frame.cjs');
const title='Beat Aubin at Gin Rummy';
const status=()=>run("knownQuests().find(q=>q.title==='Beat Aubin at Gin Rummy')?.status");
run("gotReady=true;saveFlag('sundance-v10-ready');coins=6;enter('giftInterior',84,149);close();saveProgress()");
assert.equal(run('nearest()?.group'),'gifts');
assert.ok(run("giftStockPlacements.some(x=>x[0]==='gift-playing-cards')"));
assert.ok(fs.existsSync('dist/assets/items/gift-playing-cards.png'));
run('bookState=2');
run("select();cursor=browseList().findIndex(it=>it.id==='gift-playing-cards');select()");
assert.match(run('dialogue[0]'),/Oh, I think Aubin would like these/);
run('back()');assert.equal(run('screen'),'browse');assert.equal(run('coins'),6);
run('select();select()');assert.match(run('dialogue[0]'),/Bet I can beat her at Gin Rummy/);
run('select()');assert.equal(run('screen'),'browseDetail');run('select()');
assert.match(run('responses[0].label'),/6 coins/);run('select()');assert.equal(run('coins'),0);
assert.ok(run("inventory().some(it=>it.id==='gift-playing-cards')"));
assert.equal(status(),undefined);
run("close();enter('cafe',104,151);aubinTalk('topics')");
deny("responses.find(x=>x.label==='Give playing cards').action()");
assert.equal(status(),undefined);
run("close();aubinTalk('topics')");choose('Give playing cards');assert.equal(status(),'Active');
assert.ok(run("notices.some(n=>n.title==='New Quest: Beat Aubin at Gin Rummy')"));choose('Later');resume();
assert.equal(status(),'Active');
run("aubinTalk('topics')");choose('Play Gin Rummy');
let frame=frames.at(-1);
function deliver(frame,data,o=origin){for(const fn of receive)fn({source:frame.contentWindow,origin:o,data})}
// The child reports only a match win, not a hand. Nonwinning and invalid messages do not advance.
let child=start();
child.stage([0,1,2,3,4,5,6,7,8,9],48);child.key('a');child.seek('Gin');child.key('a');
assert.equal(child.results.length,0);
assert.equal(status(),'Active');
let lose=start();lose.stage([0,1,2,3,4,5,6,7,8,9],48);
lose.run("state.hands=[[21,23,25,27,29,31,33,35,37,39],[0,1,2,3,4,5,6,7,8,9]];score=[50,99];end(1)");
assert.ok(lose.run('score[1]>=100'));assert.equal(lose.results.length,0);assert.equal(status(),'Active');
deliver(frame,{type:'sundance-gin-result',winner:'aubin',score:[15,100]});
deliver(frame,{type:'sundance-gin-result',winner:'blake',score:[99,10]});
deliver(frame,{type:'sundance-gin-result',winner:'blake',score:[100,100]});
deliver(frame,{type:'sundance-gin-result',winner:'blake',score:[100,10]},'https://evil.local');
assert.equal(status(),'Active');
// Exit and enter, then attempt old-source result; it must be ignored.
deliver(frame,{type:'sundance-gin-exit'});assert.equal(status(),'Active');resume();
run("aubinTalk('topics')");choose('Play Gin Rummy');let oldFrame=frame;frame=frames.at(-1);
deliver(oldFrame,{type:'sundance-gin-result',winner:'blake',score:[100,20]});assert.equal(status(),'Active');
// A real child-engine match finish from a staged legal hand, then bridge result through source+origin checks.
child=start();child.stage([0,1,2,3,4,5,6,7,8,9],48);child.run('score[0]=99');child.key('a');child.seek('Gin');child.key('a');
assert.equal(child.results.length,1);assert.ok(child.results[0].score[0]>=100);
const data=child.results.shift();
run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
deliver(frame,data);run('localStorage.setItem=originalWrite');
assert.equal(status(),'Active');let ack=events.pop().m;assert.equal(ack.type,'sundance-gin-result-ack');assert.equal(ack.saved,false);
child.ack(ack.saved);assert.equal(child.current().textContent,'Retry save');child.key('a');
assert.equal(child.results.length,1);deliver(frame,child.results.shift());
ack=events.pop().m;assert.equal(ack.saved,true);child.ack(ack.saved);
assert.equal(child.current().textContent,'New match');assert.equal(status(),'Completed');
assert.equal(run('coins'),0);assert.ok(run("notices.some(n=>n.title==='Quest Completed: Beat Aubin at Gin Rummy')"));
let n=run("notices.filter(n=>n.title==='Quest Completed: Beat Aubin at Gin Rummy').length");
deliver(frame,data);assert.equal(run("notices.filter(n=>n.title==='Quest Completed: Beat Aubin at Gin Rummy').length"),n);
deliver(frame,{type:'sundance-gin-exit'});resume();assert.equal(status(),'Completed');assert.equal(run('coins'),0);
run("aubinTalk('topics')");choose('Play Gin Rummy');assert.equal(run('screen'),'replay');assert.equal(run('replaySession.id'),'gin-rummy');assert.match(run('replaySession.frame.src'),/gin-rummy\/index\.html\?replay=1/);let questBefore=cache.get('sundance-v10-progress');run('handleReplayMessage({source:replaySession.frame.contentWindow,origin:location.origin,data:{type:"sundance-gin-result",won:true}})');assert.equal(cache.get('sundance-v10-progress'),questBefore,'practice cannot award quest again');run('leaveReplay()');
assert.equal(status(),'Completed');
console.log('PASS real gift shelf clickthrough/cancel/6 coin purchase, failed gift rollback, durable legacy friendly quest and rematches, genuine child win result, denied save retry, invalid/foreign/stale rejection, no duplicates or new coins, leave and reload');
