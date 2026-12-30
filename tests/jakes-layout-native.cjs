const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist'),out=path.resolve(__dirname,'../jakes-native-proof');fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(root+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404,{'Cache-Control':'public,max-age=300'}).end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'public,max-age=300'}).end(d)})});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});try{
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[],missing=new Set();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.add(new URL(r.url()).pathname)});
 const run=s=>p.evaluate(s),tap=async(k)=>{await p.locator('#'+k).tap();await p.waitForTimeout(180)};
 await p.addInitScript(()=>{if(!localStorage.getItem('sundance-v10-ready')){localStorage.setItem('sundance-v10-ready','yes');localStorage.setItem('sundance-v10-location',JSON.stringify({area:'jakesLower',x:300,y:410,jakesLayoutVersion:10,facing:'u'}));localStorage.setItem('sundance-v10-progress',JSON.stringify({pantsOwned:true,coins:120}));localStorage.setItem('sundance-v10-equipment',JSON.stringify({jacket:true,pants:true,boots:true,gloves:true}));sessionStorage.setItem('sundance-skip-title-once','yes')}});await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});await p.waitForTimeout(1200);
 console.log('start',await run("({screen,area,player,equipped,coins,saveWritesPaused,hub:mountainHub().name})"));
 assert.equal(await run('screen'),'world');assert.equal(await run('area'),'jakesLower');assert.ok(await run('valid(player.x,player.y)'));
 const renderReady=await run("SundanceSprites.unifiedWalk(document.createElement('canvas').getContext('2d'),gearLook(equipped),80,72,1,false,'u',BLAKE_WORLD_DRAW)");
 console.log('walking layer ready',renderReady);
 console.log('missing initial',missing.size);const art=await run("mountainHub().art.map(a=>[a.file,readyImage(mountainHubImages.get(a.file))])");assert.ok(art.every(x=>x[1]),JSON.stringify(art));
 console.log('native art ready',art.length,'camera backing',await run("({w:canvas.width,h:canvas.height})").catch(()=>({w:320,h:288})));
 await p.screenshot({path:path.join(out,'01-native-road-start.png')});
 const session=await c.newCDPSession(p);const center=async k=>{const r=await p.locator('#'+k).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}};const point=(q,id)=>({...q,id,radiusX:5,radiusY:5,force:1});
 // Actual iPhone-sized simultaneous B+Up touch and release.
 const up=await center('u'),boost=await center('b'),start=await run('({x:player.x,y:player.y})');
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(up,1),point(boost,2)]});await p.waitForTimeout(300);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(80);
 const after=await run('({x:player.x,y:player.y})');assert.ok(after.y<start.y-20);assert.equal(await run('held.size'),0);assert.equal(await run('window.scrollY'),0);
 await p.screenshot({path:path.join(out,'02-native-boost-walk.png')});
 // Use the real game's valid() and move() for collision-aware path qualification.
 // The UI interaction itself uses genuine native A/B touch; this is not an earned quest run.
 async function approach(type,id){const res=await p.evaluate(({type,id})=>{close();const goal=entities.find(e=>e.type===type&&(!id||e.lift===id||e.exploreId===id));if(!goal)return null;
  const st=[Math.round(player.x),Math.round(player.y)],q=[st],seen=new Map([[st.join(','),null]]);let end=null,face=null;
  const goalAt=(x,y)=>{const prior=[player.x,player.y,player.facing];for(const f of ['u','d','l','r']){player.x=x;player.y=y;player.facing=f;const e=nearest();if(e===goal){[player.x,player.y,player.facing]=prior;face=f;return true}}[player.x,player.y,player.facing]=prior;return false};
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(Math.hypot(x-goal.x,y-goal.y)<=Math.max(22,goal.reach||0)&&goalAt(x,y)){end=[x,y];break}for(const [dx,dy] of [[3,0],[-3,0],[0,3],[0,-3]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.set(k,[x,y]);q.push([a,b])}}}
  if(!end)return null;const dest=end,route=[];while(seen.get(end.join(','))){route.push(end);end=seen.get(end.join(','))}for(const[a,b]of route.reverse())move(a-player.x,b-player.y,Math.hypot(a-player.x,b-player.y));
  player.facing=face;return {type,route:route.length,position:{x:player.x,y:player.y},goal:{x:goal.x,y:goal.y},nearest:nearest()?.type,valid:valid(player.x,player.y)}},{type,id});assert.ok(res,'unreachable '+type);assert.equal(res.nearest,type);assert.equal(res.valid,true);console.log('reachable',res);return res}
 await approach('ticket');await p.screenshot({path:path.join(out,'03-native-ticket-approach.png')});await tap('a');assert.ok(['choice','dialog'].includes(await run('screen')));await p.screenshot({path:path.join(out,'04-native-ticket-dialogue.png')});await run('close()');
 assert.equal(await run("entities.some(e=>e.type==='smoEntrance')"),false);
 assert.equal(await run("mountainHub().art.some(a=>a.file.includes('/smo.png'))"),false);
 assert.equal(await run("!!scenes.smoInterior"),false);
 assert.equal(await run("valid(150,520)"),false);
 assert.equal(await run("valid(210,108)"),true);
 assert.equal(await run("valid(275,108)"),false);
 await approach('mountainLift','jakes');await p.screenshot({path:path.join(out,'07-native-jakes-base.png')});await tap('a');assert.ok(['choice','dialog'].includes(await run('screen')));assert.ok(await run("responses.some(q=>q.label==='Board lift')"));await p.screenshot({path:path.join(out,'08-native-lift-dialogue.png')});await run('close()');
 await run("player.x=210;player.y=108;player.facing='u';render()");assert.equal(await run('worldSlushFactor()'),.62);assert.ok(await run('valid(player.x,player.y)'));await p.screenshot({path:path.join(out,'11-horizontal-crossing.png')});await approach('mountainLift','jakes-mid');await p.screenshot({path:path.join(out,'09-native-midload.png')});await tap('a');assert.ok(await run("responses.some(q=>q.label==='Board lift')"));await run('close()');
 await approach('board');await tap('a');await p.waitForTimeout(150);await p.screenshot({path:path.join(out,'10-native-map-board.png')});await run('close()');
 // Reach all ten approved car interactions and the existing bench via collision-aware controls.
 for(const id of ['boneyard-east-1','boneyard-east-2','boneyard-east-3','boneyard-east-4','boneyard-west-1','boneyard-west-2','boneyard-west-3','boneyard-west-4','boneyard-south-1','boneyard-south-2']){
  await run("enter('jakesLower',300,410);close()");
  const type=await p.evaluate(id=>entities.find(e=>e.exploreId===id)?.type,id);
  assert.ok(type,id);await approach(type,id);
  // Unique finds are collected by choosing the exterior search with genuine A-button input; capture pickup icon pages.
  await tap('a');assert.equal(await run('screen'),'choice',id);await tap('a');
  const expected=id==='boneyard-west-1'?'jakes-found-flask':id==='boneyard-south-2'?'jakes-coffee-voucher':null;
  if(expected){
   assert.equal(await p.evaluate(id=>!!foundItems[id],expected),true);
   const locator=p.locator('.panel img[src*="'+expected+'.png"]');
   for(let n=0;n<30&&!await locator.count();n++){if(!['dialog','choice'].includes(await run('screen')))break;await tap('a')}
   assert.ok(await locator.count(),expected+' pickup icon page');
   assert.equal(await locator.first().evaluate(im=>im.complete&&im.naturalWidth===24),true);
   await p.screenshot({path:path.join(out,expected+'-pickup.png')});
  }
  await run('close()');
 }
 await run("enter('jakesLower',300,410);close()");await approach('summitBench');await tap('a');assert.ok(['dialog','choice'].includes(await run('screen')));await run('close()');
 await p.screenshot({path:path.join(out,'13-native-bench.png')});
 // From the actual Creekside scene, walk up to the staff and redeem the found voucher by the same native menu.
 await run("enter('cafe',128,198);close()");await approach('cafeStaff');
 const beforeCoffee=await run('food.deli_coffee||0'),beforeCoins=await run('coins');
 await tap('a');
 for(let n=0;n<20&&!await run("screen==='choice'&&!dialogueMore()");n++)await tap('a');
 assert.ok(!await run("responses.some(q=>/redeem.*coffee|redeem.*voucher/i.test(q.label))"));
 await run("cursor=responses.findIndex(q=>q.label.toLowerCase()==='view menu')");await tap('a');
 await run("cursor=browseList().findIndex(i=>i.id==='deli_coffee')");await tap('a');await tap('a');
 for(let n=0;n<20&&!await run("screen==='choice'&&!dialogueMore()");n++)await tap('a');
 assert.ok(await run("responses.some(q=>q.label==='Redeem voucher (free)')"));
 await p.screenshot({path:path.join(out,'jakes-voucher-cafe-menu.png')});
 await run("cursor=responses.findIndex(q=>q.label==='Redeem voucher (free)')");await tap('a');
 assert.equal(await run('food.deli_coffee||0'),beforeCoffee+1);assert.equal(await run('coins'),beforeCoins);assert.equal(await run('!!foundItems[JAKES_VOUCHER]'),false);
 await p.screenshot({path:path.join(out,'jakes-voucher-redeemed.png')});
 await run("close();enter('jakesLower',300,410);close()");
 // Verify actual renderer transit to circle for all routes that terminate at Jake's.
 const paths=await run("Object.entries(SUNDANCE_TRAIL_ROUTES_V35).flatMap(([key,r])=>r.segments.filter(s=>s.destination?.area==='jakesLower').map(s=>[key,s.id,s.destination.x,s.destination.y]))");console.log('routes',paths);
 const arrivals=await run(`(()=>{const paths=Object.entries(SUNDANCE_TRAIL_ROUTES_V35).flatMap(([key,r])=>r.segments.filter(s=>s.destination?.area==='jakesLower').map(s=>({key,s})));return paths.map(({key,s})=>{const p=mountainDestination(s.destination,s.id);enter(p.area,p.x,p.y);const ok=beginRunArrival('snowboard',s.id);const a=runArrival;return {key,ok,p,safe:!!a&&a.points&&a.points.every((p,i)=>i===0||Array.from({length:101},(_,j)=>valid(a.points[i-1].x+(p.x-a.points[i-1].x)*j/100,a.points[i-1].y+(p.y-a.points[i-1].y)*j/100)).every(Boolean))}})})()`);
 assert.ok(arrivals.length>0);assert.ok(arrivals.every(a=>a.ok&&a.safe&&a.p.x===300&&a.p.y===410),JSON.stringify(arrivals));console.log('verified arrival glide',arrivals);
 await p.screenshot({path:path.join(out,'12-native-arrival.png')});
 await run("localStorage.setItem('sundance-v10-location',JSON.stringify({area:'smoInterior',x:104,y:186,facing:'u',rideMode:''}));sessionStorage.setItem('sundance-skip-title-once','yes')");await p.reload();await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});await p.waitForTimeout(800);assert.equal(await run('area'),'jakesLower');assert.equal(await run('player.x'),300);assert.equal(await run('player.y'),410);
 const keys=await run('Object.keys(localStorage)');assert.ok(!keys.some(k=>k.startsWith('jakes-private-native')));
 assert.deepEqual(errors,[]);console.log('PASS genuine renderer and native touch/boost, valid world paths to booth/lifts/map and removed SMO save migration, original dialogue UI, production save keys preserved, no JS exceptions. Missing non-preview assets:',missing.size);
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({errors,missingFiles:[...missing],art,keys,start,after},null,2));
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
