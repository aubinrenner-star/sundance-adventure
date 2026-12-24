/* Unequipped clothing for the pre-drawn riding art. The art only ships dressed, so a
 * missing jacket, pants, gloves or boots is painted as skin (and the starter white
 * shorts) in the same pixels. Outlines and every equipped layer are untouched. */
(function(root){'use strict';
const GROUPS={jacket:['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'],pants:['pants','blackpants','snow_pants'],gloves:['gloves','riding_gloves'],boots:['boots','snowboard_boots','ski_boots','loanerboots']};
// Exact colours of the default items in the flat riding frames.
const COLORS={jacket:['136,75,170','223,108,187','94,191,193','156,106,194','97,58,132','205,114,202','241,161,217'],pants:['212,46,43','231,60,56','145,31,29','183,61,80','199,80,98','125,41,56'],gloves:['54,78,98','104,131,147'],boots:['60,52,89','137,115,172','224,216,184']};
// Sampled from the base character.
const SKIN=[[206,151,107],[226,169,119],[236,188,139]],SHORTS=[[214,204,196],[255,246,230],[255,249,240]];
function underwear(eq){return eq?.['gift-panties']?'gift-panties':eq?.['gift-boxers']?'gift-boxers':''}
function shorts(eq){const id=typeof eq==='string'?eq:underwear(eq);return id==='gift-panties'?[[103,31,54],[158,45,76],[211,78,109]]:id==='gift-boxers'?[[26,38,65],[44,67,111],[78,103,154]]:SHORTS}
function missing(eq){const out={};if(!eq)return out;for(const[slot,ids]of Object.entries(GROUPS))if(!ids.some(id=>eq[id]))out[slot]=true;if(out.pants&&underwear(eq))out[underwear(eq)]=true;return out}
const any=m=>Object.keys(m).length>0;
function tone(ramp,r,g,b){const l=.3*r+.59*g+.11*b;return ramp[l<80?0:l<150?1:2]}
function nearer(mask,w,h,x,y,d){for(let j=Math.max(0,y-d);j<=Math.min(h-1,y+d);j++)for(let i=Math.max(0,x-d);i<=Math.min(w-1,x+d);i++)if(mask[j*w+i]&&(i-x)*(i-x)+(j-y)*(j-y)<=d*d)return true;return false}
const waist=w=>Math.round(w*.08);
function paint(p,i,c){p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2]}
// Recolour a flat frame in place. data is RGBA, w by h.
function flat(data,w,h,off){
 const slotOf={};for(const[slot,list]of Object.entries(COLORS))for(const c of list)slotOf[c]=slot;
 const kind=new Array(w*h),torso=new Uint8Array(w*h);
 for(let n=0,i=0;n<w*h;n++,i+=4){if(!data[i+3])continue;kind[n]=slotOf[data[i]+','+data[i+1]+','+data[i+2]];if(kind[n]==='jacket')torso[n]=1}
 for(let n=0,i=0;n<w*h;n++,i+=4){const k=kind[n];if(!k||!off[k])continue;
  const ramp=k==='pants'&&nearer(torso,w,h,n%w,n/w|0,waist(w))?shorts(off['gift-panties']?'gift-panties':off['gift-boxers']?'gift-boxers':''):SKIN;paint(data,i,tone(ramp,data[i],data[i+1],data[i+2]))}
 return data
}
const cache=new WeakMap();
// Bare version of one clothing layer. jacket is the default jacket layer, used to find the waist.
function layer(image,slot,jacket,makeCanvas,eq){
 const uid=slot==='pants'?underwear(eq):'',cacheSlot=slot+uid;
 let by=cache.get(image);if(!by)cache.set(image,by={});if(by[cacheSlot])return by[cacheSlot];
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,c=makeCanvas();c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 let torso=null;if(slot==='pants'&&jacket){g.drawImage(jacket,0,0);const d=g.getImageData(0,0,w,h).data;torso=new Uint8Array(w*h);for(let n=0;n<w*h;n++)torso[n]=d[n*4+3]>127?1:0;g.clearRect(0,0,w,h)}
 g.drawImage(image,0,0);const data=g.getImageData(0,0,w,h),p=data.data;
 for(let n=0,i=0;n<w*h;n++,i+=4){if(!p[i+3]||.3*p[i]+.59*p[i+1]+.11*p[i+2]<42)continue;
  const ramp=torso&&nearer(torso,w,h,n%w,n/w|0,waist(w))?shorts(uid):SKIN;paint(p,i,tone(ramp,p[i],p[i+1],p[i+2]))}
 g.putImageData(data,0,0);by[cacheSlot]=c;return c
}
const api={GROUPS,COLORS,SKIN,SHORTS,shorts,underwear,missing,any,flat,layer};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SundanceBare=api;
})(typeof window!=='undefined'?window:globalThis);
