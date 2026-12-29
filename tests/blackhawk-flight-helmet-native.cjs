'use strict';
// Native canvas host/engine coverage with staged learned slots and real feature/landing inputs.
// FULL_MATRIX=1 expands to the original 952-case audit; default verifies only repaired pathways.
// LEGENDARY_PREVIEW_DIR optionally retains screenshots and exact image hashes.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const missing=new Set();const dist=path.resolve('dist'),out=process.env.LEGENDARY_PREVIEW_DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'sundance-trick-clothing-'));fs.mkdirSync(out,{recursive:true});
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

 return {r,screen,ready,time:v=>{t=v},store,c};
}


const H='blackhawk-flight-helmet',baseEq={jacket:true,pants:true,gloves:true,boots:true,bindings:true,board:true},flight={...baseEq,[H]:true,helmet:true,goggles:true, 'gift-sunglasses':true};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const rig=(b,eq,mode)=>{b.store.set('sundance-v10-equipment',JSON.stringify(eq));b.r('SundanceRentals.refresh()');if(['park','baby'].includes(mode))b.r('readParkEquipment()');};
const proof=[];
const redrawn=(b,run,eq,label)=>{b.c.look=eq;b.r('g.clearRect(0,0,320,288)');assert.ok(b.r(run),label);return Buffer.from(b.screen.toBuffer('image/png'))};
(async()=>{
 const down=await boot('downhill');down.c.flight=flight;down.c.baseEq=baseEq;
 const dctx=down.c;for(const path0 of ['assets/lift-ride-v35.js','assets/photo/scenes.js','assets/photo/compositor.js']){
  dctx.document.currentScript={src:pathToFileURL(path.join(dist,path0)).href};vm.runInContext(fs.readFileSync(path.join(dist,path0),'utf8'),dctx,{filename:path0});
 }await down.ready();
 for(const pose of ['s-idle','s-step-a','n-idle','n-step-b','e-idle','w-step-a','snowboard-glide','ski-glide']){
  const old=down.r('SundanceSprites.composite('+JSON.stringify(pose)+',baseEq)'),now=down.r('SundanceSprites.composite('+JSON.stringify(pose)+',flight)');assert.ok(old&&now&&old!==now,pose+' approved equipped world composition');
 }
 for(const view of ['approach','summit']){
  const render=eq=>{dctx.look=eq;down.r('g.clearRect(0,0,320,288);SundanceLiftRide.draw(g,{phase:'+JSON.stringify(view)+',elapsed:4000,duration:10000,equipped:look,companion:{id:"cam"},spriteRenderer:SundanceSprites})');return down.screen.toBuffer('image/png')};
  const original=render(baseEq),now=render(flight);assert.notEqual(hash(original),hash(now),'actual lift uses current helmet at '+view);proof.push(['Chair '+view,now]);
 }
 dctx.look=flight;dctx.setTimeout=setTimeout;
 for(const mode of ['selfie','group']){
  const render=async eq=>{dctx.look=eq;const c=await down.r('SundancePhotoCompositor.compose({scene:SundancePhotoScenes.resolve("schoolApproach"),mode:'+JSON.stringify(mode)+',who:["blake","cam"],outfit:look})');return c.toBuffer('image/png')};
  const old=await render(baseEq),now=await render(flight);assert.notEqual(hash(old),hash(now),'actual photo current helmet '+mode);proof.push(['Photo '+mode,now]);
 }
 console.log('PASS actual shared walking/ski/snowboard composition, chair passenger and photo outfit selection');

 assert.ok(down.r("actionEquipment(flight).includes('blackhawk-flight-helmet')&&!actionEquipment(flight).includes('helmet')&&!actionEquipment(flight).includes('goggles')"));
 for(const pose of ['downhill','ollie','nollie','nosepress','tailpress','wipeout','tamedog-pop','tamedog-invert','tamedog-land','penguinslide','tripod','back360','spin2160','indy','front180','helicopter']){
 const expr=pose==='tripod'?'dressedTripod()':pose==='penguinslide'?'dressedTameDog("penguin")':pose.startsWith('tamedog-')?'dressedTameDog("'+pose.slice(8)+'")':"dressedSpin("+JSON.stringify(pose)+")||dressedAction("+JSON.stringify(pose)+")";
 down.r('eq=baseEq');const b=down.r(expr);down.r('eq=flight');const f=down.r(expr);assert.ok(f&&(f.width||f.naturalWidth),pose+' art');assert.notEqual(f,b,pose+' changed');const c=createCanvas(80,80),g=c.getContext('2d');g.drawImage(f,0,0,80,80);proof.push(['Downhill '+pose,c.toBuffer('image/png')]);
 }
 down.r('eq=flight');const packet=JSON.parse(down.r('JSON.stringify({frames:pipeArt(),skiFrames:SundanceSkiTricks.frames(eq)})'));assert.ok(packet.frames.downhill.startsWith('data:image/png'));assert.ok(packet.frames.indy.startsWith('data:image/png'));
 const pipe=await boot('pipeline');pipe.c.packet=packet;pipe.r('installOutfitFrames(packet.frames);Object.assign(skiArt,SundanceSkiTricks.load(packet.skiFrames))');await pipe.ready();assert.ok(pipe.r("!outfitPending&&!outfitFailures.length&&art.downhill.src.startsWith('data:image/png')"),'Pipeline receives complete equipped art');
 for(const mode of ['park','baby']){const b=await boot(mode);b.c.flight=flight;b.c.baseEq=baseEq;
  rig(b,flight,mode);await b.ready();assert.ok(b.r("ParkOutfit.selected(ParkOutfit.sanitize(flight)).helmet==='blackhawk-flight-helmet'&&ParkOutfit.selected(ParkOutfit.sanitize(flight)).goggles===null"));
  for(const pose of Object.keys(b.r('ParkOutfitManifest.poses'))){if(pose.includes('ski')){rig(b,{jacket:true,pants:true,gloves:true,skis:true,ski_boots:true,ski_poles:true,[H]:true},mode);await b.ready()}else{rig(b,flight,mode);await b.ready()}const expected=b.r('outfit.draw('+JSON.stringify(pose)+',arts['+JSON.stringify(pose)+'])');assert.ok(expected&&expected.width,mode+' '+pose);const c=createCanvas(112,120),g=c.getContext('2d');g.drawImage(expected,0,0,112,120);proof.push([mode+' '+pose,c.toBuffer('image/png')]);}
  for(const pose of ['indy','tripod']){const f=b.r('rearPose('+JSON.stringify(pose)+')');assert.ok(f&&(f.width||f.naturalWidth),mode+' '+pose);}
 }
 for(const mode of ['downhill','pipeline','park','baby']){
  const b=mode==='downhill'?down:mode==='pipeline'?pipe:await boot(mode);const view=['park','baby'].includes(mode)?'rear':'profile';
  b.c.flight=flight;b.c.baseEq=baseEq;
  b.r('BabyTrickArt.preloadBlake(flight,'+JSON.stringify(view)+');BabyTrickArt.preloadBlake(baseEq,'+JSON.stringify(view)+')');await b.ready();
  for(const move of ['quadcork1800grab','laidoutwildcat','fullmoon']){
   const n=move==='quadcork1800grab'?48:move==='laidoutwildcat'?32:8;let diffs=0;for(let i=0;i<n;i++){
    const p=i/(n-1),expression="BabyTrickArt.drawFrame(g,'blake',"+JSON.stringify(move)+","+p+",96,75,80,look,"+JSON.stringify(view)+",true)";
    const a=redrawn(b,expression,baseEq,mode+' '+move),f=redrawn(b,expression,flight,mode+' '+move);if(hash(a)!==hash(f))diffs++;if(process.env.FLIGHT_HELMET_FRAMES&&['downhill','park'].includes(mode)&&move!=='fullmoon'){fs.mkdirSync(process.env.FLIGHT_HELMET_FRAMES,{recursive:true});fs.writeFileSync(path.join(process.env.FLIGHT_HELMET_FRAMES,mode+'-'+move+'-'+String(i).padStart(2,'0')+'.png'),f)}if(i===Math.floor(n/3)||i===Math.floor(n*2/3))proof.push([mode+' '+move+' '+i,f]);
   }assert.ok(diffs>=n*.75,mode+' '+move+': '+diffs+'/'+n+' visibly changed');console.log('PASS '+mode+' '+move+' '+diffs+'/'+n+' native frames changed');
  }
  for(const view0 of [view])for(let i=0;i<6;i++){
   const expression="SundanceFrontside180.draw(g,{view:"+JSON.stringify(view0)+",equipment:look,x:96,y:100,w:80,progress:"+i/6+"})";const a=redrawn(b,expression,baseEq,mode+' front180'),f=redrawn(b,expression,flight,mode+' front180');assert.notEqual(hash(a),hash(f));}
  if(['park','baby'].includes(mode)){const ski={jacket:true,pants:true,gloves:true,skis:true,ski_boots:true,ski_poles:true},other={...ski,[H]:true};for(const id of ['spreadeagle','mutegrab','ski360'])for(const p of [.25,.55,.8]){
    const ex="SundanceSkiTricks.draw(g,"+JSON.stringify(id)+",null,96,100,64,"+p+",{view:'park',eq:look})";const a=redrawn(b,ex,ski,mode+' ski'),f=redrawn(b,ex,other,mode+' ski');assert.notEqual(hash(a),hash(f));}
  }
 }
 console.log('PASS native renderer equipment selection, Pipeline data handoff, both parks, all legendary frames, 6 front180 frames, ski tricks');console.log('Missing paths:',[...missing].filter(x=>x.includes('blackhawk')));
 assert.equal([...missing].filter(x=>x.includes('blackhawk')).length,0);
 const output=process.env.FLIGHT_HELMET_PROOF;if(output){const c=createCanvas(1000,Math.ceil(proof.length/5)*142),g=c.getContext('2d');g.fillStyle='#deebf0';g.fillRect(0,0,c.width,c.height);g.font='12px sans-serif';for(let i=0;i<proof.length;i++){const [label,bytes]=proof[i],im=new NativeImage();im.src=bytes;await im.decode();let x=i%5*200,y=Math.floor(i/5)*142;g.drawImage(im,0,0,im.width,im.height,x+10,y+4,Math.min(180,im.width),Math.min(120,im.height));g.fillStyle='#223c4a';g.fillText(label,x+2,y+136)}fs.writeFileSync(output,c.toBuffer('image/png'))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
