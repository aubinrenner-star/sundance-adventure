// Two tabs share one save: a tab left behind must stop saving, say so, and pick up the newer game when tapped.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');let pw;try{pw=require('playwright')}catch{console.log('SKIP: Playwright is not installed');process.exit(0)}
const D=path.join(__dirname,'../dist'),server=http.createServer((q,r)=>{const f=path.join(D,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const b=await pw.chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),c=await b.newContext();
 const play=async()=>{const p=await c.newPage();await p.addInitScript(()=>{if(window.top===window)sessionStorage.setItem('sundance-skip-title-once','yes')});await p.goto(url);await p.waitForFunction('typeof gameFontsReady!=="undefined"&&gameFontsReady');await p.evaluate(()=>{gotReady=true;close();saveProgress()});return p};
 // Browsers stop animation frames in a background tab.
 const hide=p=>p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});window.requestAnimationFrame=()=>0;return new Promise(r=>setTimeout(r,60))}),stale=p=>p.evaluate(()=>!document.querySelector('#otherTab').hidden),coins=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sundance-v10-progress')).coins);
 const A=await play();assert.equal(await stale(A),false);await hide(A);
 const B=await play();assert.equal(await B.evaluate(()=>{coins=57;return saveProgress()}),true);for(let i=0;i<100&&!await stale(A);i++)await new Promise(r=>setTimeout(r,50));assert.equal(await stale(A),true);
 assert.equal(await A.evaluate(()=>{coins=1;return saveProgress()}),false);assert.equal(await coins(B),57);assert.equal(await stale(B),false);await hide(B);
 await Promise.all([A.waitForNavigation(),A.click('#otherTab')]);await A.waitForFunction('typeof gameFontsReady!=="undefined"&&gameFontsReady');assert.equal(await A.evaluate(()=>coins),57);assert.equal(await stale(A),false);
 await b.close();server.close();console.log('PASS an out-of-date tab cannot overwrite newer progress and resumes from it.')})().catch(e=>{console.error(e);process.exit(1)});
