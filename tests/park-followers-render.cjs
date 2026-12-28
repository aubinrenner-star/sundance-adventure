const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const dist=path.resolve('dist'),out=process.env.PARK_FOLLOWERS_PREVIEW_DIR||path.join(require('os').tmpdir(),'park-followers-proof');fs.mkdirSync(out,{recursive:true});
const ids=['quadcork1800grab','laidoutwildcat'],base={jacket:true,pants:true,gloves:true,boots:true,bindings:true,board:true},equipped={'gift-hoodie-olive':true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true,board_burton_custom:true,ski_helmet:true,ski_goggles:true};
const modes={baby:['assets/ski-tricks.js','terrain-park/baby-park-course.js','terrain-park/baby-park-engine.js','terrain-park/park-outfit-manifest.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','terrain-park/park-outfit.js','assets/slide-pad.js','assets/trick-motion.js','assets/frontside180.js','assets/spin-outfit.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','terrain-park/baby-park.js'],downhill:['assets/ski-tricks.js','assets/sprites-v14.js','assets/trick-motion.js','assets/frontside180.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','assets/spin-outfit.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','downhill/game.js','assets/trail-routes-v35.js'],pipeline:['assets/ski-tricks.js','pipeline/engine.js','assets/slide-pad.js','assets/trick-motion.js','assets/frontside180.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','pipeline/game.js'],park:['assets/ski-tricks.js','terrain-park/park-engine.js','terrain-park/park-outfit-manifest.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','terrain-park/park-outfit.js','assets/slide-pad.js','assets/trick-motion.js','assets/frontside180.js','assets/spin-outfit.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','terrain-park/park.js']};
async function boot(mode){
 const screen=createCanvas(320,288),noop=()=>{},elements=new Map(),buttons=['up','down','left','right','a','b'].map(k=>({dataset:{key:k},addEventListener:noop,style:{},setPointerCapture:noop,classList:{add:noop,remove:noop}}));
 const root=mode==='downhill'?dist:path.join(dist,mode==='park'||mode==='baby'?'terrain-park':'pipeline'),screenId=mode==='downhill'?'slope':mode==='park'||mode==='baby'?'park':'screen';
 let t=1000;const imgList=[],store=new Map(),events={};
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:'',getContext:()=>screen.getContext('2d')});return elements.get(id)}
 function LocalImage(){const im=new NativeImage();let src='';Object.defineProperty(im,'src',{set(v){src=v;const p=v.startsWith('file:')?fileURLToPath(v.split('?')[0]):path.resolve(root,v.split('?')[0]);if(v.startsWith('data:'))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,v);else if(fs.existsSync(p))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(p));else return;imgList.push(im)},get(){return src}});return im}
 const doc={getElementById:id=>id===screenId?screen:el(id),querySelectorAll:q=>q==='[data-key]'?buttons:[],querySelector:()=>el('misc'),documentElement:{classList:{add:noop}},body:{append:noop},addEventListener:noop,createElement:n=>n==='canvas'?createCanvas(112,120):el(n)};
 const parent={postMessage:noop};
 const c=vm.createContext({console,document:doc,Image:LocalImage,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},performance:{now:()=>t},requestAnimationFrame:noop,location:{search:'?embed=1',origin:'http://local'},URL,URLSearchParams,addEventListener:(k,f)=>{events[k]=f},parent});
 c.window=c;c.globalThis=c;c.parent=parent;c.SKI_ART_BASE=mode==='downhill'?'':'../';
 const read=f=>{const p=path.join(dist,f);doc.currentScript={src:pathToFileURL(p).href};vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:f})};
 for(const f of modes[mode])read(f);
 const r=s=>vm.runInContext(s,c),ready=()=>Promise.all(imgList.map(im=>im.decode().catch(()=>{})));await ready();

 return {r,screen,ready,time:v=>{t=v},store,receive:data=>events.message({source:parent,origin:'http://local',data})};
}

const packets=JSON.parse(fs.readFileSync(process.env.PARK_FOLLOWER_PACKETS||'/tmp/park-follower-packets.json','utf8'));

(async()=>{for(const mode of ['park','baby']){
 for(const packet of (mode==='park'?[packets.regular,packets.regular11]:[packets.baby8,packets.baby])){
  const b=await boot(mode),{r,ready}=b,roster=packet.crew;b.receive(packet);await ready();
  assert.equal(r('crewRiders.length'),roster.length);
  if(packet.lesson){
   assert.equal(r('s.mode'),'demo');r('draw()');await ready();assert.equal(r('crewRiders.length'),11,'Aubin demo cannot mutate following crew');fs.writeFileSync(path.join(out,'baby-demo.png'),b.screen.toBuffer('image/png'));
   r("s.mode='select';s.demoActor=''");
  }
  r("P.chooseLine(s,0);P.prepare(s);P.start(s);s.run.y=45;s.run.x=80;s.run.speed=36;draw()");
  await ready();r('draw()');
  fs.writeFileSync(path.join(out,mode+'-'+roster.length+'.png'),b.screen.toBuffer('image/png'));
  for(const y of [0,45,100,260,420,650,800])for(const x of [18,32,55,80,103,128,142]){
   const f=JSON.parse(r("s.run.x="+x+";s.run.y="+y+";JSON.stringify(parkCrewFormation(s.run,s.run.y))"));
   assert.equal(f.length,roster.length);
   const boxes=f.map(a=>{const q=JSON.parse(r("JSON.stringify((()=>{const z=crewSpriteGeometry("+JSON.stringify(a.id)+","+a.h+",true);return {h:z.h,w:z.w,src:z.im.src}})())"));assert.ok(q.src.includes('/finale/'+a.id+'-ride.png'));const h=q.h,w=q.w;return{id:a.id,x1:a.x-w/2,x2:a.x+w/2,y1:a.y-h,y2:a.y}});
   const lead=JSON.parse(r("JSON.stringify(rearProject(s.run.x,s.run.y,s.run.y))")),rider={x1:lead.x-13,x2:lead.x+13,y1:lead.y-50,y2:lead.y};for(const a of boxes){assert.ok(a.x2<=rider.x1||a.x1>=rider.x2||a.y2<=rider.y1||a.y1>=rider.y2,mode+' grounded rider overlap '+JSON.stringify([a,rider]));assert.ok(a.x1>=0&&a.x2<=160&&a.y1>=0&&a.y2<=144,mode+' clipping '+JSON.stringify(a));for(const q of boxes)if(q!==a)assert.ok(a.x2<=q.x1||a.x1>=q.x2||a.y2<=q.y1||a.y1>=q.y2,mode+' overlapping '+JSON.stringify([a,q]))}
  }
  r('s.run.x=80;s.run.y=45;drawTop()');fs.writeFileSync(path.join(out,mode+'-'+roster.length+'-top.png'),b.screen.toBuffer('image/png'));
 }
 console.log('PASS '+mode+' actual embedded host roster, 8/11 rendered companions, nonoverlap and clipping over 98 sampled positions including both edges');
}})().catch(e=>{console.error(e);process.exit(1)});
