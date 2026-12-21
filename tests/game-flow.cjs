const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){return {style:{},classList:{add:noop,remove:noop},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:elem(),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}
for(let [key,x,y,axis,sign] of [['u',60,15,'y',-1],['d',60,105,'y',1],['l',15,60,'x',-1],['r',105,60,'x',1]]){
 run('close();player.x=208;player.y=90;clear()');
 let start=run('player.'+axis);nav.onpointerdown(event(x,y));let tapped=run('player.'+axis);assert.equal(Math.sign(tapped-start),sign,key+' tap');
 nav.onpointerup(event(x,y));let stopped=run('player.'+axis);for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),stopped,key+' tap release');
 nav.onpointerdown(event(x,y));let heldStart=run('player.'+axis);for(let i=0;i<8;i++)frame();let heldEnd=run('player.'+axis);assert.equal(Math.sign(heldEnd-heldStart),sign,key+' hold');assert.ok(Math.abs(heldEnd-heldStart)>5,key+' hold distance');
 nav.onpointerup(event(x,y));for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),heldEnd,key+' hold release');
}
run('close();player.x=208;player.y=90');nav.onpointerdown(event(105,60));frame();nav.onpointercancel(event(105,60));let pos=run('player.x');frame();assert.equal(run('player.x'),pos);
assert.equal(run('inventory().length'),4);
assert.equal(run('knownQuests().length'),0);
run("talk(entities.find(e=>e.type==='npc'));cursor=2;select()");assert.equal(run('screen'),'world');assert.equal(run('knownQuests().length'),0);
run("talk(entities.find(e=>e.type==='npc'));cursor=1;select();cursor=0;select()");assert.equal(run('dialogue[0]'),'I admire your commitment.');assert.equal(run('knownQuests().length'),0);
run("cursor=0;select()");assert.equal(run('knownQuests().length'),1);assert.equal(run('lesson.giver'),'Ski School Instructor');
run("screen='quests';cursor=0;select()");assert.equal(run('screen'),'questDetail');run('back()');assert.equal(run('screen'),'quests');assert.equal(run('cursor'),0);
run("talk(entities.find(e=>e.type==='board'));cursor=1;select()");assert.equal(run('inventory().length'),4);
run("talk(entities.find(e=>e.type==='board'));cursor=0;select()");assert.equal(run('inventory().length'),5);
run("talk(entities.find(e=>e.type==='board'));select()");assert.equal(run('inventory().length'),5);assert.equal(run('screen'),'world');
run("screen='bag';cursor=4;select()");assert.equal(run('screen'),'map');run('back()');assert.equal(run('cursor'),4);
for(let i=0;i<3;i++){run("screen='bag';cursor="+i+";select();select()");assert.equal(run('equipped[inventory()[selected].id]'),false);run('select()');assert.equal(run('equipped[inventory()[selected].id]'),true)}
console.log('PASS: simulated touch tap/hold/release all 4 directions, cancellation, optional dialogue, learned-only quests and return cursor, brochure gating/duplicates, portable map, equipment toggles');
