const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

run("gotReady=true;saveFlag('sundance-v10-ready');bookState=2;kidsCheck=1;coins=10;equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();enter('schoolApproach',344,105)");
assert.equal(run("entities.some(e=>e.type==='ollie-kid')"),false,'Ollie no longer waits at Ray’s base');
function approach(type){
 const path=run(`(()=>{let target=entities.find(e=>e.type==="${type}");let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.hypot(x-target.x,y-target.y)<=13){end=[x,y];break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);
 assert.ok(path,'reachable '+type);
 for(let [x,y] of path){run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))')}
 assert.equal(run('nearest()?.type'),type,'actual A target');
}
assert.equal(run("entities.some(e=>e.type==='handleTowGate')"),false);run("enter('schoolApproach',400,200);move(1,0,16)");assert.equal(run('area'),'handleTow');assert.equal(run('valid(player.x,player.y)'),true);
assert.equal(run('scenes.handleTow.entities.some(e=>e.type==="ollie-kid")'),true);
approach('ollie-kid');run('select()');assert.equal(run('ollieChecked'),true);assert.equal(run('coins'),10);
run('close()');assert.equal(run("entities.some(e=>e.type==='handleTowLift')"),false,'obsolete sign removed');assert.equal(run('valid(45,212)'),true,'old sign footprint walkable');approach('handleTowLifty');run('select()');assert.match(run('dialogue.join(" ")'),/Grab a handle/);while(run('screen')==='dialogue')run('select()');assert.equal(run('responses[0].label'),'Ride the tow');run('responses[0].action()');
assert.equal(run('handleTowPhase'),'tow');assert.equal(run('validPass()'),false,'free historic tow requires no pass');
for(let i=0;i<180;i++)frame();assert.equal(run('area'),'handleTow');assert.ok(run('player.y')<90);
let at=JSON.parse(cache.get('sundance-v10-location'));assert.equal(at.area,'handleTow');assert.equal(at.y,216,'reload mid-tow safely returns to base');
for(let i=0;i<50;i++)frame();assert.equal(run('handleTowPhase'),'');assert.equal(run('screen'),'choice');assert.equal(run('responses[0].label'),'Ride down');
run('select()');assert.equal(run('handleTowPhase'),'run');
const pace=keys=>{run("clear();player.y=65;handleTowSpeed=35;");for(const k of keys)run(`setHeld('${k}','${k}')`);for(let i=0;i<30;i++)frame();let speed=run('handleTowSpeed');assert.equal(run('screen'),'world');run('clear()');return speed};const ordinary=pace([]),boost=pace(['b']),brake=pace(['u']),both=pace(['b','u']);assert.ok(boost>ordinary+10,'B boosts practice descent');assert.ok(Math.abs(brake-both)<.01,'brake wins over B');run('player.y=53');
let before=run('player.x');run('setHeld("left","l")');for(let i=0;i<8;i++)frame();run('release("left")');assert.ok(run('player.x')<before);
run('setHeld("menu","m")');let y=run('player.y');for(let i=0;i<30;i++)frame();assert.equal(run('player.y'),y);run('release("menu");select()');
for(let i=0;i<500&&run('handleTowPhase');i++)frame();assert.equal(run('handleTowPhase'),'');assert.equal(run('player.y'),216);assert.equal(run('coins'),10);assert.equal(run('lessonCount'),0);
run('saveLocation()');assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'handleTow');run('enter("ticketApproach",64,350);');cache.set('sundance-v10-location',JSON.stringify({area:'handleTow',x:96,y:216,villageReturn:{area:'ticketApproach',x:64,y:350}}));assert.equal(run('restoreLocation()'),true);assert.equal(run('area'),'handleTow');
run('move(0,1,34)');assert.equal(run('area'),'handleTow');run('player.x=20;player.y=239;move(-1,0,30)');assert.equal(run('area'),'schoolApproach');assert.equal(run('player.x'),392);assert.equal(run('valid(player.x,player.y)'),true);
console.log('PASS reachable village Handle Tow fork, Ollie check-in, free timed surface lift, playable practice steering, pause, no payout, safe save/reload and exit');
