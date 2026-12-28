const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'../dist');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(f=>server.listen(0,f));const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});try{
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const run=s=>p.evaluate(s),tap=async(k)=>{await p.locator('#'+k).tap();await p.waitForTimeout(130)};
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction('gameFontsReady');
 console.log('initial',await run('screen'));
 if(await run('screen')==='title'){if(await run('titleSplash'))await tap('a');await run("cursor=titleItems().indexOf('New Game')");await tap('a')}
 assert.equal(await run('screen'),'dress');await tap('b');await p.waitForFunction("screen==='world'&&!roomPending()");
 assert.equal(await run('area'),'ticketApproach');assert.equal(await run('nearest()?.id'),'car1');await p.screenshot({path:'/tmp/parking-mobile-start.png'});
 // Native A opens van, B returns; real D-pad tap and multitouch drag.
 await tap('a');assert.ok(await run("responses.some(q=>q.label==='Get Ready')"));await tap('a');assert.equal(await run('screen'),'dress');await tap('b');
 await tap('a');await tap('d');await tap('a');await p.waitForTimeout(350);await tap('a');await p.waitForTimeout(180);
 if(!await run('foundItems.book'))await tap('a');assert.ok(await run('foundItems.book'));await run('close()');
 const session=await c.newCDPSession(p),cent=async(k)=>{const r=await p.locator('#'+k).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}};
 const bxy=await cent('b'),lxy=await cent('l'),uxy=await cent('u'),point=(a,id)=>({...a,id,radiusX:6,radiusY:6,force:1});
 const pos=await run('({x:player.x,y:player.y})');
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(bxy,1)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(bxy,1),point(lxy,2)]});await p.waitForTimeout(260);
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(bxy,1),point(uxy,2)]});await p.waitForTimeout(170);
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.ok(await run('player.x')<pos.x-15);assert.ok(await run('player.y')<pos.y-8);assert.equal(await run('held.size'),0);assert.equal(await run('window.scrollY'),0);
 // Navigate via collision-aware routes in the actual engine, and invoke UI with native touch A/B.
 async function walk(x,y){const result=await p.evaluate(({x,y})=>{close();const st=[Math.round(player.x),Math.round(player.y)],q=[st],seen=new Map([[st.join(','),null]]);let end;
 for(let i=0;i<q.length;i++){const [a,b]=q[i];if(Math.hypot(x-a,y-b)<=2){end=[a,b];break}for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const c=a+dx,d=b+dy,k=c+','+d;if(valid(c,d)&&!seen.has(k)){seen.set(k,[a,b]);q.push([c,d])}}}if(!end)return false;const route=[];while(seen.get(end.join(','))){route.push(end);end=seen.get(end.join(','))}for(const [a,b] of route.reverse())move(a-player.x,b-player.y,Math.hypot(a-player.x,b-player.y));return [player.x,player.y,screen]}, {x,y});assert.ok(result, 'no route '+x+','+y)}
 await walk(194,114);await run("player.facing='u'");assert.equal(await run('nearest().type'),'ticket');await tap('a');await p.screenshot({path:'/tmp/parking-mobile-dialog.png'});await run('close()');
 await walk(261,112);await run("player.facing='u'");assert.equal(await run('nearest().type'),'board');await tap('a');await run('close()');
 await walk(163,25);await run('move(0,-1,10)');await p.waitForFunction("area==='schoolApproach'&&!pendingTravel");await walk(18,192);await run('move(-1,0,12)');await p.waitForFunction("area==='ticketApproach'&&!pendingTravel");
 // Start from a valid pass/check-in state to check ride (the normal gate is tested separately).
 await run("hasPass=true;reportDone=true;saveFlag('sundance-v10-pass');saveProgress()");await walk(42,258);await run('move(0,1,14)');await p.waitForFunction("dialogue[0]?.includes('Shuttle Driver')");await p.screenshot({path:'/tmp/parking-mobile-honk.png'});await p.waitForTimeout(350);await tap('b');await run('move(0,-1,28);move(0,1,32)');await p.waitForFunction("dialogue[0]?.includes('Shuttle Driver')");await p.waitForTimeout(350);await tap('a');if(!await run('pendingTravel'))await tap('a');assert.ok(await run('pendingTravel?.shuttle'));await p.waitForTimeout(1000);await p.screenshot({path:'/tmp/parking-mobile-ride.png'});await tap('b');assert.ok(await run('pendingTravel'));await tap('a');await p.waitForFunction("area==='jakesLower'&&!pendingTravel",{timeout:1500});assert.equal(await run('valid(player.x,player.y)'),true);
 await tap('a');assert.ok(await run("responses.some(q=>q.label==='Ticket booth')"));await run("cursor=responses.findIndex(q=>q.label==='Ticket booth')");await tap('a');await p.waitForFunction("area==='ticketApproach'&&!pendingTravel");await run('saveLocation()');await p.reload();await p.waitForFunction('gameFontsReady');if(await run('screen')==='title'){if(await run('titleSplash'))await tap('a');await run("cursor=titleItems().indexOf('Resume')");await tap('a');await p.waitForFunction("screen==='world'&&!roomPending()")}
 assert.ok(await run("area==='ticketApproach'&&foundItems.book&&valid(player.x,player.y)"));assert.deepEqual(errors,[]);console.log('PASS iPhone-sized Chromium real title, native A/B/D-pad, simultaneous boost+direction slide, no page displacement, Van search and wardrobe, ticket/map, village both ways, road decline/retry, A-skippable shuttle ride and return, persisted book and valid location; no JS errors');
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
