/* Blake's three ski tricks, taught by Jerry. Shared by the main game, downhill,
 * terrain park and pipeline. Board tricks and board slots are never touched. */
(function(root){
'use strict';
const LIST=Object.freeze([
 {id:'spreadeagle',name:'Spread Eagle',points:55,window:1.8,land:520,desc:'Arms and skis out wide.'},
 {id:'mutegrab',name:'Mute Grab',points:75,window:1.5,land:440,desc:'Reach across and grab a ski.'},
 {id:'ski360',name:'Ski 360',points:100,window:1.3,land:340,desc:'One full spin.'}
].map(Object.freeze));
const dir='assets/characters/ski-clinic/';
const ART=Object.freeze({jerry:dir+'jerry-standing.png',jerrySki:dir+'jerry-ski.png',atlas:dir+'ski-trick-atlas.png',headGear:dir+'park-head-gear.png',...Object.fromEntries(['rear-ski-glide','rear-ski-spread-eagle','rear-ski-mute-grab','rear-ski360-right','rear-ski360-front','rear-ski360-left'].map(n=>[n,dir+n+'.png']))});
const ATLAS={"jerry":{"front-spread":[0,0,80,72],"front-mute":[80,0,80,72],"rear-neutral":[160,0,80,72],"right":[240,0,80,72],"front-neutral":[320,0,80,72],"left":[400,0,80,72],"rear-crouch":[480,0,80,72],"rear-spread":[560,0,80,72],"rear-mute":[640,0,80,72]},"blake":{"front-spread":[0,72,80,72],"front-mute":[80,72,80,72],"rear-neutral":[160,72,80,72],"right":[240,72,80,72],"front-neutral":[320,72,80,72],"left":[400,72,80,72],"rear-crouch":[480,72,80,72],"rear-spread":[560,72,80,72],"rear-mute":[640,72,80,72]}};
const ANIM={"spreadEagle":{"front":["front-neutral","front-spread","front-neutral"],"rear":["rear-crouch","rear-spread","rear-crouch","rear-neutral"]},"muteGrab":{"front":["front-neutral","front-mute","front-neutral"],"rear":["rear-crouch","rear-mute","rear-crouch","rear-neutral"]},"ski360":{"front":["front-neutral","left","rear-neutral","right","front-neutral"],"rear":["rear-neutral","right","front-neutral","left","rear-neutral"],"durationMs":600,"frameMs":[80,130,130,130,130]},"durationMs":960,"note":"Frames hold at apex, movement uses the same jump arc for front clinic and rear Terrain Park. The atlas is native physical 2x. Outfit layer integration is separate."};
const HEAD_GEAR={"ski-helmet":{"s":[0,0,29,18],"n":[32,0,29,18],"e":[64,0,26,18],"w":[96,0,26,18]},"bike-helmet":{"s":[0,20,29,14],"n":[32,20,29,14],"e":[64,20,26,14],"w":[96,20,26,14]},"ski-goggles":{"s":[0,40,24,7],"n":[32,40,22,2],"e":[64,40,22,7],"w":[96,40,22,7]},"fog-machines-goggles":{"s":[0,60,24,7],"n":[32,60,22,2],"e":[64,60,22,7],"w":[96,60,22,7]}};
const HEAD_ANCHORS={"rear-ski-glide":[58,14,86,37,"e"],"rear-ski-mute-grab":[60,18,88,46,"e"],"rear-ski-spread-eagle":[49,14,76,40,"n"],"rear-ski360-front":[42,15,71,41,"s"],"rear-ski360-left":[25,18,55,45,"w"],"rear-ski360-right":[59,21,89,46,"e"]};
const PARK={"spreadEagle":["rear-ski-glide","rear-ski-spread-eagle","rear-ski-glide"],"muteGrab":["rear-ski-glide","rear-ski-mute-grab","rear-ski-glide"],"ski360":["rear-ski-glide","rear-ski360-right","rear-ski360-front","rear-ski360-left","rear-ski-glide"]};
const get=id=>LIST.find(t=>t.id===id)||null;
const is=id=>!!get(id);
const known=learned=>LIST.filter(t=>Array.isArray(learned)&&learned.includes(t.id));
const cache={};
function art(key){
 if(!ART[key]||typeof Image==='undefined')return null;
 if(!cache[key]){const im=new Image();im.src=(root.SKI_ART_BASE||'')+ART[key];cache[key]=im}
 return cache[key].complete&&cache[key].naturalWidth?cache[key]:null;
}
for(const key of Object.keys(ART))art(key);
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
const name=id=>({spreadeagle:'spreadEagle',mutegrab:'muteGrab',ski360:'ski360'})[id];
function poseFor(id,progress,view='front'){
 const k=name(id);if(!k)return null;
 const seq=view==='park'?PARK[k]:ANIM[k][view==='rear'?'rear':'front'];
 const p=clamp(progress);
 // Spin completes in the approved five frames (80/130/130/130/130 ms).
 if(id==='ski360'){let elapsed=p*600;const bounds=[80,210,340,470,600];let i=bounds.findIndex(b=>elapsed<b);return seq[i<0?4:i]}
 if(seq.length===4)return seq[p<.14?0:p<.76?1:p<.90?2:3];
 return seq[p<.15?0:p<.85?1:2];
}
// Color adaptations retain the approved chunky pose and the chosen major garment palettes.
const PALETTES={blackpants:[70,71,78],snow_pants:[61,75,97],insulated_jacket:[49,92,104],'gift-hoodie':[58,57,63],'gift-hoodie-navy':[41,46,63],'gift-hoodie-olive':[63,74,52]};
const tinted=new Map();
function fitted(source,rect,key,eq){
 if(!eq||typeof document==='undefined')return null;
 const top=['insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].find(k=>eq[k]),bottom=['blackpants','snow_pants'].find(k=>eq[k]);
 if(!top&&!bottom)return null;
 const sig=key+'|'+top+'|'+bottom;if(tinted.has(sig))return tinted.get(sig);
 try{const c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,...rect,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i+3]<128)continue;const r=p[i],v=p[i+1],b=p[i+2],hi=Math.max(r,v,b),lo=Math.min(r,v,b);if(hi-lo<25||hi<65)continue;let color=null;
   if(bottom&&r>v*1.6&&r>b*1.32&&v<b*1.35+12)color=PALETTES[bottom];
   else if(top&&((r>v*1.2&&b>v*1.1)||(v>r*1.2&&b>r*1.2&&v>b*.8&&b>v*.65)))color=PALETTES[top];
   if(color){const lum=.30*r+.59*v+.11*b,scale=Math.max(.45,Math.min(1.55,lum/100));for(let j=0;j<3;j++)p[i+j]=Math.min(255,Math.round(color[j]*scale))}
  }
  g.putImageData(d,0,0);if(tinted.size>80)tinted.clear();tinted.set(sig,c);return c;
 }catch{return null}
}
// Headgear is layered from Blake's actual equipped wardrobe art rather than baked into the park base.
function drawParkHeadgear(g,pose,eq,xx,yy,scale){
 const a=HEAD_ANCHORS[pose],im=art('headGear');if(!a||!im||!eq)return;
 const [x0,y0,x1,y1,dir]=a,center=(x0+x1)/2,helmet=eq.ski_helmet?'ski-helmet':eq.helmet?'bike-helmet':null,goggle=eq.ski_goggles?'ski-goggles':eq.goggles?'fog-machines-goggles':null;
 for(const [key,dy,mul] of [[helmet,-3,1.12],[goggle,Math.max(12,(y1-y0)*.60),.93]]){if(!key)continue;const r=HEAD_GEAR[key][dir],w=(x1-x0)*mul,h=w*r[3]/r[2];
  g.drawImage(im,...r,Math.round(xx+(center-w/2)*scale),Math.round(yy+(y0+dy)*scale),Math.round(w*scale),Math.round(h*scale))}
}
// Stable anchor for native 2x clinic atlas and separately approved rear park poses.
function drawPose(g,pose,x,y,w,{actor='blake',view='front',eq}={}){
 const park=view==='park',source=art(park?pose:'atlas'),rect=park?[0,0,112,120]:ATLAS[actor]?.[pose];
 if(!source||!rect)return false;
 const scale=park?w/112:w/64,ax=park?56:40,ay=park?110:68,tw=Math.round(rect[2]*scale),th=Math.round(rect[3]*scale);
 g.imageSmoothingEnabled=false;
 const fit=actor==='blake'?fitted(source,rect,view+'|'+pose,eq):null;
 const xx=Math.round(x-ax*scale),yy=Math.round(y-ay*scale);
 if(fit)g.drawImage(fit,xx,yy,tw,th);else g.drawImage(source,...rect,xx,yy,tw,th);
 if(park&&actor==='blake')drawParkHeadgear(g,pose,eq,xx,yy,scale);
 return true;
}
function draw(g,id,img,x,y,w,progress=0,options={}){
 if(!get(id))return false;
 const view=options.view||'front',pose=poseFor(id,progress,view);
 if(drawPose(g,pose,x,y,w,options))return true;
 // While approved assets load, keep the real equipped skier, never a distorted snowboard pose.
 if(!img)return false;
 g.imageSmoothingEnabled=false;g.drawImage(img,Math.round(x-w/2),Math.round(y-w*57/64),w,w);return true;
}
function tag(g,text,x,y){
 if(!g.fillText)return;
 g.save();g.font='8px Snow, monospace';g.textAlign='center';g.textBaseline='bottom';g.lineWidth=3;g.strokeStyle='#fffdf1';g.fillStyle='#24384d';
 g.strokeText?.(text,Math.round(x),Math.round(y));g.fillText(text,Math.round(x),Math.round(y));g.restore();
}
/* The dressed skier as PNGs, for the minigames that do not load the atlas. */
function frames(eq){
 const out={};
 const S=typeof SundanceSprites!=='undefined'?SundanceSprites:root.SundanceSprites;
 if(!S||typeof document==='undefined')return out;
 for(const motion of ['glide','brake','turn-left','turn-right']){
  try{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(S.blake(g,'ski-'+motion,eq,32,57,64))out[motion]=c.toDataURL()}catch{}
 }
 return out;
}
function load(sent){
 const out={};
 for(const [k,src] of Object.entries(sent||{}))if(typeof src==='string'&&src.startsWith('data:image/png')){const im=new Image();im.src=src;out[k]=im}
 return out;
}
const api=Object.freeze({LIST,ART,get,is,known,art,draw,drawPose,poseFor,tag,frames,load});
root.SundanceSkiTricks=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
