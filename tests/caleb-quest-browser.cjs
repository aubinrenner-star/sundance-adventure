// The whole Caleb quest in the real game, in a phone-sized browser, using the on-screen buttons.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=(()=>{try{return require('playwright')}catch{console.log('SKIP: Playwright is not installed');process.exit(0)}})();
if(!process.env.CHROMIUM_PATH&&!fs.existsSync(chromium.executablePath())){console.log('SKIP: Playwright Chromium binary not installed');process.exit(0)}
const root=path.join(__dirname,'..','dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
const wait=ms=>new Promise(f=>setTimeout(f,ms)),shots=process.env.SHOTS;
(async()=>{await new Promise(f=>server.listen(0,f));const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:undefined),errors=[];
 const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await wait(1200);
 const run=s=>p.evaluate(s);
 await run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;saveGear();coins=20;saveProgress()");
 const spy=()=>run("window.seen=[];{const q=queueNotice;queueNotice=(...a)=>{window.seen.push(a[0]);q(...a)}}");
 await spy();
 // press through the game's own input handler, as the D-pad and A/B buttons do
 const tap=async k=>{await p.evaluate(k=>{setHeld('test',k);release('test')},k);await wait(130)};
 const text=()=>run("screen==='dialog'||screen==='choice'?dialogue[0]:screen"),choices=()=>run("screen==='choice'?responses.filter(Boolean).map(r=>r.label):[]");
 const say=async expected=>{assert.equal(await text(),expected)},notices=()=>run("window.seen");
 const go=async(area,x,y,facing)=>{await run(`close();enter('${area}',${x},${y});player.facing='${facing}';close();saveLocation();window.seen=[]`);await wait(250)};
 const reload=async()=>{await run('saveLocation();saveProgress()');await p.reload();await wait(1200);await run("restoreLocation();close()");await wait(200);await spy()};
 const stage=()=>run('calebShift');

 // Reachable: walk from the station's arrival point to Caleb with the real movement rules.
 await go('jakesUpper',200,120,'d');
 assert.equal(await run(`(()=>{const seen=new Set(),q=[[Math.round(player.x),Math.round(player.y)]];while(q.length){const[x,y]=q.shift();if(Math.hypot(x-CALEB_SPOT.x,y-CALEB_SPOT.y)<=18)return true;for(const[a,b]of[[x+3,y],[x-3,y],[x,y+3],[x,y-3]]){const k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.add(k);q.push([a,b])}}}return false})()`),true,'Caleb reachable');
 const byCaleb=()=>go('jakesUpper',150,184,'u');
 const toChoice=async()=>{await tap('a');await say('Hey, Blake!');await tap('a');await say('Want to take a run?');await tap('a');await say('I still have to sort the rentals.');assert.deepEqual(await choices(),['Offer to cover','Maybe later.'])};
 await byCaleb();if(shots)await p.screenshot({path:shots+'/caleb.png'});
 // decline, then still available
 await toChoice();await tap('d');await tap('a');assert.equal(await text(),'world');assert.equal(await stage(),0);
 // B cancels on the last step without accepting
 await toChoice();await tap('a');await say('Blake: I can cover for you.');await tap('a');await say('Really?');await tap('a');await say('Tell them you’re there for my shift.');await tap('b');assert.equal(await stage(),0);
 // shop offers nothing before accepting
 await go('rentals',129,104,'u');await tap('a');assert((await choices()).includes('Buy Gear'));assert(!(await choices()).includes('Cover Caleb’s shift'));await tap('b');
 // accept
 await byCaleb();await toChoice();await tap('a');await tap('a');await tap('a');assert.deepEqual(await choices(),['Deal.']);await tap('a');assert.equal(await stage(),1);
 assert((await notices()).includes('New Quest: Cover Caleb’s Shift'));
 await reload();assert.equal(await stage(),1,'reload after accept');assert.equal(await run("calebQuestRows()[0].status"),'Active');
 await byCaleb();await tap('a');await say('Tell them you’re there for my shift.');await tap('a');
 const toShop=async()=>{await go('rentals',129,104,'u');await tap('a');const c=await choices();assert(c.includes('Cover Caleb’s shift'),JSON.stringify(c));assert(c.includes('Buy Gear'));await tap('a');for(let i=0;i<4;i++)await tap('a');assert.deepEqual(await choices(),['Start sorting','Not yet.'])};
 await toShop();if(shots)await p.screenshot({path:shots+'/shop.png'});await tap('d');await tap('a');assert.equal(await text(),'world');
 const start=async()=>{await toShop();await tap('a');await wait(900);const f=p.frames().find(f=>f.url().includes('rental-sort'));assert(f,'game frame');assert.equal(await run('calebSession&&calebSession.ready'),true);return f};
 const inGame=f=>f.evaluate(()=>state.phase);
 // quit from the menu, then from the first screen with B
 let f=await start();await tap('a');assert.equal(await inGame(f),'play');await tap('m');await tap('u');await tap('a');await wait(200);assert.equal(await run('calebSession'),null);assert.equal(await stage(),1);assert.equal(await text(),'world');
 f=await start();await tap('b');await wait(200);assert.equal(await run('screen'),'world');assert.equal(await stage(),1);
 // reload in the middle of a shift: back in the shop, quest still active
 f=await start();await tap('a');await reload();assert.equal(await run('area'),'rentals');assert.equal(await stage(),1);assert.equal(await run('screen'),'world');
 // lose, retry, real controls, real line clear, win
 f=await start();await tap('a');const x=await f.evaluate(()=>state.piece.x);await tap('l');assert.equal(await f.evaluate(()=>state.piece.x),x-1,'D-pad reaches game');
 const tx=await f.evaluate(()=>state.piece.x);await p.locator('#l').tap();await wait(200);assert.equal(await f.evaluate(()=>state.piece.x),tx-1,'finger tap on the D-pad');
 if(shots)await p.screenshot({path:shots+'/sort.png'});
 await f.evaluate(()=>{state.phase='lost';state.piece=null;shown=''});await wait(100);await tap('a');assert.equal(await inGame(f),'intro');await tap('a');assert.equal(await inGame(f),'play');
 await f.evaluate(()=>{state.lines=RentalSort.GOAL-1;state.board[17]=state.board[17].map((_,i)=>i<6?{type:'O',rot:0,cx:0,cy:0}:null);state.piece={type:'I',rot:0,x:6,y:17}});await wait(900);
 assert.equal(await inGame(f),'won');assert.equal(await stage(),1,'not saved until Continue');await tap('a');await wait(200);
 assert.equal(await stage(),2);assert.equal(await run('screen'),'world');assert.equal((await notices()).filter(t=>t==='Rentals sorted').length,1);
 // a late duplicate result does nothing
 assert.equal(await run("finishRentalSort('complete')"),false);
 await reload();assert.equal(await stage(),2,'reload after sorting');
 await go('rentals',129,104,'u');await tap('a');assert((await choices()).includes('Buy Gear'));assert(!(await choices()).includes('Cover Caleb’s shift'),'shift only once');await tap('b');
 // report back
 const before=await run('[coins,sunSpent,Object.keys(purchased).length]');
 await byCaleb();await tap('a');await say('Thanks, Blake!');assert.equal(await stage(),3);await tap('a');await say('Want to take that run?');await tap('a');assert.equal(await text(),'world');
 assert.equal((await notices()).filter(t=>t==='Quest Completed: Cover Caleb’s Shift').length,1);
 await reload();assert.equal(await stage(),3);await byCaleb();await tap('a');await say('Want to take that run?');await tap('a');
 assert.equal((await notices()).filter(t=>t.startsWith('Quest Completed')).length,0,'no second completion');
 assert.deepEqual(await run('[coins,sunSpent,Object.keys(purchased).length]'),before,'no reward given');
 assert.equal(await run("calebQuestRows()[0].status"),'Completed');
 // a failed save leaves the quest where it was
 await run("calebShift=0;saveWritesPaused=true;calebAccept()");assert.equal(await stage(),0);await run('saveWritesPaused=false;close()');
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('caleb quest full loop ok')})().catch(e=>{console.error(e.stack||e);process.exit(1)});
