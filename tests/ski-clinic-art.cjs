const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const source=fs.readFileSync('dist/assets/ski-tricks.js','utf8'),T=require('../dist/assets/ski-tricks.js');
(async()=>{
 const images={};for(const path of Object.values(T.ART))images[path]=await loadImage('dist/'+path);
 class LocalImage{set src(v){this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}}
 const canvas=(w=128,h=128)=>{const c=createCanvas(w,h),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>draw(im.native||im,...args);return c};
 const context=vm.createContext({Image:LocalImage,document:{createElement:()=>canvas(64,64)}});vm.runInContext(source,context);const ski=context.SundanceSkiTricks;
 const hash=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex');
 const render=(id,progress,opt)=>{const c=canvas();assert.equal(ski.draw(c.getContext('2d'),id,null,64,112,opt.view==='park'?72:64,progress,opt),true);const d=c.getContext('2d').getImageData(0,0,128,128).data;assert.ok(d.some((v,i)=>i%4===3&&v>0));return c};
 const sheet=createCanvas(5*128,3*128*3),g=sheet.getContext('2d');g.fillStyle='#b4cad7';g.fillRect(0,0,sheet.width,sheet.height);
 for(const [row,options] of [{actor:'jerry',view:'front'},{view:'front'},{view:'park',eq:{ski_helmet:true,ski_goggles:true,blackpants:true,insulated_jacket:true}}].entries()){
  for(const [trick,id] of T.LIST.map(t=>t.id).entries()){const frames=[0,.2,.45,.7,1].map(progress=>render(id,progress,options));assert.ok(new Set(frames.map(hash)).size>=(id==='ski360'?4:2));for(const [i,c] of frames.entries())g.drawImage(c,i*128,(row*3+trick)*128)}
 }
 for(const id of T.LIST.map(t=>t.id)){const bare=render(id,.45,{view:'park',eq:{}}),dressed=render(id,.45,{view:'park',eq:{ski_helmet:true,ski_goggles:true,blackpants:true,insulated_jacket:true}});assert.notEqual(hash(bare),hash(dressed));}
 assert.equal(ski.poseFor('ski360',0,'park'),'rear-ski-glide');assert.equal(ski.poseFor('ski360',.45,'park'),'rear-ski360-front');assert.equal(ski.poseFor('ski360',1,'park'),'rear-ski-glide');
 if(process.env.SKI_SHEET)fs.writeFileSync(process.env.SKI_SHEET,sheet.toBuffer('image/png'));
 console.log('PASS native approved Jerry/Blake clinic and rear park artwork, three moves, distinct animation frames, outfit color and helmet/goggle layers');
})().catch(e=>{console.error(e);process.exitCode=1});
