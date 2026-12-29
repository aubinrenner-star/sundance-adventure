const {chromium,devices}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist'),out=path.resolve(process.env.LIFT_PROOF_DIR||path.join(__dirname,'../lift-world-proof'));
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(root+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(d)})});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});try{
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[],missing=new Set();
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.add(new URL(r.url()).pathname)});
 await p.addInitScript(()=>{if(!localStorage.getItem('sundance-v10-ready')){localStorage.setItem('sundance-v10-ready','yes');localStorage.setItem('sundance-v10-location',JSON.stringify({area:'jakesLower',x:300,y:410,jakesLayoutVersion:10,facing:'u'}));localStorage.setItem('sundance-v10-progress',JSON.stringify({pantsOwned:true,coins:120}));localStorage.setItem('sundance-v10-equipment',JSON.stringify({jacket:true,pants:true,boots:true,gloves:true}));sessionStorage.setItem('sundance-skip-title-once','yes')}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/'+(process.env.LIFT_HOST||'index.html'));const run=s=>p.evaluate(s);
 await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:30000});await p.waitForTimeout(1000);
 assert.ok(await run("SundanceSprites.unifiedWalk(document.createElement('canvas').getContext('2d'),gearLook(equipped),80,72,1,false,'u',BLAKE_WORLD_DRAW)"));
 assert.equal(await run("mountainHub('jakesLower').art.every(a=>readyImage(mountainHubImages.get(a.file)))"),true);
 assert.equal(await run("mountainHub('redsBase').art.every(a=>readyImage(mountainHubImages.get(a.file)))"),true);
 await run("window.liftCalls=[];window.nativeLowerLift=drawLowerLiftChair;drawLowerLiftChair=function(g,x,y,up,scale){window.liftCalls.push({area,x,y,up,scale});nativeLowerLift(g,x,y,up,scale)}");
 const saveState=()=>run("JSON.stringify([coins,health,foundItems,downhillProgress.learned,runMarks])");
 const startState=await saveState();
 async function go(id,x,y){await p.evaluate(({id,x,y})=>{enter(id,x,y);close();render()},{id,x,y});await p.waitForTimeout(200);assert.equal(await run('area'),id);assert.ok(await run('valid(player.x,player.y)'),id)}
 async function frames(name,id,x,y,animated){
  await go(id,x,y);
  const anchor=await run('performance.now()');const period=animated?await p.evaluate(id=>LOWER_LIFT_CHAIRS[id].spacing/LOWER_LIFT_CHAIRS[id].speed*1000,id):4800;await run('window.liftCalls=[]');
  await p.waitForTimeout(700);const calls=await run('window.liftCalls');assert.equal(calls.some(x=>x.area===id),animated);
  if(animated)assert.ok(new Set(calls.map(x=>Math.round(x.y*10))).size>4,name+' idle motion');
  // Deterministic frame capture of the genuine game's camera/renderer, only
  // overriding the decoration's sample time to produce equal frame intervals.
  const dir=path.join(out,name);fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<24;i++){
   const raw=await p.evaluate(t=>{const f=drawLowerLiftChairs,r=drawRayLowerLift;drawLowerLiftChairs=(id)=>f(id,t);drawRayLowerLift=(id,s)=>r(id,s,t);try{render();return document.querySelector('canvas').toDataURL('image/png')}finally{drawLowerLiftChairs=f;drawRayLowerLift=r}},anchor+i*period/24);
   fs.writeFileSync(path.join(dir,String(i).padStart(2,'0')+'.png'),Buffer.from(raw.split(',')[1],'base64'));
  }
  await p.screenshot({path:path.join(out,name+'-native.png')});console.log('PASS actual native camera',name,animated?'animated':'unchanged',calls.length);
 }
 await frames('jakes-base','jakesLower',198,160,true);
 await frames('jakes-mid-load','jakesLower',204,70,true);
 await frames('reds-base','redsBase',182,75,true);
 await frames('rays-base','schoolApproach',344,75,true);
 await frames('flathead-lower-unchanged','flatheadLower',229,116,false);
 // Verify dialog and menu presentation while no game-progress mutation occurs.
 await go('jakesLower',198,160);await run("say(['Liftie: Ready to ride?']);window.liftCalls=[]");
 await p.waitForTimeout(500);assert.ok(await run("liftCalls.length>0"));assert.ok(['dialog','choice'].includes(await run('screen')));
 await run("close();openMenu();window.liftCalls=[]");await p.waitForTimeout(500);assert.equal(await run('screen'),'menu');assert.equal(await saveState(),startState);
 await run('close()');
 const session=await c.newCDPSession(p),r=await p.locator('#d').boundingBox(),point={x:r.x+r.width/2,y:r.y+r.height/2,id:1,radiusX:5,radiusY:5,force:1};
 const before=await run('player.y');await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await p.waitForTimeout(250);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(80);
 assert.ok(await run('player.y')>before);assert.equal(await run('held.size'),0);assert.ok(await run('valid(player.x,player.y)'));assert.equal(await saveState(),startState);
 await run("saveLocation();sessionStorage.setItem('sundance-skip-title-once','yes')");await p.reload();await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:30000});
 assert.equal(await run('area'),'jakesLower');assert.ok(await run('valid(player.x,player.y)'));assert.equal(await saveState(),startState);
 assert.equal(await run("lowerLiftChairSamples('chair').length"),0);
 assert.deepEqual(errors,[]);console.log('PASS native input, dialogue/menu presentation, travel/reload, unchanged progress and occupied ride scope; missing unrelated sparse assets:',missing.size);
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({errors,missing:[...missing],state:startState},null,2));
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
