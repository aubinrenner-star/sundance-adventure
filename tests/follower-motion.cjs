const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const host=fs.readFileSync('dist/index.html','utf8'),code=host.slice(host.indexOf('const FOLLOWER_SIDE ='),host.indexOf('function drawCrew(p)'));
 const map=JSON.parse(code.match(/const FOLLOWER_SIDE = (.*);/)[1]);
 const canvas=createCanvas(720,530),ctx=canvas.getContext('2d');ctx.fillStyle='#dce9ee';ctx.fillRect(0,0,720,530);
 const ims={};for(const [id,def] of Object.entries(map)){if(!ims[def.sheet])ims[def.sheet]=await loadImage('dist/'+def.sheet);const im=ims[def.sheet];
 assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./'+def.sheet));
 for(const [x,y,w,h,ax] of def.frames){assert.ok(w>0&&h>0&&ax>0&&ax<w&&x>=0&&y>=0&&x+w<=im.width&&y+h<=im.height,id)}
 assert.equal(def.frames.length,id==='caleb'?3:id==='caleb-ski'?1:5,id);
 }
 const sandbox={ctx,area:'schoolApproach',player:{facing:'r'},performance:{now:()=>0},Image:function(){},readyImage:im=>!!im,isMountainHub:()=>sandbox.area==='raySummit',handleTowWithOllie:false,calebRide:{phase:'following'},camFollowing:()=>true,brettIsFollowing:()=>true,ollieWalking:()=>true,aubinWalkPosition:()=>({area:sandbox.area})};
 const c=vm.createContext(sandbox);vm.runInContext(code,c);
 const atlasPath='assets/characters/walk/native-motion-2x.png',atlas=await loadImage('dist/'+atlasPath);
 assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./'+atlasPath),'native atlas precached');
 assert.equal(atlas.width,320);assert.equal(atlas.height,Object.keys(map).length*64);
 const checkCanvas=createCanvas(atlas.width,atlas.height),check=checkCanvas.getContext('2d');check.imageSmoothingEnabled=false;check.drawImage(atlas,0,0);
 for(const [id,def] of Object.entries(map))for(let frame=0;frame<def.frames.length;frame++){
  const r=c.followerNativeRect(id,frame);assert.ok(r.w<=64&&r.h<=64&&r.anchor>0&&r.anchor<r.w);
  const pix=check.getImageData(r.x,r.y,r.w,r.h).data;let opaque=0;
  for(let j=3;j<pix.length;j+=4){assert.ok(pix[j]===0||pix[j]===255,id+' crisp alpha');if(pix[j]===255)opaque++}
  assert.ok(opaque>r.w*r.h*.15,id+' has visible complete frame');
 }
 c.ims={[atlasPath]:atlas};vm.runInContext('Object.assign(followerSideArt,ims)',c);
 const familyPaths=vm.runInContext('Object.values(FAMILY_NATIVE_FRAMES).flat().map(f=>f[0])',c);c.familyImgs=Object.fromEntries(await Promise.all(familyPaths.map(async p=>[p,await loadImage('dist/'+p)])));vm.runInContext('Object.assign(familyNativeArt,familyImgs)',c);
 function setArea(area){sandbox.area=area;vm.runInContext('followerMotion.clear();followerMotionArea=null',c)}
 function pose(id,x,t,y=100){return c.followerPose({motionId:id,x,y},t)}
 assert.equal(c.followerActorId({type:'crew',who:'rob'}),'rob');assert.equal(c.followerActorId({type:'cam'}),'cam');assert.equal(c.followerActorId({type:'rj-farewell',leaving:true}),'rj');assert.equal(c.followerActorId({type:'rj-mom'}),null);assert.equal(c.followerActorId({type:'kelly'}),null);assert.equal(c.followerActorId({type:'aubin'}),null,'Aubin sits at Creekside unless she is riding');
 let i=0;
 for(const id of Object.keys(map).filter(x=>x!=='caleb-ski')){
  setArea(id==='aubin'?'cafe':'schoolApproach');let p=pose(id,40,0);assert.equal(p.frame,0);assert.equal(p.mode,'stand');
  p=pose(id,42,30);assert.equal(p.frame,1);assert.equal(p.side,1);assert.equal(p.mode,'walk');
  for(let t=60;t<=330;t+=30)p=pose(id,42+t/40,t);
  assert.equal(p.frame,2,id);
  p=pose(id,39,350);assert.equal(p.side,-1);
  p=pose(id,39,600);assert.equal(p.frame,0);assert.equal(p.moving,false);assert.equal(p.side,-1);
  p=pose(id,110,620);assert.equal(p.mode,'stand');assert.equal(p.side,1);
  const x=50+(i%4)*170,y=100+Math.floor(i/4)*160;i++;
  // Render direct world frames at 2x raster, on a snow-colored surface, not pre-shrunken files.
  ctx.save();ctx.translate(x-30,y-75);ctx.scale(2,2);
  setArea(id==='aubin'?'cafe':'schoolApproach');assert.equal(c.drawFollowerSide({motionId:id,x:15,y:34},0),true);assert.equal(c.drawFollowerSide({motionId:id,x:17,y:34},30),true);
  ctx.restore();
  setArea('raySummit');p=pose(id,40,0);
  assert.equal(p.mode,id==='caleb'?'ski':'glide');
  p=pose(id,42,30);assert.equal(p.mode,id==='caleb'?'ski':'scooch');assert.equal(p.frame,id==='caleb'?0:3);
  for(let t=60;t<=310;t+=30)p=pose(id,42+t/40,t);
  assert.equal(p.frame,id==='caleb'?0:id==='aubin'?3:4);
  ctx.save();ctx.translate(x+30,y-75);ctx.scale(2,2);setArea('raySummit');assert.equal(c.drawFollowerSide({motionId:id,x:15,y:34},0),true);ctx.restore();
  ctx.fillStyle='#203147';ctx.font='14px sans-serif';ctx.fillText(id,x-30,y+15);
 }
 // Real outdoor lift approaches must display Aubin's native kick and glide, not indoor footsteps.
 for(const area of ['schoolApproach','rayBase','landmarks','raySummit']){
  setArea(area);assert.equal(pose('aubin',40,0).frame,4);
  assert.equal(pose('aubin',41,50).frame,3);
  for(let t=80;t<=430;t+=30)pose('aubin',41+t/40,t);
  assert.equal(pose('aubin',53,440).frame,4);
 }
 assert.ok(host.includes('motionId:followerActorId(e)'));assert.match(host,/if\(drawFriendDrink\(p\)\|\|drawFollowerSide\(p\)\)continue;/,'world draws active drinking pose before normal moving follower');
 const png=canvas.toBuffer('image/png');if(process.env.MOTION_QA)fs.writeFileSync(process.env.MOTION_QA,png);
 console.log('PASS all 11 follower motion sets, Caleb ski-only, left/right, walk and snow cycles, stop/teleport/area resets, original PNG bounds/caching, hard alpha, native 2x atlas rendering');
})().catch(e=>{console.error(e);process.exitCode=1});

// Quest companions walk on a steady leash: never faster than Blake, never frozen once the leash is taut, however often it is asked.
{const src=fs.readFileSync('dist/index.html','utf8'),i=src.indexOf('function leashBehind('),fn=src.slice(i,src.indexOf('function ollieWalking('));
 const c={player:{x:0,y:0},valid:()=>true,Math};vm.createContext(c);vm.runInContext(fn,c);const f={x:-15,y:0};
 for(let k=0;k<50;k++){const x=f.x;c.player.x+=1;c.f=f;vm.runInContext('leashBehind(f,15);leashBehind(f,15)',c);assert.ok(Math.abs(f.x-x-1)<1e-9)}
 c.valid=(x,y)=>y<=0;c.player.y=20;c.player.x+=10;const x=f.x;vm.runInContext('leashBehind(f,15)',c);assert.ok(f.y<=0&&f.x>x,'slides along a wall');console.log('PASS quest companions keep a steady pace.')}
