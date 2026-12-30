const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
// Staged learned IDs, actual native canvas renderers and feature/landing inputs.
// Set CROSS_SPORT_OUTPUT to retain native PNGs and trace JSON.
const missing=new Set();const dist=path.resolve('dist'),out=process.env.SKI_RENDER_OUTPUT||fs.mkdtempSync(path.join(require('os').tmpdir(),'sundance-ski-render-'));fs.mkdirSync(out,{recursive:true});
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

const rows=[],sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const outfit={JP:{jacket:true,pants:true},ALT:{insulated_jacket:true,blackpants:true},SB:{'gift-boxers':true}};
const gear=(sport,clothes)=>({...clothes,gloves:true,...(sport==='ski'?{skis:true,ski_boots:true,ski_poles:true}:{board:true,boots:true,bindings:true})});
(async()=>{
 for(const mode of ['park','baby']){
  const b=await boot(mode),{r,screen,ready}=b;
  r(`globalThis.poseCalls=[];const origRear=rearPose,origSki=drawParkSkier;
  rearPose=function(p){poseCalls.push('board:'+p);return origRear(p)};
  drawParkSkier=function(...args){poseCalls.push('ski');return origSki(...args)};`);
  for(const sport of ['ski','snowboard'])for(const [name,clothes] of Object.entries(outfit)){
   const eq=gear(sport,clothes);b.store.set('sundance-v10-equipment',JSON.stringify(eq));
   r('readParkEquipment();SundanceRentals.refresh();Object.assign(s,P.create(21,["back360"]));s.ski='+JSON.stringify(sport==='ski')+';s.available=[...P.TRICKS,...P.SKI].filter(t=>t.id==="back360");s.preferredSlots=["back360",null,null,null];'+(mode==='baby'?'s.story=true;s.storySport='+JSON.stringify(sport)+';s.allowed=["back360"];':'')+'P.chooseLine(s,'+(mode==='baby'&&sport==='ski'?1:0)+');P.prepare(s);P.start(s);readParkEquipment();var f='+(mode==='baby'?'P.LINES[s.line].features[0]':'P.LINES[0].features.find(f=>f.type==="jump")')+';var tap=k=>{P.input(s,k,true);P.input(s,k,false)};s.run.x=f.x;s.run.y=f.y-45;s.run.speed=36;');
   await ready();
   async function capture(state,draw='drawRear()'){
    // Warm immediately acquired image data, then measure actual draw calls.
    r(draw);await ready();r('poseCalls.length=0;'+draw);
    const trace=JSON.parse(r('JSON.stringify(poseCalls)'));
    const png=screen.toBuffer('image/png');rows.push({mode,sport,name,state,trace,sha:sha(png)});
    assert.ok(trace.some(t=>sport==='ski'?t==='ski':t.startsWith('board:')),mode+' '+sport+' '+state+' correct renderer');
    if(sport==='ski'&&!process.env.SKI_BASELINE)assert.equal(trace.some(t=>t.startsWith('board:')),false,mode+' '+state+' must not resolve unused board pose');
    if(sport==='snowboard')assert.ok(!trace.includes('ski'),mode+' '+state+' snowboard uses normal pose');
    if(name==='JP')fs.writeFileSync(path.join(out,[mode,sport,name,state].join('-')+'.png'),png);
   }
   await capture('approach');
   // Real engine jump selection and launch. No direct scoring injection.
   r('for(let j=0;j<2000&&s.mode!=="trick";j++){if(s.mode==="ride"&&s.run.feature&&!s.run.courseJumpArmed)tap("a");P.tick(s,.01)}if(s.mode!=="trick")throw Error("park trick prompt "+s.mode);');
   await capture('picker');
   r('tap("up");if(s.run.move?.id!=="back360")throw Error("pick failed")');
   await capture('takeoff');
   r('for(let j=0;j<2000&&s.mode!=="land";j++){s.run.x=f.x;P.tick(s,.01)}if(s.mode!=="land")throw Error("landing unavailable");s.run.stage=P.landingWindow(s).duration*.45;');
   await capture('midair');
   if(sport==='ski')await capture('legacyTop','drawTop()');
   r('var w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;tap("b");');
   assert.equal(r('s.run.tricks.back360'),1,'original selected reward once');await capture('landed');
   console.log('PASS',mode,sport,name,'real input launch and landing');
  }
 }
 assert.equal(missing.size,0);
 fs.writeFileSync(path.join(out,'pose-matrix.json'),JSON.stringify({rows,missing:[...missing]},null,2));
 console.log('TOTAL',rows.length,'native frames;',rows.filter(x=>x.sport==='ski'&&x.trace.some(t=>t.startsWith('board:'))).length,'ski frames resolved unused snowboard pose');
 if(!process.env.SKI_RENDER_OUTPUT)fs.rmSync(out,{recursive:true,force:true});
})().catch(e=>{console.error(e.stack);process.exitCode=1});
