'use strict';
// Real native PNG rendering, independent of a browser install.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const Bare=require('../dist/assets/bare-layers.js');
globalThis.SundanceBare=Bare;
const Spin=require('../dist/assets/spin-outfit.js'),Park=require('../dist/terrain-park/park-outfit.js');
const starter={jacket:true,pants:true,gloves:true,boots:true,board:true,bindings:true},slots=['jacket','pants','gloves','boots'];
const readyImage=im=>{Object.defineProperties(im,{naturalWidth:{value:im.width,configurable:true},naturalHeight:{value:im.height,configurable:true},complete:{value:true,configurable:true}});return im};
const rgba=(im,w=im.width,h=im.height)=>{const c=createCanvas(w,h),g=c.getContext('2d');g.drawImage(im,0,0,w,h);return Buffer.from(g.getImageData(0,0,w,h).data)};
const difference=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++;return n};
(async()=>{
 const scope={window:{}};vm.runInNewContext(fs.readFileSync('dist/terrain-park/park-outfit-manifest.js','utf8'),scope);const manifest=scope.window.ParkOutfitManifest,files=new Set();
 for(const p of Object.values(manifest.poses))for(const group of [p.layers,p.options,p.bare||{}])for(const f of Object.values(group))if(f)files.add(f);
 const images=new Map(await Promise.all([...files].map(async f=>[f,readyImage(await loadImage(path.join('dist/terrain-park',f)))])));
 const gaps=[],comp=Park.createCompositor(manifest,{loadImage:f=>images.get(f),canvasFactory:()=>createCanvas(112,120),onGap:k=>gaps.push(k)});
 const lookFor=pose=>manifest.poses[pose].sport==='ski'?{jacket:true,pants:true,gloves:true,loanerboots:true,skis:true,ski_poles:true}:starter;
 let n=0;for(const pose of Object.keys(manifest.poses)){const def=manifest.poses[pose],base=await loadImage('dist/terrain-park/assets/'+pose+'.png'),baseline=rgba(base),look=lookFor(pose);comp.setEquipment(look);let equippedPixels=rgba(comp.draw(pose,base));
 if(def.sport==='ski'){
  // Approved default pixels still reconstruct exactly, independent of alternate real ski setup.
  const c=createCanvas(112,120),g=c.getContext('2d');for(const slot of def.order)if(def.layers[slot])g.drawImage(images.get(def.layers[slot]),0,0);assert.deepEqual(rgba(c),baseline,pose+' registered default pixels');
  comp.setEquipment({...look,pants:false});const comparison=rgba(comp.draw(pose,base));const mask=rgba(images.get(def.layers.pants));for(let i=0;i<comparison.length;i+=4)if(!comparison.subarray(i,i+4).equals(equippedPixels.subarray(i,i+4)))assert.ok(mask[i+3]>0,pose+' non-pants pixel changed');
 }else {const mask=rgba(images.get(def.layers.pants));for(let i=0;i<equippedPixels.length;i+=4)if(!equippedPixels.subarray(i,i+4).equals(baseline.subarray(i,i+4))){assert.ok(mask[i+3]>0,pose+' non-pants pixel changed');assert.equal(equippedPixels[i+3],baseline[i+3],pose+' opaque shape changed')}}
 for(const slot of slots){const off=slot==='boots'&&def.sport==='ski'?{loanerboots:false}: {[slot]:false};comp.setEquipment({...look,...off});const result=comp.draw(pose,base);assert.notEqual(result,base,pose+' '+slot+' fallback');assert.ok(difference(rgba(result),equippedPixels)>0,pose+' '+slot+' did not change');n++}}
 for(const pose of Object.keys(manifest.poses)){const look=lookFor(pose),base=await loadImage('dist/terrain-park/assets/'+pose+'.png');const bare={...look,pants:false};comp.setEquipment({...bare,'gift-boxers':true});const box=rgba(comp.draw(pose,base));comp.setEquipment({...bare,'gift-panties':true});const panty=rgba(comp.draw(pose,base));assert.ok(difference(box,panty)>0,'underwear '+pose);comp.setEquipment(look);const covered=rgba(comp.draw(pose,base));comp.setEquipment({...look,'gift-panties':true});assert.equal(difference(rgba(comp.draw(pose,base)),covered),0,'covered '+pose)}
 console.log('PASS distinct boxer/panty colours across park and rear rider poses');
 assert.deepEqual(gaps,[]);console.log('PASS '+n+' park pose/unequipped garment pairs with actual layer PNGs');
 const prefix='dist/downhill/assets/spin-outfits/',spImgs=new Map();for(const pose of Spin.poses)for(const f of fs.readdirSync(prefix+pose)){const p=prefix+pose+'/'+f;spImgs.set(p,readyImage(await loadImage(p)));}
 const sc=Spin.create(prefix,p=>spImgs.get(p),()=>createCanvas(80,80));n=0;
 for(const pose of Spin.poses){const base=spImgs.get(prefix+pose+'/base.png'),baseline=rgba(base);assert.equal(sc.draw(pose,starter,base),base);for(const slot of slots){const im=sc.draw(pose,{...starter,[slot]:false},base);assert.notEqual(im,base);assert.ok(difference(rgba(im),baseline)>0,pose+' '+slot);n++}}
 for(const pose of Spin.poses){const base=spImgs.get(prefix+pose+'/base.png'),off={...starter,pants:false};assert.ok(difference(rgba(sc.draw(pose,{...off,'gift-boxers':true},base)),rgba(sc.draw(pose,{...off,'gift-panties':true},base)))>0,pose+' underwear')}
 console.log('PASS '+n+' spin pose/unequipped garment pairs');
 class LocalImage extends Image{set src(v){try{super.src=fs.readFileSync('dist/'+v)}catch{}}}
 const canvas=createCanvas(320,288),g=canvas.getContext('2d'),nodes=new Map(),el=id=>nodes.get(id)||nodes.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}}).get(id);
 const parent={postMessage(){}},ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>createCanvas(80,80)},SundanceBare:Bare,SundanceSprites:{blake(){}},Image:LocalImage,parent,window:{},location:{origin:'https://test'},addEventListener(){},requestAnimationFrame(){},performance:{now:()=>1000},console});
 vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),ctx);const run=s=>vm.runInContext(s,ctx);
 await new Promise(x=>setTimeout(x,500));
 for(let i=0;i<20&&!run('actionFrames.ollie.complete&&tameDogReady(tameDogArt.invert.defaults.jacket)&&tripodArt.complete');i++)await new Promise(x=>setTimeout(x,50));
 const poses=['downhill','ollie','nollie','nosepress','tailpress','wipeout','tripod','tamedog-pop','tamedog-invert','tamedog-land','penguinslide'];let tested=0;
 const poseFn=p=>p==='tripod'?'dressedTripod()':p==='penguinslide'?'dressedTameDog("penguin")||dressedAction("penguinslide")':p.startsWith('tamedog-')?'dressedTameDog('+JSON.stringify(p.slice(8))+')':'dressedAction('+JSON.stringify(p)+')';
 for(const pose of poses){const fn=poseFn(pose),base=run('eq='+JSON.stringify(starter)+';'+fn);assert.ok(base?.width,pose);for(const slot of slots){const im=run('eq='+JSON.stringify({...starter,[slot]:false})+';'+fn);assert.ok(im?.width,pose+' '+slot);const delta=difference(rgba(base),rgba(im));if(delta)tested++;} }
 for(const pose of poses){const fn=poseFn(pose),off={...starter,pants:false};const box=run('eq='+JSON.stringify({...off,'gift-boxers':true})+';'+fn),panty=run('eq='+JSON.stringify({...off,'gift-panties':true})+';'+fn);assert.ok(difference(rgba(box),rgba(panty))>0,pose+' underwear')}
 console.log('PASS distinct underwear on actual downhill and trick pose artwork');
 assert.equal(tested,44,'every tested pose/garment slot should visibly change');
 console.log('PASS '+tested+' visibly changed flat/Tame Dog/Tripod/Penguin pose-slot pairs (44 exercised)');
})().catch(e=>{console.error(e);process.exitCode=1});
