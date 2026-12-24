(function(root){'use strict';
const slots=['body','jacket','pants','gloves','boots','bindings','board','helmet','goggles'];
const opt=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated-jacket','blackpants','snow-pants','riding-gloves','snowboard-boots','snowboard-bindings','all-mountain-snowboard','splitboard','bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles'];
const poses=['back360','spin2160'];
function selected(e={}){return {jacket:['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated-jacket':null),pants:e.snow_pants?'snow-pants':e.blackpants?'blackpants':null,gloves:e.riding_gloves?'riding-gloves':null,boots:e.snowboard_boots?'snowboard-boots':null,bindings:e.snowboard_bindings?'snowboard-bindings':null,board:e.splitboard?'splitboard':e.all_mountain_snowboard?'all-mountain-snowboard':null,helmet:e.ski_helmet?'ski-helmet':e.helmet?'bike-helmet':null,goggles:e.ski_goggles?'ski-goggles':e.goggles?'fog-machines-goggles':null}}
// The two later approved poses are single transparent PNGs. Reuse their
// silhouettes and the existing headgear art; recolour clothing/board masks
// at render time so these moves don't reset Blake to a default outfit.
const extraPoses=['front180','helicopter'];
const ramps={
 'gift-hoodie-olive':[[41,49,34],[78,94,64],[147,159,118]],'gift-hoodie-navy':[[27,31,45],[67,80,114],[121,139,179]],'gift-hoodie':[[37,35,42],[84,81,88],[163,78,92]],'insulated-jacket':[[36,60,72],[69,112,124],[228,212,164]],
 blackpants:[[51,52,64],[70,71,78],[101,102,108]],'snow-pants':[[39,52,73],[61,75,97],[115,127,147]],'riding-gloves':[[54,62,55],[63,67,87],[181,117,76]],'snowboard-boots':[[52,51,57],[129,115,172],[154,152,86]],'snowboard-bindings':[[25,37,45],[73,104,116],[181,200,205]],'all-mountain-snowboard':[[124,64,38],[206,148,63],[246,212,115]],splitboard:[[40,65,68],[69,111,112],[198,184,120]]
};
const skin=[[206,151,107],[226,169,119],[236,188,139]],shorts=[[214,204,196],[255,246,230],[255,249,240]];
function extraSlot(pose,x,y,r,g,b){
 if(Math.max(r,g,b)<57)return null;
 const teal=g>r*1.22&&b>r*1.15,red=r>g*1.38&&r>b*1.15;
 const purple=b>g*1.18&&r>g*1.16;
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
function create(prefix,makeImage=src=>{const i=new Image();i.src=src;return i},makeCanvas=()=>document.createElement('canvas')){
 const imgs={},cache=new Map();
 for(const pose of poses){imgs[pose]={};for(const key of [...slots.map(s=>'default-'+s),...opt.map(o=>'option-'+o)])imgs[pose][key]=makeImage(prefix+pose+'/'+key+'.png')}
 const ready=i=>i?.complete&&i.naturalWidth===80&&i.naturalHeight===80;
 function drawExtra(pose,eq,base){
  if(!base||!(base.naturalWidth||base.width)||base.complete===false)return base;const target=selected(eq),off=root.SundanceBare?.missing(eq)||{},key=pose+'|'+(base.src||base.naturalWidth||base.width)+'|'+JSON.stringify(target)+'|'+Object.keys(off).join(',')+'|'+(root.SundanceRentals?.lookKey()||'');
  if(cache.has(key))return cache.get(key);
  try{const c=makeCanvas(),w=base.naturalWidth||base.width,h=base.naturalHeight||base.height;c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
   const im=g.getImageData(0,0,w,h),d=im.data;
   for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const n=i/4,x=(n%w)/w,y=Math.floor(n/w)/h,k=extraSlot(pose,x,y,d[i],d[i+1],d[i+2]);if(!k)continue;const r=off[k]?(k==='pants'&&y<.63?shorts:skin):ramps[target[k]],l=.3*d[i]+.59*d[i+1]+.11*d[i+2];let colour=r?r[l<80?0:l<150?1:2]:[d[i],d[i+1],d[i+2]];if(target[k])colour=root.SundanceRentals?.tint(target[k].replace(/-/g,'_'),colour)||colour;d[i]=colour[0];d[i+1]=colour[1];d[i+2]=colour[2]}
   g.putImageData(im,0,0);
   for(const k of ['helmet','goggles']){if(!target[k])continue;let art=imgs.back360['option-'+target[k]];if(!ready(art))continue;art=root.SundanceRentals?.paint(target[k].replace(/-/g,'_'),art)||art;const x=pose==='helicopter'?w*.04:0;g.drawImage(art,Math.round(x),Math.round(h*.07),w,h)}
   cache.set(key,c);return c;
  }catch{return base}
 }
 function draw(pose,eq,base){if(extraPoses.includes(pose))return drawExtra(pose,eq,base);if(!imgs[pose])return base;const target=selected(eq),off=root.SundanceBare?.missing(eq)||{};if(!Object.values(target).some(Boolean)&&!Object.keys(off).length)return base;const key=pose+'|'+JSON.stringify(target)+'|'+Object.keys(off).join(',')+'|'+(root.SundanceRentals?.lookKey()||'');if(cache.has(key))return cache.get(key);
 const layers=slots.map(slot=>imgs[pose][target[slot]?'option-'+target[slot]:'default-'+slot]);if(!layers.every(ready))return base;try{const c=makeCanvas();c.width=80;c.height=80;const g=c.getContext('2d');g.imageSmoothingEnabled=false;layers.forEach((i,n)=>{const w=target[slots[n]],art=w&&root.SundanceRentals?.paint(w.replace(/-/g,'_'),i)||i;g.drawImage(off[slots[n]]?root.SundanceBare.layer(art,slots[n],imgs[pose]['default-jacket'],makeCanvas):art,0,0)});cache.set(key,c);return c}catch{return base}}
 return {draw};
}
const api={create,selected,slots,opt,poses};if(typeof module!=='undefined')module.exports=api;else root.SundanceSpinOutfit=api;
})(typeof window!=='undefined'?window:globalThis);
