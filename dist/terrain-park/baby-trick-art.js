/* Approved native animation atlases. Draw in a fixed cell and clip no projected limb. */
(function(root){
'use strict';
const scriptURL=root.document?.currentScript?.src,resolve=(rel,fallback)=>{try{return scriptURL?new URL(rel,scriptURL).href:fallback}catch{return fallback}},BASE=resolve('assets/baby-tricks/','assets/baby-tricks/'),cache=new Map(),frames=new Map(),canvas=()=>document.createElement('canvas');
const moonId='fullmoon',moveIds=['quadcork1800grab','laidoutwildcat',moonId];
const options={jacket:['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie','insulated_jacket','jacket','gift-long-sleeve','gift-tee-teal','gift-tee-pine'],pants:['blackpants','snow_pants','pants'],gloves:['riding_gloves','gloves','gift-knit-gloves'],boots:['snowboard_boots','boots'],bindings:['snowboard_bindings','bindings'],board:['board_skate_banana','board_jones_flagship','board_fiction_swallow','board_capita_doa','board_burton_fish','board_burton_custom','jib_saw','splitboard','all_mountain_snowboard','board'],helmet:['ski_helmet','helmet','gift-beanie','gift-cap'],goggles:['ski_goggles','goggles','gift-sunglasses']};
const wildOptions={"options/insulated_jacket":{"png":"options/insulated_jacket.png","clear":null,"pixels":11006},"options/gift-hoodie":{"png":"options/gift-hoodie.png","clear":null,"pixels":11006},"options/gift-hoodie-navy":{"png":"options/gift-hoodie-navy.png","clear":null,"pixels":11006},"options/gift-hoodie-olive":{"png":"options/gift-hoodie-olive.png","clear":null,"pixels":11006},"options/blackpants":{"png":"options/blackpants.png","clear":null,"pixels":12566},"options/snow_pants":{"png":"options/snow_pants.png","clear":null,"pixels":12566},"options/riding_gloves":{"png":"options/riding_gloves.png","clear":null,"pixels":578},"options/snowboard_boots":{"png":"options/snowboard_boots.png","clear":null,"pixels":796},"options/snowboard_bindings":{"png":"options/snowboard_bindings.png","clear":null,"pixels":113},"options/all_mountain_snowboard":{"png":"options/all_mountain_snowboard.png","clear":null,"pixels":5806},"options/splitboard":{"png":"options/splitboard.png","clear":null,"pixels":5806},"options/jib_saw":{"png":"options/jib_saw.png","clear":"options/jib_saw-clear.png","pixels":6707},"options/board_burton_custom":{"png":"options/board_burton_custom.png","clear":"options/board_burton_custom-clear.png","pixels":6707},"options/board_burton_fish":{"png":"options/board_burton_fish.png","clear":"options/board_burton_fish-clear.png","pixels":6707},"options/board_capita_doa":{"png":"options/board_capita_doa.png","clear":"options/board_capita_doa-clear.png","pixels":6707},"options/board_fiction_swallow":{"png":"options/board_fiction_swallow.png","clear":"options/board_fiction_swallow-clear.png","pixels":6707},"options/board_jones_flagship":{"png":"options/board_jones_flagship.png","clear":"options/board_jones_flagship-clear.png","pixels":6707},"options/board_skate_banana":{"png":"options/board_skate_banana.png","clear":"options/board_skate_banana-clear.png","pixels":6707},"head/none-goggles":{"png":"head/none-goggles.png","clear":null,"pixels":1252},"head/none-ski_goggles":{"png":"head/none-ski_goggles.png","clear":null,"pixels":1252},"head/helmet-none":{"png":"head/helmet-none.png","clear":null,"pixels":7974},"head/helmet-goggles":{"png":"head/helmet-goggles.png","clear":null,"pixels":8610},"head/helmet-ski_goggles":{"png":"head/helmet-ski_goggles.png","clear":null,"pixels":8610},"head/ski_helmet-none":{"png":"head/ski_helmet-none.png","clear":null,"pixels":8539},"head/ski_helmet-goggles":{"png":"head/ski_helmet-goggles.png","clear":null,"pixels":8972},"head/ski_helmet-ski_goggles":{"png":"head/ski_helmet-ski_goggles.png","clear":null,"pixels":8972}};
const wildProfileOptions={"options/insulated_jacket":{"png":"options/insulated_jacket.png","clear":null,"pixels":11029},"options/gift-hoodie":{"png":"options/gift-hoodie.png","clear":null,"pixels":11029},"options/gift-hoodie-navy":{"png":"options/gift-hoodie-navy.png","clear":null,"pixels":11029},"options/gift-hoodie-olive":{"png":"options/gift-hoodie-olive.png","clear":null,"pixels":11029},"options/blackpants":{"png":"options/blackpants.png","clear":null,"pixels":11727},"options/snow_pants":{"png":"options/snow_pants.png","clear":null,"pixels":11727},"options/riding_gloves":{"png":"options/riding_gloves.png","clear":null,"pixels":664},"options/snowboard_boots":{"png":"options/snowboard_boots.png","clear":null,"pixels":933},"options/snowboard_bindings":{"png":"options/snowboard_bindings.png","clear":null,"pixels":129},"options/all_mountain_snowboard":{"png":"options/all_mountain_snowboard.png","clear":null,"pixels":5598},"options/splitboard":{"png":"options/splitboard.png","clear":null,"pixels":5598},"options/jib_saw":{"png":"options/jib_saw.png","clear":"options/jib_saw-clear.png","pixels":6413},"options/board_burton_custom":{"png":"options/board_burton_custom.png","clear":"options/board_burton_custom-clear.png","pixels":6413},"options/board_burton_fish":{"png":"options/board_burton_fish.png","clear":"options/board_burton_fish-clear.png","pixels":6413},"options/board_capita_doa":{"png":"options/board_capita_doa.png","clear":"options/board_capita_doa-clear.png","pixels":6413},"options/board_fiction_swallow":{"png":"options/board_fiction_swallow.png","clear":"options/board_fiction_swallow-clear.png","pixels":6413},"options/board_jones_flagship":{"png":"options/board_jones_flagship.png","clear":"options/board_jones_flagship-clear.png","pixels":6413},"options/board_skate_banana":{"png":"options/board_skate_banana.png","clear":"options/board_skate_banana-clear.png","pixels":6413},"head/none-goggles":{"png":"head/none-goggles.png","clear":null,"pixels":1843},"head/none-ski_goggles":{"png":"head/none-ski_goggles.png","clear":null,"pixels":1843},"head/helmet-none":{"png":"head/helmet-none.png","clear":null,"pixels":7967},"head/helmet-goggles":{"png":"head/helmet-goggles.png","clear":null,"pixels":9072},"head/helmet-ski_goggles":{"png":"head/helmet-ski_goggles.png","clear":null,"pixels":9072},"head/ski_helmet-none":{"png":"head/ski_helmet-none.png","clear":null,"pixels":8513},"head/ski_helmet-goggles":{"png":"head/ski_helmet-goggles.png","clear":null,"pixels":9314},"head/ski_helmet-ski_goggles":{"png":"head/ski_helmet-ski_goggles.png","clear":null,"pixels":9314}};
Object.assign(wildOptions,{"options/gift-long-sleeve":{"png":"options/gift-long-sleeve.png","clear":null,"pixels":11006},"options/gift-tee-teal":{"png":"options/gift-tee-teal.png","clear":"options/gift-tee-teal-clear.png","pixels":11865},"options/gift-tee-pine":{"png":"options/gift-tee-pine.png","clear":"options/gift-tee-pine-clear.png","pixels":11865},"options/gift-knit-gloves":{"png":"options/gift-knit-gloves.png","clear":null,"pixels":578},"head/none-gift-sunglasses":{"png":"head/none-gift-sunglasses.png","clear":null,"pixels":462},"head/helmet-gift-sunglasses":{"png":"head/helmet-gift-sunglasses.png","clear":null,"pixels":8351},"head/ski_helmet-gift-sunglasses":{"png":"head/ski_helmet-gift-sunglasses.png","clear":null,"pixels":8789},"head/gift-cap-none":{"png":"head/gift-cap-none.png","clear":null,"pixels":7235},"head/gift-cap-goggles":{"png":"head/gift-cap-goggles.png","clear":null,"pixels":7732},"head/gift-cap-ski_goggles":{"png":"head/gift-cap-ski_goggles.png","clear":null,"pixels":7732},"head/gift-cap-gift-sunglasses":{"png":"head/gift-cap-gift-sunglasses.png","clear":null,"pixels":7526},"head/gift-beanie-none":{"png":"head/gift-beanie-none.png","clear":null,"pixels":8267},"head/gift-beanie-goggles":{"png":"head/gift-beanie-goggles.png","clear":null,"pixels":8360},"head/gift-beanie-ski_goggles":{"png":"head/gift-beanie-ski_goggles.png","clear":null,"pixels":8360},"head/gift-beanie-gift-sunglasses":{"png":"head/gift-beanie-gift-sunglasses.png","clear":null,"pixels":8528}});
Object.assign(wildProfileOptions,{"options/gift-long-sleeve":{"png":"options/gift-long-sleeve.png","clear":null,"pixels":11029},"options/gift-tee-teal":{"png":"options/gift-tee-teal.png","clear":"options/gift-tee-teal-clear.png","pixels":12078},"options/gift-tee-pine":{"png":"options/gift-tee-pine.png","clear":"options/gift-tee-pine-clear.png","pixels":12078},"options/gift-knit-gloves":{"png":"options/gift-knit-gloves.png","clear":null,"pixels":664},"head/none-gift-sunglasses":{"png":"head/none-gift-sunglasses.png","clear":null,"pixels":1016},"head/helmet-gift-sunglasses":{"png":"head/helmet-gift-sunglasses.png","clear":null,"pixels":8935},"head/ski_helmet-gift-sunglasses":{"png":"head/ski_helmet-gift-sunglasses.png","clear":null,"pixels":9281},"head/gift-cap-none":{"png":"head/gift-cap-none.png","clear":null,"pixels":7686},"head/gift-cap-goggles":{"png":"head/gift-cap-goggles.png","clear":null,"pixels":8480},"head/gift-cap-ski_goggles":{"png":"head/gift-cap-ski_goggles.png","clear":null,"pixels":8480},"head/gift-cap-gift-sunglasses":{"png":"head/gift-cap-gift-sunglasses.png","clear":null,"pixels":8429},"head/gift-beanie-none":{"png":"head/gift-beanie-none.png","clear":null,"pixels":8372},"head/gift-beanie-goggles":{"png":"head/gift-beanie-goggles.png","clear":null,"pixels":8914},"head/gift-beanie-ski_goggles":{"png":"head/gift-beanie-ski_goggles.png","clear":null,"pixels":8914},"head/gift-beanie-gift-sunglasses":{"png":"head/gift-beanie-gift-sunglasses.png","clear":null,"pixels":9095}});
const defs={jacket:'jacket',pants:'pants',gloves:'gloves',boots:'boots',bindings:'bindings',board:'board'};
const order=['board','pants','boots','bindings','far-sleeve','far-glove','jacket','body','helmet','goggles','near-sleeve','near-glove'],alias={'far-sleeve':'jacket','near-sleeve':'jacket','far-glove':'gloves','near-glove':'gloves'};
function get(path){if(!cache.has(path)){const im=new Image();im.src=BASE+path;cache.set(path,im)}return cache.get(path)}
const ready=im=>im?.complete&&im.naturalWidth>0;
function chosen(slot,eq){const selected=options[slot]?.find(i=>eq?.[i])||defs[slot]||null;if(slot==='board'&&(selected==='all_mountain_snowboard'||selected==='board')){const remembered=root.SundanceRentals?.look?.()?.[selected];if(options.board.includes(remembered))return remembered}return selected}
function design(id,eq){return root.SundanceGear?.ITEMS?.find(v=>v.base===id&&eq?.[v.id])?.id||root.SundanceRentals?.look?.()?.[id]||null}
function tint(im,id,eq){if(!id||id.startsWith('board_')||id==='jib_saw')return im;const d=design(id,eq);return d&&root.SundanceRentals?.DESIGNS?.[d]?root.SundanceRentals.recolor(d,im):im}
function layerPaths(view,eq){return order.flatMap(slot=>{const k=alias[slot]||slot,id=slot==='body'?'body':chosen(k,eq);return id?['quad-blake/'+view+'/'+slot+'/'+id+'.png']:[]})}
function wildPaths(eq,view='rear'){const profile=view!=='rear',manifest=profile?wildProfileOptions:wildOptions,prefix=profile?'wildcat/profile/':'wildcat/';const keys=[],h=chosen('helmet',eq),g=chosen('goggles',eq);for(const slot of ['board','pants','boots','bindings','jacket','gloves']){const id=chosen(slot,eq);if(id&&id!==defs[slot])keys.push(['options/'+id,id]);}
 if(h||g){if(design(h,eq)||design(g,eq)){if(h)keys.push(['head/'+h+'-none',h]);if(g)keys.push(['head/none-'+g,g]);}else keys.push(['head/'+(h||'none')+'-'+(g||'none'),null]);}
 return keys.flatMap(([k,id])=>{const o=manifest[k];return o?[...(o.clear?[{path:prefix+o.clear,clear:true,id}]:[]),{path:prefix+o.png,id}]:[]})}
const neutral=new Image();neutral.src=resolve('../assets/characters/family-v2/aubin-rear-glide.png','../assets/characters/family-v2/aubin-rear-glide.png');
function drawNeutral(ctx,x,y,w){if(!ready(neutral))return false;ctx.drawImage(neutral,Math.round(x-w/2),Math.round(y-w*110/112),w,w*120/112);return true}
function actorPath(actor,move,view){return move==='quadcork1800grab'?'aubin/cork-'+(view==='rear'?'rear':'side')+'-native.png':actor==='blake'&&view!=='rear'?'wildcat/profile/blake-profile-backflip-native.png':'wildcat/'+actor+'-rear-backflip-native.png'}
const moonOrder=['body','board','jacket','pants','boots','bindings','gloves','helmet','goggles'];
const moonAlias={helmet:'bike-helmet',goggles:'fog-machines-goggles'};
function moonLayers(view,eq){
 const out=[],rear=view==='rear';
 if(!rear)out.push({path:'moon/profile-base.png',id:null});
 for(const slot of moonOrder){
  if(slot==='body'){if(rear)out.push({path:'../outfits/downhill/default-body.png',id:null});continue}
  // The default pants atlas is also the source for the existing bare/shorts layer.
  // A real equipment snapshot without outer pants must not silently re-equip it.
  const bare=slot==='pants'&&eq!=null&&Object.keys(eq).length>0&&!options.pants.some(id=>eq[id]);
  let selected=bare?defs.pants:chosen(slot,eq);
  if(slot==='bindings'&&eq?.jib_saw)selected='snowboard_bindings';
  if(!selected)continue;
  const branded=slot==='board'&&selected.startsWith('board_');
  if(slot==='board'&&selected==='jib_saw'){out.push({path:'moon/'+view+'-layer-jib_saw.png',id:null});continue}
  const id=branded?'all_mountain_snowboard':selected;
  const file=rear?(slot==='bindings'?'moon/rear-layer-'+id+'.png':'../outfits/downhill/'+(id===defs[slot]?'default-'+slot:'option-'+(moonAlias[id]||id.replace(/_/g,'-')))+'.png'):'moon/profile-layer-'+id+'.png';
  out.push({path:file,id,slot,bare,look:branded?selected:design(id,eq)});
 }
 return out
}
function needed(actor,move,view,eq){if(move===moonId&&actor==='aubin')return ['moon/aubin-goofy-peek.png','moon/aubin-goofy-full.png'];if(move===moonId)return [...new Set([...moonLayers(view,eq).map(v=>v.path),...['peek','full'].flatMap(f=>['moon/blake-'+view+'-'+f+'-skin.png','moon/blake-'+view+'-'+f+'-fold.png'])])];if(actor==='blake'&&move==='quadcork1800grab')return layerPaths(view==='rear'?'rear':'three-quarter',eq);if(actor==='blake'&&move==='laidoutwildcat')return [actorPath(actor,move,view),...wildPaths(eq,view).map(o=>o.path)];return [actorPath(actor,move,view)]}
function drawFrame(ctx,actor,move,progress,x,y,w,eq,view='rear'){if(move===moonId)return drawMoon(ctx,actor,progress,x,y,w,eq,view);const paths=needed(actor,move,view,eq),imgs=paths.map(get);if(!imgs.every(ready))return false;const size=move==='quadcork1800grab'?96:112,n=move==='quadcork1800grab'?48:32,i=Math.max(0,Math.min(n-1,Math.round(progress*(n-1)))),sx=i%8*size,sy=Math.floor(i/8)*size;const pivot=move==='quadcork1800grab'?[48,47]:[56,55];const key=[actor,move,view,i,...paths,JSON.stringify(eq||{}),root.SundanceRentals?.lookKey?.()||''].join('|');let c=frames.get(key);if(c){ctx.drawImage(c,Math.round(x-w*pivot[0]/size),Math.round(y-w*pivot[1]/size),w,w);return true}c=canvas();c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 if(actor==='blake'&&move==='laidoutwildcat'){g.drawImage(imgs[0],sx,sy,size,size,0,0,size,size);for(const patch of wildPaths(eq,view)){g.globalCompositeOperation=patch.clear?'destination-out':'source-over';const im=get(patch.path);g.drawImage(patch.clear?im:tint(im,patch.id,eq),sx,sy,size,size,0,0,size,size)}g.globalCompositeOperation='source-over';}
 else for(let j=0;j<imgs.length;j++){const id=paths[j].split('/').at(-1).replace('.png','');g.drawImage(actor==='blake'?tint(imgs[j],id,eq):imgs[j],sx,sy,size,size,0,0,size,size);}
 if(frames.size>=192)frames.clear();frames.set(key,c);ctx.drawImage(c,Math.round(x-w*pivot[0]/size),Math.round(y-w*pivot[1]/size),w,w);return true}

// Native normal stance on all phases: the side profile uses the already
// approved diagonal rear-3/4 body, not a horizontal braking/bar pose.
// Retain real apparel, headgear and boot/binding layers throughout the gag.
function moonFold(g,im,pantsArt){
 const pc=canvas();pc.width=pantsArt.width||pantsArt.naturalWidth;pc.height=pantsArt.height||pantsArt.naturalHeight;const pg=pc.getContext('2d');pg.drawImage(pantsArt,0,0);const sample=pg.getImageData(0,0,pc.width,pc.height).data,palette=[];
 for(let n=0;n<sample.length;n+=4){if(sample[n+3]&&Math.max(sample[n],sample[n+1],sample[n+2])>47)palette.push([sample[n],sample[n+1],sample[n+2]])}
 const lum=a=>a[0]*.3+a[1]*.59+a[2]*.11;palette.sort((a,b)=>lum(a)-lum(b));const dark=palette[Math.floor(palette.length*.18)]||[43,46,58],light=palette[Math.floor(palette.length*.72)]||[100,105,117];
 const c=canvas();c.width=im.naturalWidth;c.height=im.naturalHeight;const q=c.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,c.width,c.height);
 for(let n=0;n<d.data.length;n+=4)if(d.data[n+3]){const col=d.data[n]>80?light:dark;d.data[n]=col[0];d.data[n+1]=col[1];d.data[n+2]=col[2]}
 q.putImageData(d,0,0);g.drawImage(c,0,0)
}
// Use the already approved navy/berry clothing palettes on the original
// reveal mask. No new body pixels or silhouette are drawn. The fold remains outer fabric.
function moonUnderwear(g,mask,eq){
 const id=root.SundanceBare?.underwear(eq);
 if(!id){g.drawImage(mask,0,0);return}
 const pal=root.SundanceBare.shorts(id),c=canvas();c.width=mask.naturalWidth;c.height=mask.naturalHeight;
 const q=c.getContext('2d');q.drawImage(mask,0,0);const d=q.getImageData(0,0,c.width,c.height);
 for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]){
  const col=pal[d.data[i]<210?0:d.data[i]<237?1:2];
  d.data[i]=col[0];d.data[i+1]=col[1];d.data[i+2]=col[2]
 }
 q.putImageData(d,0,0);g.drawImage(c,0,0)
}
function drawMoon(ctx,actor,t,x,y,w,eq,view){
 const phase=t>=.40&&t<=.60?'full':t>=.29&&t<=.71?'peek':'covered';
 if(actor==='aubin'){const im=phase==='covered'?neutral:get('moon/aubin-goofy-'+phase+'.png');if(!ready(im))return false;const width=w*.9,scale=width/112;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(x-width/2),Math.round(y+w*.35-110*scale),Math.round(width),Math.round(120*scale));return true}
 const rear=view==='rear',paths=needed(actor,moonId,view,eq);if(!paths.map(get).every(ready))return false;
 if((eq?.['gift-panties']||eq?.['gift-boxers'])&&!root.SundanceBare)return false;
 const key=['moon-regular',actor,phase,view,...paths,JSON.stringify(eq||{}),root.SundanceRentals?.lookKey?.()||''].join('|');let c=frames.get(key);
 if(!c){c=canvas();c.width=rear?112:80;c.height=rear?120:80;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  let pantsArt=null,jacketArt=null;
  for(const l of moonLayers(view,eq)){
   const im=get(l.path),shown=l.bare?root.SundanceBare?.layer(im,'pants',jacketArt,canvas,eq):l.look&&root.SundanceRentals?.DESIGNS?.[l.look]?root.SundanceRentals.recolor(l.look,im):im;
   if(!shown)return false;
   g.drawImage(shown,0,0);
   if(l.slot==='jacket')jacketArt=im;
   if(l.slot==='pants'&&!l.bare)pantsArt=shown
  }
  if(phase!=='covered'){
   // Rotate only the isolated distal forearm toward the waistband; actual
   // composed cloth/glove pixels and the shoulder remain registered.
   const [bx,by,bw,bh,px,py]=rear?[69,46,13,19,69,48]:[51,36,10,10,51,36],arm=canvas();arm.width=bw;arm.height=bh;
   const a=arm.getContext('2d');a.imageSmoothingEnabled=false;a.drawImage(c,bx,by,bw,bh,0,0,bw,bh);g.clearRect(bx,by,bw,bh);g.save();g.translate(px,py);g.rotate((phase==='full'?45:35)*Math.PI/180);g.drawImage(arm,bx-px,by-py);g.restore();
   // With no outer pants, retain the equipped shorts throughout the gesture.
   // There is nothing to fold, and no additional exposure is introduced.
   if(pantsArt){moonUnderwear(g,get('moon/blake-'+view+'-'+phase+'-skin.png'),eq);moonFold(g,get('moon/blake-'+view+'-'+phase+'-fold.png'),pantsArt)}
  }
  if(frames.size>=192)frames.clear();frames.set(key,c);
 }
 ctx.imageSmoothingEnabled=false;
 if(rear){const width=w*.9,scale=width/112;ctx.drawImage(c,Math.round(x-width/2),Math.round(y+w*.35-110*scale),Math.round(width),Math.round(120*scale))}
 else ctx.drawImage(c,Math.round(x-w/2),Math.round(y-w*.5),w,w);return true
}
function preload(eq){const paths=['aubin','blake'].flatMap(a=>moveIds.flatMap(m=>needed(a,m,'rear',eq)));return ready(neutral)&&paths.map(get).every(ready)}
function preloadBlake(eq,view='rear'){return moveIds.flatMap(m=>needed('blake',m,view,eq)).map(get).every(ready)}
function drawAir(ctx,move,progress,x,y,w,eq,view='rear'){if(move===moonId)return drawMoon(ctx,'blake',progress,x,y,w,eq,view);const quad=move==='quadcork1800grab',from=quad?.04:.08,to=quad?.94:.88;if(!moveIds.includes(move)||progress<=from||progress>=to)return false;return drawFrame(ctx,'blake',move,(progress-from)/(to-from),x,y,w,eq,view)}
function preview(actor,move,eq,view='rear'){const c=canvas();c.width=c.height=112;const g=c.getContext('2d');g.imageSmoothingEnabled=false;drawFrame(g,actor,move,move===moonId?.5:.35,56,56,112,eq,view);return c.toDataURL('image/png')}
root.BabyTrickArt={moveIds,drawFrame,drawAir,drawNeutral,preload,preloadBlake,preview,needed,options};
})(typeof window!=='undefined'?window:globalThis);
