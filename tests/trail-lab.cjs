const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Image}=require('@napi-rs/canvas');
const P=require('../dist/trail-lab/profiles.js'),all=vm.runInNewContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+';SUNDANCE_TRAIL_ROUTES_V35');
const frozen=JSON.stringify(all);const plain=o=>JSON.parse(JSON.stringify(o));
function boot(path){
 let t=1000,events=[],listeners={},canvas=createCanvas(320,288),ctx=canvas.getContext('2d'),els=new Map(),elsFor=id=>{if(!els.has(id))els.set(id,{style:{},getContext:()=>ctx,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return els.get(id)};
 class LocalImage extends Image{set src(v){try{super.src=fs.readFileSync('dist/'+v)}catch{}}}
 const origin='https://example.test',parent={postMessage:m=>events.push(plain(m))},c=vm.createContext({document:{getElementById:elsFor,querySelectorAll:()=>[],querySelector:()=>null,createElement:tag=>tag==='canvas'?createCanvas(80,80):({style:{},classList:{add(){},remove(){}},append(){},remove(){}})},SundanceSprites:{blake(){}},Image:LocalImage,parent,window:{},location:{origin},addEventListener:(k,h)=>{(listeners[k]??=[]).push(h)},requestAnimationFrame(){},performance:{now:()=>t},console});
 vm.runInContext(fs.readFileSync(path,'utf8'),c); const run=s=>vm.runInContext(s,c),msg=m=>{for(const h of listeners.message||[])h({source:parent,origin,data:m})};
 return {run,msg,events,canvas,advance:()=>{t+=50;run('loop('+t+')')},now:()=>t};
}
for(const key of Object.keys(P.profiles)){
 let a=P.make(all,key,false),b=P.make(all,key,true),s=b.segments[0],old=a.segments[0],p=P.profiles[key];
 let span=s=>Math.max(...s.centerline.map(p=>p.x))-Math.min(...s.centerline.map(p=>p.x));
 assert.equal(old.length,s.length);assert.equal(a.speedScale,b.speedScale);assert.equal(s.hazards.length,old.hazards.length);assert.equal(s.features.length,old.features.length);assert.equal(s.coins.length,old.coins.length);assert.equal(s.centerline[0].x,80);assert.equal(s.centerline.at(-1).x,80);assert.ok(span(s)>span(old));assert.ok(s.centerline.every(p=>p.x>=20&&p.x<=140));assert.ok(s.labWidth.every(p=>p.w>=24&&p.w<=(key==='bishop'?72:62)));assert.ok(s.hazards.every(h=>Math.abs(h.x-P.interpolate(s.centerline,h.y))>=15));assert.ok(s.features.every(f=>Math.abs(f.offset)+f.width<=P.widthAt(p,f.y,s.length)));
 for(const [v,route] of [['current',a],['revised',b]]){
  let w=boot(v==='current'?'dist/downhill/game.js':'dist/trail-lab/rider.js'),{run,msg,events,canvas}=w;msg({type:'sundance-run-init',runId:key+v,route,progress:{version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress'],landings:{}},health:5});run('start()');
  if(v==='revised'){assert.equal(run('labEdgeFactor()'),1);assert.ok(run('run.y=segment.length*'+(key==='bishop'?'.95':'.4')+';run.x=center(run.y)>80?18:142;labEdgeFactor()')<1);run('run.y=0;run.x=80')}
  // Ride through using ordinary movement. No tricks forced: steer to center with same input handlers.
  let lastDir=null,loops=0;while(!['finish','rescue','exit'].includes(run('mode'))&&loops++<3500){
    let mode=run('mode');if(mode==='air'){if(lastDir){msg({type:'sundance-run-key',key:lastDir,down:false,runId:key+v});lastDir=null}run('index=pickerSlots().indexOf("ollie");commit(performance.now())')}
    if(mode==='perform'&&v==='current'&&run('jump.selectionClean&&!jump.landed&&landingProgress()>=landingBounds()[0]&&landingProgress()<=landingBounds()[1]')){msg({type:'sundance-run-key',key:'b',down:true,runId:key+v});msg({type:'sundance-run-key',key:'b',down:false,runId:key+v})}
    if(mode==='ride'){let dx=run('center(Math.min(END,run.y+13))-run.x'),target=dx>4?'right':dx< -4?'left':null;if(lastDir!==target){if(lastDir)msg({type:'sundance-run-key',key:lastDir,down:false,runId:key+v});if(target)msg({type:'sundance-run-key',key:target,down:true,runId:key+v});lastDir=target}}
    w.advance();
  }
  assert.equal(run('mode'),'finish',key+v+' should be clearable');assert.ok(run('health')>0);assert.equal(events.filter(e=>e.type==='sundance-run-complete').length,1);assert.ok(!events.find(e=>e.type==='sundance-run-complete').result.sunEligible);
  if(key==='upper'||key==='bishop'){run('run.y=segment.length*.39;run.x=center(run.y);snow(run.y);drawRider("downhill",run.x,58)');fs.writeFileSync('/tmp/trail-lab-'+(key==='bishop'?'bishop-':'')+v+'.png',canvas.toBuffer('image/png'));if(key==='bishop'&&v==='revised'){for(const f of [.1,.7,.9]){run('run.y=segment.length*'+f+';run.x=center(run.y);snow(run.y);drawRider("downhill",run.x,58)');fs.writeFileSync('/tmp/trail-lab-bishop-'+f+'.png',canvas.toBuffer('image/png'))}}}
  console.log('PASS',key,v,'playable steered descent',run('run.falls'),'falls');
 }
}
const oldBowl=P.make(all,'bishop',false).segments[0],newBowl=P.make(all,'bishop',true).segments[0];
assert.equal(oldBowl.id,'bishop-bowl');assert.equal(newBowl.length,515);
assert.equal(newBowl.labForest,'bowl');assert.equal(newBowl.wooded,false);
assert.ok(P.widthAt(P.profiles.bishop,newBowl.length*.45,newBowl.length)>=68);
assert.ok(P.widthAt(P.profiles.bishop,newBowl.length,newBowl.length)<40);
assert.equal(newBowl.next,undefined);assert.equal(oldBowl.next,undefined);
assert.equal(all['bishops-bowl'].segments.find(s=>s.id==='bishop-bowl').next,'pipeline-upper');
assert.deepEqual(newBowl.features.map(f=>f.id),oldBowl.features.map(f=>f.id));
console.log('PASS Bishop’s Bowl broad basin, tapered outlet, isolated comparison; master Pipeline transition unchanged');
assert.equal(JSON.stringify(all),frozen,'master route data must not mutate');console.log('PASS historic profiles preserve lengths/features/gates, bounded widths, independent demo scores, no master writes');
