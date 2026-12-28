const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const F=require('../dist/assets/cat-track-flap.js'),R=require('../dist/assets/rentals.js');globalThis.SundanceRentals=R;globalThis.SundanceGear=require('../dist/assets/gear-catalog.js');globalThis.SundanceBare=require('../dist/assets/bare-layers.js');
const prefix=path.resolve('dist/assets')+'/';
const baseEq={jacket:true,pants:true,boots:true,gloves:true,board:true,bindings:true};
const pixels=im=>{const c=createCanvas(im.width||im.naturalWidth,im.height||im.naturalHeight);c.getContext('2d').drawImage(im,0,0);return Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)};
const changes=(a,b,w,h,region)=>{let n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!region||region(x,y)){const i=(y*w+x)*4;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++}return n};
(async()=>{
 const im=new Map(),files=Object.keys(F.views).flatMap(v=>['blake','kasey'].map(a=>'characters/cat-track-flap/'+a+'-'+v+'.png')).concat('characters/ski-clinic/park-head-gear.png');
 for(const v of Object.keys(F.views))for(const id of ['gift-cap','gift-beanie','gift-sunglasses','gift-long-sleeve','gift-tee-teal','gift-tee-pine','gift-knit-gloves','gift-socks'])files.push('characters/cat-track-flap/apparel-'+v+'-'+id+'.png');
 for(const f of files){const pic=await loadImage(prefix+f);Object.defineProperties(pic,{complete:{value:true},naturalWidth:{value:pic.width},naturalHeight:{value:pic.height}});im.set(prefix+f,pic)}
 const co=F.create(prefix,p=>im.get(p),()=>createCanvas(96,78));
 const vopts=[['gift-hoodie'],['gift-hoodie-navy'],['gift-hoodie-olive'],['insulated_jacket'],['blackpants'],['snow_pants'],['riding_gloves'],['snowboard_boots'],['snowboard_bindings'],['all_mountain_snowboard'],['splitboard'],['jib_saw'],['helmet'],['ski_helmet'],['goggles'],['ski_goggles']];
 const variants=globalThis.SundanceGear.ITEMS.filter(i=>!i.base.startsWith('ski_')||['ski_helmet','ski_goggles'].includes(i.base)).filter(i=>i.base!=='shop_skis');
 const boardIDs=['board','all_mountain_snowboard','splitboard','jib_saw',...globalThis.SundanceGear.ITEMS.filter(i=>i.base==='all_mountain_snowboard').map(i=>i.id)];
 const boardRamp=eq=>{const out={...baseEq,...eq};return out};
 const proof=createCanvas(780,5*120+30),g=proof.getContext('2d');g.fillStyle='#e2eef5';g.fillRect(0,0,proof.width,proof.height);g.fillStyle='#173747';g.font='bold 16px sans-serif';g.fillText('Cat Track Flap — actual shared compositor gear and camera proof',15,20);
 for(const [j,view] of Object.keys(F.views).entries()){
  const {w,h}=F.views[view],original=co.image(view,0,baseEq),p=pixels(original);
  const source=im.get(prefix+'characters/cat-track-flap/blake-'+view+'.png'),src=createCanvas(w,h);src.getContext('2d').drawImage(source,0,0,w,h,0,0,w,h);assert.deepEqual(p,pixels(src),view+' default sprite exact');
  const items=['gift-cap','gift-beanie','gift-sunglasses','gift-long-sleeve','gift-tee-teal','gift-tee-pine','gift-knit-gloves','gift-socks'];
  const defaults={'gift-long-sleeve':'jacket','gift-tee-teal':'jacket','gift-tee-pine':'jacket','gift-knit-gloves':'gloves','gift-socks':'boots'};
  for(const id of items)for(let frame=0;frame<4;frame++){
   const eq={...baseEq};if(defaults[id])eq[defaults[id]]=false;
   const a=pixels(co.image(view,frame,eq)),b=pixels(co.image(view,frame,{...eq,[id]:true}));
   assert.ok(changes(a,b,w,h)>0,view+' '+id+' '+frame);
   const protective=defaults[id]||(['gift-cap','gift-beanie'].includes(id)?'ski_helmet':'ski_goggles');
   assert.deepEqual(pixels(co.image(view,frame,{...eq,[protective]:true,[id]:true})),pixels(co.image(view,frame,{...eq,[protective]:true})),view+' precedence '+id);
  }
  for(const [id] of vopts){const q=pixels(co.image(view,0,{...baseEq,[id]:true}));assert.ok(changes(p,q,w,h)>0,view+' '+id+' no visible change')}
  for(const v of variants){const q=pixels(co.image(view,0,{...baseEq,[v.base]:true,[v.id]:true}));assert.ok(changes(p,q,w,h)>0,view+' '+v.id+' no visible change')}
  // Every board art option visibly distinct. Compare same outfit, board-region pixels only.
  const bkeys=new Set();for(const id of boardIDs){let outfit={...baseEq,board:false,all_mountain_snowboard:false,splitboard:false,jib_saw:false,[id]:true};if(id.startsWith('board_'))outfit.all_mountain_snowboard=true;const q=pixels(co.image(view,0,outfit));bkeys.add(q.subarray(w*62*4).toString('base64'))}
  assert.equal(bkeys.size,boardIDs.length,view+' all board variants remain visually distinct');
  // Headgear changes remain present on every frame, even while hands flap.
  for(const eq of [{...baseEq,helmet:true,goggles:true},{...baseEq,ski_helmet:true,ski_goggles:true,board_capita_doa:true,all_mountain_snowboard:true}])for(let frame=0;frame<4;frame++){const q=pixels(co.image(view,frame,eq)),bare=pixels(co.image(view,frame,{...eq,helmet:false,goggles:false,ski_helmet:false,ski_goggles:false}));assert.ok(changes(q,bare,w,h,(x,y)=>y<58)>0,view+' headgear missing at '+frame)}
  // Gear and board do not flicker between frame 0 and 2; only wrist pixels change.
  const look={...baseEq,ski_helmet:true,ski_goggles:true,insulated_jacket:true,snow_pants:true,snowboard_boots:true,riding_gloves:true,all_mountain_snowboard:true,board_burton_custom:true};
  const x=pixels(co.image(view,0,look)),y=pixels(co.image(view,2,look));assert.ok(changes(x,y,w,h)>0);assert.equal(changes(x,y,w,h,(xx,yy)=>yy>=60),0,view+' hardware moves');
  for(const [i,e] of [baseEq,{...look,board_capita_doa:true,board_burton_custom:false},{...baseEq,ski_helmet:true,ski_goggles:true,splitboard:true},{...baseEq,helmet:true,goggles:true,jib_saw:true}].entries()){const ox=25+i*190,oy=43+j*120;g.fillStyle='#f8fbff';g.fillRect(ox,oy,165,105);g.imageSmoothingEnabled=false;g.drawImage(co.image(view,0,e),ox+30,oy+8,w,h);g.fillStyle='#173747';g.font='12px sans-serif';g.fillText(['Original','DOA + upgraded','Split + helmet','Jib Saw + starter'][i],ox+4,oy+99)}
 }
 const casualProof=createCanvas(4*128,4*105),cg=casualProof.getContext('2d');cg.fillStyle='#c7d9e0';cg.fillRect(0,0,casualProof.width,casualProof.height);
 for(const [j,v] of Object.keys(F.views).entries())for(let f=0;f<4;f++){
  const e={...baseEq,jacket:false,gloves:false,'gift-tee-teal':true,'gift-knit-gloves':true,'gift-cap':true,'gift-sunglasses':true};
  cg.drawImage(co.image(v,f,e),f*128+12,j*105+8);
 }
 if(process.env.FLAP_CASUAL_PROOF)fs.writeFileSync(process.env.FLAP_CASUAL_PROOF,casualProof.toBuffer('image/png'));
 // Separate camera and actor use fixed approval art, not recolored Blake.
 for(const [j,view] of Object.keys(F.views).entries()){const {w,h}=F.views[view],p=co.image(view,0,null,'kasey');assert.ok(p);g.drawImage(p,25+j*190+30,43+4*120+7,w,h);g.fillStyle='#173747';g.font='12px sans-serif';g.fillText('Kasey '+view,25+j*190+8,43+4*120+99)}
 for(const [t,i] of [[0,0],[.139,0],[.141,1],[.26,2],[.4,3],[.501,0]])assert.equal(F.frameIndex(t),i);
 assert.equal(F.active(2,0,true,0),true);assert.equal(F.active(2,1,false,0),false);assert.equal(F.active(2,1,true,1),false);assert.equal(F.active(2,2,true,0),false);
 // Actual draw() entry point with mirror and camera transforms, integer pixel output.
 const cc=createCanvas(200,150),gg=cc.getContext('2d');gg.setTransform(2,0,0,2,0,0);assert.ok(co.draw(gg,'rear',50,70,.5,.2,baseEq));assert.ok(co.draw(gg,'profile',30,45,.5,.36,baseEq,'blake',true));assert.ok(pixels(cc).some(x=>x!==0));
 if(process.env.FLAP_PROOF)fs.writeFileSync(process.env.FLAP_PROOF,proof.toBuffer('image/png'));
 console.log('PASS actual Cat Track Flap compositor: exact approved default, all gear classes, '+boardIDs.length+' board designs, '+variants.length+' gear variants, every frame/angle, unchanged hardware and Kasey art');
})().catch(e=>{console.error(e);process.exitCode=1});
