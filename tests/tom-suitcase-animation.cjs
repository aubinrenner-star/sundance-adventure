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
 for(const f of ['assets/bare-layers.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','downhill/game.js']){doc.currentScript={src:pathToFileURL(path.join(root,f)).href};vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C,{filename:f})}
 const ready=async()=>{await Promise.all(images.map(async ([im,mark])=>{await im.decode();mark()}))};
 await ready();
 const run=x=>vm.runInContext(x,C),msg=m=>(listeners.message||[]).forEach(f=>f({origin:'https://game.local',source:parent,data:m}));
 const route={id:'flat-signature-test',name:'Signature test',difficulty:'green',segments:[{id:'flat',name:'Flat',length:12000,trailHalfWidth:50,centerline:[{y:0,x:80},{y:12000,x:80}],features:[],hazards:[],coins:[]}]};
 msg({type:'sundance-run-init',runId:'signature-proof',route,crew,crewSignatures:offers,equipment:eq,progress:{version:8,learned,slots:['ollie',null,null,null]},...options});
 await ready();run("start();run.y=160;run.speed=32;var drawProof=[],faces=[],positions=[];const d0=drawCrewSignature,d1=drawCrewSprite;drawCrewSignature=(sig,x,y,h)=>{const ok=d0(sig,x,y,h);if(ok){drawProof.push({id:sig.id,move:sig.move.move,t:run.elapsed,x,y,q:sig.q});faces.push(sig.id);positions.push({id:sig.id,x,y})}return ok};drawCrewSprite=(id,...args)=>{faces.push(id);positions.push({id,x:args[0],y:args[1]});return d1(id,...args)}");
 return {run,events,canvas,msg,ready,C,doc}
}
function audit(p,seconds,crewCount){
 let maxGap=0,last=new Map();
 for(let i=0;i<seconds*20;i++){now+=50;p.run("faces=[];positions=[];run.elapsed+=.05;run.y+=1.6;drawCrewRiders(run.y)");
  const ids=JSON.parse(p.run('JSON.stringify(faces)'));assert.equal(ids.length,crewCount);assert.equal(new Set(ids).size,crewCount,'no visual duplicate or disappearance');
  for(const q of JSON.parse(p.run('JSON.stringify(positions)'))){if(last.has(q.id)){const prev=last.get(q.id);maxGap=Math.max(maxGap,Math.hypot(q.x-prev.x,q.y-prev.y))}last.set(q.id,q)}
 }
 assert.ok(maxGap<12,'ordinary transition jumped '+maxGap+' px');return JSON.parse(p.run('JSON.stringify(drawProof)'))
}
(async()=>{
 const t={id:'tom',move:'indy'},proofDir=process.env.TOM_ANIMATION_PROOF_DIR;if(proofDir)fs.mkdirSync(proofDir,{recursive:true});
 const one=await boot(['tom'],[t],['indy','ollie']);
 const before=one.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])');
 let phases=[],snaps=0,prev=0;for(let i=0;i<20*15;i++){now+=50;one.canvas.getContext('2d').clearRect(0,0,320,288);one.run("faces=[];positions=[];run.elapsed+=.05;run.y+=1.6;drawCrewRiders(run.y)");const v=JSON.parse(one.run("JSON.stringify(drawProof.at(-1)||null)"));if(v&&v.t!==prev){prev=v.t;phases.push(v.q); if(proofDir&&snaps<30){fs.writeFileSync(path.join(proofDir,'ordinary-'+String(snaps++).padStart(2,'0')+'.png'),one.canvas.toBuffer('image/png'))}}}
 assert.ok(phases.some(q=>q<.18)&&phases.some(q=>q>=.4&&q<=.6)&&phases.some(q=>q>.82));assert.equal(one.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])'),before);
 const locked=await boot(['tom'],[t],['ollie']);assert.deepEqual(audit(locked,12,1),[]);
 const absent=await boot([], [t],['ollie','indy']);assert.deepEqual(audit(absent,12,0),[]);
 const fi=await boot(['rob','cam','kelsie','brett','caleb','kenzie','kasey','tom'],[],['indy','ollie']);
 for(const f of ['assets/finale-art.js','assets/finale-ride.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),fi.C,{filename:f});
 fi.run("FinaleRide.reset();finaleRide=true;run.y=11800;run.elapsed=1");await fi.ready();
 const ctx=fi.canvas.getContext('2d'),orig=ctx.drawImage.bind(ctx);let finaleFrames=[],finaleShots=0;
 ctx.drawImage=(im,...args)=>{if(im?.src?.includes('finale/tricks/tom.png')&&args.length===8)finaleFrames.push({frame:args[0]/144,t:fi.run('run.elapsed')});return orig(im,...args)};
 for(let i=0;i<600;i++){const n=finaleFrames.length;ctx.clearRect(0,0,fi.canvas.width,fi.canvas.height);fi.run('run.elapsed+=.05;FinaleRide.riders(run.y)');if(proofDir&&finaleFrames.length>n&&finaleShots<31)fs.writeFileSync(path.join(proofDir,'finale-'+String(finaleShots++).padStart(2,'0')+'.png'),fi.canvas.toBuffer('image/png'))}
 assert.deepEqual([...new Set(finaleFrames.map(v=>v.frame))],[0,1,2,3]);assert.ok(finaleFrames.at(-1).t-finaleFrames[0].t>=1.35&&finaleFrames.at(-1).t-finaleFrames[0].t<=1.5);
 console.log('PASS ordinary Tom active with learned gate, absent and locked suppressed, all phases and no gameplay/reward mutation; finale renderer 0,1,2,3 and ~1.45 s animation.',{ordinaryFrames:phases.length,finaleFrames:finaleFrames.length});
})().catch(e=>{console.error(e);process.exitCode=1});
