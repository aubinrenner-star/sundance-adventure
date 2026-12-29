// Real-browser checks for the title, menu, options, save slots, autosave and backup.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const root=path.join(__dirname,'..','dist'),shots=process.env.SHOTS;
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.png':'image/png'};
const wait=ms=>new Promise(f=>setTimeout(f,ms));
(async()=>{
 const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{} ),context=await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:shots?2:1,serviceWorkers:'block',acceptDownloads:true}),errors=[];
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const run=s=>page.evaluate(s);
 const ready=async()=>{await page.waitForFunction('typeof gameFontsReady!=="undefined"&&gameFontsReady&&!roomPending()');await wait(250)};
 const load=async()=>{await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await ready()};
 const press=async k=>{await run(`setHeld('t','${k}');release('t')`);await wait(80)};
 const choose=async label=>{const i=await run(`(screen==='menu'?mainItems:screen==='title'?titleItems():screen==='options'?optionItems():responses.map(r=>r.label)).indexOf(${JSON.stringify(label)})`);assert.ok(i>=0,'no row '+label);await run('while(dialogueMore())nextDialoguePage();revealUntil=0;cursor='+i);await press('a')};
 const shot=async name=>{if(shots){await run('previousKey="";render()');await wait(150);await page.screenshot({path:path.join(shots,name+'.png')})}};
 const slots=()=>run("namedSlots().map(x=>x.name)");
 const reloaded=async fn=>{await Promise.all([page.waitForNavigation(),fn()]);await ready()};

 await load();
 if(await run('titleSplash')){await press('a');await choose('New Game');assert.equal(await run('screen'),'dress')}
 await run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.board=true;equipped.bindings=true;equipped.jacket=true;saveGear();coins=21;saveProgress();close()");
 // Menu order, pause, cursor memory
 await press('m');assert.deepEqual(await run('mainItems'),['Bag','Quest Log','Trick Log','Notices','Stats','Map','Save Game','Load Game','Options','Return to Title','Replay Minigames']);await shot('02-menu');
 const at=await run('[player.x,player.y]');await run("setHeld('hold','d')");await wait(300);await run("release('hold')");assert.deepEqual(await run('[player.x,player.y]'),at,'menu pauses walking');
 await run('cursor=0');
 // Save with D-pad only, two slots, overwrite cancel, delete cancel and confirm
 await choose('Save Game');assert.equal(await run('namedSaveName'),'Save 1');await press('a');assert.equal(await run('screen'),'renameSave');await press('a');assert.deepEqual(await slots(),['Save 1']);
 await run("coins=30;openNamedSaves()");await wait(200);await press('a');await press('a');assert.deepEqual(await slots(),['Save 2','Save 1']);await shot('04-save');
 await run("coins=99");await press('d');await press('d');await press('a');await choose('Overwrite this save');assert.equal(await run('screen'),'choice');await choose('Cancel');
 assert.equal(await run("namedSlots().find(x=>x.name==='Save 1').coins"),21);
 await run('cursor=1');await press('a');await choose('Delete save');await choose('Cancel');assert.equal((await slots()).length,2);
 await run('cursor=1');await press('a');await choose('Delete save');await choose('Delete');assert.deepEqual(await slots(),['Save 1']);
 // Autosave has its own slot and never touches manual saves
 const manual=await run('localStorage.getItem(namedSaveKey)');
 await run("close();coins=55");await wait(2600);assert.equal(await run('readAutosave().coins'),55);await run('coins=56');await wait(2600);
 assert.ok(await run('localStorage.getItem(autosavePrevKey)'));assert.equal(await run('localStorage.getItem(namedSaveKey)'),manual);
 await run("localStorage.setItem(autosaveKey,'{broken')");assert.equal(await run('readAutosave().coins'),55,'falls back to previous autosave');
 // Load an older slot restores that state exactly
 await press('m');await choose('Load Game');await shot('05-load');await run('cursor=0');await press('a');await reloaded(()=>choose('Load save'));
 assert.equal(await run('coins'),21);assert.equal(await run('equipped.jacket'),true);assert.equal(await run('screen'),'world');
 // Title and options: retained sound, help, backup and defaults; no retired controls.
 await press('m');await choose('Return to Title');assert.equal(await run('screen'),'title');await shot('01-title');if(await run('titleSplash'))await press('a');
 await choose('Options');await shot('06-options');assert.deepEqual(await run('optionItems()'),['Sound','How to play','Back up saves','Offline audio']);
 await run('cursor=1');await press('r');assert.equal(await run('screen'),'options');
 assert.deepEqual(await run('gameOptions'),{textSpeed:'instant',leftHanded:false,autosave:true});
 await load();assert.equal(await run('screen'),'title');if(await run('titleSplash'))await press('a');await choose('Load Game');assert.equal(await run('screen'),'loadSlots');await reloaded(()=>page.locator('[data-title-slot]').filter({hasText:'Last game'}).tap());assert.equal(await run('coins'),21);
 // Dialogue uses original B behavior, instant text, and A advances.
 await run("say(['A long line so the reveal can be seen on screen.'],[],false,()=>{window.done=1;close()});render()");
 while(await run('dialogueMore()')){await press('a');assert.equal(await run('window.done'),undefined,'intermediate dialogue pages must not run completion')}await press('a');assert.equal(await run('window.done'),1);
 // options changes keep saves
 await press('m');await choose('Options');assert.deepEqual(await run('gameOptions'),{textSpeed:'instant',leftHanded:false,autosave:true});assert.deepEqual(await slots(),['Save 1']);
 await choose('How to play');await shot('08-help');await press('b');
 // Backup: real download, then restore on an empty browser through the file picker
 await choose('Back up saves');await shot('09-backup');
 const [download]=await Promise.all([page.waitForEvent('download'),page.click('[data-backup="0"]')]);const file=await download.path(),text=fs.readFileSync(file,'utf8');assert.equal(JSON.parse(text).slots.length,1);
 await run("localStorage.removeItem(namedSaveKey);localStorage.removeItem(autosaveKey);localStorage.removeItem(autosavePrevKey)");
 const live=await run('JSON.stringify(activeData())');
 const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-backup="1"]')]);await chooser.setFiles(file);await wait(500);
 assert.ok((await slots()).includes('Save 1'),'slot restored');assert.equal(await run('JSON.stringify(activeData())'),live,'current game untouched');
 const before=await run('localStorage.getItem(namedSaveKey)');
 for(const bad of ['nonsense','{"game":"other"}',JSON.stringify({game:'sundance-adventure',format:1,slots:[{name:'x',data:{'sundance-v10-progress':'[bad'}}]})]){await run(`restoreBackup(${JSON.stringify(bad)})`);assert.equal(await run('localStorage.getItem(namedSaveKey)'),before)}
 // A save made before this update (no playtime, no metadata) still lists and loads
 await run("const p=JSON.parse(activeData()['sundance-v10-progress']);delete p.playSeconds;p.coins=7;localStorage.setItem(namedSaveKey,JSON.stringify([{name:'Old',data:{...activeData(),'sundance-v10-progress':JSON.stringify(p)},coins:7,updated:1}]))");
 await run("loadFrom='menu';openTitleSlots('loadSlots');cursor=0;render()");await press('a');await reloaded(()=>choose('Load save'));assert.equal(await run('coins'),7);assert.ok(await run('playSeconds<5'));
 // Storage failure never reports success
 await run("const real=Storage.prototype.setItem;window.__real=real;Storage.prototype.setItem=function(k,v){throw new DOMException('full','QuotaExceededError')};openNamedSaves()");
 assert.equal(await run("saveNamedSlot('Full')"),false);assert.match(await run('savesNotice'),/Could not save/);assert.equal(await run('writeAutosave()'),false);
 await run('Storage.prototype.setItem=window.__real;close()');
 // New game keeps manual saves
 await press('m');await choose('Return to Title');if(await run('titleSplash'))await press('a');await choose('New Game');await reloaded(()=>choose('Start new game'));assert.equal(await run('coins'),0);assert.equal(await run('screen'),'dress');assert.deepEqual(await slots(),['Old']);
 assert.deepEqual(errors,[]);
 console.log('PASS menu, status, options, save slots, autosave, load, backup/restore, old save, storage failure, new game');
 await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
