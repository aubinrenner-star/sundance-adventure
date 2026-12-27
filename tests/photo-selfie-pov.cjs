'use strict';
// Actual camera composition, native artwork and save-safe framing. No mock raster.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {createCanvas,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended');
const loaded=[];
global.document={createElement:()=>createCanvas(1,1)};
global.Image=class {constructor(){const im=new NativeImage();Object.defineProperty(im,'src',{set(src){loaded.push(src);const f=path.join('dist',src);if(fs.existsSync(f))Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(f));else im.onerror?.()},configurable:true});return im}};
vm.runInThisContext(fs.readFileSync('dist/assets/sprites-v14.js','utf8'));
const S=require('../dist/assets/photo/scenes.js'),C=require('../dist/assets/photo/compositor.js');
const hash=c=>c.toBuffer('image/png').toString('base64');
const eq={jacket:true,blackpants:true,boots:true,gloves:true};
const shot=(area,who,outfit=eq,pose='classic',mode='selfie')=>C.compose({scene:S.resolve(area),mode,who,outfit,pose});
const actor=(id,w,h,kid=false)=>({id,kid,art:{width:w,height:h}});
(async()=>{
 const pair=C.layout('selfie',[actor('blake',26,54),actor('ollie',44,74,true)]);
 assert.equal(pair.length,2);assert(pair.every(p=>p.k%1===0&&p.y>=0&&p.y+p.h>C.H),'integer close framing, no boots or full bodies');
 const friend=pair.find(p=>p.a.id==='ollie'),blake=pair.find(p=>p.a.id==='blake');
 assert(friend.y>blake.y&&friend.x<blake.x+blake.w,'kid is shorter and shoulders overlap');
 const many=C.layout('selfie',[actor('blake',26,54),actor('ollie',44,74,true),actor('rob',35,65),actor('kasey',30,62)]);assert.equal(many.length,4);assert(many.every(p=>p.k%1===0),'all subjects preserved');
 const selfie=await shot('handleTow',['blake','ollie']);assert.equal(selfie.width,160);assert.equal(selfie.height,120);
 assert(loaded.includes('assets/characters/standing/Ollie-Standing-No-Skis.png'),'actual portrait source');
 assert(!loaded.includes('assets/photo/poses/pose-3.png'),'camera never pictured in selfie');
 const rj=await shot('flatheadLower',['blake','rj']);assert(loaded.includes('assets/characters/standing/RJ-Standing-No-Skis.png'));
 const helmet=await shot('handleTow',['blake','ollie'],{...eq,helmet:true,goggles:true});assert.notEqual(hash(helmet),hash(selfie),'actual equipment respected');
 const solo=await shot('bearclawDeck',['blake'],{...eq,helmet:true,goggles:true});
 const wave=await shot('flatheadLower',['blake','kasey'],eq,'wave');
 const hug=await shot('flatheadLower',['blake','kasey'],eq,'hug');
 assert.notEqual(hash(wave),hash(hug));
 const group=await shot('flatheadLower',['blake','ollie','rj','aubin'],eq,'classic','group');
 assert.notEqual(hash(group),hash(selfie));assert.notEqual(hash(solo),hash(selfie));
 const all=['blake','aubin','ollie','rj','rob','tom','kasey','kelsie','kenzie','cam','brett','caleb','dottie','dani','kelly'];
 const crowd=await shot('bearclawDeck',all);assert.notEqual(hash(crowd),hash(selfie));assert(loaded.includes('assets/characters/finale/aubin-front.png'));assert(loaded.includes('assets/characters/standing/Ollie-Standing-No-Skis.png'));assert(loaded.includes('assets/characters/standing/RJ-Standing-No-Skis.png'));
 const crowdRows=C.layout('selfie',all.map((id,i)=>actor(id,id==='ollie'?44:32,id==='dottie'?30:id==='ollie'?74:60,['rj','ollie','dottie'].includes(id))));assert.equal(crowdRows.length,15);assert(crowdRows.every(p=>p.x>=0&&p.x+p.w<=C.W&&p.y>=0&&Number.isInteger(p.k)));assert(crowdRows.some(p=>p.upper),'cropped rear rows');
 const sw=fs.readFileSync('dist/sw.js','utf8');for(const p of ['assets/characters/finale/aubin-front.png','assets/characters/standing/Ollie-Standing-No-Skis.png','assets/characters/standing/RJ-Standing-No-Skis.png'])assert(sw.includes('./'+p),'family photo source precached '+p);
 const native=C.print(selfie,{place:'Handle Tow',who:['blake','ollie']});const large=C.print(selfie,{place:'Handle Tow',who:['blake','ollie']},6);
 assert.equal(native.width,172);assert.equal(native.height,156);assert.equal(large.width,1032);assert.equal(large.height,936);
 const n=native.getContext('2d').getImageData(0,0,native.width,native.height).data,L=large.getContext('2d').getImageData(0,0,large.width,large.height).data;
 for(let y=0;y<native.height;y++)for(let x=0;x<native.width;x++)for(let dy=0;dy<6;dy++)for(let dx=0;dx<6;dx++)for(let ch=0;ch<4;ch++)assert.equal(L[((y*6+dy)*large.width+x*6+dx)*4+ch],n[(y*native.width+x)*4+ch],'pixel export exactly nearest-neighbor');
 if(process.env.SELFIE_PROOF){
  fs.mkdirSync(process.env.SELFIE_PROOF,{recursive:true});
  for(const [name,art,place,who] of [['Ollie',selfie,'Handle Tow',['blake','ollie']],['Solo',solo,'Bearclaw Deck',['blake']],['RJ',rj,'Flathead Base',['blake','rj']],['Kasey-wave',wave,'Flathead Base',['blake','kasey']],['Kasey-hug',hug,'Flathead Base',['blake','kasey']],['Group',group,'Flathead Base',['blake','ollie','rj','aubin']]])fs.writeFileSync(path.join(process.env.SELFIE_PROOF,name+'.png'),C.print(art,{place,who},6).toBuffer('image/png'));
 }
 console.log('PASS close POV, no camera source, correct child source, equipped helmet/goggles, wave/hug, unchanged group, pixel-exact export');
})().catch(e=>{console.error(e);process.exitCode=1});
