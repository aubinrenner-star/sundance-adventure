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
 const frame=(eq,dir,col)=>{set(eq);const c=canvas(72,72),g=c.getContext('2d');assert.ok(S.unifiedWalk(g,eq,36,61,col===0?0:col<7?(col-1+.1)/10:(col-7+.1)/16,col>=7,dir,64),dir+' '+col+' '+JSON.stringify(eq));return c};
 const dirs=['d','u','r','l'],sourceImage=images['assets/characters/walk/blake-unified-chestnut.png'],uv=images['assets/characters/walk/blake-unified-uv.png'];const actual=canvas(936,288);for(const [r,d] of dirs.entries())for(let c=0;c<13;c++)actual.getContext('2d').drawImage(frame(gear,d,c),c*72,r*72);const expected=canvas(936,288);expected.getContext('2d').drawImage(sourceImage,0,0);assert.equal(hash(actual),hash(expected),'default approved chestnut sheet is pixel exact');
 const all=[gear,{...gear,pants:false,blackpants:true,helmet:true,goggles:true},{...gear,jacket:false,insulated_jacket:true,pants:false,snow_pants:true,boots:false,ski_boots:true,gloves:false,riding_gloves:true,ski_helmet:true,ski_goggles:true}];
 for(const item of ctx.SundanceGear.ITEMS){const n=S.names[item.base],slot=S.layerRules[n]?.slot;if(!['torso','legs','boots','hands','helmet','goggles'].includes(slot))continue;const eq={...gear};for(const [id,n] of Object.entries(S.names))if(S.layerRules[n]?.slot===slot)eq[id]=false;eq[item.base]=eq[item.id]=true;all.push(eq)}
 for(const k of ['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'])all.push({...gear,jacket:false,[k]:true});all.push({...gear,boots:false,loanerboots:true},{...gear,boots:false,snowboard_boots:true});for(const pack of ['basic','cruiser','treasure','stomp','showtime'])for(const sport of ['ski','snowboard'])all.push({...gear,boots:false,ski_helmet:true,[sport==='ski'?'ski_boots':'snowboard_boots']:true,__package:pack,__sport:sport});
 const baseHash=dirs.flatMap(d=>Array.from({length:13},(_,i)=>hash(frame(gear,d,i))));const proof=canvas(240+12*72,all.length*72+28),q=proof.getContext('2d');q.fillStyle='#dce7f0';q.fillRect(0,0,proof.width,proof.height);q.font='15px monospace';q.fillStyle='#293a49';for(const [i,n] of ['FRONT','BACK','RIGHT','LEFT'].entries())q.fillText(n,240+i*216,20);
 for(const [row,eq] of all.entries()){const hashes=[];for(const d of dirs)for(let i=0;i<13;i++){const c=frame(eq,d,i);hashes.push(hash(c));if([0,3,8].includes(i))q.drawImage(c,240+((dirs.indexOf(d))*3+[0,3,8].indexOf(i))*72,28+row*72)}q.fillStyle='#293a49';q.font='13px monospace';const label=eq.__package?eq.__package+' '+eq.__sport+' rental':Object.keys(eq).filter(k=>eq[k]&&!gear[k]).join(' / ')||'Standard';for(let i=0;i<label.length;i+=27)q.fillText(label.slice(i,i+27),4,48+row*72+(i/27)*14);if(row)assert.ok(hashes.some((h,i)=>h!==baseHash[i]),'variant actually changes visual '+JSON.stringify(eq));}
 for(const eq of [{...gear,pants:false,'gift-panties':true},{...gear,pants:false,'gift-boxers':true},{...gear,pants:false},{...gear,jacket:false}]){for(const d of dirs){const phases=new Set();for(let i=7;i<13;i++){const c=frame(eq,d,i);const h=hash(c);phases.add(h);assert.notEqual(h,hash(frame(gear,d,i)),'partial outfit must use run art without restoring pants/jacket');}assert.ok(phases.size>=3,'partial outfit must animate through distinct running frames');}const c=canvas(72,72),g=c.getContext('2d');assert.equal(S.unifiedWalk(g,eq,36,61,.1,false,'r',64),false);assert.ok(S.blake(g,'e-step-a',eq,36,61,64),'partial ordinary walking preserved')}
 for(const eq of [{...gear,gloves:false},{...gear,boots:false},{...gear,boots:false,gloves:false}]){
  for(const d of dirs)for(let i=7;i<13;i++){
    const c=frame(eq,d,i);assert.notEqual(hash(c),hash(frame(gear,d,i)),'bare extremities visible '+JSON.stringify(eq)+' '+d+i);
    const q=canvas(72,72);assert.equal(S.unifiedWalk(q.getContext('2d'),eq,36,61,.1,false,d,64),false,'ordinary partial walk unchanged');
  }
 }
 for(const page of ['index.html','new-game.html','sprite-repair-v14.html']){const html=fs.readFileSync('dist/'+page,'utf8');assert.match(html,/SundanceSprites.unifiedWalk\?\.\(ctx,gearLook\(equipped\),p.x,p.y,p.walk\|\|0,down\('b'\)/);assert.match(html,/SundanceSprites.kick\(ctx,gearLook\(equipped\)/);assert.match(html,/SundanceSprites.ski\(ctx,gearLook\(equipped\)/)}
 // The playable pages embed their own sprite IIFE; a standalone module test
 // cannot establish that the real world actually dispatches to the approved B-run.
 for(const page of ['index.html','new-game.html','sprite-repair-v14.html']){
  const html=fs.readFileSync('dist/'+page,'utf8'),start=html.indexOf('const SundanceSprites = (() => {'),end=html.indexOf('const shopImages=',start);
  assert.ok(start>=0&&end>start,page+' inline renderer');
  const draw=html.match(/function drawWorldBlake\(p,step\)\{[^\n]+\}/)[0];
  const kinds=html.match(/const DRINK_KINDS=\[[^\n]+?\];/)[0];
  const mounted=vm.createContext({Image:LocalImage,document:{createElement:()=>canvas(64,64),currentScript:{src:'assets/rentals.js'}},localStorage:storage,console});
  vm.runInContext(fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+kinds+'\n'+html.slice(start,end)+'\n'+draw+'\nconst BLAKE_WORLD_DRAW=32;let equipped={},ctx,boost=false;const gearLook=e=>e,down=k=>k==="b"&&boost;globalThis.S=SundanceSprites;',mounted);
  assert.equal(typeof mounted.S.unifiedWalk,'function',page+' playable renderer exports unifiedWalk');
  for(const eq of [gear,{...gear,pants:false,blackpants:true,helmet:true,goggles:true},{...gear,gloves:false},{...gear,boots:false},{...gear,boots:false,gloves:false},{...gear,pants:false,'gift-panties':true},{...gear,pants:false,'gift-boxers':true},{...gear,pants:false},{...gear,jacket:false}]){
   set(eq);mounted.SundanceRentals.refresh();mounted.qaEq=eq;
   for(const dir of dirs){
    for(const b of [false,true]){
     if(!b&&(!eq.gloves||!eq.boots||!eq.pants||!eq.jacket)&&!eq.blackpants)continue;
     const actual=canvas(72,72),expected=canvas(72,72);mounted.qaCtx=actual.getContext('2d');mounted.qaDir=dir;mounted.qaBoost=b;
     assert.ok(mounted.S.unifiedWalk(expected.getContext('2d'),eq,36,61,.26,b,dir,32),'approved frame available');
     vm.runInContext('equipped=qaEq;ctx=qaCtx;boost=qaBoost;drawWorldBlake({x:36,y:61,facing:qaDir,walk:.26},1)',mounted);
     assert.ok(actual.getContext('2d').getImageData(0,0,72,72).data.some((v,i)=>i%4===3&&v>0),page+' visible sprite '+dir+' boost='+b);
     const standalone=canvas(72,72);assert.ok(S.unifiedWalk(standalone.getContext('2d'),eq,36,61,.26,b,dir,32));assert.equal(hash(expected),hash(standalone),page+' approved sprite parity '+dir+' boost='+b);
     assert.equal(hash(actual),hash(expected),page+' real world '+dir+' boost='+b+' must draw approved runtime frame');
    }
   }
  }
 }
 console.log('PASS actual embedded world dispatch in all 3 game pages, 4 directions × 2 full outfits normal/B + 3 bare extremity outfits B');
 fs.writeFileSync(require('node:path').join(require('node:os').tmpdir(),'Blake-Unified-Runtime-Gear-Proof.png'),proof.toBuffer('image/png'));console.log('PASS '+all.length+' actual outfits × 52 directional idle/walk/B-run frames, pixel-exact approved chestnut default, covered gear changes; 72 bare-extremity B frames; body-garment B-run, ordinary partial walking and mounted dispatch unchanged');
})().catch(e=>{console.error(e);process.exitCode=1});
