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

 r(`globalThis.spinTrace=[]; for(const name of ['SundanceSkiTricks','SundanceTrickMotion']){const a=globalThis[name];if(a?.draw)globalThis[name]={...a,draw(...args){const ret=a.draw(...args);if(ret)spinTrace.push({renderer:name,id:args[name==='SundanceSkiTricks'?1:5],progress:args[6],asset:!!(args[name==='SundanceSkiTricks'?2:1])});return ret}}}`);
 return {r,screen,ready,time:v=>{t=v},store,c,hostTap:k=>{for(const down of [true,false])events.message({source:parent,origin:'http://local',data:{type:'sundance-run-key',runId:'matrix',key:k,down}})}};
}

const outfits={JP:{jacket:true,pants:true},SB:{'gift-boxers':true},ALT:{insulated_jacket:true,blackpants:true},JP2:{jacket:true,pants:true}};
const sports=['snowboard','ski'],moves=['back360','ski360'];
const gear=(sport,clothes)=>({...clothes,gloves:true,...(sport==='ski'?{skis:true,ski_boots:true,ski_poles:true}:{board:true,boots:true,bindings:true})});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const write=(f,b)=>fs.writeFileSync(path.join(out,f),b);
const rows=[],errors=[];const tap="var tap=k=>{P.input(s,k,true);P.input(s,k,false)};";
function setGear(b,eq,mode){b.store.set('sundance-v10-equipment',JSON.stringify(eq));b.r('SundanceRentals.refresh();BabyTrickArt.preloadBlake('+JSON.stringify(eq)+','+JSON.stringify(['park','baby'].includes(mode)?'rear':'profile')+')');if(['park','baby'].includes(mode))b.r('readParkEquipment()');}
(async()=>{
 const down=await boot('downhill');
 // Parent-generated frames are supplied exactly as production's pipe ready handler does.
 const payload={};
 for(const sport of sports)for(const [key,clothes] of Object.entries(outfits)){
  const eq=gear(sport,clothes);setGear(down,eq,'downhill');down.r('eq='+JSON.stringify(eq));await down.ready();
  payload[sport+key]=JSON.parse(down.r("JSON.stringify({frames:pipeArt(),skiFrames:SundanceSkiTricks.frames(eq)})"));await down.ready();
 }
 for(const mode of ['downhill','pipeline','park','baby']){
  const b=mode==='downhill'?down:await boot(mode),{r,time,ready}=b;
  for(const sport of sports)for(const id of moves){
   for(const [key,clothes] of Object.entries(outfits)){
    try{
     const eq=gear(sport,clothes);setGear(b,eq,mode);await ready();time(1000);
     if(mode==='downhill'){
      const route={id:'visual-matrix',name:'Visual matrix',difficulty:'green',startSegment:'test',segments:[{id:'test',name:'test',length:300,features:[{id:'feature',kind:'jump',y:100,width:25}],hazards:[],coins:[]}]};
      r('initialized=false;exitSent=false;paused=false;run=null;mode="set";initialize('+JSON.stringify({runId:'matrix',route,sport,health:5,progress:{version:8,learned:[id],slots:[id,null,null,null]},equipment:eq})+');start();run.x=center(100);run.y=94;run.speed=20;var f=FEATURES[0];if(!enterFeature(f,1000))throw Error("feature rejected");last=1000');b.hostTap("up");assert.equal(r("jump.move.id"),id);
      await ready();
     }else if(mode==='pipeline'){
      b.c.packet=payload[sport+key];r('pipeEquipment='+JSON.stringify(eq)+';skiing='+JSON.stringify(sport==='ski')+';skiLook=pipeEquipment;installOutfitFrames(packet.frames);Object.assign(skiArt,SundanceSkiTricks.load(packet.skiFrames));state=P.create(['+JSON.stringify(id)+',null,null,null],123);state.sport='+JSON.stringify(sport)+';state.learned=['+JSON.stringify(id)+'];state.slotCount=1;P.start(state);state.speed=31;state.armed=true;state.x=.85;P.input(state,"right",true);for(let j=0;j<500&&!state.air;j++)P.tick(state,.005);P.input(state,"right",false);P.input(state,"up",true);P.input(state,"up",false);if(state.air?.trick!=='+JSON.stringify(id)+')throw Error("pipe trick rejected");var q=state.air;');
      await ready();if(r('outfitPending||outfitFailures.length')||!r("art.ollie.src.startsWith('data:image/png')"))throw Error('handoff incomplete '+r('JSON.stringify([outfitPending,outfitFailures,art.ollie.naturalWidth])'));
     }else{
      // Earned-trick fixture, no saved progression affected; real launch and selection via engine.
      r('Object.assign(s,P.create(21,['+JSON.stringify(id)+']));s.ski='+JSON.stringify(sport==='ski')+';s.available=[...P.TRICKS,...P.SKI].filter(t=>t.id==='+JSON.stringify(id)+');s.preferredSlots=['+JSON.stringify(id)+',null,null,null];'+(mode==='baby'?'s.story=true;s.storySport='+JSON.stringify(sport)+';s.allowed=['+JSON.stringify(id)+'];':'')+'P.chooseLine(s,'+(mode==='baby'&&sport==='ski'?1:0)+');P.prepare(s);P.start(s);readParkEquipment();var f='+ (mode==='baby'?'P.LINES[s.line].features[0]':'P.LINES[0].features.find(f=>f.type==="jump")')+';s.run.x=f.x;s.run.y=f.y-45;s.run.speed=36;'+tap+'for(let j=0;j<2000&&s.mode!=="trick";j++){if(s.mode==="ride"&&s.run.feature&&!s.run.courseJumpArmed)tap("a");P.tick(s,.01)}if(s.mode!=="trick")throw Error("park trick prompt "+s.mode);tap("up");if(s.run.move?.id!=='+JSON.stringify(id)+')throw Error("park choice rejected");for(let j=0;j<2000&&s.mode!=="land";j++){s.run.x=f.x;P.tick(s,.01)}if(s.mode!=="land")throw Error("park land phase "+s.mode);');
      await ready();
     }
     // Preview must use the equivalent pose without needing the other learned ID.
     if(key==='JP'&&((sport==='ski'&&id==='back360')||(sport==='snowboard'&&id==='ski360'))){
      r('spinTrace.length=0');
      if(mode==='downhill'){
       b.c.previewCanvas=createCanvas(64,64);r('drawSetupAvatar(previewCanvas)');
       if(sport==='snowboard'){const expected=createCanvas(64,64);expected.getContext('2d').imageSmoothingEnabled=false;expected.getContext('2d').drawImage(r('dressedSpin("back360")'),0,0,64,64);assert.deepEqual(b.c.previewCanvas.toBuffer('image/png'),expected.toBuffer('image/png'))}
      }else if(mode==='pipeline'){
       if(sport==='ski')r('pipePreview("back360")');else assert.equal(r('pipePreview("ski360")'),r('pipePreview("back360")'));
      }else{
       if(sport==='ski')r('posePreview(P.find("back360"))');else assert.equal(r('posePreview(P.find("ski360"))'),r('posePreview(P.find("back360"))'));
      }
      if(sport==='ski')assert.ok(r('spinTrace.some(v=>v.renderer==="SundanceSkiTricks"&&v.id==="ski360")'),'ski preview uses approved native pose');
     }
     const captures=[],traces=[];
     for(const [i,p] of [.23,.45,.68].entries()){
      r('spinTrace.length=0');
      if(mode==='downhill'){
       const now=1000+r('performDuration()')*p*r('landingBounds()[0]');time(now);r('last=performance.now();loop(performance.now())');
      }else if(mode==='pipeline'){
       r('q.t=q.chosenAt+Math.max(.001,(q.legendaryVisualEnd||q.spinEnd||q.duration*q.landFrom)-q.chosenAt)*'+p+';render()');
      }else r('s.run.stage=P.landingWindow(s).duration*'+p+';draw()');
      const png=b.screen.toBuffer('image/png');captures.push(sha(png));traces.push(JSON.parse(r('JSON.stringify(spinTrace)')));if(i===1)write(mode+'-'+sport+'-'+id+'-'+key+'.png',png);if(i!==1)write(mode+'-'+sport+'-'+id+'-'+key+'-phase'+i+'.png',png);
      if(i===1&&key==='JP'&&['park','baby'].includes(mode)){
       r('spinTrace.length=0;drawTop()');
       assert.ok(r('spinTrace.some(v=>v.id==='+JSON.stringify(sport==='ski'?'ski360':'back360')+')'),'legacy top view uses correct spin pose');
      }
     }
     // The post-landing flap/slide pose is a distinct rendered branch. Real timed B first.
     {
      if(mode==='downhill'){const now=1000+r('performDuration()*(landingBounds()[0]+landingBounds()[1])/2');time(now);b.hostTap('b');time(1000+r('performDuration()'));r('last=performance.now();loop(performance.now())');assert.equal(r('run.landCounts['+JSON.stringify(id)+']'),1)}
      else if(mode==='pipeline')r('q.t=q.duration*(q.landFrom+q.landTo)/2;P.input(state,"b",true);P.input(state,"b",false);for(let j=0;j<1000&&state.air;j++)P.tick(state,.005);render()');
      else r('var w=P.landingWindow(s);s.run.stage=w.duration*(w.from+w.to)/2;tap("b");draw()');
      if(mode!=='downhill')assert.equal(r(mode==='pipeline'?'state.landCounts['+JSON.stringify(id)+']':'s.run.tricks['+JSON.stringify(id)+']'),1,'original ID landing awarded once');
      const png=b.screen.toBuffer('image/png');captures.push(sha(png));write(mode+'-'+sport+'-'+id+'-'+key+'-ground.png',png);
     }
     rows.push({mode,sport,id,outfit:key,captures,traces});
     {const expected=sport==='ski'?'ski360':'back360';assert.ok(traces.some(t=>t.some(v=>v.id===expected&&v.renderer===(sport==='ski'?'SundanceSkiTricks':'SundanceTrickMotion'))),'expected equipped-sport renderer '+expected);}
    }catch(e){errors.push({mode,sport,id,outfit:key,error:String(e)});console.error(mode,sport,id,key,String(e));}
   }
   console.log(mode,sport,id,rows.filter(x=>x.mode===mode&&x.sport===sport&&x.id===id).length+'/4 rendered');
   write('matrix.json',JSON.stringify({rows,errors,missing:[...missing]},null,2));
  }
 }
 console.log('TOTAL',rows.length,'errors',errors.length,'missing paths',missing.size);
 assert.equal(errors.length,0);assert.equal(missing.size,0);assert.equal(rows.length,64);
 for(const mode of ['downhill','pipeline','park','baby'])for(const sport of sports)for(const id of moves){
  const get=k=>rows.find(r=>r.mode===mode&&r.sport===sport&&r.id===id&&r.outfit===k).captures;
  assert.deepEqual(get('JP'),get('JP2'),'A/B/A returns to original native pixels: '+[mode,sport,id]);
  assert.notDeepEqual(get('JP').slice(0,3),get('SB').slice(0,3),'shirtless/boxers changes spin pixels');
  assert.notDeepEqual(get('JP').slice(0,3),get('ALT').slice(0,3),'alternate gear changes spin pixels');
 }
 console.log('PASS 64 same/opposite sport inputs with original ID landing, 16 A/B/A restores and outfit variations');
 write('matrix.json',JSON.stringify({rows,errors,missing:[...missing]},null,2));
 if(!process.env.CROSS_SPORT_OUTPUT)fs.rmSync(out,{recursive:true,force:true});
})().catch(e=>{console.error(e.stack);process.exitCode=1});
