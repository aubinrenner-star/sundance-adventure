const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0,failProgress=false;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('simulated quota failure');cache.set(k,v)},removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

// Scene fixtures provide arrival positions only. Searches and handoff use movement
// and the game's selection / Bag UI; no quest flags or rewards are injected.
run("gotReady=true;saveFlag('sundance-v10-ready');equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();close()");
function approach(where, predicate) {
 const result=run(`(()=>{enter(${JSON.stringify(where)},128,185);close();
 const start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]);let end;
 for(let i=0;i<q.length&&!end;i++){const [x,y]=q[i];player.x=x;player.y=y;
 for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e&&(${predicate})){end=[x,y,f];break}}
 if(end)break;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let path=[],cur=end.slice(0,2);while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
 player.x=start[0];player.y=start[1];for(const [x,y] of path){const dx=x-player.x,dy=y-player.y;move(dx,dy,Math.hypot(dx,dy)/(isMountainHub()&&area!=='mandan'&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1));if(area!==${JSON.stringify(where)}||screen!=='world')return null}
 player.facing=end[2];const e=nearest();return {ok:!!e&&(${predicate}),steps:path.length};})()`);
 assert.ok(result?.ok,where+' reachable');return result.steps
}
function advance(){for(let i=0;i<80&&['dialog','choice'].includes(run('screen'));i++){if(run("screen==='choice'&&!dialogueMore()"))break;run('select()')}}
const keySpot="e.exploreId==='boneyard-west-4'";
let steps=approach('jakesLower',keySpot);run('select()');assert.ok(run("lostFindCount('found-car-keys')===1"));advance();run('close();select()');assert.equal(run("lostFindCount('found-car-keys')"),1);run('close()');
assert.equal(run('!!foundItems.lostKeysHeard'),false);
assert.equal(run('canReturnKeys()'),false);
assert.equal(run("itemMenuRows(inventory().find(i=>i.id==='found-car-keys')).includes('Give to Liftie')"),false);
assert.equal(run('returnCarKeys()'),false);assert.equal(run("lostFindCount('found-car-keys')"),1);
assert.equal(run('food.granola_bar||0'),0);
steps+=approach('flatheadUpper',"e.type==='summitLiftie'");run('select()');assert.ok(run('!!foundItems.lostKeysHeard'));advance();run('close();openBagAt(\'found-car-keys\')');
assert.ok(run("screen==='bag'"));run('select()');assert.ok(run("screen==='item'"));assert.ok(run("itemMenuRows(inventory().find(i=>i.id==='found-car-keys')).includes('Give to Liftie')"));
const giveAction="cursor=itemMenuRows(inventory().find(i=>i.id==='found-car-keys')).indexOf('Give to Liftie');select()";
failProgress=true;run(giveAction);failProgress=false;
assert.equal(run('!!foundItems.lostKeysReturned'),false);
assert.equal(run("lostFindCount('found-car-keys')"),1);
assert.equal(run('food.granola_bar||0'),0);
run("close();openBagAt('found-car-keys');select()");assert.equal(run('screen'),'item');
run(giveAction);
assert.ok(run("!!foundItems.lostKeysReturned&&food.granola_bar===1&&lostFindCount('found-car-keys')===0"));
advance();run('close();saveProgress()');
const saved=JSON.parse(cache.get('sundance-v10-progress'));assert.ok(saved.foundItems.lostKeysReturned);
assert.equal(run('returnCarKeys()'),false);assert.equal(run('food.granola_bar'),1);
console.log('PASS early discovery, wrong-context refusal, repeat search, liftie hint, failed-save rollback, Bag handoff, one reward, saved completion; '+steps+' collision-safe movement steps (scene arrivals staged)');
run('saveLocation()');
const reloaded=vm.createContext({document,localStorage:ctx.localStorage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,reloaded);
assert.equal(vm.runInContext('resumeGame()',reloaded),true);
assert.equal(vm.runInContext('!!foundItems.lostKeysReturned&&food.granola_bar===1',reloaded),true);
assert.equal(vm.runInContext('returnCarKeys()',reloaded),false);
assert.equal(vm.runInContext('food.granola_bar',reloaded),1);
console.log('PASS fresh host reload preserves key return and single reward');
