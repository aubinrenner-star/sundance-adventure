(function(root){'use strict';
const slots=['body','jacket','pants','gloves','boots','bindings','board','helmet','goggles'];
const opt=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated-jacket','blackpants','snow-pants','riding-gloves','snowboard-boots','snowboard-bindings','all-mountain-snowboard','splitboard','bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles','gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
const poses=['back360','spin2160'];
function selected(e={}){return {jacket:['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated-jacket':e.jacket?null:['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>e[k])),pants:e.snow_pants?'snow-pants':e.blackpants?'blackpants':null,gloves:e.riding_gloves?'riding-gloves':e.gloves?null:e['gift-knit-gloves']?'gift-knit-gloves':null,boots:e.snowboard_boots?'snowboard-boots':null,bindings:e.snowboard_bindings?'snowboard-bindings':null,board:e.splitboard?'splitboard':e.all_mountain_snowboard?'all-mountain-snowboard':null,helmet:e.ski_helmet?'ski-helmet':e.helmet?'bike-helmet':e['gift-cap']?'gift-cap':e['gift-beanie']?'gift-beanie':null,goggles:e.ski_goggles?'ski-goggles':e.goggles?'fog-machines-goggles':e['gift-sunglasses']?'gift-sunglasses':null}}
// The two later approved poses are single transparent PNGs. Reuse their
// silhouettes and the existing headgear art; recolour clothing/board masks
// at render time so these moves don't reset Blake to a default outfit.
const extraPoses=['front180','helicopter','indy'];
const ramps={
 'gift-long-sleeve':[[121,121,128],[229,219,202],[252,245,229]],'gift-tee-teal':[[45,76,80],[80,115,120],[131,165,165]],'gift-tee-pine':[[32,55,40],[60,87,67],[102,133,96]],'gift-knit-gloves':[[73,46,65],[118,73,98],[188,126,141]],
 'gift-hoodie-olive':[[41,49,34],[78,94,64],[147,159,118]],'gift-hoodie-navy':[[27,31,45],[67,80,114],[121,139,179]],'gift-hoodie':[[37,35,42],[84,81,88],[163,78,92]],'insulated-jacket':[[36,60,72],[69,112,124],[228,212,164]],
 blackpants:[[51,52,64],[70,71,78],[101,102,108]],'snow-pants':[[39,52,73],[61,75,97],[115,127,147]],'riding-gloves':[[54,62,55],[63,67,87],[181,117,76]],'snowboard-boots':[[52,51,57],[129,115,172],[154,152,86]],'snowboard-bindings':[[25,37,45],[73,104,116],[181,200,205]],'all-mountain-snowboard':[[124,64,38],[206,148,63],[246,212,115]],splitboard:[[40,65,68],[69,111,112],[198,184,120]]
};
// Where the borrowed headgear art goes on each pose's head, in 80px frame units.
const headgearAt={indy:{helmet:[9,7],goggles:[6,11]},front180:{helmet:[5,-3],goggles:[5,0]},helicopter:{helmet:[3,0],goggles:[0,3]}};
const skin=[[206,151,107],[226,169,119],[236,188,139]],shorts=[[214,204,196],[255,246,230],[255,249,240]];
function extraSlot(pose,x,y,r,g,b){
 if(Math.max(r,g,b)<57)return null;
 const teal=g>r*1.22&&b>r*1.15,red=r>g*1.38&&r>b*1.15;
 const purple=b>g*1.18&&r>g*1.16;
 if(pose==='indy'){
  if(teal&&y>.69)return 'board';
  if(purple&&y>.63&&((x<.45||x>.70)))return 'boots';
  if(purple&&y>.65&&x>=.45&&x<=.70)return 'gloves';
  if(red&&y>.47&&y<.79)return 'pants';
  if((purple||teal||r>b*.9&&b>g*1.35)&&y>.27&&y<.69)return (x<.22&&y<.48)?'gloves':'jacket';
  return null;
 }
 const hi=y<.31;
 if(hi)return null;
 if(teal&&y>.65)return 'board';
 if(pose==='helicopter'&&y>.31&&y<.52&&(x<.25||x>.68)&&!teal)return 'gloves';
 if(pose==='front180'&&y>.30&&y<.50&&(x<.30||x>.62)&&!teal)return 'gloves';
 if(purple&&y>(pose==='front180'?.59:.66))return 'boots';
 if(y>.63&&y<.82&&red&&pose==='front180'&&x>.61)return 'bindings';
 if(red&&y>.48&&y<.83)return 'pants';
 if((purple||teal)&&y>.30&&y<.63)return 'jacket';
 return null;
}
function create(prefix,makeImage=src=>{const i=new Image();i.src=src;return i},makeCanvas=()=>document.createElement('canvas'),rearPrefix=null){
 const imgs={},cache=new Map(),rearHeads=rearPrefix?Object.fromEntries(['bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles','gift-cap','gift-beanie','gift-sunglasses'].map(k=>[k,makeImage(rearPrefix+'option-'+k+'.png')])):null;
 for(const pose of poses){imgs[pose]={};for(const key of [...slots.map(s=>'default-'+s),...opt.map(o=>'option-'+o)])imgs[pose][key]=makeImage(prefix+pose+'/'+key+'.png')}
 const ready=i=>i?.complete&&i.naturalWidth===80&&i.naturalHeight===80;
 function drawExtra(pose,eq,base,rear=false){
  if(!base||!(base.naturalWidth||base.width)||base.complete===false)return base;const target=selected(eq),off=root.SundanceBare?.missing(eq)||{},key=pose+'|'+(rear?'rear':'front')+'|'+(base.indySource||base.src||base.naturalWidth||base.width)+'|'+JSON.stringify(target)+'|'+Object.keys(off).join(',')+'|'+(root.SundanceRentals?.lookKey()||'');
  if(cache.has(key))return cache.get(key);
  try{const c=makeCanvas(),w=base.naturalWidth||base.width,h=base.naturalHeight||base.height;c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
   const im=g.getImageData(0,0,w,h),d=im.data;
   for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const n=i/4,x=(n%w)/w,y=Math.floor(n/w)/h,k=extraSlot(pose,x,y,d[i],d[i+1],d[i+2]);if(!k)continue;const r=off[k]&&!target[k]?.startsWith('gift-')?(k==='pants'&&y<.63?(root.SundanceBare?.shorts(eq)||shorts):skin):ramps[target[k]],l=.3*d[i]+.59*d[i+1]+.11*d[i+2];let colour=r?r[l<80?0:l<150?1:2]:[d[i],d[i+1],d[i+2]];if(target[k])colour=root.SundanceRentals?.tint(target[k].replace(/-/g,'_'),colour)||colour;d[i]=colour[0];d[i+1]=colour[1];d[i+2]=colour[2]}
   g.putImageData(im,0,0);
   let headgearReady=true;
   for(const k of ['helmet','goggles']){
    if(!target[k])continue;
    const useRear=rear&&pose==='helicopter'&&rearHeads;
    let art=useRear?rearHeads[target[k]]:imgs.back360['option-'+target[k]];
    if(!(useRear?art?.complete&&art.naturalWidth===112&&art.naturalHeight===120:ready(art))){headgearReady=false;continue}
    art=root.SundanceRentals?.paint(target[k].replace(/-/g,'_'),art)||art;
    if(useRear){const [sx,sy,sw,sh,dx,dy,dw,dh]=k==='helmet'?[47,3,32,17,27,4,29,16]:[51,18,25,3,30,18,23,3];g.drawImage(art,sx,sy,sw,sh,Math.round(dx*w/80),Math.round(dy*h/80),Math.round(dw*w/80),Math.round(dh*h/80))}
    else{const [x,y]=headgearAt[pose][k];g.drawImage(art,Math.round(x*w/80),Math.round(y*h/80),w,h)}
   }
   // Image decoding is asynchronous. Never cache the bare-head intermediate
   // frame; redraw as soon as all selected headgear layers have decoded.
   if(headgearReady)cache.set(key,c);return c;
  }catch{return base}
 }
 function draw(pose,eq,base,options={}){if(extraPoses.includes(pose))return drawExtra(pose,eq,base,!!options.rear);if(!imgs[pose])return base;const target=selected(eq),off=root.SundanceBare?.missing(eq)||{};if(!Object.values(target).some(Boolean)&&!Object.keys(off).length)return base;const key=pose+'|'+JSON.stringify(target)+'|'+Object.keys(off).join(',')+'|'+(root.SundanceRentals?.lookKey()||'');if(cache.has(key))return cache.get(key);
 const layers=slots.map(slot=>imgs[pose][target[slot]?'option-'+target[slot]:'default-'+slot]);if(!layers.every(ready))return base;try{const c=makeCanvas();c.width=80;c.height=80;const g=c.getContext('2d');g.imageSmoothingEnabled=false;layers.forEach((i,n)=>{const w=target[slots[n]],art=w&&root.SundanceRentals?.paint(w.replace(/-/g,'_'),i)||i;g.drawImage(off[slots[n]]&&!w?.startsWith('gift-')?root.SundanceBare.layer(art,slots[n],imgs[pose]['default-jacket'],makeCanvas,eq):art,0,0)});cache.set(key,c);return c}catch{return base}}
 return {draw};
}
const indyCache=new WeakMap();
function indyFrame(im,rear=false,makeCanvas=()=>document.createElement('canvas')){if(!im?.complete||!im.naturalWidth)return null;if(indyCache.has(im))return indyCache.get(im);try{const c=makeCanvas();c.width=c.height=80;c.indySource=rear?'indy-rear':'indy-front';const g=c.getContext('2d');g.imageSmoothingEnabled=false;const crop=rear?[212,206,772,846]:[256,244,824,735],scale=Math.min(70/crop[2],68/crop[3]),w=Math.round(crop[2]*scale),h=Math.round(crop[3]*scale);g.drawImage(im,...crop,Math.round((80-w)/2),72-h,w,h);indyCache.set(im,c);return c}catch{return null}}
const api={create,selected,slots,opt,poses,indyFrame};if(typeof module!=='undefined')module.exports=api;else root.SundanceSpinOutfit=api;
})(typeof window!=='undefined'?window:globalThis);
