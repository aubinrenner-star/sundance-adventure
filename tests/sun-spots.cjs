// Each hidden Sun Dollar can be reached on foot, is picked up once, and survives a reload.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const root=path.join(__dirname,'..','dist'),shots=process.env.SHOTS,wait=ms=>new Promise(f=>setTimeout(f,ms));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.png':'image/png'};
(async()=>{
 const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));
 const browser=await chromium.launch(),context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=s=>page.evaluate(s),load=async()=>{await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction('typeof gameFontsReady!=="undefined"&&gameFontsReady&&!roomPending()');await wait(300)};
 const press=async k=>{await run(`setHeld('t','${k}');release('t')`);await wait(150)};
 await load();await run("if(titleSplash)openTitleMenu();if(screen==='title')newGameFromMenu(true)");await wait(300);await run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;sunTutorialSeen=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();saveProgress();close()");
 const spots=await run('hiddenSunSpots');assert.equal(spots.length,3);
 for(const [id,area,x,y] of spots){
  // Walk the collision map from the area's existing entities to the coupon.
  await run(`enter('${area}',scenes['${area}'].entities[0].x,scenes['${area}'].entities[0].y);close()`);await wait(600);
  const found=await run(`(()=>{const starts=scenes['${area}'].entities.filter(e=>e.type!=='sunDollar');let q=[],seen=new Set();for(const e of starts)for(let dx=-12;dx<=12;dx+=3)for(let dy=-12;dy<=12;dy+=3){const a=Math.round(e.x)+dx,b=Math.round(e.y)+dy;if(valid(a,b)){q.push([a,b]);seen.add(a+','+b)}}
   for(let i=0;i<q.length&&i<60000;i++){const [a,b]=q[i];if(Math.hypot(a-${x},b-${y})<30){player.x=a;player.y=b;for(const f of 'udlr'){player.facing=f;const n=nearest();if(n&&n.sunId==='${id}')return [a,b]}}
    for(const [c,d] of [[a+3,b],[a-3,b],[a,b+3],[a,b-3]])if(!seen.has(c+','+d)&&valid(c,d)){seen.add(c+','+d);q.push([c,d])}}return null})()`);
  assert.ok(found,id+' is not reachable');await wait(400);
  if(shots)await page.screenshot({path:path.join(shots,id+'.png')});
  const before=await run('sunTotal()');await press('a');assert.equal(await run('screen'),'choice',id);await run('cursor=0');await press('a');
  assert.equal(await run('sunTotal()'),before+1,id);assert.equal(await run(`collectSunDollar('${id}')`),false,'only once');
 }
 await load();assert.equal(await run('sunTotal()'),3);for(const [id] of spots)assert.equal(await run(`!!foundItems['${id}']`),true);
 assert.deepEqual(errors,[]);console.log('PASS three hidden Sun Dollars reachable, collected once, kept after reload');
 await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
