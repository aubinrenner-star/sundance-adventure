'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const {pathToFileURL,fileURLToPath}=require('node:url'),root=path.resolve(process.env.AUBIN_ASSET_ROOT||'dist'), codeRoot=path.resolve(process.env.AUBIN_CODE_ROOT||'dist'), finaleFile=process.env.AUBIN_FINALE_FILE||path.join(codeRoot,'assets/finale-ride.js');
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
 for(const f of ['assets/bare-layers.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','assets/finale-art.js','assets/finale-ride.js','downhill/game.js']){doc.currentScript={src:pathToFileURL(path.join(root,f)).href};vm.runInContext(fs.readFileSync(f==='assets/finale-ride.js'?finaleFile:fs.existsSync(path.join(codeRoot,f))?path.join(codeRoot,f):path.join(root,f),'utf8'),C,{filename:f})}
 const ready=async()=>{await Promise.all(images.map(async ([im,mark])=>{await im.decode();mark()}))};
 await ready();
 const run=x=>vm.runInContext(x,C),msg=m=>(listeners.message||[]).forEach(f=>f({origin:'https://game.local',source:parent,data:m}));
 const route={id:'one-more-run',name:'Signature test',difficulty:'green',segments:[{id:'flat',name:'Flat',length:12000,trailHalfWidth:50,centerline:[{y:0,x:80},{y:12000,x:80}],features:[],hazards:[],coins:[]}]};
 msg({type:'sundance-run-init',runId:'signature-proof',route,finale:true,crew,crewSignatures:offers,equipment:eq,progress:{version:8,learned,slots:['ollie',null,null,null]},...options});
 await ready();run("start();run.y=160;run.speed=32;var drawProof=[],faces=[],positions=[];const d0=drawCrewSignature,d1=drawCrewSprite;drawCrewSignature=(sig,x,y,h)=>{const ok=d0(sig,x,y,h);if(ok){drawProof.push({id:sig.id,move:sig.move.move,t:run.elapsed,x,y,q:sig.q});faces.push(sig.id);positions.push({id:sig.id,x,y})}return ok};drawCrewSprite=(id,...args)=>{faces.push(id);positions.push({id,x:args[0],y:args[1]});return d1(id,...args)}");
 return {run,events,canvas,msg,ready,C,doc}
}

const crew=['rob','cam','kelsie','brett','caleb','kenzie','kasey','tom','aubin'];
const cork='quadcork1800grab',wild='laidoutwildcat';
async function verify(lesson,learned,expected,proof=false){
 const b=await boot(crew,[],['ollie',...learned],{bunnyHopLessonCompleted:lesson});
 b.run("run.y=11600;run.elapsed=0;var signatureDraws=[];const af=BabyTrickArt.drawFrame;BabyTrickArt.drawFrame=(...args)=>{const ok=af(...args);if(ok&&args[1]==='aubin')signatureDraws.push({id:args[2],q:args[3],t:run.elapsed,view:args[8]});return ok}");
 await b.ready();
 const state=b.run('JSON.stringify([state,run.coins,run.score,health])');
 let frames=0,seen=new Set();
 for(let i=0;i<560;i++){
  b.run("run.elapsed+=.05;snow(run.y);FinaleRide.riders(run.y);FinaleRide.frame()");
  const list=JSON.parse(b.run('JSON.stringify(signatureDraws)'));
  const e=list.at(-1);
  if(proof&&e&&list.length>frames&&Math.floor(e.q*5)!==undefined){const key=e.id+':'+Math.floor(e.q*5);if(!seen.has(key)){seen.add(key);const dir=process.env.AUBIN_PROOF_DIR;if(dir)fs.writeFileSync(path.join(dir,e.id+'-'+Math.floor(e.q*5)+'.png'),b.canvas.toBuffer('image/png'))}}
  frames=list.length;
 }
 const draws=JSON.parse(b.run('JSON.stringify(signatureDraws)'));
 assert.deepEqual([...new Set(draws.map(v=>v.id))],expected);
 for(const m of expected){const d=draws.filter(v=>v.id===m);assert.ok(d.some(v=>v.q<.1)&&d.some(v=>v.q>.9));assert.ok(d.every(v=>v.view===(m===cork?'profile':'rear')));}
 assert.deepEqual(JSON.parse(b.run('JSON.stringify(FinaleRide.signatureHistory().slice(0,8))')),crew.slice(0,8));
 assert.equal(b.run('JSON.stringify([state,run.coins,run.score,health])'),state);
 b.run('FinaleRide.reset();signatureDraws=[];run.elapsed=0;run.y=11600');
 for(let i=0;i<560;i++)b.run('run.elapsed+=.05;FinaleRide.riders(run.y)');
 assert.deepEqual([...new Set(JSON.parse(b.run('JSON.stringify(signatureDraws)')).filter(v=>v.t>1).map(v=>v.id))],expected);
 return draws.length
}
(async()=>{console.log('Both learned:',await verify(true,[cork,wild],[cork,wild],true));console.log('Cork only:',await verify(true,[cork],[cork]));console.log('Wildcat only:',await verify(true,[wild],[wild]));console.log('Declined/partial:',await verify(false,[cork,wild],[]));console.log('No learned IDs:',await verify(true,[],[]));console.log('PASS Native finale scheduler, both authored animations, replay reset, gate conditions, earlier signatures unchanged, reward and learned state unchanged')})().catch(e=>{console.error(e);process.exitCode=1})
