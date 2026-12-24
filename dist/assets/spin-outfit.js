(function(root){'use strict';
const slots=['body','jacket','pants','gloves','boots','bindings','board','helmet','goggles'];
const opt=['gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','insulated-jacket','blackpants','snow-pants','riding-gloves','snowboard-boots','snowboard-bindings','all-mountain-snowboard','splitboard','bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles'];
const poses=['back360','spin2160'];
function selected(e={}){return {jacket:['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated-jacket':null),pants:e.snow_pants?'snow-pants':e.blackpants?'blackpants':null,gloves:e.riding_gloves?'riding-gloves':null,boots:e.snowboard_boots?'snowboard-boots':null,bindings:e.snowboard_bindings?'snowboard-bindings':null,board:e.splitboard?'splitboard':e.all_mountain_snowboard?'all-mountain-snowboard':null,helmet:e.ski_helmet?'ski-helmet':e.helmet?'bike-helmet':null,goggles:e.ski_goggles?'ski-goggles':e.goggles?'fog-machines-goggles':null}}
function create(prefix,makeImage=src=>{const i=new Image();i.src=src;return i},makeCanvas=()=>document.createElement('canvas')){
 const imgs={},cache=new Map();
 for(const pose of poses){imgs[pose]={};for(const key of [...slots.map(s=>'default-'+s),...opt.map(o=>'option-'+o)])imgs[pose][key]=makeImage(prefix+pose+'/'+key+'.png')}
 const ready=i=>i?.complete&&i.naturalWidth===80&&i.naturalHeight===80;
 function draw(pose,eq,base){if(!imgs[pose])return base;const target=selected(eq),off=root.SundanceBare?.missing(eq)||{};if(!Object.values(target).some(Boolean)&&!Object.keys(off).length)return base;const key=pose+'|'+JSON.stringify(target)+'|'+Object.keys(off).join(',')+'|'+(root.SundanceRentals?.lookKey()||'');if(cache.has(key))return cache.get(key);
 const layers=slots.map(slot=>imgs[pose][target[slot]?'option-'+target[slot]:'default-'+slot]);if(!layers.every(ready))return base;try{const c=makeCanvas();c.width=80;c.height=80;const g=c.getContext('2d');g.imageSmoothingEnabled=false;layers.forEach((i,n)=>{const w=target[slots[n]],art=w&&root.SundanceRentals?.paint(w.replace(/-/g,'_'),i)||i;g.drawImage(off[slots[n]]?root.SundanceBare.layer(art,slots[n],imgs[pose]['default-jacket'],makeCanvas):art,0,0)});cache.set(key,c);return c}catch{return base}}
 return {draw};
}
const api={create,selected,slots,opt,poses};if(typeof module!=='undefined')module.exports=api;else root.SundanceSpinOutfit=api;
})(typeof window!=='undefined'?window:globalThis);
