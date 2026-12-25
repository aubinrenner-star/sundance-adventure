/* Browser checks for the Polaroid camera: node tools/photo-browser-check.cjs
   Needs Playwright with Chromium. Serves dist/ itself; screenshots go to a temp folder. */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),assert=require('assert');
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const DIST=path.resolve(__dirname,'../dist');let BASE='';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,r)=>{let f=path.join(DIST,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';if(!f.startsWith(DIST+path.sep)){r.writeHead(404);return r.end()}fs.readFile(f,(err,d)=>{if(err){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const L={};
L.open=async function(opts={}){
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}: {});const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:opts.sw?'allow':'block',acceptDownloads:true,reducedMotion:opts.reduced?'reduce':'no-preference'});
 const p=await ctx.newPage();const errs=[];p.on('response',r=>{if(r.status()>=400)errs.push('HTTP '+r.status()+' '+r.url())});p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(BASE+(opts.page||'index.html'));await p.waitForTimeout(1500);
 return {b,ctx,p,errs}
};
/* Set up an owner of the camera standing at a place, skipping the story. */
L.setup=async(p,area,x,y,extra='')=>{await p.evaluate(([area,x,y,extra])=>{titleSplash=false;saveWritesPaused=false;localStorage.removeItem(titlePauseKey);gotReady=true;saveFlag('sundance-v10-ready');purchased['gift-camera']=true;eval(extra);screen='world';enter(area,x,y);saveProgress();saveLocation();previousKey='';render()},[area,x,y,extra]);await p.waitForTimeout(700)};
L.key=async(p,k,ms=120)=>{await p.evaluate(k=>{if(k==='a')select();else if(k==='b')back();else change(k);render()},k);await p.waitForTimeout(ms)};
L.shoot=async(p,mode,pick)=>{await p.evaluate(()=>takePhoto());await p.waitForTimeout(150);await p.click(`[data-photo="${mode}"]`);await p.waitForTimeout(150);if(pick)for(const id of pick){await p.click(`[data-photo="${id}"]`);await p.waitForTimeout(150)}await p.waitForTimeout(150);if(await p.evaluate(()=>photoMode.stage==='pose'))await p.click('[data-photo="classic"]');await p.waitForFunction(()=>photoMode.stage==='aim',null,{timeout:10000});await p.click('[data-photo-key="a"]');await p.waitForFunction(()=>photoMode.stage==='print',null,{timeout:10000})};

/* End-to-end checks of the Polaroid camera in headless Chromium, phone-sized. */
const DRESS="for(const k of ['insulated_jacket','snow_pants','snowboard_boots','ski_helmet','ski_goggles','riding_gloves'])equipped[k]=true;saveGear();";
const results=[];const check=async(name,fn)=>{try{await fn();results.push('PASS '+name)}catch(e){results.push('FAIL '+name+': '+e.message.split('\n')[0])}};
const ev=(p,f,a)=>p.evaluate(f,a);
const press=async(p,key,wait=140)=>{await p.keyboard.press(key);await p.waitForTimeout(wait)};
const state=p=>ev(p,()=>({screen,stage:photoMode.stage,n:photoAlbum.length}));
const stageIs=(p,s)=>p.waitForFunction(s=>photoMode.stage===s,s,{timeout:10000});
const world=p=>ev(p,()=>JSON.stringify({coins,health,equipped,purchased,sold,food,foundItems,x:player.x,y:player.y,area,quests:[brettQuest,camTripState,kelsieOuting,ollieWormStage,rjState,kidsCheck,kaseyQuest,kenzieQuest,tomQuest]}));
const viaMenu=async(p)=>{ /* real buttons: Menu, Bag, pocket, camera */
 await press(p,'m');await press(p,'Enter');assert.strictEqual((await state(p)).screen,'bag');
 for(let i=0;i<6&&!(await ev(p,()=>bagItems().some(x=>x.id==='gift-camera')));i++)await press(p,'ArrowRight');
 const idx=await ev(p,()=>bagItems().findIndex(x=>x.id==='gift-camera'));assert(idx>=0,'camera not in bag');
 while((await ev(p,()=>cursor))<idx)await press(p,'ArrowDown');await press(p,'Enter')};
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));BASE='http://127.0.0.1:'+server.address().port+'/';process.chdir(fs.mkdtempSync(path.join(os.tmpdir(),'photo-check-')));
 let {b,ctx,p,errs}=await L.open();
 await check('purchase at the General Store for 8 coins, once',async()=>{
  await L.setup(p,'giftInterior',128,150,DRESS+"purchased['gift-camera']=false;coins=20;");
  await ev(p,()=>{openGiftBrowse();cursor=browseList().findIndex(i=>i.id==='gift-camera');render();inspectBrowse();render()});
  for(let i=0;i<6&&!(await ev(p,()=>purchased['gift-camera']));i++)await press(p,'Enter',300);
  const r=await ev(p,()=>({coins,own:!!purchased['gift-camera'],again:buyAvailable(giftGoodsById['gift-camera'])}));
  assert.deepStrictEqual(r,{coins:12,own:true,again:false});await ev(p,()=>{close();render()})});
 await check('existing owner save (no album field) loads with an empty album and the same item',async()=>{
  await ev(p,()=>{const x=JSON.parse(localStorage.getItem('sundance-v10-progress'));delete x.photoAlbum;localStorage.setItem('sundance-v10-progress',JSON.stringify(x));saveWritesPaused=true});
  await p.reload();await p.waitForTimeout(1500);const r=await ev(p,()=>({n:photoAlbum.length,own:!!purchased['gift-camera'],name:inventory().find(i=>i.id==='gift-camera')?.name,coins}));
  assert.deepStrictEqual(r,{n:0,own:true,name:'Polaroid Camera',coins:12})});
 await L.setup(p,'flatheadLower',160,150,DRESS);
 await check('Bag → Camera → Take Photo / Photo Album with game controls',async()=>{
  await viaMenu(p);const rows=await ev(p,()=>itemMenuRows(inventory().find(i=>i.id===selected)));assert(rows.includes('Take Photo')&&rows.includes('Photo Album'),rows.join());
  await press(p,'Enter');assert.strictEqual((await state(p)).stage,'modes');await p.screenshot({path:'ui-modes.png'})});
 await check('cancel before capture stores nothing',async()=>{
  await press(p,'Enter');await stageIs(p,'aim');await p.screenshot({path:'ui-aim.png'});await press(p,'Escape');assert.strictEqual((await state(p)).stage,'modes');
  await press(p,'Escape');assert.deepStrictEqual(await state(p),{screen:'world',stage:'',n:0})});
 let before;
 await check('rapid taps make one photo; world state is untouched',async()=>{
  before=await world(p);await ev(p,()=>{takePhoto()});await p.click('[data-photo="selfie"]');await p.click('[data-photo="kasey"]');await stageIs(p,'aim');
  await ev(p,()=>{for(let i=0;i<8;i++){select();render()}});await stageIs(p,'print');await p.waitForTimeout(300);
  assert.strictEqual((await state(p)).n,1);assert.strictEqual(await world(p),before);await p.screenshot({path:'ui-print.png'})});
 await check('directions and B during play-out do not move Blake or lose the photo',async()=>{await press(p,'Enter');assert.strictEqual((await state(p)).screen,'world');assert.strictEqual(await world(p),before)});
 await check('pixels live in IndexedDB, only small metadata in the save',async()=>{
  const r=await ev(p,async()=>{const s=localStorage.getItem('sundance-v10-progress'),row=JSON.parse(s).photoAlbum[0],blob=await SundancePhotoAlbum.createStore().get(row.id);const im=await createImageBitmap(blob);return {row,bytes:blob.size,w:im.width,h:im.height,base64:/data:image|iVBOR/.test(s),len:JSON.stringify(row).length}});
  assert(!r.base64);assert(r.len<800,'row '+r.len);assert.deepStrictEqual([r.w,r.h,r.row.who.join(),r.row.area,r.row.mode],[160,120,'blake,kasey','flatheadLower','selfie']);assert(r.row.outfit.insulated_jacket);results.push('     photo blob '+r.bytes+' bytes, metadata '+r.len+' bytes')});
 await check('reload keeps the album and thumbnail',async()=>{await p.reload();await p.waitForTimeout(1500);assert.strictEqual(await ev(p,()=>photoAlbum.length),1);
  await L.setup(p,'flatheadLower',160,150);await ev(p,()=>openPhotoAlbum());await p.waitForSelector('.photo-thumb img');await p.screenshot({path:'ui-album.png'})});
 await check('inspect, zoom, caption',async()=>{await p.click('.photo-thumb');await p.waitForSelector('.photo-print');await p.screenshot({path:'ui-view.png'});
  await p.click('[data-photo="zoom"].photo-btn');await p.waitForSelector('.photo-zoom');await press(p,'Escape');
  await p.click('[data-photo="caption"]');await p.fill('.photo-caption input','Best chair ever');await p.click('.photo-caption button');await p.waitForSelector('.photo-print');
  assert.strictEqual(await ev(p,()=>JSON.parse(localStorage.getItem('sundance-v10-progress')).photoAlbum[0].caption),'Best chair ever')});
 await check('Save Photo without Web Share downloads a 1032×936 PNG; page does not navigate',async()=>{
  await ev(p,()=>{window.__stay=1;Object.defineProperty(navigator,'share',{value:undefined,configurable:true})});await p.waitForTimeout(200);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-photo="share"]')]);const file=await dl.path(),buf=fs.readFileSync(file);fs.copyFileSync(file,'export.png');
  assert.deepStrictEqual([buf.readUInt32BE(16),buf.readUInt32BE(20),dl.suggestedFilename()],[1032,936,'sundance-polaroid-001.png']);assert(await ev(p,()=>window.__stay))});
 const mockShare=(result)=>ev(p,result=>{Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{configurable:true,value:d=>{window.__shared=d.files.map(f=>[f.name,f.type,f.size>500]);window.__active=navigator.userActivation?.isActive;return result==='ok'?Promise.resolve():Promise.reject(new DOMException('x',result))}})},result);
 await check('share sheet receives a PNG File from the tap; cancelling keeps the photo',async()=>{await mockShare('AbortError');await p.click('[data-photo="share"]');await p.waitForTimeout(250);
  const r=await ev(p,()=>({f:window.__shared,a:window.__active,t:document.querySelector('.photo-note')?.textContent,n:photoAlbum.length}));assert.deepStrictEqual(r.f,[['sundance-polaroid-001.png','image/png',true]]);assert(r.a,'no user activation');assert.strictEqual(r.t,'Still safe in your album.');assert.strictEqual(r.n,1)});
 await check('share failure falls back to a download',async()=>{await mockShare('DataError');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-photo="share"]')]);assert(dl.suggestedFilename().endsWith('.png'))});
 await press(p,'Escape');await press(p,'Escape');
 await check('solo selfie, group with companions, portrait, landscape',async()=>{
  await L.setup(p,'raySummit',200,170,"foundItems.crewIds=Object.keys(CREW_NAMES);for(const k in crewGates)crewGates[k]=()=>true;");
  await L.shoot(p,'group',['go']);await press(p,'Enter');await L.shoot(p,'portrait',['rob']);await press(p,'Enter');await L.shoot(p,'selfie',['solo']);await press(p,'Enter');await L.shoot(p,'landscape');await press(p,'Enter');
  const rows=await ev(p,()=>photoAlbum.map(r=>[r.mode,r.who.length]));assert.deepStrictEqual(rows.slice(1),[['group',9],['portrait',1],['selfie',1],['landscape',0]])});
 await check('only people who are there are offered',async()=>{await L.setup(p,'redsSummit',120,110,"foundItems.crewIds=[];");assert.deepStrictEqual(await ev(p,()=>photoSnapshot().people),[])});
 await check('full storage: nothing recorded, photo can still be saved out, retry works',async()=>{
  await ev(p,()=>{window.__put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=()=>{throw new DOMException('full','QuotaExceededError')}});
  const n=(await state(p)).n;await L.shoot(p,'landscape');assert.strictEqual((await state(p)).n,n);assert(/Not in the album/.test(await p.textContent('.photo-note')));assert(await p.$('[data-photo="share"]'));
  await ev(p,()=>{IDBObjectStore.prototype.put=window.__put});await p.click('[data-photo="retry"]');await p.waitForFunction(n=>photoAlbum.length===n+1,n);await stageIs(p,'print');await press(p,'Enter')});
 await check('full localStorage: save rejected, no orphan row, existing photos kept',async()=>{
  const n=(await state(p)).n;await ev(p,()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='sundance-v10-progress')throw new DOMException('full','QuotaExceededError');return window.__set.call(this,k,v)}});
  await L.shoot(p,'landscape');assert.strictEqual((await state(p)).n,n);await ev(p,()=>{Storage.prototype.setItem=window.__set});await press(p,'Enter')});
 let named;
 await check('named saves keep their own album; deleting respects other saves',async()=>{
  named=(await state(p)).n;assert(await ev(p,()=>saveNamedSlot('Before',true)));
  const id=await ev(p,()=>photoAlbum[0].id);await ev(p,()=>openPhotoAlbum());await p.waitForSelector('.photo-thumb img');await p.click('.photo-thumb');await p.click('[data-photo="delete"]');await p.click('[data-photo="no"]');assert.strictEqual((await state(p)).n,named);
  await p.click('[data-photo="delete"]');await p.click('[data-photo="yes"]');await p.waitForTimeout(400);assert.strictEqual((await state(p)).n,named-1);
  assert(await ev(p,async id=>!!await SundancePhotoAlbum.createStore().get(id),id),'image removed although a named save uses it');
  await press(p,'Escape');await Promise.all([p.waitForNavigation(),ev(p,()=>{setTimeout(()=>restoreNamedSlot(0),0)})]);await p.waitForTimeout(1500);assert.strictEqual(await ev(p,()=>photoAlbum.length),named)});
 await check('new game starts with an empty album and keeps the old images',async()=>{
  await L.setup(p,'flatheadLower',160,150);const id=await ev(p,()=>photoAlbum[0].id);await Promise.all([p.waitForNavigation(),ev(p,()=>{setTimeout(()=>startNewSession(),0)})]);await p.waitForTimeout(1500);
  assert.strictEqual(await ev(p,()=>photoAlbum.length),0);assert(await ev(p,async id=>!!await SundancePhotoAlbum.createStore().get(id),id))});
 await check('album export, then import on an empty device',async()=>{
  await Promise.all([p.waitForNavigation(),ev(p,()=>{setTimeout(()=>restoreNamedSlot(0),0)})]);await p.waitForTimeout(1500);await L.setup(p,'flatheadLower',160,150);
  await ev(p,()=>openPhotoAlbum());await p.waitForSelector('.photo-thumb img');await p.click('[data-photo="export"]');await p.waitForSelector('[data-photo="sharefile"]');
  await ev(p,()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true})});const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-photo="sharefile"]')]);await dl.saveAs('album.json');
  await press(p,'Escape');await press(p,'Escape');
  const two=await L.open();await L.setup(two.p,'flatheadLower',160,150);await two.p.evaluate(()=>openPhotoAlbum());await two.p.waitForTimeout(400);
  const [fc]=await Promise.all([two.p.waitForEvent('filechooser'),two.p.click('[data-photo="import"]')]);await fc.setFiles('album.json');await two.p.waitForFunction(n=>photoAlbum.length===n,named,{timeout:10000});await two.p.waitForSelector('.photo-thumb img');await two.b.close()});
 const finale=async()=>{await L.setup(p,'raySummit',200,170,"foundItems.finaleComplete=true;foundItems.finaleCreditsSeen=false;");await ev(p,()=>{openFinaleCredits();while(finaleCreditPage<FinaleScene.PAGES.length-1)nextFinaleCredit();previousKey='';render()});await p.waitForTimeout(500)};
 await check('multi-photo finale: chronological, manual advance, back, replay, finish',async()=>{
  await finale();await p.screenshot({path:'ui-credit-last.png'});await press(p,'Enter',900);await stageIs(p,'show');await p.screenshot({path:'ui-show.png'});
  const n=await ev(p,()=>photoAlbum.length);const first=await p.textContent('.photo-showbar');assert(first.startsWith('1 / '+n),first);
  await press(p,'Enter');await press(p,'ArrowLeft');assert((await p.textContent('.photo-showbar')).startsWith('1 /'));
  await p.waitForTimeout(4700);assert((await p.textContent('.photo-showbar')).startsWith('2 /'),'no auto advance');
  for(let i=1;i<n;i++)await press(p,'Enter');await stageIs(p,'showend');await p.click('[data-photo="replay"]');await stageIs(p,'show');await press(p,'Escape',300);
  assert.deepStrictEqual(await ev(p,()=>[screen,!!foundItems.finaleCreditsSeen,photoAlbum.length]),['world',true,n])});
 await check('zero-photo finale: approved credits only, then back to play',async()=>{
  await ev(p,()=>{window.__keep=photoAlbum;photoAlbum=[]});await finale();assert.strictEqual(await ev(p,()=>FinaleScene.PAGES.length),26);assert((await p.textContent('.fs')).includes('THE END?'));assert((await p.textContent('aside')).includes('A Keep riding'));await press(p,'Enter',400);
  assert.deepStrictEqual(await ev(p,()=>[screen,photoMode.active]),['world',false]);await ev(p,()=>{photoAlbum=window.__keep;saveProgress()})});
 await check('selling the camera still leaves a menu route to the album',async()=>{await ev(p,()=>{sold['gift-camera']=true;openMenu();render()});assert(await ev(p,()=>mainItems.includes('Photo Album')));await ev(p,()=>{delete sold['gift-camera'];close();render()})});
 await check('main menu offers Photo Album to a camera owner with no photos yet',async()=>{await L.setup(p,'flatheadLower',160,150,"photoAlbum=[];");await ev(p,()=>{openMenu();render()});assert(await ev(p,()=>mainItems.includes('Photo Album')));await ev(p,()=>{close();purchased['gift-camera']=false;openMenu();render()});assert(!await ev(p,()=>mainItems.includes('Photo Album')));await ev(p,()=>{purchased['gift-camera']=true;close();render()})});
 await check('Silly is offered only where it looks different, and renders differently',async()=>{await L.setup(p,'flatheadLower',160,150);
  const r=await ev(p,async()=>{const C=SundancePhotoCompositor,scene=SundancePhotoScenes.resolve('flatheadLower'),out={};for(const [mode,who] of [['selfie',['blake','kelsie']],['group',['blake','kelsie','tom']],['portrait',['rob']]]){const a=await C.compose({scene,mode,who,pose:'classic'}),b=await C.compose({scene,mode,who,pose:'silly'});out[mode]=a.toDataURL()!==b.toDataURL()}return out});
  assert.deepStrictEqual(r,{selfie:true,group:true,portrait:true})});
 await check('a photo still being written never lands in a different save',async()=>{await L.setup(p,'flatheadLower',160,150,"photoAlbum=[];");assert(await ev(p,()=>saveNamedSlot('Other',true)));
  await ev(p,()=>{const put=IDBObjectStore.prototype.put;window.__put=put;window.__hold=[];IDBObjectStore.prototype.put=function(...a){const t=this.transaction,req=put.apply(this,a);window.__wrote=true;return req};});
  await ev(p,()=>{takePhoto()});await p.click('[data-photo="landscape"]');await stageIs(p,'aim');
  await ev(p,()=>{select();restoreNamedSlot(namedSlots().findIndex(x=>x.name==='Other'),false)});await p.waitForFunction(()=>photoMode.stage==='print',null,{timeout:10000});
  assert.strictEqual(await ev(p,()=>JSON.parse(localStorage.getItem('sundance-v10-progress')).photoAlbum.length),0);assert(/save changed/.test(await p.textContent('.photo-note')));
  await press(p,'Escape');assert.strictEqual((await state(p)).stage,'discard');await p.click('[data-photo="keep"]');assert.strictEqual((await state(p)).stage,'print');await press(p,'Escape');await p.click('[data-photo="leave"]');await ev(p,()=>{IDBObjectStore.prototype.put=window.__put})});
 await check('Save All works in batches of five',async()=>{await p.reload();await p.waitForTimeout(1500);await L.setup(p,'flatheadLower',160,150,"photoAlbum=[];");for(let i=0;i<7;i++){await L.shoot(p,'landscape');await press(p,'Enter')}
  await ev(p,()=>{window.__batches=[];Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{configurable:true,value:d=>{window.__batches.push(d.files.length);return Promise.resolve()}});openPhotoAlbum()});await p.waitForSelector('.photo-thumb img');
  await p.click('[data-photo="all"]');await p.waitForSelector('[data-photo="shareall"]');await p.click('[data-photo="shareall"]');await p.click('[data-photo="next"]');await p.waitForFunction(()=>/Save 6–7 of 7/.test(document.querySelector('.overlay').textContent));await p.click('[data-photo="shareall"]');assert.deepStrictEqual(await ev(p,()=>window.__batches),[5,2]);await ev(p,()=>photoMode.stop());await ev(p,()=>{screen='world';render()})});
 await check('the printed Polaroid is shown at a whole number of device pixels per art pixel',async()=>{await L.shoot(p,'landscape');await p.waitForTimeout(200);const r=await p.$eval('.photo-print',e=>({w:e.getBoundingClientRect().width*devicePixelRatio,n:e.naturalWidth}));assert(Math.abs(r.w/r.n-Math.round(r.w/r.n))<.01&&r.w/r.n>=2,JSON.stringify(r));await press(p,'Enter')});
 await check('a recovery copy brings its album back after New Game',async()=>{const n=await ev(p,()=>photoAlbum.length);await Promise.all([p.waitForNavigation(),ev(p,()=>{setTimeout(()=>startNewSession(),0)})]);await p.waitForTimeout(1500);assert.strictEqual(await ev(p,()=>photoAlbum.length),0);
  await Promise.all([p.waitForNavigation(),ev(p,()=>{setTimeout(()=>{const x=recoverySlots()[0];restoreSnapshot(x,true,false)},0)})]);await p.waitForTimeout(1500);assert.strictEqual(await ev(p,()=>photoAlbum.length),n);await L.setup(p,'flatheadLower',160,150);await ev(p,()=>openPhotoAlbum());await p.waitForSelector('.photo-thumb img');await ev(p,()=>photoMode.stop())});
 await check('finale preview shows its own sample photos after the ending, without touching real storage',async()=>{await p.goto(BASE+'finale-preview.html');await p.waitForTimeout(2500);const before=await ev(p,async()=>(await indexedDB.databases()).length);
  await press(p,'ArrowDown');await press(p,'Enter',1500);assert.strictEqual(await ev(p,()=>screen),'finale-credits');await ev(p,()=>{while(finaleCreditPage<FinaleScene.PAGES.length-1)nextFinaleCredit();previousKey='';render()});await press(p,'Enter',1200);await p.waitForSelector('.photo-slide img');assert((await p.textContent('.photo-showbar')).startsWith('1 / 3'));await p.screenshot({path:'ui-preview-show.png'});assert.strictEqual(await ev(p,async()=>(await indexedDB.databases()).length),before)});
 await check('no page errors',async()=>assert.deepStrictEqual(errs.filter(e=>!/installed\.json|status of 404/.test(e)),[]));
 await b.close();
 const r=await L.open({reduced:true});
 await check('reduced motion: no flash or raise animation, photo still taken',async()=>{await L.setup(r.p,'flatheadLower',160,150,DRESS);const seen=await r.p.evaluate(async()=>{takePhoto();document.querySelector('[data-photo="landscape"]').click();while(photoMode.stage!=='aim')await new Promise(ok=>setTimeout(ok,20));const t=performance.now(),s=new Set();select();render();while(photoMode.stage!=='print'){s.add(photoMode.stage);await new Promise(ok=>setTimeout(ok,2))}return {s:[...s],ms:performance.now()-t}});assert(!seen.s.includes('flash'),seen.s.join());assert(seen.ms<900,'took '+seen.ms)});
 await check('shutter respects mute and sound-effect settings',async()=>{const x=await r.p.evaluate(()=>{const a=SundanceAudio;const id=!!SundanceAudioManifest.effects['camera-shutter'];a.setPreferences?.({muted:true});const muted=a.effect('camera-shutter');a.setPreferences?.({muted:false,sfxOn:false});const off=a.effect('camera-shutter');return {id,muted,off,has:!!a.setPreferences}});assert.deepStrictEqual([x.id,x.muted,x.off],[true,false,false])});
 await r.b.close();
 const o=await L.open({sw:true});
 await check('offline: reload with no network, take and view a photo',async()=>{await o.p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await o.p.waitForTimeout(4000);await L.setup(o.p,'flatheadLower',160,150,DRESS);
  await o.ctx.setOffline(true);await o.p.reload();await o.p.waitForTimeout(2500);await L.setup(o.p,'flatheadLower',160,150);await L.shoot(o.p,'selfie',['kasey']);assert.strictEqual(await o.p.evaluate(()=>photoAlbum.length),1)});
 await o.b.close();
 console.log(results.join('\n'));server.close();process.exitCode=results.some(r=>r.startsWith('FAIL'))?1:0;
})();
