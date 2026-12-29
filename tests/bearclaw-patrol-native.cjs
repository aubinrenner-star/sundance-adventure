const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'),out=process.env.PATROL_PROOF||path.resolve(__dirname,'../patrol-native-proof'),before=process.env.PATROL_BEFORE==='1';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(dist,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(dist+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>e?r.writeHead(404).end():r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(d))});
(async()=>{
 await new Promise(f=>server.listen(0,'127.0.0.1',f));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});
 try{
 for(const host of (process.env.PATROL_HOST?[process.env.PATROL_HOST]:['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])){
  const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('sundance-v10-ready','yes');localStorage.setItem('sundance-v10-location',JSON.stringify({area:'redsSummit',x:255,y:112,facing:'u'}));localStorage.setItem('sundance-v10-progress',JSON.stringify({pantsOwned:true,coins:120}));localStorage.setItem('sundance-v10-equipment',JSON.stringify({jacket:true,pants:true,boots:true,gloves:true}));sessionStorage.setItem('sundance-skip-title-once','yes')});
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+host);await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});await p.waitForTimeout(800);
  const run=s=>p.evaluate(s);
  const geometry=await run("(()=>{enter('redsSummit',255,112);close();player.facing='u';render();return {area,patrol:entities.find(e=>e.type==='summitPatroller'),bench:entities.find(e=>e.type==='summitBench'),benchArt:mountainHub().art.find(e=>e.file.endsWith('/bench.png')),validPatrol:valid(279,82),canApproach:valid(279,102),all:entities.map(e=>[e.type,e.x,e.y])}})()");
  console.log(host,JSON.stringify(geometry));assert.equal(geometry.area,'redsSummit');assert.equal(geometry.patrol.x,before?241:279);assert.equal(geometry.patrol.y,before?65:82);assert.equal(geometry.patrol.reach,16);
  await p.waitForTimeout(200);await p.locator('canvas').first().screenshot({path:path.join(out,host+'-'+(before?'before':'after')+'.png')});
  if(!before){
   assert.ok(geometry.validPatrol);assert.ok(geometry.canApproach);
   const result=await run(`(()=>{const goal=entities.find(e=>e.type==='summitPatroller');let q=[[Math.round(player.x),Math.round(player.y)]],seen=new Map([[q[0].join(','),null]]),target;
   function facing(x,y){const old=[player.x,player.y,player.facing];let f;for(const z of ['u','d','l','r']){player.x=x;player.y=y;player.facing=z;if(nearest()===goal){f=z;break}}[player.x,player.y,player.facing]=old;return f}
   for(let i=0;i<q.length&&!target;i++){let[x,y]=q[i],f=facing(x,y);if(f){target=[x,y,f];break}for(const[dx,dy]of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.set(k,[x,y]);q.push([a,b])}}}
   if(!target)return null;let end=target.slice(0,2),route=[];while(seen.get(end.join(','))){route.push(end);end=seen.get(end.join(','))}for(const[x,y]of route.reverse()){for(let i=0;i<10&&Math.hypot(x-player.x,y-player.y)>.05;i++)move(x-player.x,y-player.y,Math.hypot(x-player.x,y-player.y))}player.facing=target[2];return {route:route.length,nearest:nearest()?.type,valid:valid(player.x,player.y),player:[player.x,player.y],stage:patrolChatterStage}})()`);
   console.log('path',JSON.stringify(result));assert.ok(result,host+' reachability');assert.equal(result.nearest,'summitPatroller');assert.ok(result.valid);await p.locator('#a').tap();await p.waitForTimeout(150);
   assert.ok(['choice','dialog'].includes(await run('screen')));assert.ok((await run('dialogue')).includes('Hey there!'));console.log('nearest/dialogue',JSON.stringify(result));
  }
  assert.deepEqual(errors,[]);await c.close();
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
