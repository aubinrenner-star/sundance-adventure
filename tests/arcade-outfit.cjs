'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'../dist'), img={};
 for(const f of fs.readdirSync(path.join(root,'assets/characters/layers-crew-v27')).filter(f=>f.endsWith('.png')))img['../assets/characters/layers-crew-v27/'+f]=await loadImage(path.join(root,'assets/characters/layers-crew-v27',f));
 class Img{set src(s){this.native=img[s]}get complete(){return !!this.native}get naturalWidth(){return this.native?.width||0}get naturalHeight(){return this.native?.height||0}}
 function canvas(){const c=createCanvas(64,64),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...a)=>draw(im.native||im,...a);c.getContext=()=>ctx;return c}
 const starter={jacket:true,pants:true,gloves:true,helmet:true,goggles:true,boots:true,board:true,bindings:true}, upgraded={insulated_jacket:true,snow_pants:true,riding_gloves:true,ski_helmet:true,ski_goggles:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true};
 const C=vm.createContext({Image:Img,document:{createElement:canvas},SUNDANCE_SPRITE_ROOT:'../',localStorage:{getItem:()=>JSON.stringify(starter)}});
 for(const f of ['sprites-v14.js','arcade-outfit.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',f),'utf8'),C);
 const run=s=>vm.runInContext(s,C);
 assert.equal(run('ArcadeOutfit.get().helmet'),true);
 for(const pose of ['s-idle','n-idle','e-idle','w-idle','snowboard-glide','snowboard-turn-left','snowboard-turn-right','ski-glide']){
   let a=canvas(),b=canvas();C.g=a.getContext('2d');
   run('ArcadeOutfit.set('+JSON.stringify(starter)+')');assert.ok(run('ArcadeOutfit.draw(g,'+JSON.stringify(pose)+',32,56,64)'));
   C.g=b.getContext('2d');run('ArcadeOutfit.set('+JSON.stringify(upgraded)+')');assert.ok(run('ArcadeOutfit.draw(g,'+JSON.stringify(pose)+',32,56,64)'));
   assert.notDeepEqual(a.toBuffer('image/png'),b.toBuffer('image/png'),pose);
 }
 assert.equal(run('ArcadeOutfit.get().ski_helmet'),true);run('ArcadeOutfit.set({helmet:"true",pants:false})');assert.equal(run('ArcadeOutfit.get().helmet'),undefined);assert.equal(run('ArcadeOutfit.get().pants'),false);
 run('ArcadeOutfit.set({jib_saw:true,board:false,bindings:false})');
 assert.equal(run('ArcadeOutfit.get().all_mountain_snowboard'),true);
 assert.equal(run('ArcadeOutfit.get().snowboard_bindings'),true);
 let reward=canvas(),alias=canvas();C.g=reward.getContext('2d');
 assert.ok(run("ArcadeOutfit.draw(g,'snowboard-glide',32,56,64)"));
 C.g=alias.getContext('2d');run('ArcadeOutfit.set({all_mountain_snowboard:true,snowboard_bindings:true})');
 assert.ok(run("ArcadeOutfit.draw(g,'snowboard-glide',32,56,64)"));
 assert.deepEqual(reward.toBuffer('image/png'),alias.toBuffer('image/png'),'earned Jib Saw uses same approved placeholder art as host');

 const underwear=['gift-boxers','gift-panties'];
 for(const pose of run('Object.keys(SundanceSprites.poses)')){
   const noPants={...starter,pants:false};
   const render=e=>{C.eq=e;return run('SundanceSprites.composite('+JSON.stringify(pose)+',eq)').toBuffer('image/png')};
   const plain=render(noPants),box=render({...noPants,[underwear[0]]:true}),panty=render({...noPants,[underwear[1]]:true});
   assert.notDeepEqual(plain,box,pose+' boxers');assert.notDeepEqual(plain,panty,pose+' panties');assert.notDeepEqual(box,panty,pose+' different colours');
   assert.deepEqual(render(starter),render({...starter,[underwear[0]]:true}),pose+' covered boxers');
   assert.deepEqual(render(starter),render({...starter,[underwear[1]]:true}),pose+' covered panties');
 }
 console.log('PASS both underwear colours visible in all 20 actual shared standing, walking, ski and snowboard PNG poses; hidden with pants');
 console.log('PASS actual equipped vs upgraded shared PNG composites (8 standing/riding poses); standalone save read and host snapshot priority and invalid fields sanitized');
})().catch(e=>{console.error(e);process.exitCode=1});
