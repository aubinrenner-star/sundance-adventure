const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');const SP=require('../dist/assets/spin-outfit');
const root=path.resolve('dist/downhill/assets/spin-outfits')+'/';
(async()=>{
 const map=new Map();for(const pose of SP.poses)for(const fn of fs.readdirSync(root+pose)){const p=root+pose+'/'+fn,i=await loadImage(p);Object.defineProperties(i,{complete:{value:true},naturalWidth:{value:i.width},naturalHeight:{value:i.height}});map.set(p,i)}
 const co=SP.create(root,p=>map.get(p),()=>createCanvas(80,80)),canvas=i=>{const c=createCanvas(80,80);c.getContext('2d').drawImage(i,0,0);return Buffer.from(c.getContext('2d').getImageData(0,0,80,80).data)};
 const items=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated_jacket','blackpants','snow_pants','riding_gloves','snowboard_boots','snowboard_bindings','all_mountain_snowboard','splitboard','helmet','ski_helmet','goggles','ski_goggles'];
 for(const pose of SP.poses){const base=map.get(root+pose+'/base.png');assert.equal(co.draw(pose,{},base),base);
 for(const item of items){const result=co.draw(pose,{[item]:true},base);assert.notEqual(result,base,pose+' '+item+' not composed');assert.notDeepEqual(canvas(result),canvas(base),pose+' '+item+' not visibly different')}
 const result=co.draw(pose,{insulated_jacket:true,snow_pants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,splitboard:true,ski_helmet:true,ski_goggles:true},base);assert.notDeepEqual(canvas(result),canvas(base));}
 console.log('PASS all 15 selectable alternate gear options individually rendered against both actual approved spin PNGs, full combined outfit, unchanged default');
})().catch(e=>{console.error(e);process.exitCode=1});
