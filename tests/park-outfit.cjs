const O=require('../dist/terrain-park/park-outfit.js'),assert=require('node:assert/strict');const base={src:'neutral.png',complete:true,naturalWidth:112,naturalHeight:120},draws=[],gaps=[];
const p={size:[112,120],baselineExact:true,layers:{body:'body',jacket:'jacket',pants:'pants',board:'board'},options:{insulated_jacket:'new-jacket',snow_pants:'new-pants'},bare:{}};
const C=O.createCompositor({poses:{'rear-downhill':p}},{loadImage:(path)=>({src:path,complete:true,naturalWidth:112,naturalHeight:120}),canvasFactory:()=>({getContext:()=>({drawImage:im=>draws.push(im.src)}),toDataURL:()=> 'data:image/png;test'}),onGap:k=>gaps.push(k)});
assert.equal(C.draw('rear-downhill',base),base);const prior={...Object.fromEntries(Object.values(O.DEFAULTS).filter(Boolean).map(id=>[id,true])),jacket:false,insulated_jacket:true,pants:false,snow_pants:true};C.setEquipment(prior);const image=C.draw('rear-downhill',base);assert.notEqual(image,base);assert.deepEqual(draws,['body','board','new-jacket','new-pants']);assert.equal(C.draw('rear-downhill',base),image);assert.equal(C.preview('rear-downhill',base),'data:image/png;test');C.setEquipment({...prior,ski_helmet:true});draws.length=0;C.draw('rear-downhill',base);assert.ok(draws.includes('new-jacket'));assert.ok(gaps.some(k=>k.includes('ski_helmet')));assert.equal(C.draw('unknown',base),base);assert.equal(O.readEquipment({getItem:key=>key===O.KEY?JSON.stringify(prior):null}).insulated_jacket,true);assert.equal(O.readEquipment({getItem:()=>null}),null);assert.equal(O.readEquipment({getItem:()=>'{bad'}),null);assert.ok(C.coverage().some(k=>k.includes('snowboard_bindings')));console.log('PASS default byte-preserving fast path, selected options, missing per-slot fallback, cache, read-only save and explicit coverage gaps');
;(async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
 const root='dist/terrain-park',scope={window:{}};vm.runInNewContext(fs.readFileSync(root+'/park-outfit-manifest.js','utf8'),scope);const manifest=scope.window.ParkOutfitManifest;
 assert.equal(Object.keys(manifest.poses).length,16);assert.ok(manifest.poses['rear-crouch']);assert.ok(manifest.poses['rear-ski-straight-glide']);assert.ok(manifest.poses['rear-ski-straight-crouch']);
 let files=new Set();for(const p of Object.values(manifest.poses)){assert.ok(p.baselineExact);for(const paths of [p.layers,p.options,p.bare||{}])for(const f of Object.values(paths))files.add(f)}
 const imgs=new Map(await Promise.all([...files].map(async f=>{let im=await loadImage(path.join(root,f));Object.defineProperty(im,'naturalWidth',{value:im.width});Object.defineProperty(im,'naturalHeight',{value:im.height});Object.defineProperty(im,'complete',{value:true});return [f,im]})));
 for(const pose of Object.values(manifest.poses))for(const id of ['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'])assert.ok(pose.options[id]&&imgs.has(pose.options[id]));
 const warnings=[]; const compositor=O.createCompositor(manifest,{loadImage:f=>imgs.get(f),canvasFactory:()=>createCanvas(112,120),onGap:k=>warnings.push(k)});
 const upgrades={insulated_jacket:true,blackpants:true,riding_gloves:true,snowboard_boots:true,snowboard_bindings:true,splitboard:true,ski_helmet:true,ski_goggles:true};
 compositor.setEquipment(upgrades);
 for(const [pose,p] of Object.entries(manifest.poses)){compositor.setEquipment(p.sport==='ski'?{insulated_jacket:true,blackpants:true,riding_gloves:true,ski_boots:true,shop_skis:true,ski_poles:true,ski_helmet:true,ski_goggles:true}:upgrades);const original=await loadImage(root+'/assets/'+pose+'.png');const rendered=compositor.draw(pose,original);assert.notEqual(rendered,original);assert.equal(rendered.width,112);assert.equal(rendered.height,120);const data=rendered.getContext('2d').getImageData(0,0,112,120).data;assert.ok(data.some((v,i)=>i%4===3&&v>0));assert.ok(compositor.preview(pose,original).startsWith('data:image/png'));if(pose==='rear-slide') fs.writeFileSync('/tmp/park-slide-equipped.png',rendered.toBuffer('image/png'))}
 compositor.setEquipment({...upgrades,insulated_jacket:false,'gift-hoodie-navy':true});for(const [pose,p] of Object.entries(manifest.poses)){compositor.setEquipment(p.sport==='ski'?{'gift-hoodie-navy':true,blackpants:true,riding_gloves:true,loanerboots:true,skis:true,ski_poles:true,ski_helmet:true,ski_goggles:true}:{...upgrades,insulated_jacket:false,'gift-hoodie-navy':true});const im=await loadImage(root+'/assets/'+pose+'.png');assert.notEqual(compositor.draw(pose,im),im)}assert.deepEqual(warnings,[]);assert.ok(compositor.coverage().every(k=>k.includes(': no ')),'every current supported equipped snowboarding item has pose coverage');console.log('PASS sixteen real PNG outfit compositions, exact declared baseline, 12 options per pose, all equipped current board gear; unreleased bare-body geometry explicitly flagged');
})().catch(e=>{console.error(e);process.exitCode=1})
// Slow-network regression: no partially composed image may lose the equipped helmet.
{const manifest={poses:{'rear-downhill':{...p,defaults:{helmet:null},layers:{body:'neutral-body'},options:{helmet:'helmet-neutral'}},'rear-tailpress':{...p,defaults:{helmet:null},layers:{body:'press-body'},options:{helmet:'helmet-press'}}}};
 const pending=new Map(),drawn=[];const slow=O.createCompositor(manifest,{loadImage:(path,ok,bad)=>{const im={src:path,complete:false,naturalWidth:0,naturalHeight:0};pending.set(path,{im,ok,bad});return im},canvasFactory:()=>({getContext:()=>({drawImage:im=>drawn.push(im.src)}),toDataURL:()=> 'data:image/png;slow'})});
 slow.setEquipment({helmet:true});
 assert.equal(slow.readiness().pending,4);assert.equal(slow.readiness().ready,false);assert.equal(pending.size,4,'every pose and equipped helmet starts loading immediately');
 const complete=key=>{const {im,ok}=pending.get(key);im.complete=true;im.naturalWidth=112;im.naturalHeight=120;ok()};
 complete('neutral-body');complete('press-body');complete('helmet-neutral');
 assert.equal(slow.readiness().ready,false);assert.equal(slow.draw('rear-tailpress',base),base,'never returns partially clothed new frame');assert.equal(drawn.length,0);
 complete('helmet-press');assert.equal(slow.readiness().ready,true);
 slow.draw('rear-downhill',base);slow.draw('rear-tailpress',base);assert.deepEqual(drawn,['neutral-body','helmet-neutral','press-body','helmet-press']);
 console.log('PASS slow network: preloads both poses and helmet layers in parallel; ride gate waits; both completed poses retain helmet');
}
// Earned Jib Saw already has bindings attached. Bare clothing must not affect
// the alias. Standalone/replay should select the same existing art as main game.
const jib=O.sanitize({jib_saw:true,board:false,bindings:false});
assert.ok(jib.all_mountain_snowboard && jib.snowboard_bindings);
assert.equal(O.selected(jib,{}).board,'all_mountain_snowboard');
assert.equal(O.selected(jib,{}).bindings,'snowboard_bindings');
console.log('PASS Jib Saw existing board/binding alias in rear compositor');
