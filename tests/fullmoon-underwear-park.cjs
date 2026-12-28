const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist/terrain-park');
async function boot(embedded=false){
 const screen=createCanvas(320,288),noop=()=>{},elements=new Map(),buttons=['up','down','left','right','a','b'].map(k=>({dataset:{key:k},addEventListener:noop,style:{},setPointerCapture:noop,classList:{add:noop,remove:noop}}));
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:''});return elements.get(id)}
 const images=[];const store=new Map(),io={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};function LocalImage(){const im=new NativeImage();Object.defineProperty(im,'src',{set(v){const p=path.resolve(root,v.split('?')[0]);if(fs.existsSync(p)){Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(p))}else if(v.startsWith('data:'))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,v);else console.warn('missing',v);images.push(im)},get(){return ''}});return im}
 const document={getElementById:id=>id==='park'?screen:el(id),querySelectorAll:q=>q==='[data-key]'?buttons:[],querySelector:()=>null,documentElement:{classList:{add:noop}},addEventListener:noop,createElement:n=>n==='canvas'?createCanvas(112,120):el(n)};
 const messages=[],effects=[],listeners={},parent={postMessage:m=>messages.push(m)};const c=vm.createContext({console,document,Image:LocalImage,localStorage:io,performance:{now:()=>0},requestAnimationFrame:noop,location:{search:embedded?'?embed=1':'',origin:'http://local'},URLSearchParams,addEventListener:(k,f)=>{(listeners[k]??=[]).push(f)}});c.window=c;c.parent=embedded?parent:c;c.globalThis=c;c.SKI_ART_BASE='../';c.SundanceAudio={effect:id=>effects.push(id),stopMurmur:()=>effects.push('stop-murmur'),scene:noop,state:noop};
 const read=f=>{document.currentScript={src:f};vm.runInContext(fs.readFileSync(path.resolve(root,f),'utf8'),c,{filename:f})};
 for(const n of ['../assets/ski-tricks.js','baby-park-course.js','baby-park-engine.js','park-outfit-manifest.js','../assets/bare-layers.js','../assets/rentals.js','../assets/gear-catalog.js','park-outfit.js','../assets/slide-pad.js','../assets/trick-motion.js','../assets/frontside180.js','../assets/spin-outfit.js','baby-trick-art.js','baby-park.js'])read(n);
 const run=s=>vm.runInContext(s,c);await Promise.all(images.map(im=>im.decode().catch(()=>{})));return{run,screen,messages,effects,dispatch:m=>(listeners.message||[]).forEach(f=>f({source:parent,origin:'http://local',data:m})),ready:()=>Promise.all(images.map(im=>im.decode().catch(()=>{})))}
}
(async()=>{
 // Exercise the actual Baby Park child with two snapshots: one with outer pants and one without.
 const base={jacket:true,gloves:true,boots:true,board:true,bindings:true};
 for(const gear of [{...base,pants:true,'gift-boxers':true},{...base,'gift-panties':true}]){
  const p=await boot(),r=p.run;
  r("localStorage.setItem('sundance-v10-equipment',"+JSON.stringify(JSON.stringify(gear))+");SundanceRentals.refresh();readParkEquipment();s.story=true;s.storySport='snowboard';s.allowed=['ollie','fullmoon'];s.preferredSlots=['fullmoon','ollie',null,null];P.chooseLine(s,0);P.prepare(s);P.start(s);var f=P.LINES[0].features[4];s.run.y=f.y-45;s.run.x=f.x;s.run.speed=48;BabyTrickArt.preload(currentParkGear());var rendered=0;const real=BabyTrickArt.drawFrame;BabyTrickArt.drawFrame=(...args)=>{const result=real(...args);if(result&&args[2]==='fullmoon')rendered++;return result}");
  await p.ready();
  assert.equal(r("P.arrows(s,P.LINES[0].features[0])[0].ok"),true,'approved cross-feature eligibility now applies even on the first authored feature, independent of outer pants');
  assert.equal(r("!!currentParkGear().pants"),!!gear.pants);
  for(let i=0;i<600&&r('s.run.passes===0');i++){
   r("if(s.mode==='ride'&&s.run.feature&&!s.run.courseJumpArmed){P.input(s,'a',true);P.input(s,'a',false)}if(s.mode==='trick'){P.input(s,'up',true);P.input(s,'up',false)}if(s.mode==='land'){const w=P.landingWindow(s);if(s.run.stage>=w.duration*(w.from+w.to)/2){P.input(s,'b',true);P.input(s,'b',false)}}if(s.run.passes===0)s.run.x=f.x;P.tick(s,.02);draw()");
  }
  assert.equal(r("s.run.cleanMoves[0]?.id"),'fullmoon');assert.equal(r('s.run.health'),5);assert.ok(r('rendered>0'),'native art path executed, not fallback');
  console.log('PASS actual Baby Park learned Full Moon selected, rendered and landed on eligible feature '+(gear.pants?'with outer pants/boxers':'without outer pants/panties'))
 }
})().catch(e=>{console.error(e);process.exitCode=1});
