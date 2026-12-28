'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const dir='dist/tom-goes-first/';
require('../'+dir+'js/levels.js');require('../'+dir+'js/engine.js');require('../'+dir+'js/routes.js');const T=require('../'+dir+'js/session.js');
vm.runInNewContext(fs.readFileSync(dir+'js/render.js','utf8'),{window:{TGF:T},document:{createElement:()=>createCanvas(160,144)},Math,Map,Set});
(async()=>{
 GlobalFonts.registerFromPath(dir+'assets/monogram-extended.ttf','MonogramExtended');
 const A={};for(const f of fs.readdirSync(dir+'assets').filter(f=>f.endsWith('.png'))){const im=await loadImage(dir+'assets/'+f);Object.defineProperties(im,{naturalWidth:{value:im.width},naturalHeight:{value:im.height},complete:{value:true}});A[f.slice(0,-4)]=im}
 const sheet=createCanvas(960,470),sg=sheet.getContext('2d');sg.fillStyle='#f4f4f0';sg.fillRect(0,0,960,470);sg.imageSmoothingEnabled=false;sg.fillStyle='#233749';sg.font='bold 22px sans-serif';
 for(const [i,eligible] of [true,false].entries()){
  const c=createCanvas(160,144),g0=c.getContext('2d'),texts=[];const g=new Proxy(g0,{get(o,k){const v=o[k];return k==='fillText'?(...a)=>{texts.push(String(a[0]));return v.apply(o,a)}:typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}});
  const renderer=T.createRenderer(g,A);renderer.k2BreakEligible=eligible;const run=T.createRun(T.LEVELS.at(-1));run.state.phase='finale';run.state.finale=4.4;run.state.cam=run.level.end-45;renderer.draw(run,5,'');
  assert.equal(texts.includes('K2 BINDINGS: GONE'),eligible);assert.equal(texts.includes('SNAP!'),eligible);assert.equal(texts.includes('NICE RUN!'),!eligible);sg.fillText(eligible?'Owned K2s equipped':'Other equipment / K2s not equipped',i*480+12,27);sg.drawImage(c,0,0,160,144,i*480,38,480,432);
 }
 if(process.env.K2_CAPTURE)fs.writeFileSync(process.env.K2_CAPTURE,sheet.toBuffer('image/png'));
 console.log('PASS actual native pixel renderer draws break only when eligible, intact board otherwise');
})().catch(e=>{console.error(e);process.exitCode=1});
