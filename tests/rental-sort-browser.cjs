// Real-browser check of the standalone folder against a stand-in host page.
const assert=require('node:assert'),http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=(()=>{try{return require('playwright')}catch{console.log('SKIP: Playwright is not installed');process.exit(0)}})();
if(!process.env.CHROMIUM_PATH&&!fs.existsSync(chromium.executablePath())){console.log('SKIP: Playwright Chromium binary not installed');process.exit(0)}
const root=path.join(__dirname,'..','dist');
const host='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><iframe src="/rental-sort/index.html?embedded=1" style="border:0;width:320px;height:288px"></iframe><script>window.log=[];addEventListener("message",e=>log.push(e.data));window.post=m=>document.querySelector("iframe").contentWindow.postMessage(m,location.origin)</script>';
const types={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.png':'image/png'};
const server=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/host.html'){r.writeHead(200,{'content-type':'text/html'});return r.end(host)}
 fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'text/plain'});r.end(d)})});
(async()=>{await new Promise(f=>server.listen(0,f));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:undefined),errors=[];
 const open=async(url,opts)=>{const c=await browser.newContext(opts||devices['iPhone 13']),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base+url);return p};
 const wait=ms=>new Promise(f=>setTimeout(f,ms));
 // standalone with touch
 let p=await open('/rental-sort/index.html');const tap=async k=>{await p.locator(k==='menu'?'#menu':'[data-key="'+k+'"]').tap();await wait(60)},phase=()=>p.evaluate(()=>state.phase);
 await tap('a');assert.equal(await phase(),'play');
 const x=()=>p.evaluate(()=>state.piece.x),x0=await x();await tap('left');assert.equal(await x(),x0-1);await tap('right');assert.equal(await x(),x0);
 await tap('a');assert.equal(await p.evaluate(()=>state.piece.rot),1);await tap('b');assert.equal(await p.evaluate(()=>state.piece.rot),0);
 await tap('menu');const y=await p.evaluate(()=>state.piece.y);await wait(1200);assert.equal(await p.evaluate(()=>state.piece.y),y,'paused');await tap('b');assert.equal(await p.evaluate(()=>menu),false);
 await p.screenshot({path:process.env.SHOT||'/tmp/rental.png'});
 await p.evaluate(()=>{state.phase='lost';shown=''});await wait(60);await tap('a');assert.equal(await phase(),'intro','retry');
 await tap('b');assert.equal(await phase(),'exited');
 // landscape keeps every button on screen
 await p.setViewportSize({width:844,height:390});await wait(100);for(const s of['#menu','[data-key="down"]','[data-key="a"]']){const b=await p.locator(s).boundingBox();assert(b&&b.y>=0&&b.y+b.height<=390,'landscape '+s)}
 // supplied art replaces only its own placeholder
 assert.deepEqual(await p.evaluate(()=>Object.values(placeholder)),Array(7).fill(false),'all seven approved/candidate art assets loaded');
 const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=16;c.getContext('2d').fillRect(0,0,64,16);return c.toDataURL().split(',')[1]});
 const c=await browser.newContext(),q=await c.newPage();await q.route('**/I-snowboard.png',r=>r.fulfill({contentType:'image/png',body:Buffer.from(png,'base64')}));await q.goto(base+'/rental-sort/index.html');await wait(400);
 assert.deepEqual(await q.evaluate(()=>[placeholder.I,placeholder.O,sheets.I[1].width,sheets.I[1].height]),[false,false,20,80]);
 // embedded protocol
 p=await open('/host.html');await wait(500);const f=p.frames()[1],log=()=>p.evaluate(()=>window.log);
 assert((await log()).some(m=>m.type==='sundance-rental-ready'));
 const key=async k=>{for(const down of[true,false])await p.evaluate(m=>post(m),{type:'sundance-rental-key',session:'s1',key:k,down});await wait(60)};
 await key('a');assert.equal(await f.evaluate(()=>state.phase),'intro','ignored before init');
 await p.evaluate(()=>post({type:'sundance-rental-init',session:'s1'}));await wait(60);await key('a');assert.equal(await f.evaluate(()=>state.phase),'play');
 await p.evaluate(()=>post({type:'sundance-rental-pause',session:'s1',paused:true}));await wait(60);const px=await f.evaluate(()=>state.piece.x);await key('left');assert.equal(await f.evaluate(()=>state.piece.x),px);
 await p.evaluate(()=>post({type:'sundance-rental-pause',session:'s1',paused:false}));await wait(60);
 const completes=async()=>(await log()).filter(m=>m.type==='sundance-rental-complete');
 await f.evaluate(()=>{state.lines=8});await wait(150);let done=await completes();assert.deepEqual(done.map(m=>m.outcome),['goal'],'goal reported once');assert.equal(await f.evaluate(()=>state.phase),'play','game continues');
 await f.evaluate(()=>{state.lines=13});await wait(150);assert.equal((await completes()).length,1);assert.equal(await f.evaluate(()=>[best,localStorage.getItem('sundance-rental-sort-best')].join()),'13,13');
 await key('menu');await key('up');await key('a');done=await completes();assert.deepEqual(done.map(m=>[m.outcome,m.lines]),[['goal',8],['complete',13]],'finish shift');
 // quit from the pause menu
 p=await open('/host.html');await wait(500);await p.evaluate(()=>post({type:'sundance-rental-init',session:'s1'}));await wait(60);await key2(p,'a');await key2(p,'menu');await key2(p,'up');await key2(p,'a');
 done=(await p.evaluate(()=>window.log)).filter(m=>m.type==='sundance-rental-complete');assert.deepEqual(done.map(m=>m.outcome),['quit']);
 async function key2(p,k){for(const down of[true,false])await p.evaluate(m=>post(m),{type:'sundance-rental-key',session:'s1',key:k,down});await wait(60)}
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('rental-sort browser ok')})().catch(e=>{console.error(e);process.exit(1)});
