const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'),out=process.env.STATION_PROOF||path.resolve(__dirname,'../map-station-native-proof');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(dist,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));if(!f.startsWith(dist+path.sep))return r.writeHead(403).end();fs.readFile(f,(e,d)=>e?r.writeHead(404).end():r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(d))});
(async()=>{await new Promise(f=>server.listen(0,'127.0.0.1',f));const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--mute-audio']});
try{for(const host of (process.env.STATION_HOST?[process.env.STATION_HOST]:['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])){
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const f=CanvasRenderingContext2D.prototype.fillText;window.__mapHeader=[];CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){if(this.canvas.classList?.contains('inline-trail-map')&&y===10)window.__mapHeader.push({t,x,w:this.measureText(t).width});return f.call(this,t,x,y,...args)}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/'+host);await p.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady",null,{timeout:20000});await p.waitForTimeout(300);
 const run=s=>p.evaluate(s);
 const cases=[['rayBase','Ray’s Lift Base'],['schoolApproach','Ray’s Lift Base','lift'],['midway','Ray’s Midway'],['raySummit','Ray’s Summit'],['redsBase','Red’s Lift Base'],['redsSummit','Red’s Summit'],['jakesLower','Jake’s Lower Station'],['jakesLower','Jake’s Mid-load','jakes-mid'],['jakesUpper','Jake’s Upper Station'],['flatheadLower','Flathead Lower Station'],['flatheadUpper','Flathead Upper Station'],['ticketApproach',''],['schoolApproach','','far'],['bearclawInterior','']];
 for(const [area,name,near] of cases){
 const res=await p.evaluate(({id,near})=>{close();let sp=typeof SUNDANCE_HUBS!=='undefined'?SUNDANCE_HUBS[id]?.spawn:null;enter(id,sp?.x||100,sp?.y||100);close();if(near==='lift'){const e=entities.find(e=>e.type==='lift');player.x=e.x;player.y=e.y+15}else if(near==='jakes-mid'){player.x=165;player.y=88}else if(near==='far'){player.x=60;player.y=180}openMap('board');render();return {name:currentMapStation(),marker:currentMapMarker(),area,mode:inlineMap.signature()[0]}},{id:area,near});
 assert.equal(res.area,area);assert.equal(res.name,name);assert.equal(res.mode,0);
 const draw=()=>run('window.__mapHeader=[];drawInlineTrailMap();window.__mapHeader');
 const overview=await draw();assert.ok(overview.some(x=>x.t==='SUNDANCE TRAILS'));assert.ok(overview.some(x=>x.t==='OVERVIEW'));
 if(name)assert.equal(await p.locator('.inline-map-summary[role=img]').getAttribute('aria-label'),'You Are Here: '+name);
 for(let level=1;level<=5;level++){
  if(level===1){await p.locator('#a').tap();await p.waitForTimeout(60)}else await run("inlineMap.command('a');render()");
  const arr=await draw(),zoom=arr.find(x=>x.t==='ZOOM '+(level+1)+'X'),label=arr.find(x=>x.t===(name||'SUNDANCE TRAILS'));
  assert.ok(zoom,JSON.stringify(arr));assert.ok(label,JSON.stringify(arr));assert.ok(label.x+label.w+4<=zoom.x,JSON.stringify(arr));
  assert.deepEqual(await run('currentMapMarker()'),res.marker,'historical marker unmoved');
  if(name&&level===2&&['raySummit','jakesLower','flatheadUpper'].includes(area))await p.locator('.inline-trail-map').screenshot({path:path.join(out,host+'-'+area+(near?'-'+near:'')+'.png')});
 }
 await run("inlineMap.command('m');render()");const index=await draw();assert.ok(!index.some(x=>x.t===name),'trail menu must not show the station key');await run("inlineMap.command('m');inlineMap.command('b');render()");
 console.log(host,area,near||'',name||'no station','all five zoom levels');
 }
 assert.deepEqual(errors,[]);await c.close();
}}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
