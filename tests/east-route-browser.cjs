const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(u)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(f=>server.listen(0,f));const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']});
try{for(const host of ['index','new-game','sprite-repair-v14','finale-preview']){
const p=await b.newPage({...devices['iPhone 13'],serviceWorkers:'block'});p.on('pageerror',e=>console.error('PAGEERR',host,e.message));
await p.goto('http://127.0.0.1:'+server.address().port+'/'+host+'.html');await p.waitForFunction('gameFontsReady');await p.waitForTimeout(800);
await p.evaluate("gotReady=true;hasPass=true;reportDone=true;equipped.jacket=true;equipped.blackpants=true;enter('schoolApproach',379,342);close();player.facing='d';village()");
await p.waitForFunction("screen==='world'&&!roomPending()");await p.waitForTimeout(700);await p.screenshot({path:'/tmp/east-route-final-'+host+'.png'});
await p.evaluate("enter('schoolApproach',391,326);close();move(1,0,16)");assert.equal(await p.evaluate('area'),'landmarks',host);
await p.evaluate('move(-1,0,16)');assert.equal(await p.evaluate('area'),'schoolApproach',host);assert.deepEqual(await p.evaluate('[player.x,player.y]'),[392,326]);
await p.evaluate("enter('schoolApproach',391,200);close();move(1,0,16)");assert.equal(await p.evaluate('area'),'handleTow',host);
await p.evaluate("enter('handleTow',20,239);close();move(-1,0,16)");assert.equal(await p.evaluate('area'),'schoolApproach',host);assert.deepEqual(await p.evaluate('[player.x,player.y]'),[392,200]);
await p.evaluate("enter('schoolApproach',391,356);close();move(0,1,30)");assert.equal(await p.evaluate('area'),'schoolApproach',host);
console.log('PASS native east entry/return, Handle Tow both ways, removed south exit:',host);await p.close();
}}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
