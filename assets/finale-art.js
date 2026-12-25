/* Clean resizing for the ending. Plain nearest-neighbour shrinking drops whole rows and columns of the
   large character art, so: enlarge small art in whole steps first, then average down in halves. */
(function(){
const cache=new Map();
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function step(src,w,h,smooth){const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=smooth;if(smooth)x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return c}
function fit(im,height,key){
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih)return null;
 const h=Math.max(1,Math.round(height)),id=(key||im.src)+'@'+h;if(cache.has(id))return cache.get(id);
 const w=Math.max(1,Math.round(iw*h/ih));if(ih<=128){const out=step(im,w,h,false);cache.set(id,out);return out}let c=im,cw=iw,ch=ih;
 const up=Math.ceil(h/ih);if(up>1){cw=iw*up;ch=ih*up;c=step(im,cw,ch,false)}
 while(ch>h*2){cw/=2;ch/=2;c=step(c,cw,ch,true)}
 const out=step(c,w,h,true);cache.set(id,out);return out;
}
globalThis.FinaleArt={fit,forget:start=>{for(const k of [...cache.keys()])if(k.startsWith(start))cache.delete(k)}};
})();
