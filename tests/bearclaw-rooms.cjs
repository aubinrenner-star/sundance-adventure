const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet.js','trail-routes-v35.js','mountain-hubs-v50.js','bearclaw-rooms-v85.js','bearclaw-market-v87.js'].map(f=>fs.readFileSync('dist/assets/'+f,'utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let sandbox=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,sandbox);const run=s=>vm.runInContext(s,sandbox);
function finishTravel(expected){
 assert.ok(run('pendingTravel'),'directional contact scheduled travel to '+expected);
 now+=300;run('advanceTravel('+now+')');
 assert.equal(run('area'),expected);
 assert.equal(run('screen'),'world');
 assert.equal(run('valid(player.x,player.y)'),true,'safe spawn at '+expected);
 assert.equal(run('pendingTravel'),null);
}
function walkTo(x,y){
 const path=run(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.abs(x-${x})<=1&&Math.abs(y-${y})<=1){end=[x,y];break}
 for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);
 assert.ok(path,'reachable '+x+','+y+' in '+run('area'));
 const before=run('area');
 for(let [x,y] of path){
  run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))');
  assert.equal(run('pendingTravel'),null,'no accidental gate on approach at '+x+','+y);
  assert.equal(run('area'),before);
 }
}
function verifySaveReload(expected){
 run('saveLocation()');
 const saved=cache.get('sundance-v10-location');
 assert.equal(JSON.parse(saved).area,expected);
 const prev=JSON.parse(saved);
 run("enter('redsSummit',200,120)");cache.set('sundance-v10-location',saved);
 assert.equal(run('restoreLocation()'),true);
 assert.equal(run('area'),expected);assert.equal(run('player.x'),prev.x);assert.equal(run('player.y'),prev.y);
 assert.equal(run('currentMapMarker().join(",")'),run("mountainHub('redsSummit').mapAnchor.join(',')"));
}
// No pass/gear needed for summit amenities: enter through same move() used by D-pad.
run("gotReady=true;Object.keys(equipped).forEach(k=>equipped[k]=false);equipped.jacket=true;equipped.blackpants=true;saveGear();enter('redsSummit',200,120);villageReturn={area:'schoolApproach',x:344,y:105}");const vr=run('JSON.stringify(villageReturn)');
assert.equal(run('scenes.bearclawInterior.w'),240);assert.equal(run('scenes.bearclawDeck.h'),176);
walkTo(93,99);run('move(0,-1,15)');finishTravel('bearclawInterior');
assert.equal(run('JSON.stringify(villageReturn)'),vr);
verifySaveReload('bearclawInterior');
walkTo(145,65);assert.equal(run('nearest()?.type'),'bearclawCounter');
run('talk(nearest())');assert.match(run('dialogue.join(" ")'),/Blake/);run('close()');
walkTo(90,153);run('move(0,1,20)');finishTravel('redsSummit');assert.equal(run('player.x'),93);assert.equal(run('player.y'),102);
walkTo(49,100);run('move(0,-1,15)');finishTravel('bearclawDeck');
verifySaveReload('bearclawDeck');
walkTo(120,89);assert.equal(run('nearest()?.type'),'bearclawView');
walkTo(120,154);run('move(0,1,20)');finishTravel('redsSummit');assert.equal(run('player.x'),49);assert.equal(run('player.y'),99);
walkTo(93,99);run('move(0,-1,15)');finishTravel('bearclawInterior');
walkTo(30,39);run('move(0,-1,16)');finishTravel('bearclawDeck');
run('move(1,0,12)');finishTravel('bearclawInterior');
assert.equal(run('player.x'),30);
walkTo(90,153);run('move(0,1,20)');finishTravel('redsSummit');
assert.equal(run('JSON.stringify(villageReturn)'),vr);
// A fallback interaction enters the same rooms. Invalid loaded positions recover to walkable point.
run("mountainCabin()");finishTravel('bearclawInterior');run('saveLocation()');
let invalid=JSON.parse(cache.get('sundance-v10-location'));invalid.x=3;invalid.y=4;cache.set('sundance-v10-location',JSON.stringify(invalid));
assert.equal(run('restoreLocation()'),true);assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('player.x'),90);
console.log('PASS Bearclaw directional north entrances, correct return doors, indoor/deck traversal, counter and view interactions, safe cross-connection, save/restore, invalid spawn recovery, map marker and preserved village return.');

// Build86 Bear Claw: revised summit map cluster and all four historical exits.
run("enter('redsSummit',200,120)");
assert.equal(run("mountainHub().paths.some(p=>p.join(',')==='11,1,15,5')"),false,'former lift square removed');
assert.equal(run("mountainHub().art.some(a=>/open_return|reds-summit-station/.test(a.file))"),false,'no drawn lift/summit plaque');
assert.equal(run("mountainHub().art.find(a=>a.file.endsWith('/map-board.png')).x"),176);
walkTo(203,70);assert.equal(run("nearest()?.type"),'board','map board accessible at old lift area');
walkTo(251,73);assert.equal(run("nearest()?.type"),'summitBench','bench beside map accessible');
for(let [route,goalX,goalY,dx,dy,name] of [['bishops-bowl',23,88,-1,0,'Bishop'],['amys-ridge',200,215,0,1,'Amy'],['bear-claw',345,72,1,0,'Bear Claw'],['wild-flower',345,168,1,0,'Wild Flower']]){
 run("enter('redsSummit',200,120)");
 walkTo(goalX,goalY);run('move('+dx+','+dy+',42)');
 assert.equal(run('screen'),'choice',route+' directional gate opens chooser');
 assert.match(run('dialogue.join(" ")'),new RegExp(name,'i'));
 assert.equal(run("responses[0].label"),'Start downhill');run('close()');
}
console.log('PASS revised Red’s upper map+bench, removal of lift square and all four historical directional trail gates.');
run("enter('bearclawInterior',145,65);coins=20;nachoRecord={best:0,height:0};food={};bearclawTalk();responses[1].action()");assert.equal(run('browseMode'),'bearclaw');assert.equal(run('browseList().length'),6);
const prices=JSON.parse(run('JSON.stringify(BEARCLAW_MENU.map(i=>[i.id,i.price]))'));assert.deepEqual(prices,[['nachos',6],['chili',5],['burrito',6],['beer',5],['hotcocoa',3],['deli_coffee',2]]);
run('browseIndex=1;confirmBrowse();responses[0].action()');assert.equal(run('coins'),15);assert.equal(run('food.chili'),1);assert.match(run("inventory().find(i=>i.id==='chili').name"),/Chili ×1/);
run('purchaseBearclaw(BEARCLAW_MENU[4])');assert.equal(run('coins'),12);assert.equal(run('food.hotcocoa'),1);assert.equal(run("inventory().filter(i=>i.id==='hotcocoa').length"),1);
run('browseIndex=0;confirmBearclaw(BEARCLAW_MENU[0]);responses[0].action()');assert.equal(run('screen'),'nacho');assert.equal(run('coins'),12);assert.equal(run('food.nachos'),undefined);
run("nachoSession.frame.contentWindow={postMessage:m=>nachoSession.lastMessage=m};handleNachoMessage({source:nachoSession.frame.contentWindow,origin:'',data:{type:'sundance-nacho-ready'}})");assert.equal(run('nachoSession.ready'),true);
run("handleNachoMessage({source:{},origin:'',data:{type:'sundance-nacho-score',session:nachoSession.session,round:1,caught:12,perfect:2,score:150,height:90,misses:3,streak:6}})");assert.equal(run('coins'),12);
run("handleNachoMessage({source:nachoSession.frame.contentWindow,origin:'',data:{type:'sundance-nacho-quit',session:nachoSession.session}})");assert.equal(run('nachoSession'),null);assert.equal(run('area'),'bearclawInterior');assert.equal(run('coins'),12);
run("purchaseBearclaw(BEARCLAW_MENU[0]);nachoSession.frame.contentWindow={postMessage:m=>nachoSession.lastMessage=m};handleNachoMessage({source:nachoSession.frame.contentWindow,origin:'',data:{type:'sundance-nacho-ready'}})");
run("globalThis.scoreNachos=(round,score)=>handleNachoMessage({source:nachoSession.frame.contentWindow,origin:'',data:{type:'sundance-nacho-score',session:nachoSession.session,round,caught:12,perfect:2,score,height:90,misses:3,streak:6}})");
run('scoreNachos(1,150)');assert.equal(run('coins'),13);assert.equal(run('food.nachos'),1);assert.equal(run('nachoRecord.best'),150);assert.equal(run('nachoSession.lastMessage.earned'),1);run('scoreNachos(1,150)');assert.equal(run('coins'),13);
run('scoreNachos(2,150)');assert.equal(run('coins'),13);assert.equal(run('food.nachos'),1);run('scoreNachos(3,155)');assert.equal(run('coins'),14);assert.equal(run('food.nachos'),1);
run('scoreNachos(4,4000)');assert.equal(run('coins'),14);assert.equal(run('nachoRecord.best'),155);
run("handleNachoMessage({source:nachoSession.frame.contentWindow,origin:'',data:{type:'sundance-nacho-quit',session:nachoSession.session}})");assert.equal(run('area'),'bearclawInterior');assert.equal(run('nachoSession'),null);const saved=JSON.parse(cache.get('sundance-v10-progress'));assert.equal(saved.coins,14);assert.equal(saved.nachoRecord.best,155);assert.equal(saved.food.nachos,1);
run('coins=0;bearclawTalk()');assert.match(run('dialogue[0]'),/Nachos again/);assert.equal(run('responses[0].label'),'Complimentary nachos');run('responses[0].action()');assert.equal(run('screen'),'nacho');assert.equal(run('coins'),0);run('leaveNachoOrder()');assert.equal(run('food.nachos'),1);assert.equal(run('purchaseBearclaw(BEARCLAW_MENU[1])'),false);assert.equal(run('nachoSession'),null);assert.equal(run('coins'),0);
console.log('PASS Bearclaw prices and food Bag; authenticated Nacho order, no charge before finish, once-only complimentary plate, strict new record rewards, cancel, refund guard, return to cabin, persisted save and free entry at zero coins');
// Brett's opening dialogue and explicit Deal gate are live.
run("enter('bearclawDeck',100,100);talk({type:'brett'})");
assert.match(run('dialogue[0]'),/^Hey, Diva!/);
run('select()');assert.equal(run('responses[0].label'),'Tell me the challenge.');
run('responses[0].action()');
assert.match(run('dialogue[0]'),/beer is on me/);run('select()');assert.match(run('dialogue[0]'),/queen/);run('select()');assert.match(run('dialogue[0]'),/owe me a beer/);run('select()');assert.match(run('dialogue[0]'),/one of my lessons/);assert.equal(run('responses[0].label'),'Deal. Accept challenge.');
assert.equal(run('downhillProgress.learned.includes("tamedog")'),false);
run('responses[1].action()');
assert.equal(run('screen'),'world');
console.log('PASS Brett revised greeting, optional explanation and beer/lesson stakes; no unlock before Deal');
