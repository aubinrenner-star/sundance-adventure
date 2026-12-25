const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const source=fs.readFileSync('dist/assets/sprites-v14.js','utf8'),files=fs.readdirSync('dist/assets/characters/layers-crew-v27'),images={};
 for(const name of files)images['assets/characters/layers-crew-v27/'+name]=await loadImage('dist/assets/characters/layers-crew-v27/'+name);
 images['assets/characters/walk/blake-kick-v4.png']=await loadImage('dist/assets/characters/walk/blake-kick-v4.png');
 class LocalImage{set src(v){this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}}
 function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d'),draw=g.drawImage.bind(g);g.drawImage=(im,...args)=>draw(im?.native||im,...args);return c}
 const ctx={Image:LocalImage,document:{createElement:()=>canvas(64,64)},console};vm.createContext(ctx);vm.runInContext(source+'\nglobalThis.S=SundanceSprites;',ctx);
 const S=ctx.S,look={jacket:true,pants:true,boots:true,board:true,bindings:true};
 // Resolve the actual equipment registry rather than assuming starter IDs.
 const gear=Object.fromEntries(Object.keys(S.names).filter(k=>['ski-swap-jacket','staff-issued-reds','rental-retirees','yard-sale-special','k2-step-ins'].includes(S.names[k])).map(k=>[k,true]));
 const sheet=canvas(5*160,2*160),g=sheet.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#d9ebf3';g.fillRect(0,0,sheet.width,sheet.height);
 for(const [r,eq] of [gear,{...gear,pants:false,blackpants:true,helmet:true,goggles:true}].entries()){
  const hashes=[];
  for(const [i,t] of [0,.16,.31,.46,.61].entries()){const c=canvas(100,80),p=c.getContext('2d');assert.ok(S.kick(p,eq,50,65,t,'r',64));hashes.push(crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex'));g.drawImage(c,0,0,100,80,i*160,r*160,160,128)}
  assert.ok(new Set(hashes).size>=3)
 }
 assert.equal(S.kick(g,{},50,65,0,'r',32),false);
 for(const n of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){const main=fs.readFileSync('dist/'+n,'utf8');assert.ok(main.includes('SundanceSprites.kick(ctx,gearLook(equipped)'));assert.ok(main.includes('walk/blake-kick-v4.png'));assert.equal(main.slice(main.indexOf(' const kickCache='),main.indexOf(' function drinkSlots',main.indexOf(' const kickCache='))),source.slice(source.indexOf(' const kickCache='),source.indexOf(' // Normalize source sprites')),'inline kick matches external '+n)}
 fs.writeFileSync('/tmp/blake-kick-art.png',sheet.toBuffer('image/png'));console.log('PASS equipment-aware native kick and recovery frames, no-board fallback, all four entry pages');
})().catch(e=>{console.error(e);process.exitCode=1});
