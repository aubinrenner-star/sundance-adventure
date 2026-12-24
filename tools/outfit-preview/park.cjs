const fs=require('fs'),{launch,wait}=require('./common.cjs');
const[root,out]=process.argv.slice(2);
const outfits={none:[],starter:['jacket','pants','gloves','boots','board','bindings'],shirtless:['pants','gloves','boots','board','bindings'],nopants:['jacket','gloves','boots','board','bindings'],noboot_noglove:['jacket','pants','board','bindings'],olive_up:['gift-hoodie-olive','snow_pants','riding_gloves','ski_helmet','ski_goggles','snowboard_boots','snowboard_bindings','all_mountain_snowboard']};
(async()=>{const G=await launch(root);const{page}=G;await G.ready();
 await G.run("enter('terrainParkBase',96,103);launchTerrainPark()");await wait(3000);
 const f=page.frames().find(f=>f.url().includes('/terrain-park/'));
 const url=await f.evaluate(async outfits=>{const poses=Object.keys(ParkOutfitManifest.poses);const comp=ParkOutfit.createCompositor(ParkOutfitManifest,{loadImage:(p,ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=p;return i},canvasFactory:()=>document.createElement('canvas')});
  const W=112,H=120,L=110,c=document.createElement('canvas');c.width=L+poses.length*W;c.height=18+Object.keys(outfits).length*H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  for(let pass=0;pass<4;pass++){g.fillStyle='#b9c9d0';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';g.font='11px monospace';poses.forEach((p,i)=>g.fillText(p.replace('rear-',''),L+i*W+4,12));let r=0;
   for(const[n,list]of Object.entries(outfits)){comp.setEquipment(Object.fromEntries(list.map(k=>[k,true])));g.fillStyle='#000';g.fillText(n,3,80+r*H);poses.forEach((p,i)=>{const d=new Image();const im=comp.draw(p,null);if(im)g.drawImage(im,L+i*W,18+r*H);else{g.fillStyle='#c00';g.fillText(im===null&&n==='starter'?'(base art)':'(base)',L+i*W+20,70+r*H)}});r++}
   await new Promise(f=>setTimeout(f,1500))}
  return c.toDataURL()},outfits);
 fs.writeFileSync(out+'/park.png',Buffer.from(url.split(',')[1],'base64'));console.log('ERRORS',G.errors);await G.close()})();
