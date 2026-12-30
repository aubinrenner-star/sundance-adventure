const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const asset='assets/world/river-car-parking.png',im=await loadImage('dist/'+asset);
 assert.equal(im.width,42);assert.equal(im.height,42);
 const canvas=createCanvas(320,288),ctx=canvas.getContext('2d');
 const ground=await loadImage('dist/assets/world/parking-v5/ground.png');
 for(const host of ['index','new-game','sprite-repair-v14','finale-preview']){
  const html=fs.readFileSync('dist/'+host+'.html','utf8');
  const code=html.match(/const riverCarParkingArt=[\s\S]*?(?=function village\(\)\{)/)?.[0];
  assert.ok(code,host+' scenery renderer');
  assert.equal((html.match(/drawRiverCarParking\(\);/g)||[]).length,1);
  let imgs=0;
  function Image(){imgs++;return im;}
  const sandbox=vm.createContext({Image,ctx,area:'ticketApproach',readyImage:()=>true});
  vm.runInContext(code,sandbox);assert.equal(imgs,1);
  ctx.drawImage(ground,0,0);const before=Buffer.from(canvas.toBuffer('image/png'));
  vm.runInContext('drawRiverCarParking()',sandbox);assert.notDeepEqual(canvas.toBuffer('image/png'),before);
  const crop=ctx.getImageData(0,0,270,288).data;
  ctx.drawImage(ground,0,0);assert.deepEqual(ctx.getImageData(0,0,270,288).data,crop,'left of scenery unchanged');
  for(const area of ['landmarks','jakesLower','raySummit']){sandbox.area=area;vm.runInContext('drawRiverCarParking()',sandbox);assert.deepEqual(canvas.toBuffer('image/png'),before,host+' '+area+' unchanged');}
  sandbox.area='ticketApproach';sandbox.readyImage=()=>false;vm.runInContext('drawRiverCarParking()',sandbox);assert.deepEqual(canvas.toBuffer('image/png'),before,'unloaded prop safely skipped');
  console.log('PASS '+host+' approved creek sprite, one hook, no drawing elsewhere, loading guard');
 }
 const worker=fs.readFileSync('dist/sw.js','utf8');assert.ok(worker.includes('./'+asset));
 console.log('PASS offline asset registered');
})().catch(e=>{console.error(e);process.exit(1)});
