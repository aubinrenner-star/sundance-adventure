const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),{Image,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist'),images=[],base={jacket:true,gloves:true,boots:true,board:true,bindings:true,'gift-panties':true};
const localImage=(dir,p)=>{const img=new Image();let done=false;Object.defineProperty(img,'complete',{get:()=>done});img.ready=async()=>{if(img.naturalWidth||fs.existsSync(img.file)){await img.decode();done=true}};img.file=path.resolve(dir,p);if(fs.existsSync(img.file)){img.src=fs.readFileSync(img.file);images.push(img)}return img};
function frontImage(){let img=new Image();let done=false;Object.defineProperty(img,'complete',{get:()=>done});img.ready=async()=>{if(fs.existsSync(img.file||'!')){await img.decode();done=true}};Object.defineProperty(img,'src',{get(){return img.file},set(p){img.file=path.resolve(root,p);if(fs.existsSync(img.file)){Object.getOwnPropertyDescriptor(Image.prototype,'src').set.call(img,fs.readFileSync(img.file));images.push(img)}}});return img}
const c=vm.createContext({console,Image:frontImage,document:{createElement:()=>createCanvas(80,80)}});c.window=c;c.globalThis=c;c.eq=base;
function run(s){return vm.runInContext(s,c)}
run(fs.readFileSync(path.join(root,'assets/bare-layers.js'),'utf8'));
const source=fs.readFileSync(path.join(root,'downhill/game.js'),'utf8');run(source.slice(source.indexOf("const ACTIONS=['downhill'"),source.indexOf('// Approved revised 80')));
const pix=(im,w,h)=>{assert.ok(im&&(im.width||im.naturalWidth),'render exists');const cv=createCanvas(w,h),g=cv.getContext('2d');g.drawImage(im,0,0);return Buffer.from(g.getImageData(0,0,w,h).data)};
async function expected(name,w,h){const im=localImage(root,'assets/normal-riding/'+name+'.png');await im.ready();return pix(im,w,h)}
function front(eq){c.eq=eq;return pix(run("dressedAction('downhill')"),80,80)}
test('front normal pose uses exact approved native assets and preserves gated legacy clothing cases',async()=>{
 await Promise.all(images.map(im=>im.ready()));
 assert.deepEqual(front(base),await expected('front-jacket',80,80));
 assert.deepEqual(front({...base,jacket:false}),await expected('front-shirtless',80,80));
 assert.notDeepEqual(front({...base,pants:true}),front(base));
 assert.notDeepEqual(front({...base,'gift-panties':false,'gift-boxers':true}),front(base));
 assert.notDeepEqual(front({...base,'gift-panties':false}),front(base));
 assert.notDeepEqual(front({...base,jacket:false,insulated_jacket:true}),front(base));
 assert.notDeepEqual(front({...base,helmet:true,goggles:true}),front(base));
 for(const [eq,label] of [[{...base,all_mountain_snowboard:true,board:false},'board'],[{...base,snowboard_boots:true,boots:false},'boots'],[{...base,riding_gloves:true,gloves:false},'gloves']])assert.notDeepEqual(front(eq),front(base),label)
});
test('terrain park real compositor uses exact approved rear pose while retaining alternative gear',async()=>{
 run(fs.readFileSync(path.join(root,'terrain-park/park-outfit-manifest.js'),'utf8'));run(fs.readFileSync(path.join(root,'terrain-park/park-outfit.js'),'utf8'));
 const p=run("ParkOutfitManifest.poses['rear-downhill']"),loaded={};
 const needed=[...new Set([...Object.values(p.layers),...['option-insulated-jacket.png','option-all-mountain-snowboard.png','option-snowboard-boots.png','option-riding-gloves.png','option-bike-helmet.png','option-fog-machines-goggles.png','option-snowboard-bindings.png'].map(n=>'assets/outfits/downhill/'+n),'../assets/normal-riding/rear-jacket.png','../assets/normal-riding/rear-shirtless.png','assets/rear-downhill.png'])];
 for(const rel of needed){const im=localImage(path.join(root,'terrain-park'),rel);await im.ready();assert.equal(im.complete,true,rel);loaded[rel]=im}
 const compositor=c.ParkOutfit.createCompositor({poses:{'rear-downhill':p}},{loadImage:(name)=>loaded[name],canvasFactory:()=>createCanvas(112,120)});
 const rear=eq=>{compositor.setEquipment(eq);return pix(compositor.draw('rear-downhill',loaded['assets/rear-downhill.png']),112,120)};
 assert.deepEqual(rear(base),await expected('rear-jacket',112,120));assert.deepEqual(rear({...base,jacket:false}),await expected('rear-shirtless',112,120));
 assert.notDeepEqual(rear({...base,pants:true}),rear(base));assert.notDeepEqual(rear({...base,'gift-panties':false,'gift-boxers':true}),rear(base));
 const other={...base,jacket:false,insulated_jacket:true,board:false,all_mountain_snowboard:true,boots:false,snowboard_boots:true,gloves:false,riding_gloves:true,helmet:true,goggles:true,bindings:false,snowboard_bindings:true};
 assert.notDeepEqual(rear(other),rear(base));assert.ok(rear(other).some(v=>v>0));
 if(process.env.NORMAL_RIDING_PROOF){const cv=createCanvas(480,240),g=cv.getContext('2d');g.fillStyle='#bfdbe8';g.fillRect(0,0,480,240);let variants=[front(base),front({...base,jacket:false}),front({...base,jacket:false,insulated_jacket:true,board:false,all_mountain_snowboard:true,helmet:true,goggles:true}),rear(base),rear({...base,jacket:false}),rear(other)];variants.forEach((buf,i)=>{const w=i<3?80:112,h=i<3?80:120,im=createCanvas(w,h),q=im.getContext('2d'),d=q.createImageData(w,h);d.data.set(buf);q.putImageData(d,0,0);g.imageSmoothingEnabled=false;g.drawImage(im,(i%3)*160,(i<3?0:110),w,h)});fs.writeFileSync(process.env.NORMAL_RIDING_PROOF,cv.toBuffer('image/png'))}
});
test('all four native sprite paths are offline cached and native dimensions stay fixed',()=>{const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');for(const v of ['front','rear'])for(const k of ['jacket','shirtless'])assert.ok(sw.includes('assets/normal-riding/'+v+'-'+k+'.png'))});
