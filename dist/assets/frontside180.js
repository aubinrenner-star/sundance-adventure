/* Six approved native pixel frames. Only rendering changes; gameplay determines progress. */
(function(root){'use strict';
 const here=(()=>{try{return root.document.currentScript.src.replace(/[^/]*$/,'')}catch{return 'assets/'}})(),dir=here+'characters/frontside180/';
 const load=name=>{if(typeof root.Image!=='function')return null;const im=new root.Image();im.src=dir+name+'.png';return im},ready=im=>im?.complete&&im.naturalWidth===480&&im.naturalHeight===80;
 const dani={profile:load('dani-frontside180-profile'),rear:load('dani-frontside180-rear')};
 const index=p=>Math.min(5,Math.floor(Math.max(0,Math.min(1,Number(p)||0))*6));
 function drawDani(g,{view='profile',x,y,w,progress}){const im=dani[view];if(!ready(im)||!(w>0))return false;const frame=index(progress);g.imageSmoothingEnabled=false;g.drawImage(im,frame*80,0,80,80,Math.round(x-w/2),Math.round(y-w),w,w);return true}
 const blake={profile:load('blake-frontside180-profile'),rear:load('blake-frontside180-rear')},uv={profile:load('blake-frontside180-profile-uv'),rear:load('blake-frontside180-rear-uv')};
 const reg={"profile":[[0,11.86,11.55,0.864],[0,15.86,18.55,0.864],[0,16.77,16.91,0.773],[6,9.0,12.0,1.0],[9,13.42,14.32,0.895],[9,15.63,12.47,0.842]],"rear":[[9,10.21,15.16,0.947],[9,9.21,21.16,0.947],[9,11.42,19.32,0.895],[6,12.0,10.0,1.0],[0,10.91,10.36,0.909],[0,10.91,12.36,0.909]]},groups=[['gift-tee-pine','gift-tee-teal','gift-long-sleeve','jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'],['pants','blackpants','snow_pants'],['gift-knit-gloves','gloves','riding_gloves'],['boots','snowboard_boots','loanerboots','ski_boots'],['bindings','snowboard_bindings'],['board','all_mountain_snowboard','splitboard']];
 const names={'blackhawk-flight-helmet':'blackhawk-flight-helmet',base:'base','gift-cap':'gift-cap','gift-beanie':'gift-beanie','gift-sunglasses':'gift-sunglasses','gift-knit-gloves':'gift-knit-gloves','gift-tee-pine':'gift-tee-pine','gift-tee-teal':'gift-tee-teal','gift-long-sleeve':'gift-long-sleeve',jacket:'ski-swap-jacket',insulated_jacket:'insulated-jacket','gift-hoodie':'gift-hoodie','gift-hoodie-navy':'gift-hoodie-navy','gift-hoodie-olive':'gift-hoodie-olive',pants:'staff-issued-reds',blackpants:'thrift-store-seconds',snow_pants:'snow-pants',gloves:'lost-and-founds-gloves',riding_gloves:'riding-gloves',boots:'rental-retirees',snowboard_boots:'snowboard-boots',loanerboots:'staff-loaner-ski-boots',ski_boots:'ski-boots',bindings:'k2-step-ins',snowboard_bindings:'snowboard-bindings',board:'yard-sale-special',all_mountain_snowboard:'all-mountain-snowboard',splitboard:'splitboard',helmet:'bike-helmet',ski_helmet:'ski-helmet',goggles:'fog-machines-goggles',ski_goggles:'ski-goggles'};
 const gearArt={};if(typeof root.Image==='function')for(const [id,n] of Object.entries(names)){const im=new root.Image();im.src=here+'characters/layers-crew-v27/'+n+'.png';gearArt[id]=im}
 const cache=new Map(),gearReady=i=>i?.complete&&i.naturalWidth===320&&i.naturalHeight===256,rect=i=>[i%5*64,Math.floor(i/5)*64,64,64],canvas=()=>{const c=root.document.createElement('canvas');c.width=c.height=80;return c};
 function draw(g,{view='profile',equipment,x,y,w,progress}){
  const base=blake[view],u=uv[view];if(!ready(base)||!ready(u)||!(w>0))return false;
  const frame=index(progress),eq=equipment;if(eq===null||eq===undefined){g.imageSmoothingEnabled=false;g.drawImage(base,frame*80,0,80,80,Math.round(x-w/2),Math.round(y-w*.8),w,w);return true}
  const ids=groups.map(a=>a.filter(k=>eq[k]).at(-1)),head=eq['blackhawk-flight-helmet']?'blackhawk-flight-helmet':eq.ski_helmet?'ski_helmet':eq.helmet?'helmet':eq['gift-cap']?'gift-cap':eq['gift-beanie']?'gift-beanie':null,eyes=eq['blackhawk-flight-helmet']?null:eq.ski_goggles?'ski_goggles':eq.goggles?'goggles':eq['gift-sunglasses']?'gift-sunglasses':null;if(eq.jib_saw){ids[4]='snowboard_bindings';ids[5]='all_mountain_snowboard'}
  const bare=ids.map((id,i)=>!id&&i<2);
  if(ids.some((k,i)=>!k&&!bare[i])||[...ids,head,eyes].filter(Boolean).some(k=>!gearReady(gearArt[k]))||bare.some(Boolean)&&(!root.SundanceBare||!gearReady(gearArt.jacket)||!gearReady(gearArt.pants)))return false;
  const variant=root.SundanceRentals?.lookKey()||'',looks=root.SundanceRentals?.look?.()||{},key=[view,frame,...ids,head,eyes,root.SundanceBare?.underwear(eq)||'',variant].join('|');let c=cache.get(key);
  if(!c){try{
   c=canvas();const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(base,frame*80,0,80,80,0,0,80,80);
   const scratch=canvas(),z=scratch.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(u,frame*80,0,80,80,0,0,80,80);const map=z.getImageData(0,0,80,80).data;
   const [pose,hx,hy,scale]=reg[view][frame],paint=k=>root.SundanceRentals?.paint(k,gearArt[k])||gearArt[k];
   // Reuse the approved UV registration and existing bare-garment mask
   // compositor. Only garment pixels are replaced; the six poses and gear
   // registration remain exactly the same.
   const cut=k=>{const c=canvas();c.width=c.height=64;c.getContext('2d').drawImage(gearArt[k],...rect(pose),0,0,64,64);return c};
   const samples=ids.map((k,i)=>{if(bare[i]){const slot=i===0?'jacket':'pants',im=root.SundanceBare.layer(cut(slot),slot,i===1?cut('jacket'):null,canvas,eq);return im.getContext('2d').getImageData(0,0,64,64).data}if(k===['jacket','pants','gloves','boots','bindings','board'][i]&&!looks[k])return null;z.clearRect(0,0,80,80);if(k.startsWith('gift-tee-')){if(!gearReady(gearArt.base))return null;z.drawImage(gearArt.base,...rect(pose),0,0,64,64)}z.drawImage(paint(k),...rect(i>=3?16:pose),0,0,64,64);return z.getImageData(0,0,64,64).data});
   const image=q.getImageData(0,0,80,80),d=image.data;for(let i=0;i<d.length;i+=4){if(!map[i+3])continue;const sample=samples[map[i+2]-1];if(!sample)continue;const at=(map[i+1]*64+map[i])*4;if(sample[at+3]!==255)return false;d[i]=sample[at];d[i+1]=sample[at+1];d[i+2]=sample[at+2]}
   q.putImageData(image,0,0);for(const k of [head,eyes])if(k)q.drawImage(paint(k),...rect(pose),Math.round(hx),Math.round(hy),Math.round(64*scale),Math.round(64*scale));
   if(cache.size>=160)cache.delete(cache.keys().next().value);cache.set(key,c)
  }catch{return false}}
  g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x-w/2),Math.round(y-w*.8),w,w);return true
 }
 root.SundanceFrontside180={draw,drawDani,index};
})(globalThis);
