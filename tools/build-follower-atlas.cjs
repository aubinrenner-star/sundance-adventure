// Reproducible native 2x render of the owner's approved motion sheets.
// No redesign: original source crop, silhouette, direction and proportions stay the same.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..','dist'),sheetMap=JSON.parse(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/const FOLLOWER_SIDE = (.*);/)[1]),cell=64;
(async()=>{const atlas=createCanvas(5*cell,Object.keys(sheetMap).length*cell),ctx=atlas.getContext('2d'),images={};let row=0;
 for(const [id,def] of Object.entries(sheetMap)){
  const im=images[def.sheet]??=await loadImage(path.join(root,def.sheet));
  const size=id==='ollie'?23:id==='rj'?28:30,scale=2*size/def.frames[0][3];
  for(const [i,[sx,sy,sw,sh,ax]] of def.frames.entries()){
   const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
   assert.ok(w<=cell&&h<=cell&&ax>0&&ax<sw&&sx+sw<=im.width&&sy+sh<=im.height,id);
   const frame=createCanvas(w,h),g=frame.getContext('2d');g.imageSmoothingEnabled=false;
   g.drawImage(im,sx,sy,sw,sh,0,0,w,h);
   // Eliminate semi-transparent edge pixels from the original high-res atlas.
   const pixels=g.getImageData(0,0,w,h);
   for(let j=0;j<pixels.data.length;j+=4){if(pixels.data[j+3]<128){pixels.data.fill(0,j,j+4)}else pixels.data[j+3]=255}
   g.putImageData(pixels,0,0);
   ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,i*cell,row*cell);
  }
  row++;
 }
 const out=path.join(root,'assets/characters/walk/native-motion-2x.png');fs.writeFileSync(out,atlas.toBuffer('image/png'));console.log('Native follower atlas:',atlas.width,atlas.height,fs.statSync(out).size,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1});
