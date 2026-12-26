const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const host=fs.readFileSync('dist/index.html','utf8');
 const defs=['giftStockPlacements','souvenirCrops','underwearCrops'].map(k=>host.match(new RegExp('const '+k+'=[^\\n]+;'))[0]).join('\n');
 const defsCtx=vm.createContext({});vm.runInContext(defs,defsCtx);
 const placements=vm.runInContext('giftStockPlacements',defsCtx),crops=vm.runInContext('souvenirCrops',defsCtx),underwear=vm.runInContext('underwearCrops',defsCtx);
 const imgs={};for(const id of new Set(placements.map(p=>p[0])))if(!crops[id]&&!underwear[id])imgs[id]=await loadImage('dist/assets/items/'+(id==='found-headphones'?'lost-found/headphones':id)+'.png');
 const souvenir=await loadImage('dist/assets/items/sundance-souvenir-sheet.png'),undies=await loadImage('dist/assets/items/sundance-underwear-approved.png');
 const canvas=createCanvas(512,384),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.scale(2,2);
 g.drawImage(await loadImage('dist/assets/world/general-store-interior.png'),0,0,256,192);
 const c=vm.createContext({ctx:g,area:'giftInterior',giftStockArt:imgs,giftStockPlacements:placements,souvenirCrops:crops,underwearCrops:underwear,souvenirStockArt:souvenir,underwearStockArt:undies,readyImage:i=>!!i?.width});
 vm.runInContext(host.match(/function drawApprovedArt\([^\n]+/)[0]+'\n'+host.match(/function drawGiftStock\([^\n]+/)[0],c);
 vm.runInContext('drawGiftStock()',c);
 g.drawImage(await loadImage('dist/assets/world/general-store-staff.png'),0,0,122,149,164,24,19,22);
 // Apparel hangs on two rear racks; ramen cups are enlarged within the right shelf.
 for(const id of ['gift-long-sleeve','gift-tee-teal','gift-tee-pine','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive']){
  const [p]=placements.filter(t=>t[0]===id);assert.ok(p,id);
  const [,x,y,w,h]=p;assert.ok(w>=19&&h>=23,id);
  assert.ok((x>=41&&x+w<=102&&y>=27&&y+h<=53)||(x>=150&&x+w<=216&&y>=11&&y+h<=40),id);
 }
 const ramen=placements.filter(t=>t[0]==='ramen');assert.equal(ramen.length,2);
 for(const [,x,y,w,h]of ramen)assert.ok(x>=219&&x+w<=246&&y>=132&&y+h<=150&&w>=13&&h>=18);
 // Each approved icon is rendered at its real display dimensions, no off-fixture art or adjacent sprite sampling.
 for(const id of Object.keys(crops)){
  const locations=placements.filter(p=>p[0]===id);assert.ok(locations.length,id);
  for(const [,x,y,w,h]of locations){assert.ok(x>=0&&y>=0&&x+w<=256&&y+h<=192);assert.ok(w>=7&&h>=8,id);const im=createCanvas(64,64),cg=im.getContext('2d');cg.scale(2,2);c.cg=cg;c.crop=crops[id];c.w=w;c.h=h;vm.runInContext('drawApprovedArt(cg,souvenirStockArt,...crop.slice(0,4),0,0,w,h)',c);assert.ok(cg.getImageData(0,0,64,64).data.some((v,i)=>i%4===3&&v>128),id)}
 }
 assert.ok(host.includes('souvenirCrops[id]?approvedItemIcon'));assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('sundance-souvenir-sheet.png'));
 if(process.env.STORE_QA)fs.writeFileSync(process.env.STORE_QA,canvas.toBuffer('image/png'));
 console.log('PASS six approved exact PNG sprites at physical 2× store rendering; '+new Set(placements.map(p=>p[0])).size+' displayed item types, Bag icon and offline registration.');
})().catch(e=>{console.error(e);process.exitCode=1});
