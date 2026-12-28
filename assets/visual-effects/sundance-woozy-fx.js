/* Original Sundance visual effect candidate. Separate source and output canvases.
 * World-only render pass, before crisp HUD/menu/buttons. Caller owns active state,
 * game physics, save data, requestAnimationFrame and throttling/platform tuning.
 */
(function(root){
  'use strict';
  const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
  function render(source,target,now,options={}){
    if(!source||!target||source===target)throw new Error('Distinct source and target canvases required');
    const w=source.width,h=source.height;
    if(!w||!h)return;
    if(target.width!==w)target.width=w;if(target.height!==h)target.height=h;
    const a=source.getContext('2d'), b=target.getContext('2d');
    const strength=clamp(Number(options.strength??1)||0,0,1);
    b.save();b.setTransform(1,0,0,1,0,0);b.imageSmoothingEnabled=false;
    if(!strength){b.clearRect(0,0,w,h);b.drawImage(source,0,0);b.restore();return;}
    const reduced=options.reducedMotion ?? (root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false);
    const src=a.getImageData(0,0,w,h),dst=b.createImageData(w,h),s=src.data,d=dst.data;
    const p=reduced?0:now/2800*2*Math.PI, scale=w/320,alpha=(reduced?.06:.12)*strength;
    const dx=new Int16Array(h),offset=new Int16Array(h),dy=new Int16Array(w);
    for(let y=0;y<h;y++){dx[y]=reduced?0:Math.round(strength*scale*(5*Math.sin(y/(19*scale)+p)+2*Math.sin(y/(9*scale)-p*.8)+2*Math.sin(p)));offset[y]=reduced?0:Math.round(2*scale*strength*Math.sin(y/(22*scale)+p));}
    for(let x=0;x<w;x++)dy[x]=reduced?0:Math.round(2.5*scale*strength*Math.sin(x/(27*scale)-p*.7));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const sy=clamp(y+dy[x],0,h-1),r=clamp(x+dx[y]+offset[y]+(reduced?0:Math.round(scale*strength)),0,w-1),g=clamp(x+dx[y],0,w-1),bl=clamp(x+dx[y]-offset[y]-(reduced?0:Math.round(scale*strength)),0,w-1);
      const idx=(y*w+x)*4,base=sy*w, hue=(x*.035+y*.018)/scale+p*.65;
      d[idx]=s[(base+r)*4]*(1-alpha)+(127.5+127.5*Math.sin(hue))*alpha;
      d[idx+1]=s[(base+g)*4+1]*(1-alpha)+(127.5+127.5*Math.sin(hue+2.094))*alpha;
      d[idx+2]=s[(base+bl)*4+2]*(1-alpha)+(127.5+127.5*Math.sin(hue+4.189))*alpha;
      d[idx+3]=s[(base+g)*4+3];
    }
    b.putImageData(dst,0,0);b.restore();
  }
  const states=new WeakMap();
  function composite(ctx,now,active){
    const canvas=ctx?.canvas;
    if(!canvas||typeof document==='undefined'||!canvas.width)return;
    let state=states.get(canvas);
    if(!state){if(!active)return;const src=document.createElement('canvas'),dst=document.createElement('canvas');if(!src.getContext||!dst.getContext)return;state={src,dst,strength:0,at:now};states.set(canvas,state)}
    const dt=Math.min(250,Math.max(0,now-state.at));state.at=now;
    state.strength=clamp(state.strength+(active?1:-1)*dt/250,0,1);
    if(!state.strength)return;
    const {src,dst}=state;if(src.width!==canvas.width)src.width=canvas.width;if(src.height!==canvas.height)src.height=canvas.height;
    const x=src.getContext('2d');x.clearRect(0,0,src.width,src.height);x.drawImage(canvas,0,0);
    render(src,dst,now,{strength:state.strength});
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(dst,0,0);ctx.restore()
  }
  root.SundanceWoozyFX=Object.freeze({render,composite});
})(typeof globalThis!=='undefined'?globalThis:window);
