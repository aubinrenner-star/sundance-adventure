const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
// Staged learned IDs, actual native canvas renderers and feature/landing inputs.
// Set CROSS_SPORT_OUTPUT to retain native PNGs and trace JSON.
const missing=new Set();const dist=path.resolve('dist'),out=process.env.CROSS_SPORT_OUTPUT||fs.mkdtempSync(path.join(require('os').tmpdir(),'sundance-cross-sport-'));fs.mkdirSync(out,{recursive:true});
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

 r(`globalThis.spinTrace=[]; for(const [name,methods] of Object.entries({SundanceSkiTricks:['draw','drawPose','drawFrontSkiFlap'],SundanceCatTrackFlap:['draw','image'],BabyTrickArt:['drawAir','drawFrame','drawNeutral'],SundanceSprites:['blake']})){const a=globalThis[name];if(!a)continue;const w={...a};for(const m of methods){if(typeof a[m]!=='function')continue;w[m]=function(...args){const ret=a[m](...args);spinTrace.push({renderer:name,method:m,id:typeof args[1]==='string'?args[1]:typeof args[0]==='string'?args[0]:null,motion:m==='drawFrontSkiFlap'?args[2]:null,ok:ret!==false&&ret!==null});return ret}};globalThis[name]=w}`);
 return {r,screen,ready,time:v=>{t=v},store,c,hostTap:k=>{for(const down of [true,false])events.message({source:parent,origin:'http://local',data:{type:'sundance-run-key',runId:'matrix',key:k,down}})}};
}


const outfits={default:{jacket:true,pants:true,gloves:true},alternate:{insulated_jacket:true,blackpants:true,riding_gloves:true},helmet:{jacket:true,pants:true,gloves:true,ski_helmet:true,ski_goggles:true},flight:{jacket:true,pants:true,gloves:true,'blackhawk-flight-helmet':true},casual:{'gift-hoodie-olive':true,snow_pants:true,'gift-knit-gloves':true,'gift-beanie':true},noPoles:{jacket:true,pants:true,gloves:true,skipPoles:true},noGloves:{jacket:true,pants:true},shop:{jacket:true,pants:true,gloves:true,shop_skis:true}};
const gear=clothes=>({ski_boots:true,...(!clothes.shop_skis?{skis:true}:{}),...(!clothes.skipPoles?{ski_poles:true}:{}),...clothes});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),write=(f,b)=>fs.writeFileSync(path.join(out,f),b);
function components(canvas){const a=canvas.getContext('2d').getImageData(0,0,64,64).data,s=new Set();for(let i=0;i<4096;i++)if(a[i*4+3]>127)s.add(i);const counts=[];while(s.size){const i=s.values().next().value,q=[i];s.delete(i);for(const j of q){const x=j%64,y=j>>6;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(x+dx<0||x+dx>=64||y+dy<0||y+dy>=64)continue;const k=(y+dy)*64+x+dx;if(s.delete(k))q.push(k)}}counts.push(q.length)}return counts.sort((a,b)=>b-a)}
const landed=[],allCells=[];
(async()=>{
 const down=await boot('downhill'),pipe=await boot('pipeline');
 for(const [name,clothes] of Object.entries(outfits)){
  const eq=gear(clothes);down.store.set('sundance-v10-equipment',JSON.stringify(eq));down.r('SundanceRentals.refresh();eq='+JSON.stringify(eq));await down.ready();
  for(const motion of ['glide','turn-left','turn-right']){
   const base=down.r('SundanceSprites.composite("ski-'+motion+'",eq)');assert.ok(base);const raw=base.getContext('2d').getImageData(0,0,64,64).data;
   const hashes=[];
   for(const [i,t] of [.05,.18,.30,.44].entries()){
    const cell=down.r('SundanceSkiTricks.frontSkiFlapCell(SundanceSprites.composite("ski-'+motion+'",eq),"'+motion+'",'+t+')');assert.ok(cell);const rgba=cell.getContext('2d').getImageData(0,0,64,64).data;
    // Keep exact lower body and gear at the anchored contact; head is lowered in the fold.
    for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(y>=41&&x>=21&&x<44){const n=(y*64+x)*4;assert.deepEqual([...rgba.slice(n,n+4)],[...raw.slice(n,n+4)],name+' '+motion+' stationary '+x+','+y)}
    const top=data=>{for(let y=0;y<64;y++)for(let x=20;x<45;x++)if(data[(y*64+x)*4+3]>127)return y;return 64};assert.ok(top(rgba)>=top(raw)+6,name+" head must clearly lower");
    const cs=components(cell),bs=components(base);
    assert.ok(cs.length<=bs.length,name+' '+motion+' frame '+i+' detached silhouette '+cs+' vs '+bs);
    const png=cell.toBuffer('image/png');hashes.push(sha(png));write(name+'-'+motion+'-'+i+'.png',png);
   }
   assert.equal(new Set(hashes).size,4,name+' '+motion+' four distinct flap frames');allCells.push({name,motion,hashes});
  }
  const payload=JSON.parse(down.r("JSON.stringify({frames:pipeArt(),skiFrames:SundanceSkiTricks.frames(eq)})"));await down.ready();
  // Actual feature launch, selection and timed landing, staged only before feature.
  down.time(1000);const route={id:'flap-native',name:'Flap native',difficulty:'green',startSegment:'test',segments:[{id:'test',name:'test',length:1500,features:[{id:'feature',kind:'jump',y:100,width:25}],hazards:[],coins:[]}]};
  down.r('initialized=false;exitSent=false;paused=false;run=null;mode="set";initialize('+JSON.stringify({runId:'matrix',route,sport:'ski',health:5,progress:{version:8,learned:['cattrackflap'],slots:['cattrackflap',null,null,null]},equipment:eq})+');start();run.x=center(100);run.y=94;run.speed=20;var f=FEATURES[0];if(!enterFeature(f,1000))throw Error("feature rejected");last=1000');down.hostTap("up");assert.equal(down.r("jump.move.id"),'cattrackflap');await down.ready();
  let t=1000+down.r('performDuration()*(landingBounds()[0]+landingBounds()[1])/2');down.time(t);down.hostTap('b');t=1000+down.r('performDuration()');down.time(t);down.r('last=performance.now();loop(performance.now())');assert.equal(down.r('run.landCounts.cattrackflap'),1);assert.ok(down.r('run.flapUntil>run.elapsed'));
  // Preview and 60 authentic 30fps post-landing timer advances. Changing
  // directional input exercises native tilt poses, not forced reward state.
  down.r('spinTrace.length=0');down.c.previewCanvas=createCanvas(64,64);down.r('drawSetupAvatar(previewCanvas)');assert.ok(down.r("spinTrace.some(x=>x.method==='drawFrontSkiFlap'&&x.ok)"));
  // Render each valid directional state through the ordinary draw path;
// velocity fixture here is a visual routing check only, not an earned turn.
  for(const [motion,v] of [['turn-left',-40],['glide',0],['turn-right',40]]){down.r('run.vx='+v+';spinTrace.length=0;last=performance.now();loop(performance.now())');assert.ok(down.r('spinTrace.some(x=>x.method==="drawFrontSkiFlap"&&x.motion==='+JSON.stringify(motion)+'&&x.ok)'),'downhill '+motion)}
  down.r('run.vx=0;spinTrace.length=0');let frames=0;
  for(let i=0;i<64;i++){t+=1000/30;down.time(t);down.r('loop(performance.now())');if(down.r("spinTrace.some(x=>x.method==='drawFrontSkiFlap'&&x.ok)"))frames++;down.r('spinTrace.length=0');if(name==='default')write('downhill-motion-'+String(i).padStart(3,'0')+'.png',down.screen.toBuffer('image/png'))}
  assert.ok(frames>=55&&frames<=61,'downhill boost frames '+frames);assert.equal(down.r('run.landCounts.cattrackflap'),1);assert.ok(!down.r('flapping()'));landed.push({mode:'downhill',name,frames});
  // Host-generated ski frames are handed into Pipeline the same way as game.
  pipe.c.packet=payload;pipe.r('pipeEquipment='+JSON.stringify(eq)+';skiing=true;skiLook=pipeEquipment;installOutfitFrames(packet.frames);Object.assign(skiArt,SundanceSkiTricks.load(packet.skiFrames));state=P.create(["cattrackflap",null,null,null],123);state.sport="ski";state.learned=["cattrackflap"];state.slotCount=1;P.start(state);state.speed=31;state.armed=true;state.x=.85;P.input(state,"right",true);for(let j=0;j<500&&!state.air;j++)P.tick(state,.005);P.input(state,"right",false);P.input(state,"up",true);P.input(state,"up",false);if(state.air?.trick!=="cattrackflap")throw Error("pipe trick rejected");var q=state.air;');await pipe.ready();
  assert.ok(!pipe.r('outfitPending||outfitFailures.length'));pipe.r('spinTrace.length=0;pipePreview("cattrackflap")');assert.ok(pipe.r("spinTrace.some(x=>x.method==='drawFrontSkiFlap'&&x.ok)"));
  pipe.r('q.t=q.duration*(q.landFrom+q.landTo)/2;P.input(state,"b",true);P.input(state,"b",false);for(let j=0;j<1000&&state.air;j++)P.tick(state,.005);render()');
  assert.equal(pipe.r('state.landCounts.cattrackflap'),1);assert.ok(pipe.r('state.flapUntil>state.time'));
  const pipeVelocity=pipe.r('state.v');
  for(const [motion,v] of [['turn-left',-1],['glide',0],['turn-right',1]]){pipe.r('state.v='+v+';spinTrace.length=0;render()');assert.ok(pipe.r('spinTrace.some(x=>x.method==="drawFrontSkiFlap"&&x.motion==='+JSON.stringify(motion)+'&&x.ok)'),'pipeline '+motion)}
  pipe.r('state.v='+pipeVelocity);frames=0;
  for(let i=0;i<64;i++){pipe.r('spinTrace.length=0;P.tick(state,1/30);render()');if(pipe.r("spinTrace.some(x=>x.method==='drawFrontSkiFlap'&&x.ok)"))frames++;if(name==='default')write('pipeline-motion-'+String(i).padStart(3,'0')+'.png',pipe.screen.toBuffer('image/png'))}
  assert.ok(frames>=55&&frames<=61,'pipeline boost frames '+frames);assert.equal(pipe.r('state.landCounts.cattrackflap'),1);assert.ok(pipe.r('state.flapUntil<=state.time'));landed.push({mode:'pipeline',name,frames});
  console.log('PASS',name,'both actual timed landings + two-second visible flap, preview, 12 native cells, all 3 directions routed, stable contact/body pixels');
 }
 assert.equal(missing.size,0);assert.equal(landed.length,16);assert.equal(allCells.length,24);write('trace.json',JSON.stringify({landed,allCells},null,2));
 console.log('PASS 16 real landings, 96 native cells, 8 outfits, no missing assets, both 2s boost loops restore glide.');
 if(!process.env.CROSS_SPORT_OUTPUT)fs.rmSync(out,{recursive:true,force:true});
})().catch(e=>{console.error(e.stack);process.exitCode=1})
