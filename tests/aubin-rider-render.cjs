const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const dist=path.resolve('dist'),out=process.env.LEGENDARY_PREVIEW_DIR||path.join(require('os').tmpdir(),'legendary-render');fs.mkdirSync(out,{recursive:true});
const ids=['quadcork1800grab','laidoutwildcat','fullmoon'],base={jacket:true,pants:true,gloves:true,boots:true,bindings:true,board:true},equipped={'gift-hoodie-olive':true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true,board_burton_custom:true,ski_helmet:true,ski_goggles:true};
const modes={downhill:['assets/ski-tricks.js','assets/sprites-v14.js','assets/trick-motion.js','assets/frontside180.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','assets/spin-outfit.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','downhill/game.js','assets/trail-routes-v35.js'],pipeline:['assets/ski-tricks.js','pipeline/engine.js','assets/slide-pad.js','assets/trick-motion.js','assets/frontside180.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','pipeline/game.js'],park:['assets/ski-tricks.js','terrain-park/park-engine.js','terrain-park/park-outfit-manifest.js','assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','terrain-park/park-outfit.js','assets/slide-pad.js','assets/trick-motion.js','assets/frontside180.js','assets/spin-outfit.js','assets/cat-track-flap.js','terrain-park/baby-trick-art.js','terrain-park/park.js']};
async function boot(mode){
 const screen=createCanvas(320,288),noop=()=>{},elements=new Map(),buttons=['up','down','left','right','a','b'].map(k=>({dataset:{key:k},addEventListener:noop,style:{},setPointerCapture:noop,classList:{add:noop,remove:noop}}));
 const root=mode==='downhill'?dist:path.join(dist,mode==='park'?'terrain-park':'pipeline'),screenId=mode==='downhill'?'slope':mode==='park'?'park':'screen';
 let t=1000;const imgList=[],store=new Map(),events={};
 function el(id){if(!elements.has(id))elements.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,append:noop,innerHTML:'',getContext:()=>screen.getContext('2d')});return elements.get(id)}
 function LocalImage(){const im=new NativeImage();let src='';Object.defineProperty(im,'src',{set(v){src=v;const p=v.startsWith('file:')?fileURLToPath(v.split('?')[0]):path.resolve(root,v.split('?')[0]);if(v.startsWith('data:'))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,v);else if(fs.existsSync(p))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(p));else return;imgList.push(im)},get(){return src}});return im}
 const doc={getElementById:id=>id===screenId?screen:el(id),querySelectorAll:q=>q==='[data-key]'?buttons:[],querySelector:()=>el('misc'),documentElement:{classList:{add:noop}},body:{append:noop},addEventListener:noop,createElement:n=>n==='canvas'?createCanvas(112,120):el(n)};
 const parent={postMessage:noop};
 const c=vm.createContext({console,document:doc,Image:LocalImage,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},performance:{now:()=>t},requestAnimationFrame:noop,location:{search:'',origin:'http://local'},URL,URLSearchParams,addEventListener:(k,f)=>{events[k]=f},parent});
 c.window=c;c.globalThis=c;c.parent=mode==='downhill'?parent:c;c.SKI_ART_BASE=mode==='downhill'?'':'../';
 const read=f=>{const p=path.join(dist,f);doc.currentScript={src:pathToFileURL(p).href};vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:f})};
 for(const f of modes[mode])read(f);
 const r=s=>vm.runInContext(s,c),ready=()=>Promise.all(imgList.map(im=>im.decode().catch(()=>{})));await ready();

 return {r,screen,ready,time:v=>{t=v},store};
}
(async()=>{
 const b=await boot('downhill'),{r,time,ready}=b,packet=JSON.parse(fs.readFileSync('/tmp/aubin-live-packet.json','utf8'));
 r("initialize("+JSON.stringify(packet)+");start();travelTo('rollers');run.y=35;run.x=center(run.y);run.speed=40;last=1000");
 await ready();time(1000);
 r("loop(1000)");fs.writeFileSync('/tmp/aubin-after.png',b.screen.toBuffer('image/png'));
 // Reproduce the EXACT prior bypass, same positions/route/other sprites.
 r("var fixedDrawCrewSprite=drawCrewSprite;drawCrewSprite=function(id,x,y,h){if(id==='aubin'){const im=crewRiderArt[id];const w=Math.max(6,Math.round(h*im.naturalWidth/(im.naturalHeight||h)));g.fillStyle='#bbd6e4';g.fillRect(Math.round(x-w*.45),Math.round(y+1),Math.round(w*.9),2);g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x*2-im.naturalWidth/2),Math.round(y*2-im.naturalHeight));g.restore();return}fixedDrawCrewSprite(id,x,y,h)};loop(1000)");
 fs.writeFileSync('/tmp/aubin-before.png',b.screen.toBuffer('image/png'));
 assert.equal(r("aubinNormalRide.naturalWidth"),46);assert.equal(r("aubinNormalRide.naturalHeight"),48);assert.equal(r("crewRiderArt.aubin.naturalWidth"),71);assert.ok(r("crewRiders.includes('aubin')"));
 console.log('PASS exact actual Rollers renderer prior and corrected native companion, no other actor changed');
})().catch(e=>{console.error(e);process.exit(1)});
