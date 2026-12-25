'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
(async()=>{
 const dir='dist/assets/characters/layers-crew-v27', images={};
 for(const f of fs.readdirSync(dir).filter(n=>n.endsWith('.png')))images['assets/characters/layers-crew-v27/'+f]=await loadImage(dir+'/'+f);
 class LocalImage{set src(v){this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}}
 function canvas(){const canvas=createCanvas(64,64),ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>draw(im.native||im,...args);return canvas}
 const c=vm.createContext({Image:LocalImage,document:{createElement:canvas}});
 vm.runInContext(fs.readFileSync('dist/assets/sprites-v14.js','utf8'),c);
 for(const pose of ['n-idle','n-step-a','n-step-b']){
  const result=vm.runInContext(`(()=>{const bike={helmet:true,jacket:true,pants:true,boots:true},ski={ski_helmet:true,jacket:true,pants:true,boots:true};return {bike:SundanceSprites.visible('${pose}',bike),ski:SundanceSprites.visible('${pose}',ski),bikeFrame:SundanceSprites.composite('${pose}',bike)?.toDataURL(),skiFrame:SundanceSprites.composite('${pose}',ski)?.toDataURL()}})()`,c);
  assert.ok(result.bike.includes('bike-helmet'));assert.ok(result.ski.includes('ski-helmet'));assert.ok(!result.ski.includes('bike-helmet'));assert.ok(result.bikeFrame?.startsWith('data:image/png'));assert.ok(result.skiFrame?.startsWith('data:image/png'));assert.notEqual(result.skiFrame,result.bikeFrame);
 }
 for(const pose of ['idle','step-a','step-b']){
  const gear=await loadImage('dist/mandan-hike/assets/carry-skis-'+pose+'.png');
  const native=vm.runInContext("SundanceSprites.composite('n-"+pose+"',{ski_helmet:true,jacket:true,pants:true,ski_boots:true,shop_skis:true})",c);
  assert.equal(gear.width,64);assert.equal(gear.height,64);assert.ok(native);
  const out=createCanvas(64,64),ctx=out.getContext('2d');ctx.drawImage(gear,0,0);ctx.drawImage(native,0,0);
  const pixels=ctx.getImageData(0,0,64,64).data;assert.ok(pixels.some((v,i)=>i%4===3&&v===255));
  if(process.env.HIKE_QA){const z=createCanvas(320,320),g=z.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(out,0,0,320,320);fs.writeFileSync(process.env.HIKE_QA+'-'+pose+'.png',z.toBuffer('image/png'))}
 }
 console.log('PASS three native ski carry gear layers and equipped avatar composition');
 console.log('PASS three native uphill composited outfits swap the bike helmet for the equipped ski helmet.');
})().catch(e=>{console.error(e);process.exitCode=1});
