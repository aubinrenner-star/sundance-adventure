const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const source=fs.readFileSync('dist/assets/ski-tricks.js','utf8'),T=require('../dist/assets/ski-tricks.js');
(async()=>{
 const images={};for(const path of Object.values(T.ART))images[path]=await loadImage('dist/'+path);
 for(const n of fs.readdirSync('dist/assets/characters/layers-crew-v27').filter(n=>n.endsWith('.png'))){const path='assets/characters/layers-crew-v27/'+n;images[path]=await loadImage('dist/'+path)}
 class LocalImage{set src(v){this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0;this.naturalHeight=this.native?.height||0}}
 const canvas=(w=128,h=128)=>{const c=createCanvas(w,h),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>draw(im.native||im,...args);return c};
 const context=vm.createContext({Image:LocalImage,document:{createElement:()=>canvas(64,64)}});vm.runInContext(source,context);const ski=context.SundanceSkiTricks;
 const hash=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex');
 const render=(id,progress,opt)=>{const c=canvas();assert.equal(ski.draw(c.getContext('2d'),id,null,64,112,opt.view==='park'?72:64,progress,opt),true);const d=c.getContext('2d').getImageData(0,0,128,128).data;assert.ok(d.some((v,i)=>i%4===3&&v>0));return c};
 const sheet=createCanvas(5*128,3*128*3),g=sheet.getContext('2d');g.fillStyle='#b4cad7';g.fillRect(0,0,sheet.width,sheet.height);
 for(const [row,options] of [{actor:'jerry',view:'front'},{view:'front'},{view:'park',eq:{ski_helmet:true,ski_goggles:true,blackpants:true,insulated_jacket:true}}].entries()){
  for(const [trick,id] of T.LIST.map(t=>t.id).entries()){const frames=[0,.2,.45,.7,1].map(progress=>render(id,progress,options));assert.ok(new Set(frames.map(hash)).size>=(id==='ski360'?4:2));for(const [i,c] of frames.entries())g.drawImage(c,i*128,(row*3+trick)*128)}
 }
 for(const id of T.LIST.map(t=>t.id)){const bare=render(id,.45,{view:'park',eq:{}}),dressed=render(id,.45,{view:'park',eq:{ski_helmet:true,ski_goggles:true,blackpants:true,insulated_jacket:true}});assert.notEqual(hash(bare),hash(dressed));}
 const outfits=[{'gift-cap':true},{'gift-beanie':true},{'gift-sunglasses':true},{'gift-knit-gloves':true},{'gift-long-sleeve':true},{'gift-tee-teal':true},{'gift-tee-pine':true}];
 const proof=createCanvas(5*128,7*128),pg=proof.getContext('2d');pg.fillStyle='#c7d9e0';pg.fillRect(0,0,proof.width,proof.height);
 for(const [row,eq] of outfits.entries())for(const [col,progress] of [0,.2,.45,.7,1].entries()){
  const id=Object.keys(eq)[0],base=render('ski360',progress,{view:'park',eq:{}}),look=render('ski360',progress,{view:'park',eq});
  if(ski.poseFor('ski360',progress,'park')!=='rear-ski-spread-eagle')assert.notEqual(hash(base),hash(look),id+' '+progress);
  const guard=id==='gift-cap'||id==='gift-beanie'?'ski_helmet':id==='gift-sunglasses'?'ski_goggles':id==='gift-knit-gloves'?'riding_gloves':'jacket';
  assert.equal(hash(render('ski360',progress,{view:'park',eq:{[guard]:true,...eq}})),hash(render('ski360',progress,{view:'park',eq:{[guard]:true}})),id+' precedence');
  pg.drawImage(look,col*128,row*128);
 }
 for(const id of ['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'])for(const trick of T.LIST.map(t=>t.id)){
  const pose=ski.poseFor(trick,.45,'park');

  assert.notEqual(hash(render(trick,.45,{view:'park',eq:{[id]:true}})),hash(render(trick,.45,{view:'park',eq:{}})),id+' '+pose);
 }
 vm.runInContext(fs.readFileSync('dist/assets/sprites-v14.js','utf8')+'\nglobalThis.SundanceSprites=SundanceSprites;',context);
 const nativeGear={skis:true,loanerboots:true,pants:true};
 for(const id of ['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine']){
  for(const trick of T.LIST.map(t=>t.id))for(const progress of [0,.45,1]){
   const eq={...nativeGear,[id]:true};
   assert.notEqual(hash(render(trick,progress,{view:'front',eq})),hash(render(trick,progress,{view:'front',eq:nativeGear})),id+' native clinic '+trick+' '+progress);
  }
 }
 if(process.env.SKI_CASUAL_PROOF)fs.writeFileSync(process.env.SKI_CASUAL_PROOF,proof.toBuffer('image/png'));
 assert.equal(ski.poseFor('ski360',0,'park'),'rear-ski-glide');assert.equal(ski.poseFor('ski360',.45,'park'),'rear-ski360-front');assert.equal(ski.poseFor('ski360',1,'park'),'rear-ski-glide');
 if(process.env.SKI_SHEET)fs.writeFileSync(process.env.SKI_SHEET,sheet.toBuffer('image/png'));
 console.log('PASS native approved Jerry/Blake clinic and rear park artwork, three moves, distinct animation frames, outfit color and helmet/goggle layers');
})().catch(e=>{console.error(e);process.exitCode=1});
