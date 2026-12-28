'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
let native;try{native=require('@napi-rs/canvas')}catch(e){console.log('SKIP native canvas unavailable');process.exit(0)}
const {Image:NativeImage,createCanvas}=native;
const {pathToFileURL,fileURLToPath}=require('node:url'),root=path.resolve('dist');
let now=1000;
const pairs=[['rob','back360'],['cam','penguinslide'],['kelsie','tripod'],['brett','tamedog'],['caleb','helicopter'],['kenzie','spin2160'],['kasey','cattrackflap'],['aubin','quadcork1800grab'],['aubin','laidoutwildcat']].map(([id,move])=>({id,move}));
const eq={jacket:true,pants:true,gloves:true,board:true,boots:true,bindings:true};
async function boot(crew,offers,learned,options={}){
 const canvas=createCanvas(320,288),elements=new Map(),images=[],events=[],listeners={},noop=()=>{};
 function LocalImage(){const im=new NativeImage();let ready=false,src='';
  Object.defineProperty(im,'complete',{get(){return ready}});
  Object.defineProperty(im,'src',{set(v){src=v;const file=v.startsWith('file:')?fileURLToPath(v):path.resolve(root,v.split('?')[0]);if(fs.existsSync(file)){Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(file));images.push([im,()=>{ready=true}])}},get(){return src}});
  return im
 }
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>canvas.getContext('2d'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:''});return elements.get(id)}
 const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:n=>n==='canvas'?createCanvas(48,48):el(n),addEventListener:noop};
 const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))},C=vm.createContext({console,document:doc,Image:LocalImage,URL,performance:{now:()=>now},requestAnimationFrame:noop,location:{origin:'https://game.local'},addEventListener:(k,f)=>{(listeners[k]??=[]).push(f)},parent});
 C.window=C;C.globalThis=C;
 for(const f of ['assets/bare-layers.js','assets/sprites-v14.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','downhill/game.js']){doc.currentScript={src:pathToFileURL(path.join(root,f)).href};vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C,{filename:f})}
 const ready=async()=>{await Promise.all(images.map(async ([im,mark])=>{await im.decode();mark()}))};
 await ready();
 const run=x=>vm.runInContext(x,C),msg=m=>(listeners.message||[]).forEach(f=>f({origin:'https://game.local',source:parent,data:m}));
 const route={id:'flat-signature-test',name:'Signature test',difficulty:'green',segments:[{id:'flat',name:'Flat',length:12000,trailHalfWidth:50,centerline:[{y:0,x:80},{y:12000,x:80}],features:[],hazards:[],coins:[]}]};
 msg({type:'sundance-run-init',runId:'signature-proof',route,crew,crewSignatures:offers,equipment:eq,progress:{version:8,learned,slots:['ollie',null,null,null]},...options});
 await ready();run("start();run.y=160;run.speed=32;var drawProof=[],faces=[],positions=[];const d0=drawCrewSignature,d1=drawCrewSprite;drawCrewSignature=(sig,x,y,h)=>{const ok=d0(sig,x,y,h);if(ok){drawProof.push({id:sig.id,move:sig.move.move,t:run.elapsed,x,y,q:sig.q});faces.push(sig.id);positions.push({id:sig.id,x,y})}return ok};drawCrewSprite=(id,...args)=>{faces.push(id);positions.push({id,x:args[0],y:args[1]});return d1(id,...args)}");
 return {run,events,canvas,msg}
}

(async()=>{
 const crew=['rob','cam','ollie','kelsie','brett','caleb','kenzie','kasey','aubin','tom','rj'];
 const q=await boot(crew,pairs,[...pairs.map(v=>v.move),'ollie']);
 const before=process.argv.includes('--before');
 const out=process.env.SHADOW_EVIDENCE;
 const frame="snow(run.y);drawLost(run.y);drawGraves(run.y);drawVillage(run.y,false);";
 const riders="drawCam(run.y);drawOllie(run.y);drawRJ(run.y);const p=project(run.x,run.y,run.y);";
 const player="drawRider(riderPose(),p.x,p.y);";
 const nativeFrame=()=>q.run(frame+(before?('{'+riders+"g.fillStyle='#89a8b8';g.fillRect(p.x-6,p.y+1,12,2);"+player+'}'):"withRiderLayers(()=>{"+riders+"groundShadow('#89a8b8',p.x-6,p.y+1,12,2);"+player+"});")+"drawVillage(run.y,true)");
 // Same real full-crew renderer and signature scheduler, no mocked draw operations.
 const saved=new Set();
 for(let i=0;i<120*20;i++){
  now+=50;q.run("faces=[];positions=[];run.elapsed+=.05;run.y+=1.6;drawCrewRiders(run.y)");
  const peak=JSON.parse(q.run("JSON.stringify(drawProof.at(-1)||null)"));
  if(peak&&['cam','kenzie','aubin'].includes(peak.id)&&!saved.has(peak.id)&&peak.q>=.47&&peak.q<=.53&&Math.abs(peak.t-q.run('run.elapsed'))<.01){
   saved.add(peak.id);nativeFrame();
   if(out)fs.writeFileSync(path.join(out,peak.id+(before?'-before':'-after')+'.png'),q.canvas.toBuffer('image/png'));
  }
 }
 assert.equal(saved.size,3);
 // Exact pixels in a deliberately tight, real-art crew/Blake overlap.
 // First rider layer contains all opaque artwork, and no shadow decals.
 // This makes *any* later shadow painted over a rider a failing pixel.
 if(!before){
  q.run("var originalGroundShadow=groundShadow;groundShadow=()=>{};g.clearRect(0,0,160,144);withRiderLayers(()=>{drawCrewSprite('rob',80,56,25);drawCrewSprite('cam',78,40,25);groundShadow('#89a8b8',104,47,12,2);drawRider('downhill',110,46)})");
  const c=q.canvas.getContext('2d'),art=Uint8ClampedArray.from(c.getImageData(0,0,320,288).data);
  q.run("groundShadow=originalGroundShadow;g.clearRect(0,0,160,144);withRiderLayers(()=>{drawCrewSprite('rob',80,56,25);drawCrewSprite('cam',78,40,25);groundShadow('#89a8b8',104,47,12,2);drawRider('downhill',110,46)})");
  const scene=c.getImageData(0,0,320,288).data;let occupied=0,shadow=0;
  // Render the previous immediate-order behavior as a negative control.
  // Same art, same positions, same colors; only the compositing order differs.
  if(out)fs.writeFileSync(path.join(out,'overlap-layered.png'),q.canvas.toBuffer('image/png'));
  q.run("g.clearRect(0,0,160,144);drawCrewSprite('rob',80,56,25);drawCrewSprite('cam',78,40,25);groundShadow('#89a8b8',104,47,12,2);drawRider('downhill',110,46)");
  if(out)fs.writeFileSync(path.join(out,'overlap-immediate.png'),q.canvas.toBuffer('image/png'));
  const legacy=c.getImageData(0,0,320,288).data;let overpaint=0;
  for(let i=0;i<legacy.length;i+=4)if(art[i+3]>=240&&legacy.slice(i,i+3).some((n,j)=>Math.abs(n-art[i+j])>12))overpaint++;
  assert.ok(overpaint>0,'negative control must reproduce shadow overpaint');
  for(let i=0;i<scene.length;i+=4){
   if(art[i+3]===255){occupied++;assert.deepEqual(Array.from(scene.slice(i,i+4)),Array.from(art.slice(i,i+4)),'shadow overpaint at raster pixel '+i/4)}
   if(!art[i+3]&&scene[i+3])shadow++;
  }
  assert.ok(occupied>100&&shadow>0,'both rider art and visible snow decals are required');
  // Ensure a layer cannot leak even when its draw callback throws.
  assert.equal(q.run("try{withRiderLayers(()=>{throw Error('fixture')})}catch(e){};riderGroundContext===null&&g===document.getElementById('slope').getContext('2d')"),true);
  console.log('PASS '+occupied+' opaque actual-art pixels preserved; '+shadow+' ground-only pixels retained; '+overpaint+' old-order overpaint pixels reproduced, context restored');
 }
 console.log('PASS native eleven-rider signatures Cam/Kenzie/Aubin captured');
})().catch(e=>{console.error(e);process.exitCode=1});
