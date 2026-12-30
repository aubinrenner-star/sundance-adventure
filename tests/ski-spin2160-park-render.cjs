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





const outfits={standard:{jacket:true,pants:true,gloves:true},alternate:{insulated_jacket:true,blackpants:true,gloves:true},helmet:{jacket:true,pants:true,gloves:true,ski_helmet:true,ski_goggles:true},casual:{'gift-hoodie-olive':true,snow_pants:true,'gift-knit-gloves':true,'gift-beanie':true},flight:{jacket:true,pants:true,gloves:true,'blackhawk-flight-helmet':true},shirtlessPants:{pants:true,gloves:true},jacketBoxers:{jacket:true,'gift-boxers':true,gloves:true},jacketPanties:{jacket:true,'gift-panties':true,gloves:true},branded:{jacket:true,pants:true,gloves:true,skis:false,shop_skis:true,ski_armada_arv96:true,skiboot_alltrack:true}};
(async()=>{for(const mode of ['park','baby']){
 const hashes=new Set();
 for(const [outfit,clothes] of Object.entries(outfits)){
  const b=await boot(mode),{r,c,screen,ready}=b,eq={...clothes,skis:true,ski_boots:true,ski_poles:true};
  b.store.set('sundance-v10-equipment',JSON.stringify(eq));r('SundanceRentals.refresh();readParkEquipment();BabyTrickArt.preloadBlake('+JSON.stringify(eq)+',"rear")');await ready();
  r('Object.assign(s,P.create(21,["spin2160"]));s.ski=true;s.available=P.TRICKS.filter(t=>t.id==="spin2160");s.preferredSlots=["spin2160",null,null,null];'+(mode==='baby'?'s.story=true;s.storySport="ski";s.allowed=["spin2160"];':'')+'P.chooseLine(s,'+(mode==='baby'?1:0)+');P.prepare(s);P.start(s);readParkEquipment();var f='+(mode==='baby'?'P.LINES[s.line].features[0]':'P.LINES[0].features.find(f=>f.type==="jump")')+';s.run.x=f.x;s.run.y=f.y-60;s.run.speed=36;var tap=k=>{P.input(s,k,true);P.input(s,k,false)};');
  await ready();let armed=false,chosen=false,landed=false,after=0,frames=0,trace=[];
  const orig=c.SundanceSkiTricks;c.SundanceSkiTricks={...orig,drawRearSpin2160(...args){const ok=orig.drawRearSpin2160(...args);if(ok)trace.push(args[4]);return ok}};
  const folder=path.join(out,mode+'-'+outfit);fs.mkdirSync(folder,{recursive:true});
  for(let i=0;i<1300;i++){b.time(1000+i*1000/60);const st=r('s.mode');if(!armed&&st==='ride'&&r('!!s.run.feature')){r('tap("a")');armed=true}if(!chosen&&st==='trick'){r('tap("up")');chosen=true}if(!landed&&chosen&&st==='land'&&r('s.run.stage>=P.landingWindow(s).duration*(P.landingWindow(s).from+P.landingWindow(s).to)/2')){r('tap("b")');landed=true;assert.equal(r('s.run.tricks.spin2160'),1)}if(chosen&&(st==='land'||landed)){r('draw()');await ready();r('draw()');if(outfit==='standard')fs.writeFileSync(path.join(folder,String(frames++).padStart(4,'0')+'.png'),screen.toBuffer('image/png'));if(trace.length&&!fs.existsSync(path.join(folder,'pose.png')))fs.writeFileSync(path.join(folder,'pose.png'),screen.toBuffer('image/png'))}if(landed&&++after>=24)break;r('P.tick(s,1/60)')}
  assert.ok(armed&&chosen&&landed,mode+' '+outfit+' '+r('s.mode'));assert.equal(r('s.run.health'),5);assert.ok(trace.length>0,mode+' '+outfit+' did not render Ski 2160');assert.ok(trace.some(v=>v<.08)&&trace.some(v=>v>.92));assert.ok(new Set(trace.map(v=>orig.spin2160Phase(v).step)).size>=20,JSON.stringify(trace));
  for(let n=0;n<=24;n++){const phase=orig.spin2160Phase(n/24);assert.equal(phase.step,n);assert.equal(phase.cel,n%4);assert.equal(phase.turns,6);const cel=createCanvas(112,120),cg=cel.getContext('2d');assert.ok(orig.drawRearSpin2160(cg,56,110,112,n/24,eq,r('aerialStraight()'),r('spinCrouch()')),mode+' '+outfit+' '+n);assert.ok(cg.getImageData(0,0,112,120).data.some((v,i)=>i%4===3&&v>0));if(n<4||outfit==='standard')fs.writeFileSync(path.join(folder,'cel-'+String(n).padStart(2,'0')+'.png'),cel.toBuffer('image/png'))}
  if(outfit==='standard'){const a=createCanvas(112,120),z=createCanvas(112,120),straight=r('aerialStraight()');assert.ok(orig.drawRearSpin2160(a.getContext('2d'),56,110,112,.125,eq,straight,r('spinCrouch()')));assert.ok(orig.drawRearSpin2160(z.getContext('2d'),56,110,112,.125,{...eq,ski_poles:false},straight,r('spinCrouch()')));assert.notDeepEqual(a.toBuffer('image/png'),z.toBuffer('image/png'),'poles only when equipped');for(let n=1;n<4;n++){const c=createCanvas(112,120);assert.ok(orig.drawRearSpin2160(c.getContext('2d'),56,110,112,n/24,{...eq,ski_poles:false},straight,r('spinCrouch()')));fs.writeFileSync(path.join(folder,'no-pole-'+n+'.png'),c.toBuffer('image/png'))}}
  const cell=createCanvas(120,120),g=cell.getContext('2d');assert.ok(orig.drawRearSpin2160(g,60,110,112,.125,eq,r('aerialStraight()'),r('spinCrouch()')));const hash=crypto.createHash('sha256').update(cell.toBuffer('image/png')).digest('hex');assert.ok(!hashes.has(hash),mode+' duplicate '+outfit);hashes.add(hash);fs.writeFileSync(path.join(folder,'cell.png'),cell.toBuffer('image/png'));
  assert.ok(r('skiPreview({id:"spin2160"})').startsWith('data:image/png'));console.log('PASS',mode,outfit,'real landed Ski 2160, renderer frames',trace.length,'score',r('s.run.score'),'health',r('s.run.health'));
 }
}assert.equal(missing.size,0,JSON.stringify([...missing]));})().catch(e=>{console.error(e.stack);process.exitCode=1});
