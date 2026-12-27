const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist/terrain-park'),out=process.env.BABY_PARK_PREVIEW_DIR||path.join(require('os').tmpdir(),'sundance-baby-park-visual');fs.mkdirSync(out,{recursive:true});
const moves=['quadcork1800grab','laidoutwildcat'];
async function boot(){
 const screen=createCanvas(320,288),noop=()=>{},elements=new Map(),buttons=['up','down','left','right','a','b'].map(k=>({dataset:{key:k},addEventListener:noop,style:{},setPointerCapture:noop,classList:{add:noop,remove:noop}}));
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:''});return elements.get(id)}
 const images=[];const store=new Map(),io={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};function LocalImage(){const im=new NativeImage();Object.defineProperty(im,'src',{set(v){const p=path.resolve(root,v.split('?')[0]);if(fs.existsSync(p)){Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(p))}else if(v.startsWith('data:'))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,v);else console.warn('missing',v);images.push(im)},get(){return ''}});return im}
 const document={getElementById:id=>id==='park'?screen:el(id),querySelectorAll:q=>q==='[data-key]'?buttons:[],querySelector:()=>null,documentElement:{classList:{add:noop}},addEventListener:noop,createElement:n=>n==='canvas'?createCanvas(112,120):el(n)};
 const c=vm.createContext({console,document,Image:LocalImage,localStorage:io,performance:{now:()=>0},requestAnimationFrame:noop,location:{search:'',origin:'http://local'},URLSearchParams,addEventListener:noop});c.window=c;c.parent=c;c.globalThis=c;c.SKI_ART_BASE='../';
 const read=f=>{document.currentScript={src:f};vm.runInContext(fs.readFileSync(path.resolve(root,f),'utf8'),c,{filename:f})};
 for(const n of ['../assets/ski-tricks.js','baby-park-course.js','baby-park-engine.js','park-outfit-manifest.js','../assets/bare-layers.js','../assets/rentals.js','../assets/gear-catalog.js','park-outfit.js','../assets/slide-pad.js','../assets/trick-motion.js','../assets/frontside180.js','../assets/spin-outfit.js','baby-trick-art.js','baby-park.js'])read(n);
 const run=s=>vm.runInContext(s,c);await Promise.all(images.map(im=>im.decode().catch(()=>{})));return{run,screen,ready:()=>Promise.all(images.map(im=>im.decode().catch(()=>{})))}
}
(async()=>{for(const [j,move] of moves.entries()){
 const players=await Promise.all(['aubin','blake'].map(async actor=>{const {run,screen,ready}=await boot();run(`s.story=true;s.storySport='snowboard';s.allowed=['ollie','quadcork1800grab','laidoutwildcat'];s.preferredSlots=['quadcork1800grab','laidoutwildcat','ollie',null];P.chooseLine(s,0);P.prepare(s);P.start(s);initCrewRiders(['aubin']);crewRiders=[];s.demoActor='${actor==='aubin'?'aubin':''}';const f=P.LINES[0].features[${j+2}];s.run.y=f.y-66;s.run.x=f.x;s.run.speed=42;const tap=k=>{P.input(s,k,true);P.input(s,k,false)};BabyTrickArt.preload(currentParkGear())`);await ready();return{run,screen,actor}}));
 let n=0,land=false,after=0;const started=players[0].run('s.run.passes');
 while(n<180&&after<12){
  for(const {run} of players)run(`if(s.mode==='trick')tap('${j?'left':'up'}');if(s.mode==='land'){const w=P.landingWindow(s);if(s.run.stage>=w.duration*(w.from+w.to)/2)tap('b')}if(s.run.passes===0)s.run.x=f.x;P.tick(s,.027);draw();`);
  const p=players[0].run('s.run.passes');if(p>started){land=true;after++}
  if(n%2===0){const frame=createCanvas(660,336),g=frame.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#223747';g.fillRect(0,0,660,336);g.fillStyle='#f3f7f9';g.font='14px sans-serif';g.fillText((j?'Laid-out Wildcat (backflip + nose grab)':'Quad Cork 1800 Grab')+' — Baby Park / actual renderer',10,19);for(let i=0;i<2;i++){g.drawImage(players[i].screen,10+i*330,28);g.fillText(players[i].actor==='aubin'?'Aubin demonstration':'Blake',12+i*330,331)}fs.writeFileSync(path.join(out,j+'-'+String(n).padStart(3,'0')+'.png'),frame.toBuffer('image/png'))}
  n++;
 }
 assert.ok(land,'real engine landed '+move);console.log('Rendered real Baby Park '+move+' takeoff/landing, '+n+' engine ticks.');
}
 const {run,screen,ready}=await boot();
 const sets=[{jacket:true,pants:true,gloves:true,boots:true,bindings:true,board:true},{'gift-hoodie-olive':true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true,board_burton_custom:true,ski_helmet:true,ski_goggles:true}];
 const proof=createCanvas(720,360),pg=proof.getContext('2d');pg.imageSmoothingEnabled=false;pg.fillStyle='#d7e7ed';pg.fillRect(0,0,720,360);
 pg.fillStyle='#223747';pg.font='16px sans-serif';pg.fillText('Actual registered gear variations — both Baby Park moves',12,22);
 for(const [r,eq] of sets.entries()){run('localStorage.setItem("sundance-v10-equipment",'+JSON.stringify(JSON.stringify(eq))+');BabyTrickArt.preload('+JSON.stringify(eq)+')');await ready();
  for(const [i,move] of moves.entries()){const url=run('BabyTrickArt.preview("blake","'+move+'",'+JSON.stringify(eq)+')');const im=new NativeImage();im.src=Buffer.from(url.split(',')[1],'base64');await im.decode();const cc=createCanvas(112,112),cg=cc.getContext('2d');cg.drawImage(im,0,0);assert.ok(cg.getImageData(0,0,112,112).data.some((v,i)=>i%4===3&&v>0),'gear art visible');pg.drawImage(im,170+i*170,32+r*150,140,140)}
  pg.fillText(r?'Olive / black / helmet':'Default outfit',12,104+r*150);
 }
 pg.fillText('Quad Cork 1800',172,344);pg.fillText('Laid-out Wildcat',342,344);
 fs.writeFileSync(path.join(out,'Baby-Park-Equipped-Actual.png'),proof.toBuffer('image/png'));
 // Demo state privately simulates real jumps, never creates a parent scoring run.
 run("s.mode='demo';s.run=null;BabyTrickArt.preload(currentParkGear());");await ready();
 let switched=false;for(let i=0;i<300;i++){run('tickBabyDemo(.05);draw()');if(run('babyDemo?.index===1')){switched=true;break}}assert.ok(switched,'Aubin auto demonstrates both real jumps');assert.equal(run('s.run'),null,'demo does not create player run');assert.equal(run('s.mode'),'demo');
 fs.writeFileSync(path.join(out,'Baby-Park-Live-Demo-Actual.png'),screen.toBuffer('image/png'));
 console.log('PASS visible equipped art and actual demo sequence without player/run receipt.');
 // Integration: the real shared Frontside180 renderer must be called by Baby Park
 // only in the air, not just have its file present in the release.
 assert.match(fs.readFileSync(path.join(root,'baby-park.html'),'utf8'),/assets\/frontside180\.js/);
 const front=await boot();front.run(`s.story=true;s.storySport='snowboard';s.allowed=['ollie','front180'];s.preferredSlots=['front180','ollie',null,null];P.chooseLine(s,0);P.prepare(s);P.start(s);crewRiders=[];s.demoActor='';const ff=P.LINES[0].features.find(f=>f.type==='jump');s.run.y=ff.y-55;s.run.x=ff.x;s.run.speed=42;const hit=k=>{P.input(s,k,true);P.input(s,k,false)};var frontProof=[];const realFront=SundanceFrontside180.draw;SundanceFrontside180.draw=(g,q)=>{const ok=realFront(g,q);frontProof.push({mode:s.mode,p:q.progress,view:q.view,ok});return ok}`);
 await front.ready();let frontLand=false;
 for(let i=0;i<180&&!frontLand;i++){front.run(`if(s.mode==='trick')hit('up');if(s.mode==='land'){const w=P.landingWindow(s);if(s.run.stage>=w.duration*(w.from+w.to)/2)hit('b')}if(s.run.passes===0)s.run.x=ff.x;P.tick(s,.027);draw()`);frontLand=front.run("s.run.passes>0")}
 assert.ok(frontLand&&front.run('s.run.tricks.front180===1'),'Frontside180 lands in real Baby Park');
 const proofFront=JSON.parse(front.run('JSON.stringify(frontProof)'));assert.ok(proofFront.length>2,'actual shared renderer invoked');assert.ok(proofFront.every(v=>v.mode==='land'&&v.view==='rear'&&v.ok),'shared rear asset renders only airborne');
 console.log('PASS shared natural Frontside180 animator actually renders Baby Park airborne and records a clean landing.');

})().catch(e=>{console.error(e);process.exit(1)});
