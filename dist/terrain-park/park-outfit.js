(function(root){'use strict';
const KEY='sundance-v10-equipment';
const SLOTS=['body','board','poles','jacket','pants','boots','bindings','gloves','helmet','goggles'];
const CATALOG={jacket:['jacket','insulated_jacket'],pants:['pants','blackpants','snow_pants'],gloves:['gloves','riding_gloves'],boots:['boots','snowboard_boots','loanerboots','ski_boots'],board:['board','all_mountain_snowboard','splitboard','skis','shop_skis'],bindings:['bindings','snowboard_bindings'],helmet:['helmet','ski_helmet'],goggles:['goggles','ski_goggles'],poles:['ski_poles']};
const SKI_ONLY=new Set(['loanerboots','ski_boots','skis','shop_skis','ski_poles']);
const DEFAULTS={jacket:'jacket',pants:'pants',gloves:'gloves',boots:'boots',board:'board',bindings:'bindings',helmet:null,goggles:null,poles:null};
function sanitize(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const out={};for(const ids of Object.values(CATALOG))for(const id of ids)out[id]=raw[id]===true;return out}
function readEquipment(storage){try{const raw=storage?.getItem(KEY);return raw===null||raw===undefined?null:sanitize(JSON.parse(raw))}catch{return null}}
function selected(snapshot,pose){const result={};if(snapshot===null)return {...DEFAULTS,...pose?.defaults};for(const [slot,ids] of Object.entries(CATALOG)){const active=ids.filter(id=>snapshot[id]);result[slot]=active.length?active[active.length-1]:null}return result}
function coverage(manifest,poses=Object.keys(manifest.poses||{})){let missing=[];for(const name of poses){const p=manifest.poses?.[name];if(!p||!p.baselineExact){missing.push(name+': default reconstruction not verified');continue}const defaults={...DEFAULTS,...p.defaults};for(const [slot,ids] of Object.entries(CATALOG)){for(const id of ids)if(!SKI_ONLY.has(id)&&id!==defaults[slot]&&!p.options?.[id])missing.push(name+': '+id);if(defaults[slot]&&!p.bare?.[slot])missing.push(name+': no '+slot+' layer')} }return missing}
function createCompositor(manifest,{loadImage,canvasFactory,onGap=()=>{}}){const images=new Map(),renders=new Map(),urls=new Map(),reported=new Set();let snapshot=null;
 function gap(key){if(!reported.has(key)){reported.add(key);onGap(key)}}
 function image(path){if(!path)return null;if(!images.has(path)){let rec={state:'loading',im:null};images.set(path,rec);const im=loadImage(path,()=>{rec.state='ready';renders.clear();urls.clear()},()=>{rec.state='error';renders.clear();urls.clear()});rec.im=im;if(im?.complete&&im.naturalWidth)rec.state='ready';}return images.get(path)}
 function setEquipment(input){snapshot=sanitize(input);renders.clear();urls.clear();}
 function ready(rec,p){return rec?.state==='ready'&&rec.im?.naturalWidth===p.size[0]&&rec.im?.naturalHeight===p.size[1]}
 function draw(pose,fallback){const p=manifest.poses?.[pose];if(!p)return fallback;const target=selected(snapshot,p),def={...DEFAULTS,...p.defaults};if(Object.keys(def).every(k=>target[k]===def[k]))return fallback;
  if(!p.baselineExact){gap(pose+': baseline unverified');return fallback;}let cacheKey=pose+'|'+JSON.stringify(target);if(renders.has(cacheKey))return renders.get(cacheKey);
  const entries=[];for(const slot of (p.order||SLOTS)){const baseline=p.layers?.[slot]||null;let base=image(baseline);if(baseline&&!ready(base,p)){if(base?.state==='error'||base?.state==='ready')gap(pose+': invalid baseline '+slot);return fallback;}let chosen=baseline, wanted=target[slot];if(slot!=='body'&&wanted!==def[slot]){const option=wanted?p.options?.[wanted]:p.bare?.[slot];if(option){const rec=image(option);if(ready(rec,p))chosen=option;else if(rec?.state!=='loading')gap(pose+': invalid '+(wanted||'bare '+slot));}else gap(pose+': missing '+(wanted||'bare '+slot));}if(chosen)entries.push(image(chosen).im)}
  const c=canvasFactory();c.width=p.size[0];c.height=p.size[1];const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;for(const im of entries)ctx.drawImage(im,0,0);renders.set(cacheKey,c);return c;}
 function preview(pose,fallback){const im=draw(pose,fallback);if(im===fallback)return fallback?.src||'';if(!urls.has(im))urls.set(im,im.toDataURL('image/png'));return urls.get(im)}
 return {setEquipment,draw,preview,coverage:()=>coverage(manifest),snapshot:()=>snapshot};}
const api={KEY,SLOTS,CATALOG,SKI_ONLY,DEFAULTS,sanitize,readEquipment,selected,coverage,createCompositor};if(typeof module!=='undefined')module.exports=api;else root.ParkOutfit=api;
})(typeof window!=='undefined'?window:globalThis);
