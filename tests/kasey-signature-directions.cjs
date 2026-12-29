'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const {pathToFileURL,fileURLToPath}=require('node:url'),root=path.resolve('dist');
let now=1000;
const pairs=[['rob','back360'],['cam','penguinslide'],['kelsie','tripod'],['brett','tamedog'],['caleb','helicopter'],['kenzie','spin2160'],['tom','indy'],['kasey','cattrackflap'],['aubin','quadcork1800grab'],['aubin','laidoutwildcat']].map(([id,move])=>({id,move}));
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
 const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))},C=vm.createContext({console,document:doc,Image:LocalImage,URL,performance:{now:()=>now},requestAnimationFrame:noop,location:{origin:'https://game.local'},addEventListener:(k,f)=>{(listeners[k]??=[]).push(f)},parent,SundanceSprites:{blake:()=>true}});
 C.window=C;C.globalThis=C;
 for(const f of ['assets/bare-layers.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','assets/finale-art.js','assets/finale-ride.js','downhill/game.js']){doc.currentScript={src:pathToFileURL(path.join(root,f)).href};vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C,{filename:f})}
 const ready=async()=>{await Promise.all(images.map(async ([im,mark])=>{await im.decode();mark()}))};
 await ready();
 const run=x=>vm.runInContext(x,C),msg=m=>(listeners.message||[]).forEach(f=>f({origin:'https://game.local',source:parent,data:m}));
 const route={id:options.finale===false?'kasey-direction-proof':'one-more-run',name:'Signature test',difficulty:'green',segments:[{id:'flat',name:'Flat',length:12000,trailHalfWidth:50,centerline:[{y:0,x:80},{y:12000,x:80}],features:[],hazards:[],coins:[]}]};
 msg({type:'sundance-run-init',runId:'signature-proof',route,finale:true,crew,crewSignatures:offers,equipment:eq,progress:{version:8,learned,slots:['ollie',null,null,null]},...options});
 await ready();run("start();run.y=160;run.speed=32;const flap=SundanceCatTrackFlap.draw;var flapCalls=[];SundanceCatTrackFlap.draw=(...args)=>{const ok=flap(...args);if(ok&&args[7]==='kasey')flapCalls.push({view:args[1],x:args[2],y:args[3],mirror:!!args[8],phase:args[5],t:run.elapsed});return ok}");
 await ready();
 return {run,events,canvas,msg,ready,C,doc}
}


const read=(b,expr)=>JSON.parse(b.run('JSON.stringify('+expr+')'));
const proofDir=process.env.KASEY_SIGNATURE_PROOF;
const capture=(b,name)=>{if(proofDir){fs.mkdirSync(proofDir,{recursive:true});fs.writeFileSync(path.join(proofDir,name+'.png'),b.canvas.toBuffer('image/png'))}};
(async()=>{
 const k=pairs.find(v=>v.id==='kasey'),ordinary=await boot(['kasey'],[k],['cattrackflap','ollie'],{finale:false});
 // Verify exact opposite actor art for all four existing sheets, all four frames.
 for(const view of ['front','three-quarter','profile','rear']){
  const sheet=new NativeImage();sheet.src=fs.readFileSync(path.join(root,'assets/characters/cat-track-flap/kasey-'+view+'.png'));await sheet.decode();
  for(let i=0;i<4;i++){
   const im=ordinary.run('SundanceCatTrackFlap.image('+JSON.stringify(view)+','+i+',null,"kasey")');
   const w=sheet.naturalWidth/4,h=sheet.naturalHeight,ref=createCanvas(w,h),g=ref.getContext('2d');g.drawImage(sheet,i*w,0,w,h,0,0,w,h);
   assert.deepEqual(Buffer.from(im.getContext('2d').getImageData(0,0,w,h).data),Buffer.from(g.getImageData(0,0,w,h).data),view+' frame '+i);
  }
 }
 // Isolate the real draw callback at the five possible front-view headings.
 for(const [vx,view,mirror] of [[0,'front',false],[15,'three-quarter',false],[-15,'three-quarter',true],[45,'profile',false],[-45,'profile',true]]){
  ordinary.run('flapCalls=[];snow(run.y);drawCrewSignature({id:"kasey",move:CREW_SIGNATURES["kasey:cattrackflap"],q:.26,vx:'+vx+'},80,58,25)');
  const actual=read(ordinary,'flapCalls.at(-1)');console.log('ordinary heading',vx,actual.view,actual.mirror,'expected',view,mirror);
  capture(ordinary,'ordinary-'+vx);
  assert.equal(actual.view,view);assert.equal(actual.mirror,mirror);
 }
 // Run actual scheduler from real engine state, with no score/health/learned mutations.
 ordinary.run('flapCalls=[];run.crewSignatureVisual=null;run.elapsed=0');
 const before=ordinary.run('JSON.stringify([state,run.coins,run.score,health])');
 for(let i=0;i<500;i++){now+=50;ordinary.run('run.elapsed+=.05;run.y+=1.6;drawCrewRiders(run.y)')}
 const seen=read(ordinary,'flapCalls');assert.ok(seen.some(v=>v.view==='front'),'straight ordinary scheduler uses front asset');assert.equal(ordinary.run('JSON.stringify([state,run.coins,run.score,health])'),before);
 console.log('PASS native Kasey sheets, all 16 cels; real ordinary draw directions and scheduled straight pass');
 const crew=['rob','cam','kelsie','brett','caleb','kenzie','kasey','tom','aubin'];
 const b=await boot(crew,[],['ollie','cattrackflap'],{bunnyHopLessonCompleted:false});
 // Stage a late segment (no earned reward, choreographed ride remains original).
 b.run('run.y=11600;run.elapsed=0;flapCalls=[]');
 const state=b.run('JSON.stringify([state,run.coins,run.score,health])');
 let last=0,frames=[],captured=new Set();
 for(let i=0;i<560;i++){
  const count=b.run('flapCalls.length');
  // Actual Blake position changes while Kasey is in the existing signature; her
  // spacing algorithm must ease away and renderer must follow that motion.
  if(count>0)b.run('run.x='+(count<12?125:count<25?98:120));
  b.run('run.elapsed+=.05;snow(run.y);FinaleRide.riders(run.y)');
  const a=read(b,'flapCalls.at(-1)||null');if(a&&b.run('flapCalls.length')>last){frames.push(a);last++;const key=a.view+'-'+a.mirror;if(!captured.has(key)){captured.add(key);capture(b,'finale-'+key)}}
 }
 console.log('finale observed directions',Array.from(captured),frames.length,'frames',read(b,'[finaleRide,mode,FinaleRide.progress(),FinaleRide.signatureHistory(),crewRiders]'));
 assert.ok(frames.length>=39);
 assert.ok(frames.some(v=>v.view==='front'),'straight finale must use forward art');
 assert.ok(frames.some(v=>v.mirror),'leftward movement mirrors approved right-facing cel');
 assert.ok(frames.some(v=>v.view!=='front'&&!v.mirror),'rightward movement uses original direction');
 assert.deepEqual(read(b,'FinaleRide.signatureHistory()'),crew.slice(0,8));
 assert.equal(b.run('JSON.stringify([state,run.coins,run.score,health])'),state);
 b.run('FinaleRide.reset();run.elapsed=0;run.y=11600;flapCalls=[]');
 for(let i=0;i<560;i++)b.run('run.elapsed+=.05;FinaleRide.riders(run.y)');
 assert.equal(read(b,'FinaleRide.signatureHistory()').filter(n=>n==='kasey').length,1);
 assert.ok(b.run('flapCalls.length')>0);
 assert.equal(b.run('JSON.stringify([state,run.coins,run.score,health])'),state);
 console.log('PASS actual finale scheduler, direction, unchanged choreography (8 prescribed signatures), optional lesson declined, replay exactly once; unchanged rewards and progress');
})().catch(e=>{console.error(e);process.exitCode=1});
