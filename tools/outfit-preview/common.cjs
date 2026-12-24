const http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp'};
const wait=ms=>new Promise(f=>setTimeout(f,ms));
async function launch(root){
 const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));const browser=await chromium.launch(),context=await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'}),errors=[];
 // Fast clock: every frame advances a virtual 33 ms, roughly 8x real time. Game rules are unchanged.
 await context.addInitScript(()=>{let vt=0,q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};performance.now=()=>vt;setInterval(()=>{vt+=33;for(const cb of q.splice(0))try{cb(vt)}catch(e){setTimeout(()=>{throw e})}},4)});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await wait(1500);
 const run=s=>page.evaluate(s);
 const tap=async k=>{await page.evaluate(k=>{setHeld('t',k);release('t')},k);await wait(60)};
 const ready=()=>run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.helmet=true;saveGear();coins=50;saveProgress();close()");
 // Put Blake on a walkable spot beside an entity so that A selects it. Searches only ground connected to the current spot.
 const approach=spec=>page.evaluate(spec=>{const want=entities.find(e=>e.type===spec.type&&e.x===spec.x&&e.y===spec.y)||(spec.live&&{type:spec.type,x:spec.x,y:spec.y});if(!want)return 'missing';
  const start=[Math.round(player.x),Math.round(player.y)],seen=new Set([start+'']),q=[start],old={x:player.x,y:player.y,f:player.facing};
  for(let i=0;i<q.length&&i<40000;i++){const[x,y]=q[i];if(Math.hypot(x-want.x,y-want.y)<34){player.x=x;player.y=y;for(const f of'udlr'){player.facing=f;const n=nearest();if(n&&n.type===want.type&&n.x===want.x&&n.y===want.y)return 'ok'}}
   for(const[a,b]of[[x+3,y],[x-3,y],[x,y+3],[x,y-3]])if(!seen.has(a+','+b)&&valid(a,b)){seen.add(a+','+b);q.push([a,b])}}
  player.x=old.x;player.y=old.y;player.facing=old.f;return 'unreachable'},spec);
 const state=()=>run("({screen,area,x:Math.round(player.x),y:Math.round(player.y),d:screen==='dialog'||screen==='choice'?dialogue[0]:'',c:screen==='choice'?responses.filter(Boolean).map(r=>r.label):[]})");
 const close=async()=>{await browser.close();server.close()};
 return{page,run,tap,ready,approach,state,close,errors,wait};
}
module.exports={launch,wait};
