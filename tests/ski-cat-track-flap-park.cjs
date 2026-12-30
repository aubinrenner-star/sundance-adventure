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





const outfits={default:{jacket:true,pants:true,gloves:true},alternate:{insulated_jacket:true,blackpants:true,riding_gloves:true},helmet:{jacket:true,pants:true,gloves:true,ski_helmet:true,ski_goggles:true},flight:{jacket:true,pants:true,gloves:true,'blackhawk-flight-helmet':true},casual:{'gift-hoodie-olive':true,snow_pants:true,'gift-knit-gloves':true,'gift-beanie':true},noPoles:{jacket:true,pants:true,gloves:true,skipPoles:true},noGloves:{jacket:true,pants:true},shop:{jacket:true,pants:true,gloves:true,shop_skis:true}};
(async()=>{for(const mode of ['park','baby'])for(const [name,clothes] of Object.entries(outfits)){
 const b=await boot(mode),{r,c,screen,ready}=b,eq={ski_boots:true,...(!clothes.shop_skis?{skis:true}:{}),...(!clothes.skipPoles?{ski_poles:true}:{}),...clothes};
 b.store.set('sundance-v10-equipment',JSON.stringify(eq));r('SundanceRentals.refresh();readParkEquipment()');await ready();
 r('Object.assign(s,P.create(21,["cattrackflap"]));s.ski=true;s.available=[...P.TRICKS,...P.SKI].filter(t=>t.id==="cattrackflap");s.preferredSlots=["cattrackflap",null,null,null];'+(mode==='baby'?'s.story=true;s.storySport="ski";s.allowed=["cattrackflap"];':'')+'P.chooseLine(s,'+(mode==='baby'?1:0)+');P.prepare(s);P.start(s);readParkEquipment();var f='+(mode==='baby'?'P.LINES[s.line].features[0]':'P.LINES[0].features.find(f=>f.type==="jump")')+';s.run.x=f.x;s.run.y=f.y-45;s.run.speed=36;var tap=k=>{P.input(s,k,true);P.input(s,k,false)};for(let j=0;j<2000&&s.mode!=="trick";j++){if(s.mode==="ride"&&s.run.feature&&!s.run.courseJumpArmed)tap("a");P.tick(s,.01)}var reached=s.mode;tap("up");for(let j=0;j<2000&&s.mode!=="land";j++){s.run.x=f.x;P.tick(s,.01)}');
 assert.equal(r('reached'),'trick');assert.equal(r('s.run.move.id'),'cattrackflap');assert.equal(r('s.mode'),'land');await ready();
 const orig=c.SundanceSkiTricks,trace=[];c.SundanceSkiTricks={...orig,rearSkiFlapCell(...args){const im=orig.rearSkiFlapCell(...args);if(im)trace.push(args[1]);return im}};
 const previews=[];const base=r('rearPose("ski-straight-glide")');for(const [i,phase] of [.05,.18,.31,.45].entries()){
 const cell=orig.rearSkiFlapCell(base,phase);assert.ok(cell);const d=cell.getContext('2d').getImageData(0,0,112,120).data;
 const original=createCanvas(112,120);original.getContext('2d').drawImage(base,0,0);const a=original.getContext('2d').getImageData(0,0,112,120).data;
 for(let y=68;y<120;y++)for(let x=(y>=90?36:42);x<=(y>=90?76:70);x++){const j=(y*112+x)*4;assert.deepEqual(Array.from(d.slice(j,j+4)),Array.from(a.slice(j,j+4)),'fixed boots and skis '+mode+name+' '+x+','+y)}
 previews.push(crypto.createHash('sha256').update(Buffer.from(d)).digest('hex'));fs.writeFileSync(path.join(out,mode+'-'+name+'-cell-'+i+'.png'),cell.toBuffer('image/png'));
 }assert.equal(new Set(previews).size,4);
 const p=r('posePreview(P.find("cattrackflap"))');assert.ok(p.startsWith('data:image/png'));trace.length=0;
 r('var w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;tap("b");draw()');assert.equal(r('s.run.tricks.cattrackflap'),1);assert.equal(r('s.run.health'),5);assert.ok(r('s.run.flapUntil>s.run.time'));
 // Continue real engine time with no injected reward, alignment or active flap flag.
 for(let i=0;i<70;i++){r('P.tick(s,1/30);draw()');if(name==='default')fs.writeFileSync(path.join(out,mode+'-motion-'+String(i).padStart(3,'0')+'.png'),screen.toBuffer('image/png'))}
 assert.ok(trace.length>=20);assert.ok(r('s.run.time>=s.run.flapUntil'));const n=trace.length;r('draw()');assert.equal(trace.length,n);
 console.log('PASS',mode,name,'4 cels, fixed two ski contacts, native after-landing flap',trace.length,'frames');
 }assert.equal(missing.size,0,JSON.stringify([...missing]));})().catch(e=>{console.error(e.stack);process.exitCode=1});
