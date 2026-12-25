// Dialogue standard: every line fits two measured lines; pages advance one press at a time; events fire once.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const root=path.join(__dirname,'..','dist'),shots=process.env.SHOTS,wait=ms=>new Promise(f=>setTimeout(f,ms));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.png':'image/png'};
// Every quoted or template string inside the first argument of each say([...]) call.
function literals(source){
 const out=[];let at=0;
 while((at=source.indexOf('say([',at))>=0){
  let i=at+5,depth=1;
  while(i<source.length&&depth){const c=source[i];
   if(c==="'"||c==='"'||c==='`'){let j=i+1,s='';while(j<source.length&&source[j]!==c){if(source[j]==='\\'){s+=source[j+1]==='n'?'\n':source[j+1];j+=2}else s+=source[j++]}
    if(s.length>3&&/ /.test(s)&&!/dialogueText\($/.test(source.slice(i-13,i)))out.push(c==='`'?s.replace(/\$\{[^}]*\}/g,'999'):s);i=j}
   else if(c==='[')depth++;else if(c===']')depth--;i++}
  at=i;
 }
 return out;
}
(async()=>{
 const files=['index.html',...fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.js')).map(f=>'assets/'+f)],sources=files.map(f=>fs.readFileSync(path.join(root,f),'utf8'));
 const code=[...new Set(sources.flatMap(literals))],refs=[...new Set(sources.flatMap(s=>[...s.matchAll(/dialogueText\(["']([^"']+)["']\)/g)].map(m=>m[1])))];
 const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));
 const browser=await chromium.launch(),context=await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:shots?2:1,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=s=>page.evaluate(s),ready=async()=>{await page.waitForFunction('typeof gameFontsReady!=="undefined"&&gameFontsReady&&!roomPending()');await wait(300)};
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await ready();
 await run("gotReady=true;saveFlag('sundance-v10-ready');equipped.board=true;equipped.jacket=true;equipped.pants=true;saveGear();saveProgress();close()");
 const press=async k=>{await page.keyboard.press(k);await wait(90)},shot=async n=>{if(shots){await wait(120);await page.screenshot({path:path.join(shots,n+'.png')})}};
 const open=async js=>{await run(js+";previousKey='';render()");await wait(150)};

 // 1. Validate all text, at three widths.
 const sheet=await run('Object.entries(sundanceDialogueRows)');
 const missing=await run(`${JSON.stringify(refs)}.filter(k=>!(k in sundanceDialogueRows))`);assert.deepEqual(missing,[],'dialogueText keys missing from the sheet');
 const all=[...new Set([...sheet.map(x=>x[1]),...code])],problems=[];
 for(const [width,height] of [[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});await wait(400);
  problems.push(...(await run(`(()=>{const fits=dialogueMeasure(false),bad=[],clean=s=>s.replace(/\\s+/g,'');for(const text of ${JSON.stringify(all)}){const pages=paginateText(text,fits),body=text.trim().replace(DIALOGUE_SPEAKERS,'');if(!pages.length)bad.push('empty: '+text);else if(pages.some(p=>!p.text.trim()||!fits(p.text)))bad.push('too big: '+text);else if(clean(pages.map(p=>p.text).join(''))!==clean(body.replace(/\\f/g,'')))bad.push('words lost: '+text)}return bad})()`)).map(x=>width+'px '+x));
 }
 assert.deepEqual(problems,[]);
 // Characters outside the pixel font's ranges would fall back to another font.
 const odd=[...new Set(all.join('').match(/[^\x20-\x7e\n\f\u00a0-\u017e\u2013\u2014\u2018-\u201e\u2022\u2026\u2190-\u2199\u25b2\u25b6\u25bc\u25c0\u2665\u2713\u0400-\u045f]/g)||[])];
 assert.deepEqual(odd,[],'unsupported characters');
 // Only the shared renderer may build a dialogue box.
 assert.equal(sources.join('').match(/class="panel dialogue/g).length,3,'a new hand-built dialogue box bypasses dialogueHTML()');
 await page.setViewportSize({width:390,height:664});await wait(400);

 // 2. Advancement: one press, one page; choices only after the last page; callbacks once.
 const long='Kenzie: I’m trying to plan our next Targhee trip, but getting everyone to agree on a date is turning into a nightmare. Apparently we’re all adults with responsibilities now.';
 await open(`window.hits=0;window.done=0;say([${JSON.stringify(long)}],[{label:'Count me in.',action:()=>{hits++;say(['See you there.'],[],false,()=>{done++;close()})}},{label:'Maybe later.',action:close}])`);
 const total=await run('dialoguePages().length');assert.ok(total>=3);await shot('long-first-page');
 assert.equal(await run("overlay.querySelectorAll('.options').length"),0);assert.equal(await run("overlay.querySelector('.speaker').textContent"),'Kenzie');
 assert.ok(await run("(()=>{const d=overlay.querySelector('.dialogue').getBoundingClientRect(),s=document.querySelector('.screen').getBoundingClientRect();return d.height<s.height*.4})()"),'box stays compact');
 await press('ArrowDown');assert.equal(await run('cursor'),0);
 await press('Enter');assert.equal(await run('dialogue.page'),1);
 await press('x');assert.equal(await run('dialogue.page'),2,'B reads on when there is nothing to cancel');
 await page.keyboard.down('Enter');for(let i=0;i<5;i++)await page.keyboard.down('Enter');await page.keyboard.up('Enter');await wait(150);
 assert.equal(await run('dialogue.page'),Math.min(3,total-1),'holding A moves one page');
 while(await run('dialogueMore()'))await press('Enter');assert.equal(await run('hits'),0);await shot('branch-choices');
 await press('Enter');assert.equal(await run('hits'),1);assert.equal(await run('dialogue[0]'),'See you there.');await press('Enter');assert.equal(await run('done'),1);assert.equal(await run('screen'),'world');
 // Touch: a tap on the box advances exactly once, and movement stays frozen under it.
 await open(`window.done=0;say([${JSON.stringify(long)}],[],false,()=>{done++;close()})`);const at=await run('[player.x,player.y]');
 await page.keyboard.down('ArrowRight');await wait(300);await page.keyboard.up('ArrowRight');assert.deepEqual(await run('[player.x,player.y]'),at);
 await page.tap('.overlay .dialogue');await wait(200);assert.equal(await run('dialogue.page'),1);
 for(let i=1;i<total;i++){await page.tap('.overlay .dialogue');await wait(200)}assert.equal(await run('done'),1);assert.equal(await run('screen'),'world');
 // Manual breaks, dynamic text, short text.
 await open("say(['Wait for it…\\fThere it is.'])");assert.equal(await run('dialoguePages().length'),2);
 await open("say(['Short line.'])");assert.equal(await run('dialoguePages().length'),1);await shot('short');
 await open("say(['You have '+123456+' coins and a Commemorative Sundance Long Sleeve from '+new Date(2026,11,23).toDateString()+'. +3 coins for you.'])");await shot('dynamic');
 // Text speeds: first press finishes the page, the next turns it.
 for(const speed of ['slow','normal','fast']){await run(`setOption('textSpeed','${speed}')`);await open(`say([${JSON.stringify(long)}])`);await press('Enter');assert.equal(await run('dialogue.page||0'),0,speed);await press('Enter');assert.equal(await run('dialogue.page'),1,speed)}
 await run("setOption('textSpeed','instant')");
 // Menu over a conversation, then rotate: the box re-pages and keeps working.
 await open(`say([${JSON.stringify(long)}])`);await press('Enter');await page.setViewportSize({width:844,height:390});await wait(500);assert.ok(await run('dialogue.page<dialoguePages().length'));await shot('sideways');
 for(let i=0;i<8&&await run('screen')!=='world';i++)await press('m');assert.equal(await run('screen'),'world');
 assert.deepEqual(errors,[]);
 console.log('PASS '+all.length+' strings fit two lines at three widths; paging, choices, touch, speeds and callbacks verified');
 await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
