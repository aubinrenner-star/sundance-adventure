'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const dir='dist/tom-goes-first/';
require('../'+dir+'js/levels.js');require('../'+dir+'js/engine.js');require('../'+dir+'js/routes.js');const T=require('../'+dir+'js/session.js');
const doc={createElement:()=>createCanvas(160,144)};vm.runInNewContext(fs.readFileSync(dir+'js/render.js','utf8'),{window:{TGF:T},document:doc,Math,Map,Set});
(async()=>{GlobalFonts.registerFromPath(dir+'assets/monogram-extended.ttf','Monogram Extended');
 const A={};for(const f of fs.readdirSync(dir+'assets').filter(f=>f.endsWith('.png'))){const im=await loadImage(dir+'assets/'+f);Object.defineProperties(im,{naturalWidth:{value:im.width},naturalHeight:{value:im.height},complete:{value:true}});A[f.slice(0,-4)]=im}
 const c=createCanvas(160,144),g=c.getContext('2d'),renderer=T.createRenderer(g,A),sheet=createCanvas(160*5,144),sg=sheet.getContext('2d');let frames=0;
 for(let i=0;i<T.LEVELS.length;i++){const L=T.LEVELS[i],run=T.createRun(L),jumps=T.ROUTES[i];let j=0,shot=false;
  for(let frame=0;frame<20000&&(run.state.phase==='play'||run.state.phase==='finale');frame++){const s=run.state;if(s.hold<=0&&j<jumps.length&&s.x>=jumps[j]-.001){run.jump();j++}run.update(1/60,T.pilot(L,s.x,{}));if(frame%60===0){renderer.draw(run,i+1,'');frames++;let d=g.getImageData(0,0,160,144).data;assert.ok(d.some((v,k)=>k%4===3&&v===255));if(!shot&&s.x>L.end*.33){sg.drawImage(c,i*160,0);shot=true}}}
  assert.equal(run.state.phase,'win');assert.equal(run.state.hearts,3);renderer.draw(run,i+1,'');if(!shot)sg.drawImage(c,i*160,0);
 }
 fs.writeFileSync('/tmp/tom-five-level-render.png',sheet.toBuffer('image/png'));console.log('PASS '+frames+' rendered gameplay frames, actual PNGs, all five levels finish and no draw exceptions');
})().catch(e=>{console.error(e);process.exitCode=1})
