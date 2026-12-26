// Build 337 in a real browser: ski trick art on Stampede, the clinic card, the summit signpost and deleting a save.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.ttf':'font/ttf'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:480,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('sundance-skip-title-once','yes'));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady&&SundanceSprites.ready()");
  await page.evaluate("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';k2Noticed=true;pantsOwned=skisOwned=true;for(const k of ['jacket','blackpants','skis','loanerboots'])equipped[k]=true;for(const k of ['board','bindings','boots'])equipped[k]=false;saveGear();close();0");
  const frameOf=async()=>{for(let n=0;n<60;n++){const f=page.frames().find(f=>/\/downhill\/index/.test(f.url()));if(f&&await f.evaluate("typeof initialized!=='undefined'&&initialized&&mode==='set'").catch(()=>false))return f;await page.waitForTimeout(100)}throw Error('downhill did not start')};
  // Spread Eagle on a real Stampede jump: his own clothes, facing us, at skiing size.
  await page.evaluate("downhillProgress.learned.push('spreadeagle');enter('raySummit',184,120);close();launchDownhill('','stampede',null,true);0");
  let f=await frameOf();assert.equal(await f.evaluate("sport==='ski'&&eq.skis===true&&SundanceSprites.visible('ski-glide',eq).includes('ski-poles')"),true);
  await f.evaluate("globalThis.drawn=[];const real=SundanceSkiTricks.draw;globalThis.SundanceSkiTricks={...SundanceSkiTricks,draw:(g,id,im,x,y,w,p,o)=>{drawn.push([id,w,o?.view||'front',p]);return real(g,id,im,x,y,w,p,o)}};0");
  await page.keyboard.press('z');
  await f.waitForFunction("mode==='ride'");
  await f.evaluate("const q=FEATURES.find(q=>q.kind==='jump');run.y=q.y;run.x=q.x??center(q.y);enterFeature(q);0");
  await f.waitForFunction("mode==='air'");await page.keyboard.press('z');await f.waitForFunction("mode==='perform'&&drawn.length>3");
  assert.deepEqual(await f.evaluate("[...new Set(drawn.map(d=>d.slice(0,3).join(' ')))]"),['spreadeagle 32 front']);
  // Hair covers the back of a head; a face shows skin in the middle of it.
  const skin=await f.evaluate("(()=>{const c=document.createElement('canvas');c.width=c.height=100;const g=c.getContext('2d');SundanceSkiTricks.draw(g,'spreadeagle',null,50,85,64,.45,{eq});const d=g.getImageData(40,28,20,14).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i]>220&&d[i+1]>150&&d[i+1]<215&&d[i+2]>100)n++;return n})()");
  assert.ok(skin>20,'face pixels '+skin);
  await page.evaluate("detachDownhill();0");
  // Clinic Complete is a compact, centred card.
  await page.evaluate("enter('midway',184,120);close();launchSkiClinic('mutegrab');0");f=await frameOf();
  await page.keyboard.press('z');await f.waitForFunction("mode==='ride'||mode==='demo'");await f.evaluate("run.landCounts.mutegrab=2;finish();0");
  const card=await f.evaluate("(()=>{const s=document.querySelector('.screen').getBoundingClientRect(),c=document.querySelector('.clinic-card'),r=c.getBoundingClientRect();return {h:r.height/s.height,off:Math.abs((r.top+r.bottom)/2-(s.top+s.bottom)/2),fits:c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1,text:c.textContent}})()");
  assert.ok(card.h>.35&&card.h<.7,'height '+card.h);assert.ok(card.off<2);assert.equal(card.fits,true);assert.match(card.text,/Mute Grab.*2 landed.*Trick learned!/);
  await page.evaluate("detachDownhill();0");
  assert.deepEqual(await page.evaluate("(()=>{const i=summitImages.find(i=>/shared-post/.test(i.im.src));return [i.im.naturalWidth,i.im.naturalHeight,i.w,i.h]})()"),[124,84,62,42]);
  // Delete a save from Load Game with the buttons only.
  await page.evaluate("enter('ticketApproach',64,350);close();const mk=(name,updated)=>({name,data:activeData(),coins:7,updated});localStorage.setItem(namedSaveKey,JSON.stringify([mk('One',1e12),mk('Two',2e12),mk('Three',3e12)]));0");
  await page.evaluate("loadFrom='title';endGame();titleSplash=false;openTitleSlots('loadSlots');0");
  const press=async k=>{await page.keyboard.press(k);await page.waitForTimeout(120)},names=()=>page.evaluate("namedSlots().map(x=>x.name).join()"),state=()=>page.evaluate("[screen,cursor,slotReveal].join()");
  await press('ArrowLeft');assert.equal(await state(),'loadSlots,0,-1','the game in progress cannot be slid');
  await press('ArrowDown');await press('ArrowDown');await press('ArrowLeft');assert.equal(await state(),'loadSlots,2,2');
  await page.waitForTimeout(250);
  const slid=await page.evaluate("(()=>{const row=overlay.querySelector('.slot-row.revealed'),d=row.querySelector('[data-slot-delete]'),b=row.querySelector('[data-title-slot]'),q=d.getBoundingClientRect();return {over:b.getBoundingClientRect().right<=q.left,left:b.getBoundingClientRect().left<row.getBoundingClientRect().left,hit:document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)===d,text:d.textContent}})()");
  assert.deepEqual(slid,{over:true,left:true,hit:true,text:'Delete'});
  await press('ArrowRight');assert.equal(await state(),'loadSlots,2,-1');await press('ArrowLeft');await press('x');assert.equal(await state(),'loadSlots,2,-1','B slides it back');
  await press('ArrowLeft');await press('ArrowDown');assert.equal(await state(),'loadSlots,3,-1','moving on slides it back');await press('ArrowUp');
  const ask=async()=>{await press('ArrowLeft');await press('z');await page.waitForFunction("screen==='choice'&&!!overlay.querySelector('.options .selected')");for(let n=0;n<20&&await page.evaluate("dialogueMore()");n++)await page.waitForTimeout(100)};
  await ask();assert.equal(await page.evaluate("dialogue.join()"),'Are you absolutely sure you want to delete this save?');assert.equal(await page.evaluate("responses.map(o=>o.label).join()+cursor"),'Cancel,Delete0');
  await page.waitForTimeout(1500);await press('z');assert.equal(await names(),'One,Two,Three','Cancel comes first');assert.equal(await state(),'loadSlots,2,-1');
  await ask();await press('x');assert.equal(await names(),'One,Two,Three','B cancels too');
  await ask();await page.waitForTimeout(1500);await press('ArrowDown');await press('z');assert.equal(await names(),'One,Three');assert.equal(await state(),'loadSlots,2,-1');
  assert.doesNotMatch(await page.evaluate("[...overlay.querySelectorAll('[data-title-slot]')].map(b=>b.textContent).join()"),/Two/);
  assert.equal(await page.evaluate("JSON.stringify(JSON.parse(localStorage.getItem(namedSaveKey)).map(x=>x.name))"),'["One","Three"]');
  assert.deepEqual(errors,[]);
  console.log('PASS browser polish: Spread Eagle faces us, clinic card, signpost, deleting a save');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
