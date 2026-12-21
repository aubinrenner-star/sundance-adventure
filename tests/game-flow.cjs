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
 run('close();player.x=190;player.y=220;clear()');
 let start=run('player.'+axis);nav.onpointerdown(event(x,y));let tapped=run('player.'+axis);assert.equal(Math.sign(tapped-start),sign,key+' tap');
 nav.onpointerup(event(x,y));let stopped=run('player.'+axis);for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),stopped,key+' tap release');
 nav.onpointerdown(event(x,y));let heldStart=run('player.'+axis);for(let i=0;i<8;i++)frame();let heldEnd=run('player.'+axis);assert.equal(Math.sign(heldEnd-heldStart),sign,key+' hold');assert.ok(Math.abs(heldEnd-heldStart)>5,key+' hold distance');
 nav.onpointerup(event(x,y));for(let i=0;i<4;i++)frame();assert.equal(run('player.'+axis),heldEnd,key+' hold release');
}
run('close();player.x=190;player.y=220');nav.onpointerdown(event(105,60));frame();nav.onpointercancel(event(105,60));let pos=run('player.x');frame();assert.equal(run('player.x'),pos);

// Walk using collision-aware BFS, then interact via the same select() as A.
function walkTo(type){
 const target=run('entities.find(e=>e.type==='+JSON.stringify(type)+')');assert.ok(target,type);
 const path=run(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i],e=nearestAt(x,y);if(e&&e.type===${JSON.stringify(type)}){end=[x,y];break}
 for(let [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse();
 function nearestAt(x,y){return entities.map(e=>({e,d:Math.hypot(e.x-x,e.y-y)})).filter(o=>o.d<=21).sort((a,b)=>a.d-b.d)[0]?.e}})()`);
 assert.ok(path,'reachable '+type+' in '+run('area'));
 for(let [x,y] of path)run('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))');
 assert.equal(run('nearest()?.type'),type);run('select()');
}
run("enter('village',232,196)");assert.equal(run('inventory().length'),5);assert.equal(run('knownQuests().length'),0);
walkTo('ticket');assert.equal(run('hasPass'),true);assert.equal(run('fontTrial'),true);assert.equal(run('knownQuests().length'),1);run('select()');
walkTo('cafe');assert.equal(run('area'),'cafe');walkTo('stairs');assert.equal(run('area'),'rentals');walkTo('rentalStaff');assert.equal(run('screen'),'dialog');run('close()');walkTo('exit');assert.equal(run('area'),'cafe');walkTo('exit');assert.equal(run('area'),'village');
walkTo('board');run('cursor=1;select()');assert.equal(run('hasBrochure'),false);walkTo('board');run('select();close()');assert.equal(run('hasBrochure'),true);walkTo('board');run('select()');assert.equal(run('inventory().filter(x=>x.id==="map").length'),1);
walkTo('gift');assert.equal(run('area'),'gift');walkTo('shop');run('close()');walkTo('exit');
walkTo('direction');assert.equal(run('fontTrial'),true);run('close()');
walkTo('practice');run('cursor=1;select()');assert.equal(run('area'),'village');
walkTo('lift');run('cursor=1;select()');assert.equal(run('area'),'village');
run("screen='bag';cursor=1;select();select();back();back();close()");assert.equal(run('equipped.bindings'),false);
walkTo('lift');assert.match(run('dialogue.join(" ")'),/bindings/);run('close()');walkTo('practice');assert.match(run('dialogue.join(" ")'),/bindings/);run('close()');
run("screen='bag';cursor=1;select();select();back();back();close()");assert.equal(run('equipped.bindings'),true);
walkTo('practice');run('select();close()');assert.equal(run('area'),'run');walkTo('finish');assert.match(run('dialogue[0]'),/Practice lap complete/);run('close()');
walkTo('yurt');walkTo('npc');run('select();select()');assert.match(run('dialogue.join(" ")'),/Red pants/);run('close()');
walkTo('locker');run('select()');assert.equal(run('equipped.pants'),true);
walkTo('npc');run('select();select();close()');assert.equal(run('rideMode'),'lesson');walkTo('finish');assert.equal(run('lessonDone'),true);run('close()');
walkTo('lift');run('select();close()');assert.equal(run('rideMode'),'ray');walkTo('finish');run('close()');
run("screen='quests';cursor=0;select()");assert.equal(run('screen'),'questDetail');run('back()');assert.equal(run('cursor'),0);
console.log('PASS: touch tap/hold/release all four directions; collision-aware paths to ticket, café, rentals, gift shop, sign, map, practice, yurt, locker and Ray’s lift; pass and map gating, equipment refusal/re-equip, practice and lesson routes, quest detail return.');
