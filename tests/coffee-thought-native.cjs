const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'),out=process.env.COFFEE_TAG_PROOF||path.resolve(__dirname,'../coffee-thought-native-proof');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(dist,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(dist+path.sep))return r.writeHead(403).end();fs.readFile(f,(e,d)=>e?r.writeHead(404).end():r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(d))});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});
try{for(const host of (process.env.COFFEE_TAG_HOST?[process.env.COFFEE_TAG_HOST]:['index.html','new-game.html','sprite-repair-v14.html'])){
 for(const width of (process.env.COFFEE_TAG_WIDTH?[Number(process.env.COFFEE_TAG_WIDTH)]:[390,320])){
 const c=await b.newContext({...devices['iPhone 13'],viewport:{width,height:664},serviceWorkers:'block',reducedMotion:width===320?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(window.top!==window)return;localStorage.setItem('sundance-v10-ready','yes');localStorage.setItem('sundance-v10-location',JSON.stringify({area:'ticketApproach',x:80,y:160,facing:'u'}));localStorage.setItem('sundance-v10-progress',JSON.stringify({pantsOwned:true,coins:120}));localStorage.setItem('sundance-v10-equipment',JSON.stringify({jacket:true,pants:true,boots:true,gloves:true}));sessionStorage.setItem('sundance-skip-title-once','yes')});
 await p.goto('http://127.0.0.1:'+server.address().port+'/'+host);await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});await p.waitForTimeout(250);
 const run=s=>p.evaluate(s);
 const metrics=()=>p.evaluate(()=>{let cue=document.querySelector('.hindrance-cue');function rect(sel){let r=document.querySelector(sel).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}return{screen:rect('.screen'),aside:rect('aside'),a:rect('#a'),b:rect('#b'),nav:rect('nav'),menu:rect('#m'),tag:rect('.hindrance-cue'),header:rect('header'),hidden:cue.hidden,px:parseFloat(getComputedStyle(cue).fontSize),events:getComputedStyle(cue).pointerEvents,animation:getComputedStyle(cue).animationName,text:cue.textContent,at:screen}});
 await run("close();enter('ticketApproach',80,160);close();gotReady=true;baileysUntil=0;notices.length=0;activeNotice=null;updateHindranceCue();render()");const normal=await metrics();assert.equal(normal.hidden,true);
 await run("foundItems.haileyCookiePending=0;activatePendingCookie();notices.length=0;activeNotice=null;updateHindranceCue();render()");assert.equal(await run('woozy()'),true);
 await p.waitForTimeout(350);const active=await metrics();console.log(host,width,JSON.stringify(active));assert.equal(active.hidden,false);assert.equal(active.text,'I feel funny');assert.ok(active.px>=15);assert.equal(active.events,'none');assert.ok(active.tag[0]>=active.screen[0]&&active.tag[2]<=active.screen[2]&&active.tag[1]>=active.screen[1]-1&&active.tag[3]<active.screen[3],JSON.stringify(active));assert.equal(active.animation,width===320?'none':'banner-slide');
 for(const k of ['screen','aside','a','b','nav','menu'])assert.deepEqual(active[k],normal[k],k+' unchanged');
 await p.screenshot({path:path.join(out,host+'-'+width+'-first.png')});
 // Full clock exercise on the actual production host, using deterministic
 // sample timestamps within one browser evaluation. No real waiting sixty sec.
 const sequence=await run(`(()=>{let t=10000;const cue=document.querySelector('.hindrance-cue');const seen=[],baseLog=noticeHistory.length;
   function step(ms){for(let n=0;n<ms;n+=Math.min(1000,ms-n)){t+=Math.min(1000,ms-n);updateHindranceCue(t)}}
   baileysUntil=0;updateHindranceCue(t);baileysUntil=Number.MAX_SAFE_INTEGER;updateHindranceCue(t);
   seen.push(cue.hidden?'hidden':cue.textContent);step(2800);seen.push(cue.hidden?'hidden':'visible');step(12199);seen.push(cue.hidden?'hidden':'visible');step(1);seen.push(cue.textContent);
   // Paused MENU: suppress current thought, no new thought/time, no catchup.
   screen='menu';updateHindranceCue(t);step(45000);seen.push(cue.hidden?'hidden':'visible');screen='world';updateHindranceCue(t);step(14999);seen.push(cue.hidden?'hidden':'visible');step(1);seen.push(cue.textContent);
   // Priority world notice prevents the next thought and retains regular notice.
   step(2800);queueNotice('New Quest: Dig RJ out','','star');renderNotice(t);step(12200);seen.push(cue.hidden?'priority-hidden':'priority-visible');seen.push(activeNotice?.title);activeNotice=null;notices.length=0;toast.hidden=true;updateHindranceCue(t);seen.push(cue.textContent);
   step(2800);step(12200);seen.push(cue.textContent);seen.push(noticeHistory.length-baseLog);return seen})()`);
 assert.deepEqual(sequence,['I feel funny','hidden','hidden','I need a coffee','hidden','hidden','Woah Man!','priority-hidden','New Quest: Dig RJ out','I wonder where I can get a coffee','I feel funny',1]);console.log('clock sequence',JSON.stringify(sequence));
 const hiddenClock=await run(`(()=>{let t=500000;const cue=document.querySelector('.hindrance-cue');baileysUntil=0;updateHindranceCue(t);baileysUntil=Number.MAX_SAFE_INTEGER;updateHindranceCue(t);
  for(let i=0;i<5;i++)updateHindranceCue(t+=1000);const before=coffeeThoughtElapsed;
  Object.defineProperty(document,'hidden',{value:true,configurable:true});updateHindranceCue(t);updateHindranceCue(t+=60000);const suppressed=cue.hidden;delete document.hidden;updateHindranceCue(t);
  updateHindranceCue(t+=60000);const frozen=coffeeThoughtElapsed;for(let i=0;i<9;i++)updateHindranceCue(t+=1000);const beforeDue=cue.hidden;updateHindranceCue(t+=1000);return{before,frozen,suppressed,beforeDue,after:cue.textContent}})()`);
 assert.deepEqual(hiddenClock,{before:5000,frozen:5000,suppressed:true,beforeDue:true,after:'I need a coffee'});

 await run("baileysUntil=0;updateHindranceCue();notices.length=0;activeNotice=null;toast.hidden=true;baileysUntil=Number.MAX_SAFE_INTEGER;updateHindranceCue()");await p.waitForTimeout(300);
 await p.locator('#m').tap();await p.waitForTimeout(100);assert.equal(await run('screen'),'menu');assert.equal((await metrics()).hidden,true);await p.locator('#b').tap();await p.waitForTimeout(100);assert.equal(await run('held.size'),0);
 await run("close();food.deli_coffee=1;snackOffer(inventory().find(i=>i.id==='deli_coffee'));responses[0].action();updateHindranceCue()");assert.equal(await run('woozy()'),false);assert.equal((await metrics()).hidden,true);
 await p.screenshot({path:path.join(out,host+'-'+width+'-cured.png')});
 if(width===390){
  const equipment="close();gotReady=true;saveWritesPaused=false;localStorage.removeItem(titlePauseKey);hasPass=true;wornPass='pass';equipped.board=equipped.bindings=equipped.boots=equipped.jacket=equipped.blackpants=true;baileysUntil=Number.MAX_SAFE_INTEGER;notices.length=0;activeNotice=null;";
  assert.equal(await run(equipment+"enter('raySummit',180,105);close();launchDownhill('','stampede',null,true,true)"),true);
  await p.waitForFunction("downhillSession?.ready",null,{timeout:20000});let child=p.frames().find(f=>f.url().includes('/downhill/index.html'));
  await child.waitForFunction("initialized",null,{timeout:20000});assert.equal(await child.evaluate("hostCoffeeThoughts"),true);await child.evaluate("start()");
  await p.waitForFunction("downhillSession?.started&&coffeeThoughtSafe()",null,{timeout:10000});
  console.log('child before',await run("({safe:coffeeThoughtSafe(),active:coffeeThoughtPlayActive(),gotReady,gameFontsReady,saveWritesPaused,restoringNamedSave,hidden:document.hidden,paused:coffeeThoughtChild()?.paused,phase:cookieChildPhases.get(coffeeThoughtChild()?.frame?.contentWindow),childPause:cookiePauseVisible(coffeeThoughtChild()?.frame),woozy:woozy(),screen,at:coffeeThoughtAt,elapsed:coffeeThoughtElapsed,until:coffeeThoughtUntil})"));
  await run("coffeeThoughtElapsed=COFFEE_THOUGHT_INTERVAL;coffeeThoughtUntil=0;updateHindranceCue()");console.log('child shown',await metrics());await p.waitForTimeout(350);console.log('child after',await run("({safe:coffeeThoughtSafe(),active:coffeeThoughtPlayActive(),gotReady,gameFontsReady,saveWritesPaused,restoringNamedSave,hidden:document.hidden,paused:coffeeThoughtChild()?.paused,phase:cookieChildPhases.get(coffeeThoughtChild()?.frame?.contentWindow),childPause:cookiePauseVisible(coffeeThoughtChild()?.frame),woozy:woozy(),screen,at:coffeeThoughtAt,elapsed:coffeeThoughtElapsed,until:coffeeThoughtUntil})"));assert.equal((await metrics()).hidden,false);
  await p.screenshot({path:path.join(out,host+'-downhill.png')});
  assert.equal(await run("(()=>{const d=downhillSession.frame.contentDocument;d.getElementById('lost-toast').hidden=false;updateHindranceCue();return document.querySelector('.hindrance-cue').hidden})()"),true,'child item receipt takes priority');
  await run("detachDownhill();"+equipment+"enter('terrainParkBase',96,36);close();launchTerrainPark()");
  await p.waitForFunction("parkSession?.ready",null,{timeout:20000});child=p.frames().find(f=>f.url().includes('/terrain-park/index.html'));
  await child.waitForFunction("typeof s!=='undefined'&&parkRunId",null,{timeout:20000});await child.evaluate("P.chooseLine(s,1);P.prepare(s);P.start(s);renderUI()");
  await p.waitForFunction("coffeeThoughtSafe()",null,{timeout:10000});
  console.log('child before',await run("({safe:coffeeThoughtSafe(),active:coffeeThoughtPlayActive(),gotReady,gameFontsReady,saveWritesPaused,restoringNamedSave,hidden:document.hidden,paused:coffeeThoughtChild()?.paused,phase:cookieChildPhases.get(coffeeThoughtChild()?.frame?.contentWindow),childPause:cookiePauseVisible(coffeeThoughtChild()?.frame),woozy:woozy(),screen,at:coffeeThoughtAt,elapsed:coffeeThoughtElapsed,until:coffeeThoughtUntil})"));
  await run("coffeeThoughtElapsed=COFFEE_THOUGHT_INTERVAL;coffeeThoughtUntil=0;updateHindranceCue()");console.log('child shown',await metrics());await p.waitForTimeout(350);console.log('child after',await run("({safe:coffeeThoughtSafe(),active:coffeeThoughtPlayActive(),gotReady,gameFontsReady,saveWritesPaused,restoringNamedSave,hidden:document.hidden,paused:coffeeThoughtChild()?.paused,phase:cookieChildPhases.get(coffeeThoughtChild()?.frame?.contentWindow),childPause:cookiePauseVisible(coffeeThoughtChild()?.frame),woozy:woozy(),screen,at:coffeeThoughtAt,elapsed:coffeeThoughtElapsed,until:coffeeThoughtUntil})"));assert.equal((await metrics()).hidden,false);
  await p.screenshot({path:path.join(out,host+'-terrain-park.png')});
  await child.evaluate("s.mode='menu';renderUI()");await p.waitForTimeout(100);assert.equal((await metrics()).hidden,true,'park pause suppresses thought');
  await run("finishTerrainPark('leave')");
 }
 await run("baileysUntil=Number.MAX_SAFE_INTEGER;screen='title';updateHindranceCue()");assert.equal((await metrics()).hidden,true);
 assert.deepEqual(errors,[]);await c.close();
 }
}}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
