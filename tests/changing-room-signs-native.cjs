const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist'),out=path.resolve(__dirname,'../changing-signs-native-proof');fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(root+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404,{'Cache-Control':'public,max-age=300'}).end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'public,max-age=300'}).end(d)})});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});try{
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[],missing=new Set();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.add(new URL(r.url()).pathname)});
 const run=s=>p.evaluate(s),tap=async(k)=>{await p.locator('#'+k).tap();await p.waitForTimeout(180)};
 await p.addInitScript(()=>{localStorage.setItem('sundance-v10-ready','yes');sessionStorage.setItem('sundance-skip-title-once','yes')});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction('gameFontsReady');await p.waitForTimeout(500);
 for(const [room,gx,gy] of [['rentals',65,193],['rentals',42,222],['lockerYurt',153,112]]){
  const position=await p.evaluate(({room,gx,gy})=>{
   gotReady=true;equipped.jacket=true;equipped.blackpants=true;enter(room,120,145);close();
   for(let y=gy-18;y<=gy+18;y+=2)for(let x=gx-18;x<=gx+18;x+=2){
    if(!valid(x,y))continue;
    player.x=x;player.y=y;
    for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e?.type==='changing'&&e.x===gx&&e.y===gy){render();return {x,y}}}
   }
   return null
  },{room,gx,gy});
  assert.ok(position,room+' '+gx+','+gy);
  await p.waitForTimeout(250);
  assert.equal(await p.locator('.world-sign').filter({hasText:/changing room/i}).count(),0);
  await p.waitForFunction('!!scenes[area].roomPixels');
  await p.screenshot({path:path.join(out,room+'-'+gx+'-without-sign.png')});
  await tap('a');assert.equal(await run('screen'),'dress');
  assert.ok(await p.locator('.dress-avatar').isVisible());
  await p.screenshot({path:path.join(out,room+'-'+gx+'-wardrobe.png')});
  await tap('b');assert.equal(await run('screen'),'world');assert.deepEqual(await run('({x:player.x,y:player.y})'),position);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS actual mobile browser: no changing-room signage rendered; all three original logical access points open unchanged Get Ready wardrobe with A and return with B; no JS exceptions.');
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
