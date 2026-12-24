const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');const Spin=require('../dist/assets/spin-outfit');
(async()=>{
 const prefix=path.resolve('dist/downhill/assets/spin-outfits')+'/',images=new Map();
 for(const pose of Spin.poses)for(const file of fs.readdirSync(prefix+pose)){const p=prefix+pose+'/'+file,im=await loadImage(p);Object.defineProperties(im,{complete:{value:true},naturalWidth:{value:im.width},naturalHeight:{value:im.height}});images.set(p,im)}
 global.SundanceBare=require('../dist/assets/bare-layers');
 const co=Spin.create(prefix,p=>images.get(p),()=>createCanvas(80,80));
 const columns=[{jacket:true,blackpants:true,boots:true,gloves:true,board:true,bindings:true},{insulated_jacket:true,snow_pants:true,snowboard_boots:true,riding_gloves:true,splitboard:true,snowboard_bindings:true,ski_helmet:true,ski_goggles:true},{}];
 const art=[['front180','dist/downhill/assets/front180.png'],['helicopter','dist/downhill/assets/helicopter.png'],['helicopter','dist/terrain-park/assets/helicopter.png']];
 const collage=createCanvas(480,480),cg=collage.getContext('2d');cg.imageSmoothingEnabled=false;cg.fillStyle='#dce9ee';cg.fillRect(0,0,480,480);
 for(const [row,[pose,file]] of art.entries()){
  const im=await loadImage(file);Object.defineProperties(im,{complete:{value:true},naturalWidth:{value:im.width},naturalHeight:{value:im.height}});
  const pics=columns.map(eq=>co.draw(pose,eq,im));const pixels=c=>Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
  for(const c of pics){assert.ok(c.getContext);assert.equal(c.width,im.width);assert.equal(c.height,im.height);assert.ok(pixels(c).some((p,i)=>i%4===3&&p>0))}
  assert.notDeepEqual(pixels(pics[0]),pixels(pics[1]));assert.notDeepEqual(pixels(pics[0]),pixels(pics[2]));
  for(const [col,c] of pics.entries())cg.drawImage(c,col*160,row*160,160,160)
 }
 if(process.env.SPIN_QA)fs.writeFileSync(process.env.SPIN_QA,collage.toBuffer('image/png'));
 console.log('PASS native approved Helicopter and Frontside 180 sprites, dressed/alternate/unequipped pixel compositing in downhill and park.');
})().catch(e=>{console.error(e);process.exitCode=1})
