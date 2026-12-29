const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist'),out=path.resolve(__dirname,'../polite-declines-native-proof');fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(root+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404,{'Cache-Control':'public,max-age=300'}).end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'public,max-age=300'}).end(d)})});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});try{
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[],missing=new Set();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.add(new URL(r.url()).pathname)});
 const run=s=>p.evaluate(s),tap=async(k)=>{await p.locator('#'+k).tap();await p.waitForTimeout(180)};
 // The existing production host, actual mobile-sized browser and native option markup.
 await p.addInitScript(()=>{localStorage.setItem('sundance-v10-ready','yes');sessionStorage.setItem('sundance-skip-title-once','yes')});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction('gameFontsReady');await p.waitForTimeout(500);
 const prepare=async(expr)=>{await run("close();gotReady=true;"+expr+";render()");};
 let screenshotIndex=0;
 const choose=async(label)=>{
  for(let i=0;i<45&&!await p.locator('.panel.options .row-option').count();i++){await run('revealUntil=0');await tap('a')}
  const rows=p.locator('.panel.options .row-option'),n=await rows.count(),values=await rows.allTextContents();
  assert.ok(n>0);const index=values.findIndex(x=>x.includes(label));assert.ok(index>=0,JSON.stringify(values)+' missing '+label);
  const row=rows.nth(index);assert.ok(await row.isVisible());const box=await row.boundingBox(),panel=await p.locator('.panel.options').boundingBox();assert.ok(box&&panel&&box.y>=panel.y-1&&box.y+box.height<=panel.y+panel.height+1,label+' clipped');
  for(let i=0;i<index;i++)await tap('d');
  assert.equal(await run('cursor'),index);
  await p.screenshot({path:path.join(out,'decline-'+(++screenshotIndex)+'-'+label.toLowerCase().replace(/[^a-z]+/g,'-')+'.png')});
  await run('revealUntil=0');await tap('a')
 };
 await prepare("enter('schoolApproach',110,170);close();jerryTalk()");
 await choose('Maybe later.');assert.equal(await run('screen'),'world');
 await prepare("jerryTalk()");await tap('b');assert.equal(await run('screen'),'world');
 await prepare("enter('schoolApproach',110,170);close();for(const id of LIFT_OPS_IDS)foundItems['rode_'+id]=true;delete foundItems.liftOps;liftOpsGate('rays')");
 await choose('What’d they do now?');await choose('Not right now.');assert.equal(await run('foundItems.liftOps'),undefined);assert.equal(await run('screen'),'world');
 await prepare("enter('raySummit',318,93);close();camTripState='summit';camMeetTalk()");
 await choose('Maybe later.');assert.equal(await run('camTripState'),'summit');assert.equal(await run('screen'),'world');
 await prepare("enter('yurt',116,111);close();cocoaState=0;food={};yurtMomOffer()");
 await choose('Maybe later.');assert.equal(await run('cocoaState'),0);assert.match(await run("dialogue.join(' ')"),/keep the kettle on/);
 await prepare("enter('terrainParkBase',96,91);close();brettQuest={...brettQuest,phase:'return',wins:['green','blue','black'],outcome:'win',venue:null};brettTalk()");
 await choose('Maybe later.');assert.equal(await run('brettQuest.phase'),'return');assert.equal(await run('brettQuest.venue'),null);assert.equal(await run('screen'),'world');
 assert.deepEqual(errors,[]);console.log('PASS native iPhone-sized Chromium: actual visible option rows within panel, D-pad/B/A flow, explicit decline, no gate or prize mutation.');
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
