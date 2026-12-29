const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const dist=path.resolve(__dirname,'../dist'),out=process.env.VIEWPORT_PROOF||path.resolve(__dirname,'../viewport-native-proof');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(dist,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(dist+path.sep)){r.writeHead(403).end();return}fs.readFile(f,(e,d)=>{if(e)return r.writeHead(404).end();if(/\/(index|new-game|sprite-repair-v14|finale-preview)\.html$/.test(f)&&path.dirname(f)===dist){if(process.env.VIEWPORT_BEFORE==='1')d=require('node:child_process').execFileSync('git',['show','HEAD:dist/'+path.basename(f)]);d=d.toString().replace('viewport-fit=cover,user-scalable=no','viewport-fit=cover,user-scalable=yes,maximum-scale=5')}r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(d)})});
(async()=>{
 await new Promise(f=>server.listen(0,'127.0.0.1',f));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});
 try{
 for(const host of (process.env.VIEWPORT_HOST?[process.env.VIEWPORT_HOST]:['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])){
  const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+host);await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});
  const cdp=await c.newCDPSession(p);
  const metrics=()=>p.evaluate(()=>{const v=visualViewport,m=document.querySelector('main');function rect(el){let r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}return {scale:v.scale,view:[v.offsetLeft,v.offsetTop,v.offsetLeft+v.width,v.offsetTop+v.height],main:rect(m),a:rect(document.getElementById('a')),b:rect(document.getElementById('b')),pad:rect(document.querySelector('nav')),menu:rect(document.getElementById('m')),layout:[m.offsetWidth,m.offsetHeight],fit:document.documentElement.classList.contains('sundance-fit-zoom'),state:typeof screen==='string'?screen:null}});
  const inside=(r,v)=>r[0]>=v[0]-1&&r[1]>=v[1]-1&&r[2]<=v[2]+1&&r[3]<=v[3]+1;
  const check=m=>{for(const k of ['main','a','b','pad','menu'])assert.ok(inside(m[k],m.view),JSON.stringify(m))};
  const base=await metrics();check(base);assert.equal(base.fit,false);await p.screenshot({path:path.join(out,host+'-normal.png')});
  // Chromium respects user-scalable=no. Permit browser zoom in this test only
  // to reproduce Safari's independent visual viewport state. Never modify
  // viewport metadata in production.
  await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});await p.waitForTimeout(250);
  let zoom=await metrics();console.log(host,'zoom',JSON.stringify(zoom));assert.ok(zoom.scale>1.5,'real visual viewport zoom');
  if(process.env.VIEWPORT_BEFORE==='1'){assert.equal(zoom.fit,false);assert.ok(!inside(zoom.main,zoom.view));await p.screenshot({path:path.join(out,host+'-before.png')});await c.close();continue}
  assert.equal(zoom.fit,true);check(zoom);assert.deepEqual(zoom.layout,base.layout);await p.screenshot({path:path.join(out,host+'-after.png')});
  // Native CDP tap targets physical touch location (visualViewport-relative).
  // Playwright .tap uses CSS box coordinates and can be unreliable while zoomed.
  const nativeTap=async(id)=>{const xy=await p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect(),v=visualViewport;return{x:r.x+r.width/2-v.offsetLeft,y:r.y+r.height/2-v.offsetTop}},id);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[xy]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(100)};
  await p.evaluate(()=>{window.__viewportA=0;document.querySelector('#a').addEventListener('touchstart',()=>window.__viewportA++,{passive:true})});
  await nativeTap('a');assert.equal(await p.evaluate(()=>window.__viewportA),1,'A button receives genuine touch while visual viewport zoomed');assert.equal(await p.evaluate(()=>held.size),0,'no stuck controls');
  // An editable field must not drop an already recovered console into its
  // previous cropped state. Blur resumes viewport fitting.
  await p.evaluate(()=>{const input=document.createElement('input');input.style.cssText='position:absolute;left:50%;top:50%;font-size:16px';input.id='zoom-test-input';document.querySelector('main').append(input);input.focus({preventScroll:true})});
  await p.waitForTimeout(100);assert.equal((await metrics()).fit,true);
  await p.evaluate(()=>{const input=document.getElementById('zoom-test-input');input.blur();input.remove()});
  await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:3});await p.waitForTimeout(250);zoom=await metrics();assert.ok(zoom.scale>2.5);check(zoom);assert.deepEqual(zoom.layout,base.layout);
  await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});await p.waitForTimeout(250);
  const reset=await metrics();console.log(host,'reset',JSON.stringify(reset));assert.equal(reset.fit,false);assert.equal(reset.scale,1);check(reset);assert.deepEqual(reset.layout,base.layout);
  assert.deepEqual(errors,[]);await c.close();
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
