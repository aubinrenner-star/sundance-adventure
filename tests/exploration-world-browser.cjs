// Phone-sized Chromium: enter actual areas, walk using the real movement/collision
// code and press A. Area entry is test setup; no claim of a continuous mountain tour.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');
if(!process.env.CHROMIUM_PATH&&!fs.existsSync(chromium.executablePath())){console.log('SKIP: Chromium browser binary unavailable; use CHROMIUM_PATH on a browser-enabled executor');process.exit(0)}
const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(f=>server.listen(0,f));const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});try{
const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:'+server.address().port+'/index.html?build=236&call=1');await p.waitForTimeout(1000);
const run=s=>p.evaluate(s);
await run("if(titleSplash)openTitleMenu();if(screen==='title')newGameFromMenu(true);gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.bindings=true;saveGear();close();saveProgress()");
const defs=await run('explorationSpots.map(d=>({id:d.id,area:d.area,loot:d.loot,unique:d.unique}))');assert.equal(defs.length,30);
const visits=[];
async function approach(d){return p.evaluate(({id,area:where})=>{
 close();enter(where,Math.round(scenes[where].w/2),scenes[where].h-22);close();
 const room=scenes[where],target=room.entities.find(e=>e.exploreId===id);if(!target)return {error:'missing target'};
 // Pick the nearest legal spawn to the regular center-bottom arrival point.
 let start;for(let r=0;r<room.w+room.h&&!start;r+=2){for(const dx of [-r,0,r]){for(const dy of [-r,0,r]){let x=Math.round(room.w/2)+dx,y=room.h-22+dy;if(valid(x,y)){start=[x,y];break}}if(start)break}}
 if(!start)return {error:'no safe entry'};
 player.x=start[0];player.y=start[1];player.facing='u';
 const queue=[start],seen=new Map([[start.join(','),null]]);let end=null;
 // Use exact collision and normal nearest-entity priority, including all companions.
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(Math.hypot(x-target.x,y-target.y)<=30){player.x=x;player.y=y;for(const facing of ['u','d','l','r']){player.facing=facing;if(nearest()?.exploreId===id){end=[x,y,facing];break}}if(end)break}
  for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&a>=9&&a<room.w-9&&b>=18&&b<room.h-5&&valid(a,b)){seen.set(k,[x,y]);queue.push([a,b])}}}
 player.x=start[0];player.y=start[1];player.facing='u';if(!end)return {error:'unreachable',target,start,points:queue.length};
 let path=[],cur=end.slice(0,2);while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
 for(const [x,y] of path){const dx=x-player.x,dy=y-player.y;if(Math.hypot(dx,dy)<.01)continue;move(dx,dy,Math.hypot(dx,dy)/(isMountainHub()&&area!=='mandan'&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1));if(area!==where)return {error:'unexpected area transition',pathLength:path.length,actual:area}}
 player.facing=end[2];return {id:nearest()?.exploreId,pathLength:path.length,where:area,player:[player.x,player.y],expected:end};
 },d)}
for(const d of defs){
 const pathinfo=await approach(d);assert.equal(pathinfo.id,d.id,JSON.stringify({d,...pathinfo}));assert.equal(pathinfo.where,d.area);const before=await run("JSON.stringify({coins,sun:sunTotal(),found:foundItems})");await p.evaluate(()=>{setHeld('explore-test','a');release('explore-test')});await p.waitForTimeout(45);assert.ok(['dialog','choice'].includes(await run('screen')),d.id+' did not open dialogue');const first=await run('dialogue.slice()');const id=d.loot||d.unique;
 if(id){assert.ok(await run('!!foundItems['+JSON.stringify('spot-explore-'+d.id)+']'));assert.ok(await run('inventory().some(i=>i.id==='+JSON.stringify(id)+')'));const count=await run('foundItems['+JSON.stringify(id)+']');await run('close()');await p.evaluate(()=>{setHeld('explore-test','a');release('explore-test')});assert.equal(await run('foundItems['+JSON.stringify(id)+']'),count,'duplicate reward '+d.id)}
 const b=JSON.parse(before);assert.equal(await run('coins'),b.coins);assert.equal(await run('sunTotal()'),b.sun);visits.push({id:d.id,area:d.area,path:pathinfo.pathLength,first});await run('close()');
}
assert.ok(await run("inventory().some(i=>i.id==='vintage-lift-ticket'&&i.desc.includes('Jake’s upper'))"));assert.equal(await run("sellOffer(inventory().find(i=>i.id==='vintage-lift-ticket'))"),null);
// A failed save cannot consume the find or award the item.
const d=defs.find(x=>x.id==='flathead-snack');await approach(d);await run("delete foundItems['spot-explore-flathead-snack'];delete foundItems['found-granola-snack-bar'];saveWritesPaused=true");
await p.evaluate(()=>{setHeld('explore-test','a');release('explore-test')});assert.equal(await run("!!foundItems['spot-explore-flathead-snack']"),false);assert.equal(await run("!!foundItems['found-granola-snack-bar']"),false);await run('saveWritesPaused=false;close()');
await p.evaluate(()=>{setHeld('explore-test','a');release('explore-test')});assert.ok(await run("!!foundItems['spot-explore-flathead-snack']"));await run('close();saveProgress()');
await p.reload();await p.waitForTimeout(850);for(const d of defs.filter(x=>x.loot||x.unique))assert.ok(await run('!!foundItems['+JSON.stringify('spot-explore-'+d.id)+']'),d.id+' persistence');
assert.deepEqual(errors,[]);console.log('PASS iPhone-sized Chromium: '+visits.length+' actual world interactions, '+visits.reduce((s,v)=>s+v.path,0)+' movement steps, all first/repeat rewards and Bag, failure rollback, reloaded saves, unchanged coins/Sun Dollars, no browser errors.');
console.log(JSON.stringify(visits.map(({id,area,path})=>({id,area,path}))));
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
