const fs=require('fs'),{launch,wait}=require('./common.cjs');
const[root,out]=process.argv.slice(2);
const outfits={none:[],starter:['jacket','pants','gloves','boots','board','bindings'],shirtless:['pants','gloves','boots','board','bindings'],nopants:['jacket','gloves','boots','board','bindings'],noboot_noglove:['jacket','pants','board'],olive_up:['gift-hoodie-olive','snow_pants','riding_gloves','ski_helmet','ski_goggles','snowboard_boots','snowboard_bindings','all_mountain_snowboard'],insul_split:['insulated_jacket','blackpants','gloves','helmet','goggles','boots','bindings','splitboard']};
(async()=>{const G=await launch(root);const{page}=G;await G.ready();
 await G.run("enter('midway',224,96);launchDownhill()");await wait(2500);
 const f=page.frames().find(f=>f.url().includes('/downhill/'));
 const url=await f.evaluate(async outfits=>{const poses=['downhill','ollie','nollie','nosepress','tailpress','wipeout','turn-left','brake','tripod','penguinslide','tamedog-pop','tamedog-invert','tamedog-land','back360','spin2160'];
  const make=()=>{const S=2,W=88*S,L=110,c=document.createElement('canvas');c.width=L+poses.length*W;c.height=18+Object.keys(outfits).length*W;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#b9c9d0';g.fillRect(0,0,c.width,c.height);g.font='11px monospace';g.fillStyle='#000';poses.forEach((p,i)=>g.fillText(p,L+i*W+4,12));return{c,g,S,W,L}};
  let sheet;for(let pass=0;pass<2;pass++){sheet=make();const{g,W,L,S}=sheet;let r=0;for(const[name,list]of Object.entries(outfits)){eq=Object.fromEntries(list.map(k=>[k,true]));sport='snowboard';mode='ride';g.fillStyle='#000';g.fillText(name,3,18+r*W+W/2);
    poses.forEach((p,i)=>{const t=document.createElement('canvas');t.width=t.height=44;const save=window.g;const tg=t.getContext('2d');tg.imageSmoothingEnabled=false;let im;try{im=p==='tripod'?dressedTripod():p==='penguinslide'?dressedTameDog('penguin')||dressedAction(p):p.startsWith('tamedog-')?dressedTameDog(p.slice(8)):dressedSpin(p)||dressedAction(p)}catch(e){g.fillStyle='red';g.fillText('ERR '+e.message.slice(0,20),L+i*W,40+r*W)}if(im&&(im.naturalWidth||im.width)){const w=(im.naturalWidth||im.width),h=(im.naturalHeight||im.height),k=Math.min(W/w,W/h);const scale=Math.max(1,Math.floor(k));g.drawImage(im,L+i*W,18+r*W,w*scale,h*scale)}else{g.fillStyle='#c00';g.fillText('(none)',L+i*W+20,60+r*W)}});r++}
   await new Promise(f=>setTimeout(f,2500))}
  return sheet.c.toDataURL()},outfits);
 fs.writeFileSync(out+'/trick.png',Buffer.from(url.split(',')[1],'base64'));
 console.log('ERRORS',G.errors);await G.close()})();
