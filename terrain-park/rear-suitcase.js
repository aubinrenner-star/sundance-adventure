// Registered native rear Suitcase Grab (80x80, foot anchor 40,72).
// Only this approved apex, not the normal/front Indy/Suitcase or any other pose.
(function(root){'use strict';
const prefix='assets/rear-suitcase/',imgs={},cache=new Map(),load=n=>{if(!imgs[n]){const im=new Image();im.src=prefix+n+'.png';imgs[n]=im}return imgs[n]},ready=i=>i?.complete&&i.naturalWidth===80&&i.naturalHeight===80;
const boards=['jib_saw','board_burton_custom','board_burton_fish','board_capita_doa','board_fiction_swallow','board_jones_flagship','board_skate_banana','splitboard','all_mountain_snowboard'];
const head=['blackhawk-flight-helmet','bike-helmet','ski-helmet','gift-cap','gift-beanie','fog-machines-goggles','ski-goggles','gift-sunglasses'];
for(const n of ['base','ownership',...boards,...head])load(n);
const ramps={
 'gift-long-sleeve':[[121,121,128],[229,219,202],[252,245,229]],'gift-tee-teal':[[45,76,80],[80,115,120],[131,165,165]],'gift-tee-pine':[[32,55,40],[60,87,67],[102,133,96]],'gift-knit-gloves':[[73,46,65],[118,73,98],[188,126,141]],
 'gift-hoodie-olive':[[41,49,34],[78,94,64],[147,159,118]],'gift-hoodie-navy':[[27,31,45],[67,80,114],[121,139,179]],'gift-hoodie':[[37,35,42],[84,81,88],[163,78,92]],'insulated-jacket':[[36,60,72],[69,112,124],[228,212,164]],
 blackpants:[[51,52,64],[70,71,78],[101,102,108]],'snow-pants':[[39,52,73],[61,75,97],[115,127,147]],'riding-gloves':[[54,62,55],[63,67,87],[181,117,76]],'snowboard-boots':[[52,51,57],[129,115,172],[154,152,86]],'snowboard-bindings':[[25,37,45],[73,104,116],[181,200,205]]
};
const skin=[[206,151,107],[226,169,119],[236,188,139]],slots=['','board','jacket','pants','gloves','boots','bindings','jacket'],baseIds={board:'all_mountain_snowboard',jacket:'insulated_jacket',pants:'snow_pants',gloves:'riding_gloves',boots:'snowboard_boots',bindings:'snowboard_bindings',helmet:'ski_helmet',goggles:'ski_goggles'};
function styleFor(slot,eq){const base=baseIds[slot];return root.SundanceGear?.ITEMS?.find(v=>v.base===base&&eq[v.id])?.id||root.SundanceRentals?.look?.()?.[base]||null}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function designRamp(id){const design=root.SundanceRentals?.DESIGNS?.[id];return design?.ramp?.map(rgb)||null}
function selectedBoard(eq,target){const explicit=boards.find(id=>eq[id]);if(explicit&&explicit!=='all_mountain_snowboard')return explicit;const remembered=styleFor('board',eq);return boards.includes(remembered)?remembered:explicit||target.board?.replace(/-/g,'_')||null}
// Approved independent silhouettes, including the corrected jacket/pink variant.
// Other jacketed combinations continue using the earlier fallback.
const nativeVariants=new Map();
function preloadNative(){if(!root.SundanceSpinOutfit?.createNativeSuitcase)return;for(const n of ['shirtless-red-pants','shirtless-panties','shirtless-boxers','shirtless-white-cover','jacket-panties'])if(!nativeVariants.has(n))nativeVariants.set(n,root.SundanceSpinOutfit.createNativeSuitcase(prefix+'variants/'+n+'/',undefined,undefined,n))}
function nativeVariant(eq){
 const off=root.SundanceBare?.missing?.(eq)||{},underwear=root.SundanceBare?.underwear?.(eq)||'';
 if(!off.jacket)return off.pants&&underwear==='gift-panties'?'jacket-panties':null;
 if(!off.pants)return 'shirtless-red-pants';
 return 'shirtless-'+(underwear==='gift-panties'?'panties':underwear==='gift-boxers'?'boxers':'white-cover');
}
function draw(eq={}){
 const variant=nativeVariant(eq);
 if(variant&&root.SundanceSpinOutfit?.createNativeSuitcase){
  if(!nativeVariants.has(variant))nativeVariants.set(variant,root.SundanceSpinOutfit.createNativeSuitcase(prefix+'variants/'+variant+'/',undefined,undefined,variant));
  const native=nativeVariants.get(variant).draw(eq);if(native)return native;
 }

 const base=load('base'),mask=load('ownership');if(!ready(base)||!ready(mask))return ready(base)?base:null;
 const target=root.SundanceSpinOutfit?.selected?.(eq)||{},off=root.SundanceBare?.missing?.(eq)||{},underwear=root.SundanceBare?.underwear?.(eq)||'',style=Object.fromEntries(Object.keys(baseIds).map(slot=>[slot,styleFor(slot,eq)])),board=selectedBoard(eq,target);
 const selectedHead=[target.helmet,target.goggles].filter(n=>head.includes(n));
 const boardImage=board&&boards.includes(board)&&(!designRamp(style.board)||boards.includes(style.board)||board==='jib_saw')?load(board):null;
 if((boardImage&&!ready(boardImage))||selectedHead.some(n=>!ready(load(n))))return base;
 const key=JSON.stringify([target,style,board,off,underwear,root.SundanceRentals?.lookKey?.()||'']);
 if(cache.has(key))return cache.get(key);
 if(!boardImage&&!selectedHead.length&&!Object.values(target).some(Boolean)&&!Object.values(style).some(Boolean)&&!Object.keys(off).length)return base;
 const c=document.createElement('canvas');c.width=c.height=80;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
 const im=g.getImageData(0,0,80,80),p=im.data;
 const mc=document.createElement('canvas');mc.width=mc.height=80;const mg=mc.getContext('2d',{willReadFrequently:true});mg.imageSmoothingEnabled=false;mg.drawImage(mask,0,0);const code=mg.getImageData(0,0,80,80).data;
 const ext={};for(let i=0;i<p.length;i+=4){const n=Math.round(code[i]/30);if(!code[i+3]||!n)continue;const l=.3*p[i]+.59*p[i+1]+.11*p[i+2];const a=ext[n]||(ext[n]=[255,0]);a[0]=Math.min(a[0],l);a[1]=Math.max(a[1],l)}
 for(let i=0;i<p.length;i+=4){const n=Math.round(code[i]/30),slot=slots[n];if(!code[i+3]||!slot||!p[i+3]||slot==='board'&&boardImage)continue;
  const skinSleeve=n===7&&target.jacket?.startsWith('gift-tee'),bare=off[slot]&&!target[slot]?.startsWith('gift-');
  let ramp;
  if(bare&&slot==='pants'){
   // Registered pelvis and proximal thigh pixels. Preserve an opaque modest
   // covering garment in all states; boxers/default shorts extend a little
   // farther over the upper thigh, panties follow a compact hip line.
   const j=i/4,x=j%80,y=Math.floor(j/80),hip=underwear==='gift-panties'?(y<=46||(x>=44&&y<=48)):(y<=50||(x>=37&&y<=53));
   ramp=hip?(root.SundanceBare?.shorts?.(eq)||[[214,204,196],[255,246,230],[255,249,240]]):(root.SundanceBare?.SKIN||skin);
  }else if(bare&&(slot==='jacket'||slot==='gloves'||slot==='boots'))ramp=root.SundanceBare?.SKIN||skin;
  else ramp=skinSleeve?skin:designRamp(style[slot])||ramps[target[slot]];
  if(!ramp)continue;
  const l=.3*p[i]+.59*p[i+1]+.11*p[i+2],lim=ext[n],u=(l-lim[0])/Math.max(1,lim[1]-lim[0]),col=ramp[Math.min(ramp.length-1,Math.floor(u*ramp.length))];p[i]=col[0];p[i+1]=col[1];p[i+2]=col[2];
 }
 g.putImageData(im,0,0);if(boardImage)g.drawImage(boardImage,0,0);
 for(const h of selectedHead){const slot=h.includes('goggle')||h==='gift-sunglasses'?'goggles':'helmet',art=load(h),d=style[slot];g.drawImage(designRamp(d)&&root.SundanceRentals?.recolor?root.SundanceRentals.recolor(d,art):art,0,0)}
 c.complete=true;c.naturalWidth=80;c.naturalHeight=80;c.suitcaseRear=true;if(cache.size>48)cache.clear();cache.set(key,c);return c
}
root.SundanceRearSuitcase={draw,nativeVariant,preloadNative,boards,head,ready:()=>ready(load('base'))&&ready(load('ownership'))};
})(typeof window!=='undefined'?window:globalThis);
