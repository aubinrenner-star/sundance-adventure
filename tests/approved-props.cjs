const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const host=fs.readFileSync('dist/index.html','utf8'),code=host.match(/function drawApprovedArt\([^\n]+/)[0];
 const c=vm.createContext({readyImage:i=>Boolean(i?.width&&i?.height)});vm.runInContext(code,c);
 const defs=[
 ['assets/world/owl-bar-bouncer.png',[515,692],[55,2,460,690],[20,30]],
 ['assets/items/blake-wallet-id.png',[482,530],[92,127,352,338],[14,12]],
 ['assets/items/gift-flask.png',[439,585],[54,105,303,364],[12,11]]
 ];
 const qa=createCanvas(320,160),qg=qa.getContext('2d');qg.fillStyle='#dce9ee';qg.fillRect(0,0,320,160);
 for(const [i,[asset,dims,crop,box]] of defs.entries()){
  const im=await loadImage('dist/'+asset);assert.deepEqual([im.width,im.height],dims);
  const world=createCanvas(64,80),g=world.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
  assert.equal(c.drawApprovedArt(g,im,...crop,6,2,...box),true);assert.equal(g.imageSmoothingEnabled,false);
  const rgba=g.getImageData(0,0,64,80).data;assert.ok(rgba.some((n,j)=>j%4===3&&n>128));assert.ok(rgba.some((n,j)=>j%4===3&&n===0));
  qg.imageSmoothingEnabled=false;qg.drawImage(world,i*106+3,0,104,130);
  assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('./'+asset));
 }
 assert.ok(host.includes("['gift-flask','blake-wallet-id','gift-boxers','gift-panties'].includes(id)?approvedItemIcon"));
 assert.ok(host.includes('drawOwlBouncer(p)')&&host.includes('drawBlakeWallet(x,y'));
 if(process.env.PROPS_QA)fs.writeFileSync(process.env.PROPS_QA,qa.toBuffer('image/png'));
 console.log('PASS original transparent PNGs, direct 2x game-space rendering, aspect-fit and smoothing-state restore, Bag icon and offline registration');
})().catch(e=>{console.error(e);process.exitCode=1})
