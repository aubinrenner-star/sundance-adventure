const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
// Staged learned IDs, actual native canvas renderers and feature/landing inputs.
// Set CROSS_SPORT_OUTPUT to retain native PNGs and trace JSON.
const missing=new Set();const dist=path.resolve('dist'),out=process.env.CROSS_SPORT_OUTPUT||fs.mkdtempSync(path.join(require('os').tmpdir(),'sundance-cross-sport-'));fs.mkdirSync(out,{recursive:true});
const pages={downhill:'downhill/index.html',pipeline:'pipeline/index.html',park:'terrain-park/index.html',baby:'terrain-park/baby-park.html'};
const modes=Object.fromEntries(Object.entries(pages).map(([m,p])=>[m,[...fs.readFileSync(path.join(dist,p),'utf8').matchAll(/<script[^>]*src="([^"?]+)(?:\?[^"]*)?"/g)].map(x=>path.relative(dist,path.resolve(m==='downhill'?dist:path.dirname(path.join(dist,p)),x[1]))).filter(x=>!/(audio\/|arcade-sounds|finale-|woozy-fx)/.test(x))]));
modes.downhill.push('assets/trail-routes-v35.js');
async function boot(mode){
 const screen=createCanvas(320,288),noop=()=>{},elements=new Map(),buttons=['up','down','left','right','a','b'].map(k=>({dataset:{key:k},addEventListener:noop,style:{},setPointerCapture:noop,classList:{add:noop,remove:noop}}));
 const root=mode==='downhill'?dist:path.join(dist,['park','baby'].includes(mode)?'terrain-park':'pipeline'),screenId=mode==='downhill'?'slope':['park','baby'].includes(mode)?'park':'screen';
 let t=1000;const imgList=[],store=new Map(),events={};
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:'',getContext:()=>screen.getContext('2d')});return elements.get(id)}
 function LocalImage(){const im=new NativeImage();let src='';Object.defineProperty(im,'src',{set(v){src=v;const p=v.startsWith('file:')?fileURLToPath(v.split('?')[0]):path.resolve(root,v.split('?')[0]);if(v.startsWith('data:'))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,Buffer.from(v.split(',')[1],'base64'));else if(fs.existsSync(p))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(p));else {missing.add(mode+':'+v);return;}imgList.push(im);if(im.onload)im.onload()},get(){return src}});return im}
 const doc={getElementById:id=>id===screenId?screen:el(id),querySelectorAll:q=>q==='[data-key]'?buttons:[],querySelector:()=>el('misc'),documentElement:{classList:{add:noop}},body:{append:noop},addEventListener:noop,createElement:n=>n==='canvas'?createCanvas(112,120):el(n)};
 const parent={postMessage:noop};
 const c=vm.createContext({console,document:doc,Image:LocalImage,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},performance:{now:()=>t},requestAnimationFrame:noop,location:{search:'',origin:'http://local'},URL,URLSearchParams,addEventListener:(k,f)=>{events[k]=f},parent});
 c.window=c;c.globalThis=c;c.parent=mode==='downhill'?parent:c;c.SKI_ART_BASE=mode==='downhill'?'':'../';
 const read=f=>{const p=path.join(dist,f);doc.currentScript={src:pathToFileURL(p).href};vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:f})};
 for(const f of modes[mode])read(f);
 const r=s=>vm.runInContext(s,c),ready=()=>Promise.all(imgList.splice(0).map(im=>im.decode().catch(()=>{})));await ready();

 r(`globalThis.spinTrace=[]; for(const name of ['SundanceSkiTricks','SundanceTrickMotion']){const a=globalThis[name];if(a?.draw)globalThis[name]={...a,draw(...args){const ret=a.draw(...args);if(ret)spinTrace.push({renderer:name,id:args[name==='SundanceSkiTricks'?1:5],progress:args[6],asset:!!(args[name==='SundanceSkiTricks'?2:1])});return ret}}}`);
 return {r,screen,ready,time:v=>{t=v},store,c,hostTap:k=>{for(const down of [true,false])events.message({source:parent,origin:'http://local',data:{type:'sundance-run-key',runId:'matrix',key:k,down}})}};
}





const eq={jacket:true,pants:true,gloves:true,skis:true,ski_boots:true,ski_poles:true};
(async()=>{for(const type of ['rail','box'])for(const id of ['ollie','nosepress','tailpress']){
 const b=await boot('park'),{r,c,screen,ready}=b;b.store.set('sundance-v10-equipment',JSON.stringify(eq));r('SundanceRentals.refresh();readParkEquipment();BabyTrickArt.preloadBlake('+JSON.stringify(eq)+',"rear")');await ready();
 r('Object.assign(s,P.create(21,['+JSON.stringify(id)+']));s.ski=true;s.available=[...P.TRICKS,...P.SKI].filter(t=>t.id==='+JSON.stringify(id)+');s.preferredSlots=['+JSON.stringify(id)+',null,null,null];P.chooseLine(s,0);P.prepare(s);P.start(s);readParkEquipment();var f=P.LINES[0].features.find(f=>f.type==='+JSON.stringify(type)+');s.run.x=f.x;s.run.y=f.y-35;s.run.speed=23;var tap=k=>{P.input(s,k,true);P.input(s,k,false)};P.tick(s,.025);tap("a");');
 assert.equal(r('s.mode'),'trick');r('tap("up")');assert.equal(r('s.run.move.id'),id);
 const original=c.SundanceSkiTricks,trace=[];c.SundanceSkiTricks={...original,drawRearHopPress(...args){const ok=original.drawRearHopPress(...args);if(ok)trace.push({mode:r('s.mode'),p:args[5]});return ok}};
 for(let j=0;j<1000&&['ride','takeoff','balance'].includes(r('s.mode'));j++){r('if(s.mode==="balance"){s.held.clear();if(s.run.balance>.035)s.held.add("left");else if(s.run.balance<-.035)s.held.add("right")}P.tick(s,.01);draw()')}
 assert.equal(r('s.mode'),'land');assert.ok(trace.some(x=>x.mode==='balance'&&x.p>=.8),JSON.stringify(trace.slice(-3)));r('var w=P.landingWindow(s);while(s.mode==="land"&&s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);tap("b");draw()');assert.equal(r('s.run.tricks['+JSON.stringify(id)+']'),1);assert.equal(r('s.run.health'),5);console.log('PASS',type,id,'balanced through real timed landing; distinct approved pose');
}assert.equal(missing.size,0,JSON.stringify([...missing]));})().catch(e=>{console.error(e.stack);process.exitCode=1});
