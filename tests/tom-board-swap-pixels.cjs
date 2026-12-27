'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const dir='dist/tom-goes-first/';
require('../'+dir+'js/levels.js');require('../'+dir+'js/engine.js');require('../'+dir+'js/routes.js');const T=require('../'+dir+'js/session.js');
vm.runInNewContext(fs.readFileSync(dir+'js/render.js','utf8'),{window:{TGF:T},document:{createElement:()=>createCanvas(1,1)},Math,WeakMap,Map,Set});
const read=a=>{const c=createCanvas(a.width,a.height),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(a,0,0);return g.getImageData(0,0,a.width,a.height).data};
const palette=d=>new Set(Array.from({length:d.length/4},(_,i)=>d.slice(i*4,i*4+4).join(',')));
(async()=>{
 // Approved static proof = actual visible Tom-standing PNG, padded to the
 // 9-pixel source grid and sampled directly; no redraw or interpolated color.
 const src=await loadImage('dist/assets/characters/standing/tom-standing.png'),srcData=read(src);
 const tom=await loadImage(dir+'assets/swap-tom-stand.png'),pix=read(tom);
 assert.deepEqual([tom.width,tom.height],[24,40]);
 for(let y=0;y<40;y++)for(let x=0;x<24;x++){
  const sx=8+Math.floor((x+.5)*9)-2,sy=8+Math.floor((y+.5)*9)-1,j=(y*24+x)*4;
  const i=(sy*src.width+sx)*4,expected=sx>=8&&sx<220&&sy>=8&&sy<365?Array.from(srcData.slice(i,i+4)):[0,0,0,0];
  if(expected[3]===0)assert.equal(pix[j+3],0);else assert.deepEqual(Array.from(pix.slice(j,j+4)),expected);
 }
 for(const who of ['blake','tom']){
  const base=await loadImage(dir+'assets/swap-'+who+'-stand.png'),colors=palette(read(base));
  for(const pose of ['stand','stumble','sit','reach']){
   const a=await loadImage(dir+'assets/swap-'+who+'-'+pose+'.png'),d=read(a);
   for(const color of palette(d)){const alpha=Number(color.split(',').at(-1));assert.ok(alpha===0||alpha===255);if(alpha===255)assert.ok(colors.has(color),'only source PNG colors: '+who+' '+pose)}
  }
 }
 // Assets are offline-cached and present in the actual app image list.
 const sw=fs.readFileSync('dist/sw.js','utf8'),app=fs.readFileSync(dir+'js/app.js','utf8');
 assert.match(sw,/tom-goes-first\/assets\/swap-/);assert.match(app,/swap-' \+ who \+ '-' \+ pose/);
 const A={};for(const f of fs.readdirSync(dir+'assets').filter(f=>f.endsWith('.png'))){const i=await loadImage(dir+'assets/'+f);Object.defineProperties(i,{naturalWidth:{value:i.width},naturalHeight:{value:i.height},complete:{value:true}});A[f.slice(0,-4)]=i}
 const demo=createCanvas(160,144),g=demo.getContext('2d'),renderer=T.createRenderer(g,A);
 for(const [mode,duration] of [['swap-crash',.95],['swap-dialog',.95],['swap-boards',1.7]])for(let t=0;t<=duration;t+=1/60)renderer.drawBoardSwap(T.LEVELS[0],mode,t);
 // Native integer scaling at fractional phone viewports has no blended pixels.
 g.fillStyle='#e25767';g.fillRect(0,0,160,144);g.fillStyle='#233749';g.fillRect(1,1,1,1);
 for(const [w,h] of [[160,144],[320,288],[480,432],[1050,945],[1125,1013]]){
   const display=createCanvas(w,h),gd=display.getContext('2d'),{scale,x,y}=T.presentNativeFrame(demo,display,gd);
   assert.equal(scale,Math.floor(Math.min(w/160,h/144)));const data=gd.getImageData(0,0,w,h).data;
   for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){const i=((y+scale+dy)*w+x+scale+dx)*4;assert.deepEqual(Array.from(data.slice(i,i+4)),[35,55,73,255]);}
   for(const [xx,yy] of [[x+scale-1,y+scale],[x+scale*2,y+scale],[x+scale,y+scale-1],[x+scale,y+scale*2]]){const i=(yy*w+xx)*4;assert.deepEqual(Array.from(data.slice(i,i+4)),[226,87,103,255]);}
 }
 console.log('PASS exact approved Tom PNG sampled pixel-for-pixel; all separate poses retain source colors and hard alpha; real cutscene rendered each frame; integer display scaling and offline assets checked.');
})().catch(e=>{console.error(e);process.exitCode=1});
