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

run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;saveGear();close();saveProgress()");
const defs=run('explorationSpots.map(d=>({id:d.id,area:d.area,loot:d.loot,unique:d.unique}))');assert.equal(defs.length,30);
const approach=d=>run('('+String(({id,area:where})=>{
 close();enter(where,Math.round(scenes[where].w/2),scenes[where].h-22);close();
 const room=scenes[where],target=room.entities.find(e=>e.exploreId===id);if(!target)return {error:'missing target'};
 // Pick the nearest legal spawn to the regular center-bottom arrival point.
 let start;for(let r=0;r<room.w+room.h&&!start;r+=2){for(const dx of [-r,0,r]){for(const dy of [-r,0,r]){let x=Math.round(room.w/2)+dx,y=room.h-22+dy;if(valid(x,y)){start=[x,y];break}}if(start)break}}
 if(!start)return {error:'no safe entry'};
 player.x=start[0];player.y=start[1];player.facing='u';
 const queue=[start],seen=new Map([[start.join(','),null]]);let end=null;
 // Use exact collision and normal nearest-entity priority, including all companions.
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(Math.hypot(x-target.x,y-target.y)<=30){player.x=x;player.y=y;for(const facing of ['u','d','l','r']){player.facing=facing;if(nearest()?.exploreId===id){end=[x,y,facing];break}}if(end)break}
  for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&a>=9&&a<room.w-9&&b>=18&&b<room.h-5&&valid(a,b)&&valid(a-.03,b-.03)&&valid(a+.03,b+.03)){seen.set(k,[x,y]);queue.push([a,b])}}}
 player.x=start[0];player.y=start[1];player.facing='u';if(!end)return {error:'unreachable',target,start,points:queue.length};
 let path=[],cur=end.slice(0,2);while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
 for(const [x,y] of path){for(let attempt=0;attempt<15;attempt++){const dx=x-player.x,dy=y-player.y;if(Math.hypot(dx,dy)<.01)break;move(dx,dy,Math.hypot(dx,dy)/(isMountainHub()&&area!=='mandan'&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1));if(area!==where)return {error:'unexpected area transition',pathLength:path.length,actual:area}}if(Math.hypot(x-player.x,y-player.y)>.02)return {error:'movement did not converge',x,y,player:[player.x,player.y]}}
 player.facing=end[2];return {id:nearest()?.exploreId,pathLength:path.length,where:area,player:[player.x,player.y],expected:end};

})+')('+JSON.stringify(d)+')');

const visits=[];
for(const d of defs){
 const pathinfo=approach(d);assert.equal(pathinfo.id,d.id,JSON.stringify({d,...pathinfo}));assert.equal(pathinfo.where,d.area);
 const before=JSON.parse(run("JSON.stringify({coins,sun:sunTotal()})"));
 run("select()");assert.ok(['dialog','choice'].includes(run('screen')),d.id+' did not open dialogue');const id=d.loot||d.unique;
 if(id){assert.ok(run('!!foundItems['+JSON.stringify('spot-explore-'+d.id)+']'));assert.ok(run('inventory().some(i=>i.id==='+JSON.stringify(id)+')'));let count=run('foundItems['+JSON.stringify(id)+']');run('close();select()');assert.equal(run('foundItems['+JSON.stringify(id)+']'),count,'duplicate reward '+d.id)}
 assert.equal(run('coins'),before.coins);assert.equal(run('sunTotal()'),before.sun);visits.push({id:d.id,area:d.area,path:pathinfo.pathLength});run('close()')
}
assert.ok(run("inventory().some(i=>i.id==='vintage-lift-ticket'&&i.desc.includes('smudged'))"));assert.equal(run("sellOffer(inventory().find(i=>i.id==='vintage-lift-ticket'))"),null);
const d=defs.find(x=>x.id==='flathead-snack');assert.equal(approach(d).id,d.id);run("delete foundItems['spot-explore-flathead-snack'];delete foundItems['found-granola-snack-bar'];saveWritesPaused=true;select()");assert.equal(run("!!foundItems['spot-explore-flathead-snack']"),false);assert.equal(run("!!foundItems['found-granola-snack-bar']"),false);run('saveWritesPaused=false;close();select()');assert.ok(run("!!foundItems['spot-explore-flathead-snack']"));run('close();saveProgress()');
const progress=JSON.parse(cache.get('sundance-v10-progress'));for(const d of defs.filter(x=>x.loot||x.unique))assert.ok(progress.foundItems['spot-explore-'+d.id],d.id+' persistence');
const reloadCtx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});vm.runInContext(source,reloadCtx);for(const d of defs.filter(x=>x.loot||x.unique))assert.ok(vm.runInContext('!!foundItems['+JSON.stringify('spot-explore-'+d.id)+']',reloadCtx),d.id+' reloaded state');
console.log('PASS actual movement/select: '+visits.length+' exploration interactions, '+visits.reduce((s,v)=>s+v.path,0)+' movement steps; one-time reward, Bag, sell protection, saved flags, rollback, no money changes.');console.log(JSON.stringify(visits));
