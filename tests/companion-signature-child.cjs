'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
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
 const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))},C=vm.createContext({console,document:doc,Image:LocalImage,URL,performance:{now:()=>now},requestAnimationFrame:noop,location:{origin:'https://game.local'},addEventListener:(k,f)=>{(listeners[k]??=[]).push(f)},parent,SundanceSprites:{blake:()=>true}});
 C.window=C;C.globalThis=C;
 for(const f of ['assets/bare-layers.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','downhill/game.js']){doc.currentScript={src:pathToFileURL(path.join(root,f)).href};vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C,{filename:f})}
 const ready=async()=>{await Promise.all(images.map(async ([im,mark])=>{await im.decode();mark()}))};
 await ready();
 const run=x=>vm.runInContext(x,C),msg=m=>(listeners.message||[]).forEach(f=>f({origin:'https://game.local',source:parent,data:m}));
 const route={id:'flat-signature-test',name:'Signature test',difficulty:'green',segments:[{id:'flat',name:'Flat',length:12000,trailHalfWidth:50,centerline:[{y:0,x:80},{y:12000,x:80}],features:[],hazards:[],coins:[]}]};
 msg({type:'sundance-run-init',runId:'signature-proof',route,crew,crewSignatures:offers,equipment:eq,progress:{version:8,learned,slots:['ollie',null,null,null]},...options});
 await ready();run("start();run.y=160;run.speed=32;var drawProof=[],faces=[],positions=[];const d0=drawCrewSignature,d1=drawCrewSprite;drawCrewSignature=(sig,x,y,h)=>{const ok=d0(sig,x,y,h);if(ok){drawProof.push({id:sig.id,move:sig.move.move,t:run.elapsed,x,y,q:sig.q});faces.push(sig.id);positions.push({id:sig.id,x,y})}return ok};drawCrewSprite=(id,...args)=>{faces.push(id);positions.push({id,x:args[0],y:args[1]});return d1(id,...args)}");
 return {run,events,canvas,msg}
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
 const one=await boot(['rob'],[pairs[0]],[pairs[0].move,'ollie']);
 let before=one.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])');
 const frames=audit(one,16,1);
 assert.ok(frames.length>5);assert.ok(frames.every(f=>f.id==='rob'&&f.y<58),'performance is behind Blake');
 const starts=frames.filter((f,i)=>!i||f.t-frames[i-1].t>.1);assert.ok(starts.length>=2&&starts[1].t-starts[0].t>=6,'sporadic, not constant');
 assert.equal(one.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])'),before,'no reward or collision state change');
 // Actual child pause and exit do not progress or pay the signature.
 const n=frames.length;one.msg({type:'sundance-run-pause',runId:'signature-proof',paused:true});one.run("faces=[];drawCrewRiders(run.y)");one.msg({type:'sundance-run-pause',runId:'signature-proof',paused:false});one.run('exitRun();drawCrewRiders(run.y)');assert.equal(one.run('mode'),'exit');assert.equal(one.events.filter(x=>x.type==='sundance-run-complete').length,0);
 console.log('PASS one companion occasional behind-Blake native signature; score, health, coins, learned state, input and exit unchanged');
 const crew=['rob','cam','ollie','kelsie','brett','caleb','kenzie','kasey','aubin','tom','rj'];
 const all=await boot(crew,[...pairs,...pairs.slice(0,1),{id:'tom',move:'indy'},{id:'aubin',move:'fullmoon'},{id:'bogus',move:'back360'}],[...pairs.map(v=>v.move),'ollie','indy','fullmoon']);
 before=all.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])');
 const multi=audit(all,120,crew.length),seen=new Set(multi.map(f=>f.id+':'+f.move));
 for(const pair of pairs)assert.ok(seen.has(pair.id+':'+pair.move),'missing '+pair.id+':'+pair.move);
 assert.equal(seen.size,pairs.length);assert.ok(multi.every(f=>f.y<58&&f.x>=20&&f.x<=140));
 assert.equal(new Set(multi.map(f=>f.t)).size,multi.length,'at most one simultaneous signature');
 assert.equal(all.run('JSON.stringify([state.learned,state.landings,run.score,run.coins,run.attempts,health])'),before);
 console.log('PASS eleven-rider ordinary downhill, all nine existing covered trick variants reached, no duplicate/disappearing actors or simultaneous performance, no score/health mutation');
 all.run("crewRiders=crewRiders.filter(id=>id!=='aubin');drawProof=[]");assert.ok(audit(all,18,10).every(f=>f.id!=='aubin'),'departed rider never performs again');
 console.log('PASS removed companion does not perform after leaving crew');
 const locked=await boot(['rob','tom','aubin'],[...pairs,{id:'tom',move:'indy'},{id:'aubin',move:'fullmoon'}],['ollie','indy','fullmoon']);
 assert.deepEqual(audit(locked,10,3),[]);
 const clinic=await boot(['rob'],pairs,['back360','ollie'],{clinicMove:'ollie'});assert.deepEqual(audit(clinic,8,1),[]);
 const finale=await boot(['rob'],pairs,['back360','ollie'],{finale:true,route:{id:'one-more-run',difficulty:'green'}});assert.deepEqual(audit(finale,8,1),[]);
 console.log('PASS missing learned ID, absent/unsupported signatures, clinic and finale never enter ordinary signature scheduler');
})().catch(e=>{console.error(e);process.exitCode=1});
