const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const source=process.env.SPRITE_SOURCE?fs.readFileSync(process.env.SPRITE_SOURCE,'utf8'):fs.readFileSync('dist/assets/sprites-v14.js','utf8'),images={};
 for(const directory of ['assets/characters/layers-crew-v27','assets/rentals']){for(const f of fs.readdirSync(path.join('dist',directory),{recursive:true})){if(!f.endsWith('.png'))continue;const p=directory+'/'+f;images[p]=await loadImage('dist/'+p)}}
 images['assets/characters/walk/blake-crew-motion.png']=await loadImage('dist/assets/characters/walk/blake-crew-motion.png');
 class LocalImage{set src(v){this.url=v;this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}get src(){return this.url}}
 function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d'),draw=g.drawImage.bind(g);g.drawImage=(im,...args)=>draw(im?.native||im,...args);return c}
 const disk=new Map(),storage={getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v)};
 const ctx={Image:LocalImage,document:{createElement:()=>canvas(64,64),currentScript:{src:'assets/rentals.js'}},localStorage:storage,console};vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+source+'\nglobalThis.S=SundanceSprites;',ctx);
 const S=ctx.S,gear={jacket:true,pants:true,boots:true,gloves:true,board:true,bindings:true},set=eq=>{storage.setItem('sundance-v10-equipment',JSON.stringify(eq));ctx.SundanceRentals.refresh()};
 const hash=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex'),frame=(eq,kind,phase,facing='r')=>{set(eq);const c=canvas(168,168),g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);assert.ok(kind==='walk'?S.sideWalk(g,eq,42,65,phase,facing,32):S.kick(g,eq,42,65,phase,facing,32));return c};

 const phaseEye=[[41,20],[42,20],[43,20],[41,23],[43,22]];
 const pix=(g,x,y)=>Array.from(g.getImageData(x,y,1,1).data);
 const draw=(eq,phase,facing)=>{set(eq);const c=canvas(72,72),g=c.getContext('2d');assert.ok(phase<3?S.sideWalk(g,eq,36,63,phase,facing,64):S.kick(g,eq,36,63,phase===3?.1:.45,facing,64));return g};
 let covered=0;
 for(const id of ['gift-sunglasses','goggles'])for(let phase=0;phase<5;phase++)for(const facing of ['r','l']){
   const bare=draw(gear,phase,facing),wear=draw({...gear,[id]:true},phase,facing);let [x,y]=phaseEye[phase];if(facing==='l')x=71-x;
   const before=pix(bare,x,y),after=pix(wear,x,y);
   if(!process.env.BASELINE)assert.notDeepEqual(after,before,id+' must cover actual eye '+phase+' '+facing);
   if(after.join(',')!==before.join(','))covered++;
   // An opaque lens that merely touches the eye but protrudes beyond the
   // nose is still misregistered. Constrain its actual leading edge, too.
   if(!process.env.BASELINE){
    const lead=g=>{let v=-1;for(let z=0;z<72;z++)if(pix(g,facing==='l'?71-z:z,y)[3]>127)v=z;return v};
    assert.ok(lead(wear)<=lead(bare)+1,id+' lens overhang '+phase+' '+facing);
   }
 }
 console.log('Eyewear coverage of actual motion-cel eye: '+covered+'/20');
 for(const [id,label] of [['gift-sunglasses','Sunglasses'],['goggles','Goggles']])for(const [t,phase] of [[.1,'Push'],[.45,'Glide']]){
  const c=frame({...gear,[id]:true},'kick',t),back=canvas(168,168),g=back.getContext('2d');g.fillStyle='#d8eaf4';g.fillRect(0,0,168,168);g.drawImage(c,0,0);
  if(process.env.CAPTURE_DIR)fs.writeFileSync(path.join(process.env.CAPTURE_DIR,label+'-'+phase+'-'+(process.env.BASELINE?'Before':'After')+'.png'),back.toBuffer('image/png'));
 }
 if(!process.env.BASELINE)assert.equal(covered,20);
})().catch(e=>{console.error(e);process.exitCode=1});
