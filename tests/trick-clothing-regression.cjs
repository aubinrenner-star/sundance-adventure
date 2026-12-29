'use strict';
// Native canvas host/engine coverage with staged learned slots and real feature/landing inputs.
// FULL_MATRIX=1 expands to the original 952-case audit; default verifies only repaired pathways.
// LEGENDARY_PREVIEW_DIR optionally retains screenshots and exact image hashes.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),{pathToFileURL,fileURLToPath}=require('url'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const missing=new Set();const dist=path.resolve('dist'),out=process.env.LEGENDARY_PREVIEW_DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'sundance-trick-clothing-'));fs.mkdirSync(out,{recursive:true});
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

 return {r,screen,ready,time:v=>{t=v},store,c};
}

const outfits={JP:{jacket:true,pants:true},SP:{pants:true},JPa:{jacket:true,'gift-panties':true},SPa:{'gift-panties':true},JB:{jacket:true,'gift-boxers':true},SB:{'gift-boxers':true},ALT:{insulated_jacket:true,blackpants:true}};
const sports=['snowboard','ski'], moves=['ollie','nosepress','tailpress','tripod','penguinslide','tamedog','back360','spin2160','front180','helicopter','cattrackflap','quadcork1800grab','laidoutwildcat','fullmoon','spreadeagle','mutegrab','ski360'];
const gear=(sport,clothes)=>({...clothes,gloves:true,...(sport==='ski'?{skis:true,ski_boots:true,ski_poles:true}:{board:true,boots:true,bindings:true})});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const write=(f,b)=>fs.writeFileSync(path.join(out,f),b);
const previous=process.env.MODE&&fs.existsSync(path.join(out,'matrix.json'))?JSON.parse(fs.readFileSync(path.join(out,'matrix.json'),'utf8')):null;const rows=previous?previous.rows.filter(r=>r.mode!==process.env.MODE):[],errors=previous?previous.errors.filter(r=>r.mode!==process.env.MODE):[];const tap="var tap=k=>{P.input(s,k,true);P.input(s,k,false)};";
function setGear(b,eq,mode){b.store.set('sundance-v10-equipment',JSON.stringify(eq));b.r('SundanceRentals.refresh();BabyTrickArt.preloadBlake('+JSON.stringify(eq)+','+JSON.stringify(['park','baby'].includes(mode)?'rear':'profile')+')');if(['park','baby'].includes(mode))b.r('readParkEquipment()');}
(async()=>{
 const down=await boot('downhill');
 // Parent-generated frames are supplied exactly as production's pipe ready handler does.
 const payload={};
 for(const sport of sports)for(const [key,clothes] of Object.entries(outfits)){
  const eq=gear(sport,clothes);setGear(down,eq,'downhill');down.r('eq='+JSON.stringify(eq));await down.ready();
  payload[sport+key]=JSON.parse(down.r("JSON.stringify({frames:pipeArt(),skiFrames:SundanceSkiTricks.frames(eq)})"));await down.ready();
 }
 for(const mode of (process.env.MODE?[process.env.MODE]:['downhill','pipeline','park','baby'])){
  const b=mode==='downhill'?down:await boot(mode),{r,time,ready}=b;
  for(const sport of sports)for(const id of moves){
   if(!process.env.FULL_MATRIX&&!(sport==='snowboard'?['quadcork1800grab','fullmoon','tripod','cattrackflap','front180','laidoutwildcat'].includes(id):['spreadeagle','mutegrab','ski360'].includes(id)))continue;
   for(const [key,clothes] of Object.entries(outfits)){
    try{
     const eq=gear(sport,clothes);setGear(b,eq,mode);await ready();time(1000);
     if(mode==='downhill'){
      const route={id:'visual-matrix',name:'Visual matrix',difficulty:'green',startSegment:'test',segments:[{id:'test',name:'test',length:300,features:[{id:'feature',kind:'jump',y:100,width:25}],hazards:[],coins:[]}]};
      r('initialized=false;exitSent=false;paused=false;run=null;mode="set";initialize('+JSON.stringify({runId:'matrix',route,sport,health:5,progress:{version:8,learned:[id],slots:[id,null,null,null]},equipment:eq})+');start();run.x=center(100);run.y=94;run.speed=20;var f=FEATURES[0];if(!enterFeature(f,1000))throw Error("feature rejected");index=0;if(!commit(1000))throw Error("commit rejected");last=1000');
      await ready();
     }else if(mode==='pipeline'){
      b.c.packet=payload[sport+key];r('pipeEquipment='+JSON.stringify(eq)+';skiing='+JSON.stringify(sport==='ski')+';skiLook=pipeEquipment;installOutfitFrames(packet.frames);Object.assign(skiArt,SundanceSkiTricks.load(packet.skiFrames));state=P.create(['+JSON.stringify(id)+',null,null,null],123);state.sport='+JSON.stringify(sport)+';state.learned=['+JSON.stringify(id)+'];state.slotCount=1;P.start(state);state.speed=31;state.armed=true;state.x=.85;P.input(state,"right",true);for(let j=0;j<500&&!state.air;j++)P.tick(state,.005);P.input(state,"right",false);P.input(state,"up",true);P.input(state,"up",false);if(state.air?.trick!=='+JSON.stringify(id)+')throw Error("pipe trick rejected");var q=state.air;');
      await ready();if(r('outfitPending||outfitFailures.length')||!r("art.ollie.src.startsWith('data:image/png')"))throw Error('handoff incomplete '+r('JSON.stringify([outfitPending,outfitFailures,art.ollie.naturalWidth])'));
     }else{
      // Earned-trick fixture, no saved progression affected; real launch and selection via engine.
      r('Object.assign(s,P.create(21,['+JSON.stringify(id)+']));s.ski='+JSON.stringify(sport==='ski')+';s.available=[...P.TRICKS,...P.SKI].filter(t=>t.id==='+JSON.stringify(id)+');s.preferredSlots=['+JSON.stringify(id)+',null,null,null];'+(mode==='baby'?'s.story=true;s.storySport='+JSON.stringify(sport)+';s.allowed=['+JSON.stringify(id)+'];':'')+'P.chooseLine(s,'+(mode==='baby'&&sport==='ski'?1:0)+');P.prepare(s);P.start(s);readParkEquipment();var f='+ (mode==='baby'?'P.LINES[s.line].features[0]':'P.LINES[0].features.find(f=>f.type==="jump")')+';s.run.x=f.x;s.run.y=f.y-45;s.run.speed=36;'+tap+'for(let j=0;j<2000&&s.mode!=="trick";j++){if(s.mode==="ride"&&s.run.feature&&!s.run.courseJumpArmed)tap("a");P.tick(s,.01)}if(s.mode!=="trick")throw Error("park trick prompt "+s.mode);tap("up");if(s.run.move?.id!=='+JSON.stringify(id)+')throw Error("park choice rejected");for(let j=0;j<2000&&s.mode!=="land";j++){s.run.x=f.x;P.tick(s,.01)}if(s.mode!=="land")throw Error("park land phase "+s.mode);');
      await ready();
     }
     if(sport==='snowboard'&&id==='front180'){
       assert.ok(r('SundanceFrontside180.draw(g,{view:"'+(['park','baby'].includes(mode)?'rear':'profile')+'",equipment:'+JSON.stringify(eq)+',x:80,y:100,w:40,progress:.52})'),'registered Frontside180 art, not fallback');
      }
      const captures=[];
     for(const [i,p] of [.28,.53,.72].entries()){
      if(mode==='downhill'){
       const now=1000+r('performDuration()')*p*r('landingBounds()[0]');time(now);r('last=performance.now();loop(performance.now())');
      }else if(mode==='pipeline'){
       r('q.t=q.chosenAt+Math.max(.001,(q.legendaryVisualEnd||q.spinEnd||q.duration*q.landFrom)-q.chosenAt)*'+p+';render()');
      }else r('s.run.stage=P.landingWindow(s).duration*'+p+';draw()');
      const png=b.screen.toBuffer('image/png');captures.push(sha(png));if(i===1)write(mode+'-'+sport+'-'+id+'-'+key+'.png',png);
     }
     // The post-landing flap/slide pose is a distinct rendered branch. Real timed B first.
     if(['cattrackflap','penguinslide'].includes(id)){
      if(mode==='downhill'){const now=1000+r('performDuration()*(landingBounds()[0]+landingBounds()[1])/2');time(now);r('landTrick(performance.now())');time(1000+r('performDuration()'));r('last=performance.now();loop(performance.now())')}
      else if(mode==='pipeline')r('q.t=q.duration*(q.landFrom+q.landTo)/2;P.input(state,"b",true);P.input(state,"b",false);for(let j=0;j<1000&&state.air;j++)P.tick(state,.005);render()');
      else r('var w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;tap("b");draw()');
      if(id==='cattrackflap'&&sport==='snowboard'){
       if(mode==='downhill')assert.ok(r('mode==="ride"&&flapping()'),'downhill clean flap interval');
       else if(mode==='pipeline')assert.ok(r('!state.air&&state.flapUntil>state.time'),'Pipeline clean flap interval');
       else {assert.ok(r('s.mode==="ride"&&s.run.flapUntil>s.run.time'),'clean park flap interval');assert.equal(r('rearPoseState(s.run).pose'),'cattrackflap','post-landing approved pose');}
      }
      const png=b.screen.toBuffer('image/png');captures.push(sha(png));write(mode+'-'+sport+'-'+id+'-'+key+'-ground.png',png);
     }
     rows.push({mode,sport,id,outfit:key,captures});
    }catch(e){errors.push({mode,sport,id,outfit:key,error:String(e)});console.error(mode,sport,id,key,String(e));}
   }
   console.log(mode,sport,id,rows.filter(x=>x.mode===mode&&x.sport===sport&&x.id===id).length+'/7 rendered');
   write('matrix.json',JSON.stringify({rows,errors,missing:[...missing]},null,2));
  }
 }
 console.log('TOTAL',rows.length,'errors',errors.length,'missing paths',missing.size);
 assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(missing.size,0,[...missing].join(','));
 // Every repaired applicable host must show seven distinct outfit images.
 for(const mode of (process.env.MODE?[process.env.MODE]:Object.keys(modes)))for(const id of ['quadcork1800grab','fullmoon','tripod','front180','cattrackflap','laidoutwildcat']){
  const group=rows.filter(v=>v.mode===mode&&v.sport==='snowboard'&&v.id===id);
  assert.equal(group.length,7,mode+' '+id);
  assert.equal(new Set(group.map(v=>v.captures.join('|'))).size,7,mode+' '+id+' ignored outfit');
 }
 // Six registered upright/rotated ski cels in both parks must respect actual clothes.
 for(const mode of (process.env.MODE?[process.env.MODE]:['park','baby']).filter(m=>m==='park'||m==='baby'))for(const id of ['spreadeagle','mutegrab','ski360']){
  const group=rows.filter(v=>v.mode===mode&&v.sport==='ski'&&v.id===id);
  assert.equal(group.length,7,mode+' '+id);
  assert.equal(new Set(group.map(v=>v.captures.join('|'))).size,7,mode+' '+id+' ignored outfit');
 }
 // Same actual ski pose, A/B/A switches; cold and warm rendering must agree.
 for(const id of ['spreadeagle','mutegrab','ski360']){
  const render=(key)=>{const eq=gear('ski',outfits[key]);assert.ok(down.r('g.clearRect(0,0,160,144);SundanceSkiTricks.draw(g,'+JSON.stringify(id)+',null,80,100,64,.55,{eq:'+JSON.stringify(eq)+'})'));return sha(down.screen.toBuffer('image/png'))};
  const first=render('JPa'),second=render('JB');assert.notEqual(first,second,id+' stale underwear');assert.equal(render('JPa'),first,id+' switch back');assert.equal(render('JB'),second,id+' second switch');
 }
 for(const view of ['profile','rear'])for(const uid of ['gift-boxers','gift-panties']){
  const render=async jacket=>{const eq={...gear('snowboard',{pants:true}),[uid]:true,...(jacket?{jacket:true}:{})};
   down.r('BabyTrickArt.preloadBlake('+JSON.stringify(eq)+','+JSON.stringify(view)+')');await down.ready();
   assert.ok(down.r('g.clearRect(0,0,160,144);BabyTrickArt.drawFrame(g,"blake","fullmoon",.5,80,80,80,'+JSON.stringify(eq)+','+JSON.stringify(view)+',true)'));
   return sha(down.screen.toBuffer('image/png'))};
  const dressed=await render(true),bare=await render(false);assert.notEqual(dressed,bare,view+' '+uid+' phantom jacket');assert.equal(await render(true),dressed,'Moon jacket switch back');
 }
 console.log('PASS all repaired seven-outfit host combinations, clean post-landing flap, exact Frontside180 renderer, repeat underwear switching');
 write('matrix.json',JSON.stringify({rows,errors,missing:[...missing]},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
