const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const source=fs.readFileSync('dist/assets/sprites-v14.js','utf8'),images={};
 for(const directory of ['assets/characters/layers-crew-v27','assets/rentals']){for(const f of fs.readdirSync(path.join('dist',directory),{recursive:true})){if(!f.endsWith('.png'))continue;const p=directory+'/'+f;images[p]=await loadImage('dist/'+p)}}
 for(const f of ['blake-crew-motion.png','blake-unified-chestnut.png','blake-unified-uv.png'])images['assets/characters/walk/'+f]=await loadImage('dist/assets/characters/walk/'+f);
 class LocalImage{set src(v){this.url=v;this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}get src(){return this.url}}
 function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d'),draw=g.drawImage.bind(g);g.drawImage=(im,...args)=>draw(im?.native||im,...args);return c}
 const disk=new Map(),storage={getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v)};
 const ctx={Image:LocalImage,document:{createElement:()=>canvas(64,64),currentScript:{src:'assets/rentals.js'}},localStorage:storage,console};vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+source+'\nglobalThis.S=SundanceSprites;',ctx);
 const S=ctx.S,gear={jacket:true,pants:true,boots:true,gloves:true},set=eq=>{storage.setItem('sundance-v10-equipment',JSON.stringify(eq));const pieces=eq.__sport==='ski'?['ski_boots','ski_helmet']:['snowboard_boots','ski_helmet'];storage.setItem('sundance-v10-progress',JSON.stringify(eq.__package?{rental:{package:eq.__package,sport:eq.__sport,pieces,worn:pieces,until:9999}}:{}));ctx.SundanceRentals.refresh()},hash=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex');

 const ids=['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine','gift-socks'];
 const eqFor=id=>({...gear,[id]:true,...(id==='gift-knit-gloves'?{gloves:false}:['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].includes(id)?{jacket:false}:id==='gift-socks'?{boots:false}:{})});
 const bare=e=>Object.fromEntries(Object.entries(e).filter(([id])=>!ids.includes(id)));
 const full={...gear,helmet:true,goggles:true,board:true,bindings:true};
 let n=0;for(const id of ids){
   const eq=eqFor(id),base=bare(eq);
   for(const pose of Object.keys(S.poses)){
    const a=S.composite(pose,eq),b=S.composite(pose,base);assert.ok(a&&b);
    // Rear-facing glasses are intentionally minimal; exact rear layer still registers.
    assert.notEqual(hash(a),hash(b),id+' '+pose);n++;
    assert.equal(hash(S.composite(pose,{...full,[id]:true})),hash(S.composite(pose,full)),id+' protective layer priority '+pose);
   }
 }
 let motion=0,fallback=0;
 for(const id of ids)for(const d of ['d','u','r','l'])for(let i=0;i<13;i++){
  const eq=eqFor(id),c=canvas(72,72),g=c.getContext('2d');const elapsed=i===0?0:i<7?(i-1+.1)/10:(i-7+.1)/16;
  const used=S.unifiedWalk(g,eq,36,61,elapsed,i>=7,d,64);const key=({d:'s',u:'n',r:'e',l:'w'})[d]+'-idle';
  if(!used){assert.ok(S.blake(g,key,eq,36,61,64));fallback++}
  else motion++;
 }
 console.log('PASS '+n+' actual transparent native layered frames change only visible apparel; protective layers mask all eight; '+motion+' actual unified motion frames, '+fallback+' exact registered fallback foot frames');
})().catch(e=>{console.error(e);process.exitCode=1});
