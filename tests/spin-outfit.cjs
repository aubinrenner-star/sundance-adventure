const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');const SP=require('../dist/assets/spin-outfit');
const root=path.resolve('dist/downhill/assets/spin-outfits')+'/';
(async()=>{
 const map=new Map();for(const pose of SP.poses)for(const fn of fs.readdirSync(root+pose)){const p=root+pose+'/'+fn,i=await loadImage(p);Object.defineProperties(i,{complete:{value:true},naturalWidth:{value:i.width},naturalHeight:{value:i.height}});map.set(p,i)}
 const co=SP.create(root,p=>map.get(p),()=>createCanvas(80,80)),canvas=i=>{const c=createCanvas(80,80);c.getContext('2d').drawImage(i,0,0);return Buffer.from(c.getContext('2d').getImageData(0,0,80,80).data)};
 const items=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated_jacket','blackpants','snow_pants','riding_gloves','snowboard_boots','snowboard_bindings','all_mountain_snowboard','splitboard','helmet','ski_helmet','goggles','ski_goggles','gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
 for(const pose of SP.poses){const base=map.get(root+pose+'/base.png');assert.equal(co.draw(pose,{},base),base);
 for(const item of items){const result=co.draw(pose,{[item]:true},base);assert.notEqual(result,base,pose+' '+item+' not composed');assert.notDeepEqual(canvas(result),canvas(base),pose+' '+item+' not visibly different')}
 const result=co.draw(pose,{insulated_jacket:true,snow_pants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,splitboard:true,ski_helmet:true,ski_goggles:true},base);assert.notDeepEqual(canvas(result),canvas(base));}
 // An early preview can draw before the newly equipped headgear image finishes
 // decoding. The partially composed pose must not stay cached for the whole run.
 const headPaths=['option-bike-helmet.png','option-ski-helmet.png','option-fog-machines-goggles.png','option-ski-goggles.png'].map(n=>root+'back360/'+n);
 for(const [pose,file] of [['helicopter','dist/downhill/assets/helicopter.png'],['front180','dist/downhill/assets/front180.png'],['helicopter','dist/terrain-park/assets/helicopter.png']]){
  const base=await loadImage(file);Object.defineProperties(base,{complete:{value:true},naturalWidth:{value:base.width},naturalHeight:{value:base.height}});
  for(const [helmet,goggles] of [['helmet','goggles'],['ski_helmet','ski_goggles']]){
   const opts={[helmet]:true,[goggles]:true};
   // Loaders return persistent Image objects; simulate completing their decode in place
   // using a real Canvas image with controllable readiness flags instead.
   const waitLayers=new Map();
   for(const p of headPaths){const i=await loadImage(p);let ready=false;Object.defineProperties(i,{complete:{get:()=>ready},naturalWidth:{get:()=>ready?i.width:0},naturalHeight:{get:()=>ready?i.height:0}});waitLayers.set(p,{i,finish:()=>{ready=true}})}
   const comp=SP.create(root,p=>waitLayers.get(p)?.i||map.get(p),()=>createCanvas(80,80));
   const partial=comp.draw(pose,opts,base);for(const v of waitLayers.values())v.finish();
   const finished=comp.draw(pose,opts,base);
   assert.notEqual(finished,partial,pose+' must redraw once helmet and goggles load');
   assert.notDeepEqual(canvas(finished),canvas(partial),pose+' headgear must become visibly present');
   assert.equal(comp.draw(pose,opts,base),finished,pose+' fully decoded layer is cached');
  }
 }
 // Reuse the native rear helmet and strap, not the forward-facing amber lens.
 const rp=path.resolve('dist/terrain-park/assets/outfits/ollie')+'/';
 for(const n of ['bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles']){
  const p=rp+'option-'+n+'.png',i=await loadImage(p);Object.defineProperties(i,{complete:{value:true},naturalWidth:{value:i.width},naturalHeight:{value:i.height}});map.set(p,i)
 }
 const rearComp=SP.create(root,p=>map.get(p),()=>createCanvas(80,80),rp),rearBase=await loadImage('dist/terrain-park/assets/helicopter.png');
 Object.defineProperties(rearBase,{complete:{value:true},naturalWidth:{value:rearBase.width},naturalHeight:{value:rearBase.height}});
 for(const [helmet,goggles] of [['helmet','goggles'],['ski_helmet','ski_goggles']]){
  const eq={[helmet]:true,[goggles]:true},front=rearComp.draw('helicopter',eq,rearBase),rear=rearComp.draw('helicopter',eq,rearBase,{rear:true});
  assert.notDeepEqual(canvas(front),canvas(rear),'rear strap is different from forward-facing lens');
  assert.notDeepEqual(canvas(rear),canvas(rearBase),'rear helmet and strap show');
  assert.equal(rearComp.draw('helicopter',eq,rearBase,{rear:true}),rear)
 }
 console.log('PASS delayed helmet/goggle decode in front and rear Helicopter and Frontside 180');
 console.log('PASS all 22 selectable alternate gear and apparel options individually rendered against both actual approved spin PNGs, full combined outfit, unchanged default');
})().catch(e=>{console.error(e);process.exitCode=1});
