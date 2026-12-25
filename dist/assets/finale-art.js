/* Clean resizing for the ending. Plain nearest-neighbour shrinking drops whole rows and columns of the
   large character art, so: enlarge small art in whole steps first, then average down in halves. */
(function(){
const cache=new Map();
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function step(src,w,h,smooth){const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=smooth;if(smooth)x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return c}
function fit(im,height,key){
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih||im.complete===false)return null; // half-loaded art would be remembered as a blank
 const h=Math.max(1,Math.round(height)),id=(key||im.src)+'@'+h;if(cache.has(id))return cache.get(id);
 const w=Math.max(1,Math.round(iw*h/ih));if(ih<=128){const out=step(im,w,h,false);cache.set(id,out);return out}let c=im,cw=iw,ch=ih;
 const up=Math.ceil(h/ih);if(up>1){cw=iw*up;ch=ih*up;c=step(im,cw,ch,false)}
 while(ch>h*2){cw/=2;ch/=2;c=step(c,cw,ch,true)}
 const out=step(c,w,h,true);cache.set(id,out);return out;
}
// Screen art for the ending: every pixel is a whole number of phone pixels, so nothing blurs.
// Small sprites grow in whole steps; large drawings come down once and keep hard edges.
function crisp(im,scale,tall,flip,key){
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih||im.complete===false)return null;
 const id=(key||im.src)+'@crisp'+[scale,tall||0,flip?1:0];if(cache.has(id))return cache.get(id);
 const big=tall?fit(im,tall*scale,key):step(im,iw*scale,ih*scale,false),out=canvas(big.width,big.height),x=out.getContext('2d');x.imageSmoothingEnabled=false;
 if(flip){x.translate(big.width,0);x.scale(-1,1)}x.drawImage(big,0,0);
 try{const p=x.getImageData(0,0,out.width,out.height),d=p.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<128)d[i+3]=0;else d[i+3]=255;x.putImageData(p,0,0)}catch{}
 cache.set(id,out);return out;
}
globalThis.FinaleArt={fit,crisp,forget:start=>{for(const k of [...cache.keys()])if(k.startsWith(start))cache.delete(k)}};
})();
