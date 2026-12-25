const assert=require('node:assert/strict'),fs=require('node:fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const path='dist/assets/world/lift-v35/midway-direction-post.png',im=await loadImage(path);
 assert.equal(im.width,192);assert.equal(im.height,120);
 const c=createCanvas(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);
 const d=g.getImageData(0,0,im.width,im.height).data;
 const opaque=(x,y)=>d[(y*im.width+x)*4+3]>128;
 // The upper plaque extends right and lower plaque extends left; their opposite ends are flat/set in.
 const top=Array.from({length:im.width},(_,i)=>i).filter(x=>opaque(x,34)),bottom=Array.from({length:im.width},(_,i)=>i).filter(x=>opaque(x,83));
 assert.ok(Math.max(...top)>Math.max(...bottom));assert.ok(Math.min(...bottom)<Math.min(...top));
 for(const file of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
  const s=fs.readFileSync('dist/'+file,'utf8');assert.ok(s.includes("['directions',175,32,52,33]"));assert.ok(s.includes("case 'trailPost':say(['← Outlaw Trail','Stampede →'])"));assert.ok(s.includes("add(s,201,70,'trailPost','Trail directions')"));
 }
 assert.ok(fs.readFileSync('dist/assets/lift-ride-v35.js','utf8').includes('pic(ctx,assets.directionPost,54,108,52,33)'));
 assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('midway-direction-post.png'));
 console.log('PASS approved opposite-facing Midway trail post, 2x native dimensions, unchanged interaction, all entry mirrors and cache');
})().catch(e=>{console.error(e);process.exitCode=1})
