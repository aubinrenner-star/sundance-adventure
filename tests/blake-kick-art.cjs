const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const source=fs.readFileSync('dist/assets/sprites-v14.js','utf8'),images={};
 for(const directory of ['assets/characters/layers-crew-v27','assets/rentals']){for(const f of fs.readdirSync(path.join('dist',directory),{recursive:true})){if(!f.endsWith('.png'))continue;const p=directory+'/'+f;images[p]=await loadImage('dist/'+p)}}
 images['assets/characters/walk/blake-crew-motion.png']=await loadImage('dist/assets/characters/walk/blake-crew-motion.png');
 class LocalImage{set src(v){this.url=v;this.native=images[v];this.complete=!!this.native;this.naturalWidth=this.native?.width||0;this.naturalHeight=this.native?.height||0}get src(){return this.url}}
 function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d'),draw=g.drawImage.bind(g);g.drawImage=(im,...args)=>draw(im?.native||im,...args);return c}
 const disk=new Map(),storage={getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v)};
 const ctx={Image:LocalImage,document:{createElement:()=>canvas(64,64),currentScript:{src:'assets/rentals.js'}},localStorage:storage,console};vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/assets/rentals.js','utf8')+'\n'+fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+source+'\nglobalThis.S=SundanceSprites;',ctx);
 const S=ctx.S,gear={jacket:true,pants:true,boots:true,gloves:true,board:true,bindings:true},set=eq=>{storage.setItem('sundance-v10-equipment',JSON.stringify(eq));ctx.SundanceRentals.refresh()};
 const hash=c=>crypto.createHash('sha256').update(c.toBuffer('image/png')).digest('hex'),frame=(eq,kind,phase,facing='r')=>{set(eq);const c=canvas(168,168),g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);assert.ok(kind==='walk'?S.sideWalk(g,eq,42,65,phase,facing,32):S.kick(g,eq,42,65,phase,facing,32));return c};
 const registry=ctx.SundanceGear.ITEMS,all=[gear,{...gear,pants:false,blackpants:true,helmet:true,goggles:true}, {...gear,jacket:false,'gift-hoodie':true}, {...gear,jacket:false,'gift-hoodie-navy':true}, {...gear,jacket:false,'gift-hoodie-olive':true},{...gear,jacket:false,insulated_jacket:true},{...gear,board:false,splitboard:true},{...gear,board:false,all_mountain_snowboard:true}];
 for(const v of registry){const n=S.names[v.base],slot=S.layerRules[n]?.slot;if(!slot||['skis','poles'].includes(slot))continue;const eq={...gear};for(const [id,n] of Object.entries(S.names))if(S.layerRules[n]?.slot===slot)eq[id]=false;eq[v.base]=eq[v.id]=true;all.push(eq)}
 const montage=canvas(7*168,all.length*168),m=montage.getContext('2d');m.imageSmoothingEnabled=false;m.fillStyle='#d8eaf4';m.fillRect(0,0,montage.width,montage.height);
 for(const [r,eq] of all.entries()){
  const poses=[frame(eq,'walk',0),frame(eq,'walk',1),frame(eq,'walk',2),frame(eq,'kick',.1),frame(eq,'kick',.45),frame(eq,'kick',.1,'l'),frame(eq,'kick',.45,'l')];
  assert.equal(new Set(poses.slice(0,3).map(hash)).size,3);assert.notEqual(hash(poses[3]),hash(poses[4]));assert.notEqual(hash(poses[3]),hash(poses[5]));poses.forEach((c,i)=>m.drawImage(c,i*168,r*168));
 }
 assert.notEqual(hash(frame(gear,'kick',.1)),hash(frame({...gear,board:false,all_mountain_snowboard:true,board_skate_banana:true},'kick',.1)),'variant board changes actual render');
 assert.equal(S.kick(m,gear,42,65,.1,'u',32),false);assert.equal(S.kick(m,gear,42,65,.1,'d',32),false);assert.equal(S.sideWalk(m,gear,42,65,1,'d',32),false);assert.equal(S.kick(m,{},42,65,0,'r',32),false);
 for(const eq of [gear,{...gear,jacket:false,pants:false,'gift-panties':true},{...gear,boots:false},{...gear,board:false,bindings:false,skis:true,loanerboots:true}]){
  set(eq);const c=canvas(84,84),g=c.getContext('2d');assert.ok(S.blake(g,'s-step-a',eq,42,65,32));assert.ok(S.blake(g,'n-step-b',eq,42,65,32));assert.ok(S.blake(g,'e-idle',eq,42,65,32));}
 // Test actual host dispatch with spies so vertical wiggle, ski routes and no-board fallback remain separate.
 for(const n of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
  const main=fs.readFileSync('dist/'+n,'utf8');assert.ok(main.includes('SundanceSprites.kick(ctx,gearLook(equipped)'));assert.ok(main.includes('walk/blake-crew-motion.png'));assert.equal(main.slice(main.indexOf(' const kickCache='),main.indexOf(' function drinkSlots',main.indexOf(' const kickCache='))),source.slice(source.indexOf(' const kickCache='),source.indexOf(' // Normalize source sprites')),'inline motion matches external '+n);
  const host=main.match(/function drawMidwayBlake\(p,step\)\{[\s\S]*?\n\}/)[0],calls=[];
  const go=new Function('SundanceSprites','ctx','gearLook','equipped','BLAKE_WORLD_DRAW','hasBoard','hasBindings','hasSkis','drawWorldBlake',host+';return drawMidwayBlake');
  const draw=go({kick:(...a)=>{calls.push('kick');return true},blake:(g,k)=>calls.push(k)},null,x=>x,{},32,()=>true,()=>true,()=>false,()=>calls.push('walk'));
  draw({facing:'u',walk:.1},1);draw({facing:'d',walk:.2},2);draw({facing:'r',walk:.1},1);draw({facing:'l',walk:.2},2);assert.deepEqual(calls,['snowboard-turn-left','snowboard-turn-right','kick','kick']);
 }
 fs.writeFileSync('/tmp/blake-crew-gear.png',montage.toBuffer('image/png'));
 for(const [i,t] of [0,.1,.3,.45,.6].entries()){const c=frame(gear,'kick',t);fs.writeFileSync('/tmp/blake-motion-kick-'+i+'.png',c.toBuffer('image/png'))}
 for(const [i,pose] of ['snowboard-glide','snowboard-turn-left','snowboard-turn-right'].entries()){set(gear);const c=canvas(168,168);c.getContext('2d').setTransform(2,0,0,2,0,0);assert.ok(S.blake(c.getContext('2d'),pose,gear,42,65,32));fs.writeFileSync('/tmp/blake-motion-wiggle-'+i+'.png',c.toBuffer('image/png'))}
 for(let i=0;i<3;i++)fs.writeFileSync('/tmp/blake-motion-walk-'+i+'.png',frame(gear,'walk',i).toBuffer('image/png'));
 console.log('PASS '+all.length+' gear combinations, 3 walking frames, push/glide, left/right mirrors, vertical wiggle and all four entry pages; underdressed and ski legacy layers retained');
})().catch(e=>{console.error(e);process.exitCode=1});
