const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'../dist');
(async()=>{
 const scope={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'terrain-park/park-outfit-manifest.js'),'utf8'),scope);
 const original=scope.window.ParkOutfitManifest.poses,poses=Object.fromEntries(['rear-downhill','rear-left','rear-right','rear-wipeout','rear-crouch'].map(k=>[k,original[k]]));
 const O=require(path.join(root,'terrain-park/park-outfit.js'));
 const files=new Set(Object.values(poses).flatMap(p=>[...Object.values(p.layers),...Object.values(p.options)])), loaded=new Map();
 for(const f of files){let i=await loadImage(path.join(root,'terrain-park',f));Object.defineProperties(i,{naturalWidth:{value:i.width},naturalHeight:{value:i.height},complete:{value:true}});loaded.set(f,i)}
 const gaps=[],comp=O.createCompositor({poses},{loadImage:p=>loaded.get(p),canvasFactory:()=>createCanvas(112,120),onGap:k=>gaps.push(k)});
 let base=new Map();for(const k of Object.keys(poses)){if(k!=='rear-crouch')assert.deepEqual(fs.readFileSync(path.join(root,'carve-runner',k+'.png')),fs.readFileSync(path.join(root,'terrain-park/assets',k+'.png')));base.set(k,await loadImage(path.join(root,k==='rear-crouch'?'terrain-park/assets':'carve-runner',k+'.png')));assert.equal(comp.draw(k,base.get(k)),base.get(k))}
 comp.setEquipment({insulated_jacket:true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,splitboard:true,ski_helmet:true,ski_goggles:true});
 for(const k of Object.keys(poses)){let out=comp.draw(k,base.get(k));assert.notEqual(out,base.get(k));assert.equal(out.width,112);assert.equal(out.height,120)}
 // Use the already-approved bare clothing layer helper and the real four rear PNGs.
 globalThis.SundanceBare=require(path.join(root,'assets/bare-layers.js'));
 const outfit={jacket:true,blackpants:true,gloves:true,boots:true,board:true,bindings:true,helmet:true,goggles:true};
 comp.setEquipment(outfit);
 const clothed=Object.fromEntries(Object.keys(poses).map(k=>[k,comp.draw(k,base.get(k)).toBuffer('image/png')]));
 comp.setEquipment({...outfit,jacket:false,gloves:false});
 for(const k of Object.keys(poses)){const pic=comp.draw(k,base.get(k));assert.notDeepEqual(pic.toBuffer('image/png'),clothed[k],k+' bare layer must differ');assert.equal(pic.width,112);}
 assert.deepEqual(gaps,[]);assert.equal(comp.readiness().ready,true);
 let html=fs.readFileSync(path.join(root,'carve-runner/index.html'),'utf8');for(const p of ['../terrain-park/park-outfit-manifest.js','../terrain-park/park-outfit.js','../assets/bare-layers.js'])assert.ok(html.includes(p));assert.ok(html.includes('rearOutfit?.draw(rearOutfitPoses[kind],im)'));
 assert.ok(html.includes("boost:'rear-crouch'"));assert.ok(html.includes("rider.boost.src='../terrain-park/assets/rear-crouch.png'"));
 console.log('PASS Carve exact original rear sprite hashes in four poses and reused approved fifth crouch; real PNG upgraded clothes, helmet, goggles, board and bare layers compose without gaps; standalone no-save uses original.');
})().catch(e=>{console.error(e);process.exitCode=1});
