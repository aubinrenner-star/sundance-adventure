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
 r("var proofCalls=[];var oldLegendary=BabyTrickArt.drawAir;BabyTrickArt.drawAir=function(...a){const ok=oldLegendary(...a);proofCalls.push({id:a[1],view:a[7],ok,gear:a[6]});return ok};");
 return {r,screen,ready,time:v=>{t=v},store};
}
function save(b,n){fs.writeFileSync(path.join(out,n+'.png'),b.screen.toBuffer('image/png'))}
function putGear(b,eq){b.store.set('sundance-v10-equipment',JSON.stringify(eq));b.r('SundanceRentals.refresh();BabyTrickArt.preloadBlake('+JSON.stringify(eq)+',"profile");BabyTrickArt.preloadBlake('+JSON.stringify(eq)+',"rear")')}
(async()=>{
 for(const mode of ['downhill','pipeline','park']){
  for(const [i,id] of ids.entries()){
   const b=await boot(mode);const {r,time,ready}=b,eq=i?equipped:base;putGear(b,eq);await ready();
   if(mode==='downhill'){
    r("initialize({runId:'visual',route:SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],health:5,progress:{version:8,learned:['ollie','"+id+"'],slots:['"+id+"','ollie',null,null]},equipment:"+JSON.stringify(eq)+"});start();travelTo('bishop-bowl');run.speed=45;var f=FEATURES.find(x=>x.legendaryAir===2);run.x=center(f.y)+f.offset;run.y=f.y-8;last=1000");await ready();time(1000);r('loop(1000)');save(b,mode+'-'+i+'-approach');
    r('enterFeature(f,1000);index=0;commit(1000)');let dur=r('performDuration()'),bounds=r('landingBounds()'),mid=1000+dur*bounds[0]*.46;time(mid);r('loop('+mid+')');save(b,mode+'-'+i+'-air');time(1000+dur*(bounds[0]+bounds[1])/2);r('landTrick(performance.now())');time(1000+dur);r('loop(performance.now())');save(b,mode+'-'+i+'-land');assert.equal(r("state.landings['"+id+"']"),1);
   }else if(mode==='pipeline'){
    r("pipeEquipment="+JSON.stringify(eq)+";state=P.create(['"+id+"','ollie'],43);state.slotCount=2;P.start(state);state.speed=80;state.distance=P.LENGTH*.50;state.armed=true;state.x=.82;render()");save(b,mode+'-'+i+'-approach');
    r("P.input(state,'right',true);for(let n=0;!state.air&&n<200;n++)P.tick(state,.01);P.input(state,'right',false);P.input(state,'up',true);P.input(state,'up',false);if(!state.air||state.air.trick!=='"+id+"')throw Error('No pipe trick');var q=state.air");
    r(id==='fullmoon'?'while(q.chosenProgress+(1-q.chosenProgress)*(q.t-q.chosenAt)/(q.duration-q.chosenAt)<.5)P.tick(state,.005);render()':'while(q.t<q.chosenAt+((q.legendaryVisualEnd||q.spinEnd)-q.chosenAt)*.46)P.tick(state,.005);render()');save(b,mode+'-'+i+'-air');r("while(q.t<q.duration*(q.landFrom+q.landTo)/2)P.tick(state,.005);P.input(state,'b',true);P.input(state,'b',false);while(state.air)P.tick(state,.01);render()");save(b,mode+'-'+i+'-land');assert.equal(r("state.landCounts['"+id+"']"),1);
   }else{
    r("s.available=P.TRICKS.filter(t=>['"+id+"','ollie'].includes(t.id));s.preferredSlots=['"+id+"','ollie',null,null];P.chooseLine(s,2);P.prepare(s);P.start(s);readParkEquipment();var f=P.LINES[2].features[1];s.run.y=f.y-22;s.run.x=f.x;s.run.speed=42;draw()");await ready();r('draw()');save(b,mode+'-'+i+'-approach');
    r("const hit=k=>{P.input(s,k,true);P.input(s,k,false)};P.tick(s,.02);hit('a');hit('up');for(let n=0;n<200&&s.mode!=='land';n++){s.run.x=f.x;P.tick(s,.02)}if(s.mode!=='land')throw Error('No park trick');var w=P.landingWindow(s);while(P.spinProgress(s)<.46)P.tick(s,.005);draw()");save(b,mode+'-'+i+'-air');r("while(s.run.stage<w.duration*(w.from+w.to)/2)P.tick(s,.005);hit('b');draw()");save(b,mode+'-'+i+'-land');assert.equal(r("s.run.tricks['"+id+"']"),1);
   }
   const calls=JSON.parse(r('JSON.stringify(proofCalls)'));assert.ok(calls.some(x=>x.id===id&&x.view===(mode==='park'?'rear':'profile')&&x.ok),'actual renderer selected correct approved '+mode+' '+id);console.log('PASS visible actual renderer',mode,id,'view',calls.filter(v=>v.ok).map(v=>v.view).join(','));
  }
 }
 // Every represented standard item in both views and both moves changes actual pixel art.
 const b=await boot('park');const {r,ready,store}=b;
 const opts=JSON.parse(r('JSON.stringify(BabyTrickArt.options)')),catalog=JSON.parse(r('JSON.stringify(SundanceGear.ITEMS.filter(x=>x.sport!=="ski"))'));
 async function signature(eq,view,id){putGear(b,eq);await ready();return r("(()=>{const c=document.createElement('canvas');c.width=112;c.height=448;const g=c.getContext('2d');for(const [i,p] of [.12,.35,.57,.83].entries()){if(!BabyTrickArt.drawFrame(g,'blake','"+id+"',p,56,56+112*i,112,"+JSON.stringify(eq)+",'"+view+"'))throw Error('missing gear asset')}return c.toDataURL('image/png')})()")}
 const defaults={};for(const v of ['rear','profile'])for(const m of ids)defaults[v+m]=await signature(base,v,m);
 let tests=0;const checks=[];
 for(const [slot,list] of Object.entries(opts))for(const id of list){if(base[id]||id.startsWith('gift-')&&!id.startsWith('gift-hoodie'))continue;const eq={...base,[id]:true};let result=[];for(const v of ['rear','profile'])for(const m of ids){let s=await signature(eq,v,m);assert.notEqual(s,defaults[v+m],id+' '+v+' '+m+' produced no equipment change');tests++;result.push(true)}checks.push(id)}
 for(const item of catalog){if(checks.includes(item.id))continue;const eq={...base,[item.base]:true,[item.id]:true};const baseEq={...base,[item.base]:true};for(const v of ['rear','profile'])for(const m of ids){let baseline=await signature(baseEq,v,m),actual=await signature(eq,v,m);assert.notEqual(actual,baseline,item.id+' '+v+' '+m+' produced no branded change');tests++}checks.push(item.id)}
 const rentEq={...base,all_mountain_snowboard:true,snowboard_boots:true,snowboard_bindings:true,ski_helmet:true};const pieces=['all_mountain_snowboard','snowboard_boots','snowboard_bindings','ski_helmet'];
 for(const v of ['rear','profile'])for(const m of ids){store.delete('sundance-v10-progress');r('SundanceRentals.refresh()');let baseline=await signature(rentEq,v,m);for(const pkg of ['cruiser','treasure','stomp','showtime']){store.set('sundance-v10-progress',JSON.stringify({rental:{sport:'snowboard',package:pkg,pieces,worn:pieces,until:99999999}}));r('SundanceRentals.refresh()');let actual=await signature(rentEq,v,m);assert.notEqual(actual,baseline,'rental '+pkg+' '+m+' '+v);tests++}}

 // Casual item appearance and occlusion are independently verified using actual renderer.
 const casual=['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
 let casualCount=0,priorities=0;
 for(const id of casual){
  const eq={...base,[id]:true};
  if(id==='gift-knit-gloves')delete eq.gloves;
  if(id.startsWith('gift-tee')||id==='gift-long-sleeve')delete eq.jacket;
  for(const v of ['rear','profile'])for(const m of ids){
   let png=await signature(eq,v,m);assert.notEqual(png,defaults[v+m],id+' invisible on '+m+' '+v);casualCount++;
   fs.writeFileSync(path.join(out,'casual-'+id+'-'+v+'-'+m+'.png'),Buffer.from(png.split(',')[1],'base64'));
   const slot=id==='gift-cap'||id==='gift-beanie'?'helmet':id==='gift-sunglasses'?'goggles':id==='gift-knit-gloves'?'gloves':'jacket',masked={...eq,[slot]:true},removed={...masked};delete removed[id];
   assert.equal(await signature(masked,v,m),await signature(removed,v,m),id+' breached gear precedence');priorities++;
  }
 }
 // Socks shouldn't appear on the outside of snowboard boots/bindings.
 for(const v of ['rear','profile'])for(const m of ids){
  assert.equal(await signature({...base,'gift-socks':true},v,m),defaults[v+m]);priorities++;
  const eq={...base,'gift-cap':true,'gift-sunglasses':true};assert.notEqual(await signature(eq,v,m),defaults[v+m]);casualCount++;
 }
 console.log('PASS',casualCount,'casual appearance tests and',priorities,'priority / socks occlusion tests');
 console.log('PASS',tests,'visible gear/camera/move changes for',checks.length,'standard and catalog options + four rental packages');
 fs.writeFileSync(path.join(out,'legendary-gear-coverage.json'),JSON.stringify({tests,checks,rentals:['cruiser','treasure','stomp','showtime']},null,2));
})().catch(e=>{console.error(e);process.exit(1)})
