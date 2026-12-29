const assert=require('assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const dir=path.resolve('dist/terrain-park'),images=[],store=new Map();
function LocalImage(){const im=new NativeImage();let src='';Object.defineProperty(im,'src',{set(v){src=v;const f=path.resolve(dir,v.split('?')[0]);if(fs.existsSync(f)){Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(f));images.push(im)}},get(){return src}});return im}
const ctx=vm.createContext({Image:LocalImage,document:{createElement:()=>createCanvas(80,80),currentScript:{src:'../assets/rentals.js'}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console,Date});ctx.window=ctx;ctx.globalThis=ctx;
for(const f of ['assets/bare-layers.js','assets/rentals.js','assets/gear-catalog.js','assets/spin-outfit.js','terrain-park/rear-suitcase.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx,{filename:f});
const r=s=>vm.runInContext(s,ctx),base={jacket:true,pants:true,gloves:true,boots:true,bindings:true,board:true};
const hash=im=>{const c=createCanvas(80,80),g=c.getContext('2d');g.drawImage(im,0,0);return crypto.createHash('sha256').update(g.getImageData(0,0,80,80).data).digest('hex')};
const canvasFor=im=>{const c=createCanvas(80,80);c.getContext('2d').drawImage(im,0,0);return c};
(async()=>{await Promise.allSettled(images.map(im=>im.decode()));
assert.equal(r('SundanceRearSuitcase.ready()'),true);
const draw=eq=>r('SundanceRearSuitcase.draw('+JSON.stringify(eq)+')'),original=draw(base),plain=hash(original),canonical=new NativeImage();canonical.src=fs.readFileSync(dir+'/assets/rear-suitcase/base.png');await canonical.decode();assert.equal(plain,hash(canonical),'approved base unchanged');
const opts=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated_jacket','blackpants','snow_pants','riding_gloves','snowboard_boots','snowboard_bindings','all_mountain_snowboard','splitboard','jib_saw','helmet','ski_helmet','goggles','ski_goggles','gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
let checks=0;
for(const id of opts){let eq={...base,[id]:true};if(id==='gift-knit-gloves')delete eq.gloves;if(id==='gift-long-sleeve'||id.startsWith('gift-tee'))delete eq.jacket;assert.notEqual(hash(draw(eq)),plain,id);checks++}
for(const it of r('SundanceGear.ITEMS.filter(x=>x.sport!=="ski")')){assert.notEqual(hash(draw({...base,[it.base]:true,[it.id]:true})),hash(draw({...base,[it.base]:true})),it.id);checks++}
const rentEq={...base,all_mountain_snowboard:true,snowboard_boots:true,snowboard_bindings:true,ski_helmet:true},pieces=['all_mountain_snowboard','snowboard_boots','snowboard_bindings','ski_helmet'];const baseRent=hash(draw(rentEq));
for(const packageId of ['cruiser','treasure','stomp','showtime']){store.set('sundance-v10-progress',JSON.stringify({rental:{sport:'snowboard',package:packageId,pieces,worn:pieces,until:99999999}}));r('SundanceRentals.refresh()');assert.notEqual(hash(draw(rentEq)),baseRent,packageId);checks++}
store.clear();r('SundanceRentals.refresh()');
for(const [id,higher] of [['gift-cap','helmet'],['gift-beanie','ski_helmet'],['gift-sunglasses','goggles'],['gift-tee-pine','jacket'],['gift-knit-gloves','gloves'],['gift-socks','boots']])assert.equal(hash(draw({...base,[id]:true,[higher]:true})),hash(draw({...base,[higher]:true})),id+' occluded');
const modeProof=[];
for(const f of ['park.js','baby-park.js']){
 const code=fs.readFileSync(dir+'/'+f,'utf8'),sel=code.slice(code.indexOf('function rearPose(pose)'),code.indexOf('const skiArt={}'));const state=code.slice(code.indexOf('function rearPoseState('),code.indexOf('function drawPenguinPuffs',code.indexOf('function rearPoseState(')));
 // Actual selector functions; no changes to animation state ranges or other paths.
 ctx.P={SKI:[],landingWindow:()=>({duration:1}),JUMP_LIP:.09};ctx.s={mode:'land',ski:false,held:new Set()};ctx.COURSE=false;ctx.poseAnchor=()=>[56,110];ctx.currentParkGear=()=>base;ctx.arts={'rear-ollie':canonical,'rear-downhill':canonical};ctx.outfit=null;ctx.spinComposer=null;ctx.dressedParkTripod=()=>canonical;ctx.BabyTrickArt={moveIds:[]};r(sel);r(state);
 assert.equal(hash(r("rearPose('indy')")),plain,f+' approved asset dispatch');
 for(const [p,expected] of [[.1,'ollie'],[.5,'indy'],[.9,'ollie']]){const pose=r("rearPoseState({move:{id:'indy'},feature:{type:'jump'},stage:"+p+",time:1,slideUntil:0,vx:0},'land')");assert.equal(pose.pose,expected);if(expected==='indy')assert.deepEqual(Array.from(pose.anchor),[40,72])}
 assert.equal(r("rearPoseState({move:{id:'indy'},feature:{type:'jump'},stage:.5,time:1,slideUntil:0,vx:0,flash:1},'land').pose"),'wipeout');
 assert.match(fs.readFileSync(dir+'/'+(f==='park.js'?'index.html':'baby-park.html'),'utf8'),/rear-suitcase\.js/);
 modeProof.push(f);
}
const sets=[['Default',base],['Olive hoodie / black pants / Custom board',{...base,'gift-hoodie-olive':true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true,board_burton_custom:true,ski_helmet:true,ski_goggles:true}],['Navy hoodie / Ripcord / beanie',{...base,'gift-hoodie-navy':true,snow_pants:true,all_mountain_snowboard:true,'gift-beanie':true}],['Teal tee / knit gloves / splitboard / cap',{...base,jacket:false,gloves:false,'gift-tee-teal':true,'gift-knit-gloves':true,splitboard:true,'gift-cap':true}],['Jib Saw',{...base,jib_saw:true}],['Skate Banana / helmet',{...base,all_mountain_snowboard:true,board_skate_banana:true,helmet:true}]];

// Real approved wardrobe states: garment remains opaque, exact game covering palettes.
const underwearStates=[['Shirtless / staff reds',{...base,jacket:false}],['Default white shorts',{...base,jacket:false,pants:false}],['Rose panties',{...base,jacket:false,pants:false,'gift-panties':true}],['Navy boxers',{...base,jacket:false,pants:false,'gift-boxers':true}],['Jacket and panties',{...base,pants:false,'gift-panties':true}],['Teal tee / boxers',{...base,jacket:false,pants:false,'gift-tee-teal':true,'gift-boxers':true}]];
const data=im=>canvasFor(im).getContext('2d').getImageData(0,0,80,80).data,ref=data(canonical),hashes=new Set();
for(const [label,eq] of underwearStates){
 const actual=draw(eq),pixels=data(actual);assert.notEqual(hash(actual),plain,label);
 hashes.add(hash(actual));for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],ref[i],label+' opaque silhouette preserved');
 if(!eq.pants){const pal=r('SundanceBare.shorts('+JSON.stringify(eq)+')');let garment=0,skinPixels=0;for(let i=0;i<pixels.length;i+=4){if(!pixels[i+3])continue;const rgb=Array.from(pixels.slice(i,i+3));if(pal.some(c=>c.join(',')===rgb.join(',')))garment++;if(r('SundanceBare.SKIN').some(c=>c.join(',')===rgb.join(',')))skinPixels++}assert.ok(garment>15&&skinPixels>50,label+' modest covering garment '+garment+' / skin '+skinPixels);}
}
assert.equal(hashes.size,underwearStates.length);
const fullWardrobe={...base,all_mountain_snowboard:true,board_burton_custom:true,ski_helmet:true,ski_goggles:true};
const nudeGear={...fullWardrobe,jacket:false,pants:false,'gift-boxers':true};assert.notEqual(hash(draw(nudeGear)),hash(draw(fullWardrobe)));assert.notEqual(hash(draw(nudeGear)),hash(draw({...nudeGear,board_burton_custom:false})));
const out=process.env.REAR_SUITCASE_PREVIEW_DIR||'/tmp/suitcase-gear-proof';fs.mkdirSync(out,{recursive:true});
for(const [i,[name,eq]] of [...sets,...underwearStates].entries())fs.writeFileSync(path.join(out,i+'.png'),canvasFor(draw(eq)).toBuffer('image/png'));fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify([...sets,...underwearStates].map(x=>x[0])));
console.log('PASS approved exact base, '+checks+' equipment variants, 6 precedence checks, both actual rear selectors and airborne-only phase/anchor/wipeout; default, 5 alternate outfits and 6 shirtless/underwear compositor frames saved');
})().catch(e=>{console.error(e);process.exit(1)});
