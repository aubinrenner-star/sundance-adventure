// The ending's scenes: every page renders, friends' art loads, and it hands Blake back to the mountain.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
const {chromium,devices}=(()=>{try{return require('playwright')}catch{return require('/opt/npm-tools/node_modules/playwright/index.js')}})();
const root=path.join(__dirname,'..','dist'),types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json'};
(async()=>{const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{const page=await (await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage(),errors=[],missing=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/finale|characters|world|riders/.test(r.url()))missing.push(r.url())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/finale-preview.html');await page.waitForTimeout(1500);
  await page.locator('#a').tap();await page.waitForTimeout(300);
  await page.evaluate(()=>{close();photoAlbum=[];foundItems.finaleComplete=true;enter('schoolApproach',344,105);openFinaleCredits()});
  const count=await page.evaluate(()=>FinaleScene.PAGES.length);
  for(let i=0;i<count;i++){await page.waitForTimeout(i&&await page.evaluate(()=>!!FinaleScene.PAGES[finaleCreditPage].snap)?2300:700);
   assert.equal(await page.evaluate(()=>screen+':'+finaleCreditPage),'finale-credits:'+i);
   assert.equal(await page.locator('.fs').count(),1,'page '+i+' renders');
   assert.equal(await page.locator('.fs img').evaluateAll(a=>a.every(im=>im.complete&&im.naturalWidth>0)),true,'page '+i+' art');
   if(await page.evaluate(()=>FinaleScene.PAGES[finaleCreditPage].kind==='talk')){assert.equal(await page.locator('.fs .panel.dialogue.named .speaker').count(),1,'page '+i+' uses the game dialogue box and name tag');
    assert.deepEqual(await page.evaluate(()=>{const p=document.querySelector('.fs .panel.dialogue p'),b=p.parentElement,im=document.querySelector('.fs-scene'),w=document.querySelector('.screen').clientWidth;return [p.getBoundingClientRect().bottom<=b.getBoundingClientRect().bottom,im.naturalWidth===Math.round(w*devicePixelRatio)]}),[true,true],'page '+i+' text fits and the picture matches the screen pixel for pixel')}
   await page.locator('#a').tap();
  }
  await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>screen+':'+area),'world:schoolApproach');
  // B/Menu arm an explicit exit instead of skipping immediately.
  await page.evaluate(()=>openFinaleCredits());await page.waitForTimeout(700);
  await page.locator('#b').tap();assert.equal(await page.evaluate(()=>finaleExitArmed),true);assert.equal(await page.evaluate(()=>screen),'finale-credits');
  await page.locator('#a').tap();assert.equal(await page.evaluate(()=>finaleExitArmed),false);assert.equal(await page.evaluate(()=>finaleCreditPage),0);
  await page.locator('#m').tap();await page.locator('#b').tap();assert.equal(await page.evaluate(()=>screen),'world');
  // Scooch, shutter, print in order; B mid-huddle cancels the rest; B out of the player's own photos returns to the ending card.
  const snap=await page.evaluate(()=>{window.heard=[];const old=audioFx;audioFx=id=>{heard.push(id);return old(id)};openFinaleCredits();finaleCreditPage=FinaleScene.PAGES.findIndex(q=>q.snap)-1;finaleTurned=0;previousKey='';return finaleCreditPage+1});
  await page.locator('#a').tap();await page.waitForTimeout(400);assert.equal(await page.locator('.fs-huddle').count(),1);await page.waitForTimeout(1900);
  assert.deepEqual(await page.evaluate(()=>heard.filter(id=>!id.startsWith('murmur-'))),['split-stride','outfit-cloth','camera-shutter','polaroid-print']);
  await page.locator('#b').tap();assert.equal(await page.evaluate(()=>finaleCreditPage),snap-1);await page.waitForTimeout(650);await page.locator('#a').tap();await page.waitForTimeout(250);await page.locator('#b').tap();
  await page.evaluate(()=>{heard.length=0});await page.waitForTimeout(1900);assert.deepEqual(await page.evaluate(()=>heard),[]);assert.equal(await page.evaluate(()=>finaleCreditPage),snap-1);
  await page.evaluate(async()=>{await seedPreviewPhotos();finaleCreditPage=FinaleScene.PAGES.length-1;finaleTurned=0;finaleHold=0;previousKey=''});await page.locator('#a').tap();
  await page.waitForFunction(()=>screen==='photo'&&photoMode.stage==='show');await page.locator('#a').tap();await page.locator('#b').tap();assert.equal(await page.evaluate(()=>photoMode.stage),'show');
  await page.locator('#b').tap();assert.equal(await page.evaluate(()=>screen+':'+finaleCreditPage),'finale-credits:'+(count-1));assert.equal(await page.locator('.fs').count(),1);
  assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);console.log('finale scenes ok:',count,'pages');
 }finally{await browser.close();server.close()}
})();
