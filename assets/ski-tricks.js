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
const PARK_POSES=['rear-ski-glide','rear-ski-spread-eagle','rear-ski-mute-grab','rear-ski360-right','rear-ski360-front','rear-ski360-left'];
const PARK_CASUAL=['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-long-sleeve','gift-tee-teal','gift-tee-pine'];
const PARK_BARE=['shirtless','boxers','panties','white','shirtless-boxers','shirtless-panties','shirtless-white'];
const ART=Object.freeze({...Object.fromEntries(PARK_POSES.flatMap(p=>PARK_BARE.map(id=>['bare-'+p+'-'+id,dir+'bare-'+p+'-'+id+'.png']))),...Object.fromEntries(PARK_POSES.flatMap(p=>PARK_CASUAL.map(id=>['apparel-'+p+'-'+id,dir+'apparel-'+p+'-'+id+'.png']))),jerry:dir+'jerry-standing.png',jerrySki:dir+'jerry-ski.png',atlas:dir+'ski-trick-atlas.png',jerryAtlas:dir+'jerry-trick-atlas.png',headGear:dir+'park-head-gear.png',...Object.fromEntries(['rear-ski-glide','rear-ski-spread-eagle','rear-ski-mute-grab','rear-ski360-right','rear-ski360-front','rear-ski360-left'].map(n=>[n,dir+n+'.png']))});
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
const tinted=new Map(),garmentMasks=new Map();
// Native park cels have approved replacement layers for the actual garment footprint.
// Restrict tinting to that footprint; cyan skis, purple boots/gloves and reddish hair
// must not change just because the player selected a different jacket or pants.
function parkGarmentMask(pose,variant){
 const key=pose+'|'+variant;if(garmentMasks.has(key))return garmentMasks.get(key);
 const im=art('bare-'+pose+'-'+variant);if(!im)return null;
 const c=document.createElement('canvas');c.width=112;c.height=120;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.drawImage(im,0,0);const mask=g.getImageData(0,0,112,120).data;garmentMasks.set(key,mask);return mask;
}
function fitted(source,rect,key,eq){
 if(!eq||typeof document==='undefined')return null;
 const top=['insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].find(k=>eq[k]),bottom=['blackpants','snow_pants'].find(k=>eq[k]);
 if(!top&&!bottom)return null;
 const sig=key+'|'+top+'|'+bottom;if(tinted.has(sig))return tinted.get(sig);
 const park=key.startsWith('park|'),pose=park?key.slice(5):null;
 try{const topMask=park&&top?parkGarmentMask(pose,'shirtless'):null,bottomMask=park&&bottom?parkGarmentMask(pose,'boxers'):null;
  if(park&&(top&&!topMask||bottom&&!bottomMask))return null;
 const c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,...rect,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i+3]<128)continue;const r=p[i],v=p[i+1],b=p[i+2],hi=Math.max(r,v,b),lo=Math.min(r,v,b);if(hi-lo<25||hi<65)continue;let color=null;
   if(bottom&&(!park||bottomMask[i+3]>127)&&r>v*1.6&&r>b*1.32&&v<b*1.35+12)color=PALETTES[bottom];
   else if(top&&(!park||topMask[i+3]>127)&&((r>v*1.2&&b>v*1.1)||(v>r*1.2&&b>r*1.2&&v>b*.8&&b>v*.65)))color=PALETTES[top];
   if(color){const lum=.30*r+.59*v+.11*b,scale=Math.max(.45,Math.min(1.55,lum/100));for(let j=0;j<3;j++)p[i+j]=Math.min(255,Math.round(color[j]*scale))}
  }
  g.putImageData(d,0,0);if(tinted.size>80)tinted.clear();tinted.set(sig,c);return c;
 }catch{return null}
}
// Headgear is layered from Blake's actual equipped wardrobe art rather than baked into the park base.
const flightAtlas=typeof Image==='undefined'?null:new Image();if(flightAtlas)flightAtlas.src=(root.SKI_ART_BASE||'')+'assets/characters/layers-crew-v27/blackhawk-flight-helmet.png';
function drawParkHeadgear(g,pose,eq,xx,yy,scale){
 const a=HEAD_ANCHORS[pose],im=art('headGear');if(!a||!im||!eq)return;
 if(eq['blackhawk-flight-helmet']){const [x0,y0,x1,y1,dir]=a;const flight=flightAtlas;if(!flight?.complete||!flight.naturalWidth)return;const rect={s:[18,1,29,24],n:[210,1,29,24],e:[83,65,26,24],w:[275,65,26,24]}[dir];if(rect){const w=(x1-x0)*1.12,h=w*rect[3]/rect[2];g.drawImage(flight,...rect,Math.round(xx+((x0+x1-w)/2)*scale),Math.round(yy+(y0-3)*scale),Math.round(w*scale),Math.round(h*scale))}return}
 const [x0,y0,x1,y1,dir]=a,center=(x0+x1)/2,helmet=eq.ski_helmet?'ski-helmet':eq.helmet?'bike-helmet':null,goggle=eq.ski_goggles?'ski-goggles':eq.goggles?'fog-machines-goggles':null;
 for(const [key,dy,mul] of [[helmet,-3,1.12],[goggle,Math.max(12,(y1-y0)*.60),.93]]){if(!key)continue;const r=HEAD_GEAR[key][dir],w=(x1-x0)*mul,h=w*r[3]/r[2];
  g.drawImage(im,...r,Math.round(xx+(center-w/2)*scale),Math.round(yy+(y0+dy)*scale),Math.round(w*scale),Math.round(h*scale))}
}
/* Blake's trick poses are built from his own layered riding sprite, so face, outfit, size and pixel
 * grid never change between riding and a trick. Cells are 96x84 with the skis' base at (48,75). */
const CELL=Object.freeze({w:96,h:84,x:48,y:75});
const dressed=new Map();
function dressedPose(pose,eq){
 const S=typeof SundanceSprites!=='undefined'?SundanceSprites:root.SundanceSprites;
 if(!eq||!S?.composite||!S.ski||typeof document==='undefined')return null;
 const base=S.composite('ski-glide',eq);if(!base)return null;
 const sig=pose+'|'+S.visible('ski-glide',eq).join(',')+'|'+(eq['gift-panties']?'gift-panties':eq['gift-boxers']?'gift-boxers':'')+'|'+(root.SundanceRentals?.lookKey?.()||'');if(dressed.has(sig))return dressed.get(sig);
 const c=document.createElement('canvas');c.width=CELL.w;c.height=CELL.h;const g=c.getContext('2d');if(!g?.getImageData)return null;g.imageSmoothingEnabled=false;
 const view={'front-neutral':'d',left:'l',right:'r','rear-neutral':'u'}[pose];
 try{
  if(view){if(!S.ski(g,eq,CELL.x,CELL.y,0,view,64))return null}
  else{
   // Everything but the poles comes from the real sprite; limbs are moved, not redrawn.
   const plain=document.createElement('canvas');plain.width=plain.height=64;const q=plain.getContext('2d');q.drawImage(base,0,0);
   const px=q.getImageData(0,0,64,64).data,at=(x,y)=>{const i=(y*64+x)*4;return px[i+3]>127?[px[i],px[i+1],px[i+2]]:null};
   const common=(x0,y0,x1,y1,fallback)=>{const n=new Map();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const v=at(x,y);if(!v||Math.max(...v)<62)continue;const k=v.join(',');n.set(k,(n.get(k)||0)+1)}const best=[...n].sort((a,b)=>b[1]-a[1])[0];return 'rgb('+(best?best[0]:fallback)+')'};
   const ink='#26212c',steel='#aeb6bb',ski=common(21,54,31,61,'80,140,200'),sleeve=common(19,26,24,32,'150,80,190'),hand=common(15,32,21,37,'70,90,105');
   const dot=(color,x,y,w,h=w)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)};
   const line=(x0,y0,x1,y1,size,color,edge=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(const pass of edge?[1,0]:[0])for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n-size/2,y=y0+(y1-y0)*i/n-size/2;dot(pass?ink:color,x-pass*edge,y-pass*edge,size+2*pass*edge)}};
   const pole=(x0,y0,x1,y1)=>{line(x0,y0,x1,y1,1,steel);dot(ink,x1-2,y1-1,5,2)};
   const X=CELL.x-32,Y=CELL.y-57;
   // Copy a block of the sprite; slant moves each lower row further out, keeping whole pixels.
   const block=(sx,sy,w,h,dx,dy,slant=0,flip=false)=>{for(let i=0;i<h;i++){const shift=Math.round(i*slant);g.drawImage(plain,sx,sy+i,w,1,X+sx+dx+shift,Y+sy+dy+(flip?h-1-i:i),w,1)}};
   if(pose==='front-spread'){
    const lift=-4;
    for(const s of [-1,1]){const hip=X+32+s*6,foot=X+32+s*20;// skis splay wide, tips out
     line(foot-s*9,Y+61+lift,foot+s*9,Y+45+lift,3,ski)}
    block(20,41,12,13,0,lift,-1.05);block(32,41,12,13,0,lift,1.05);
    pole(X+14,Y+17,X+3,Y+32);pole(X+50,Y+17,X+61,Y+32);
    block(12,25,12,13,1,-10,0,true);block(40,25,12,13,-1,-10,0,true);
    block(24,4,16,38,0,lift);block(12,0,40,26,0,lift)
   }else if(pose==='front-mute'){
    const lift=-3;
    pole(X+14,Y+19,X+2,Y+31);block(12,25,12,13,1,-8,0,true);
    block(20,40,24,11,0,lift-1);
    line(X+17,Y+42,X+47,Y+58,3,ski);line(X+47,Y+42,X+17,Y+58,3,ski);
    block(24,4,16,37,0,lift);
    line(X+41,Y+27,X+45,Y+34,4,sleeve);line(X+45,Y+34,X+43,Y+42,4,sleeve);line(X+43,Y+43,X+44,Y+44,4,hand);
    block(12,0,40,26,0,lift)
   }else return null
  }
 }catch{return null}
 if(dressed.size>=96)dressed.delete(dressed.keys().next().value);dressed.set(sig,c);return c;
}
// Explicit equipment snapshots select the approved native bare-clothing overlays.
// Unspecified equipment keeps legacy dressed art, not an undressed default.
function parkBareVariant(eq){
 if(!eq||!Object.keys(eq).length)return null;
 const top=['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive','gift-long-sleeve','gift-tee-teal','gift-tee-pine'].some(k=>eq[k]);
 const bottom=['pants','blackpants','snow_pants'].some(k=>eq[k]);
 if(top&&bottom)return null;
 const uid=eq['gift-panties']?'panties':eq['gift-boxers']?'boxers':'white';
 return top?uid:bottom?'shirtless':'shirtless-'+uid;
}
// Stable anchor for native 2x clinic atlas and separately approved rear park poses.
function drawPose(g,pose,x,y,w,{actor='blake',view='front',eq,cells}={}){
 if(view!=='park'){
  // One art pixel per screen pixel wherever w is the size the everyday sprite is drawn at.
  const jerry=actor==='jerry',col=Object.keys(ATLAS.jerry).indexOf(pose),im=jerry?art('jerryAtlas'):dressedPose(pose,eq)||cells?.['trick-'+pose];
  if(im&&(im.naturalWidth||im.width)&&(!jerry||col>=0)){const k=w/64;g.imageSmoothingEnabled=false;
   if(jerry)g.drawImage(im,col*100,0,100,90,Math.round(x-50*k),Math.round(y-85*k),100*k,90*k);
   else g.drawImage(im,Math.round(x-CELL.x*k),Math.round(y-CELL.y*k),CELL.w*k,CELL.h*k);
   return true}
 }
 const park=view==='park',source=art(park?pose:'atlas'),rect=park?[0,0,112,120]:ATLAS[actor]?.[pose];
 if(!source||!rect)return false;
 const variant=park&&actor==='blake'?parkBareVariant(eq):null,bare=variant?art('bare-'+pose+'-'+variant):null;
 if(variant&&!bare)return false;
 const scale=park?w/112:w/64,ax=park?56:40,ay=park?110:68,tw=Math.round(rect[2]*scale),th=Math.round(rect[3]*scale);
 g.imageSmoothingEnabled=false;
 const fit=actor==='blake'?fitted(source,rect,view+'|'+pose,eq):null;
 const xx=Math.round(x-ax*scale),yy=Math.round(y-ay*scale);
 if(fit)g.drawImage(fit,xx,yy,tw,th);else g.drawImage(source,...rect,xx,yy,tw,th);
 if(park&&actor==='blake'){
  if(bare)g.drawImage(bare,xx,yy,tw,th);
  drawParkHeadgear(g,pose,eq,xx,yy,scale);
  if(eq){
   const ids=[!['helmet','ski_helmet','blackhawk-flight-helmet'].some(k=>eq[k])&&(eq['gift-beanie']?'gift-beanie':eq['gift-cap']?'gift-cap':null),!['goggles','ski_goggles','blackhawk-flight-helmet'].some(k=>eq[k])&&eq['gift-sunglasses']&&'gift-sunglasses',!['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].some(k=>eq[k])&&['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>eq[k]),!['gloves','riding_gloves'].some(k=>eq[k])&&eq['gift-knit-gloves']&&'gift-knit-gloves'];
   for(const id of ids){const layer=id&&art('apparel-'+pose+'-'+id);if(layer)g.drawImage(layer,xx,yy,tw,th)}
  }
 }
 return true;
}

// Cross-sport hop/press artwork uses the existing dressed ski cell, including
// the selected wardrobe and headgear, before the approved whole-pixel pose warp.
const hopPressCache=new Map();
function drawRearHopPress(g,id,x,y,w,strength,eq){
 if(typeof document==='undefined'||!['ollie','nosepress','tailpress'].includes(id))return false;
 const t=Math.round(clamp(strength)*5)/5;if(!t)return false;
 const key=id+'|'+t+'|'+JSON.stringify(eq||{});
 let result=hopPressCache.get(key);
 if(!result){
  const pose='rear-ski360-right';
  // Do not cache an early frame lacking an equipped layer while its image loads.
  if(eq){const ids=[!['helmet','ski_helmet','blackhawk-flight-helmet'].some(k=>eq[k])&&(eq['gift-beanie']?'gift-beanie':eq['gift-cap']?'gift-cap':null),!['goggles','ski_goggles','blackhawk-flight-helmet'].some(k=>eq[k])&&eq['gift-sunglasses']&&'gift-sunglasses',!['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].some(k=>eq[k])&&['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>eq[k]),!['gloves','riding_gloves'].some(k=>eq[k])&&eq['gift-knit-gloves']&&'gift-knit-gloves'];
   if(ids.some(v=>v&&!art('apparel-'+pose+'-'+v)))return false;
   if(eq['blackhawk-flight-helmet']&&(!flightAtlas?.complete||!flightAtlas.naturalWidth))return false;
   if(['helmet','ski_helmet','goggles','ski_goggles'].some(k=>eq[k])&&!art('headGear'))return false;
   if(['insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].some(k=>eq[k])&&!parkGarmentMask(pose,'shirtless'))return false;
   if(['blackpants','snow_pants'].some(k=>eq[k])&&!parkGarmentMask(pose,'boxers'))return false;
  }
  const canvas=()=>{const c=document.createElement('canvas');c.width=112;c.height=120;return c},base=canvas(),warp=canvas(),bg=base.getContext('2d'),wg=warp.getContext('2d');bg.imageSmoothingEnabled=wg.imageSmoothingEnabled=false;
  if(!drawPose(bg,'rear-ski360-right',56,110,112,{view:'park',eq}))return false;
  if(id==='ollie'){
   const lift=Math.round(10*t);
   for(const [sy,sh,dy,dh] of [[0,58,0,58],[58,25,58,25-lift],[83,37,83-lift,37]])wg.drawImage(base,0,sy,112,sh,0,dy,112,dh);
  }else{
   const src=bg.getImageData(0,0,112,120),out=wg.createImageData(112,120),direction=(id==='nosepress'?1:-1)*t;
   for(let py=0;py<120;py++)for(let px=0;px<112;px++){
    let sx=px,sy=py;
    for(let k=0;k<10;k++){const blend=clamp((84-sy)/34),pitch=clamp((sy-67)/25);sx=px-direction*13*blend;sy=py-direction*.27*(sx-59)*pitch}
    sx=Math.round(sx);sy=Math.round(sy);if(sx<0||sx>=112||sy<0||sy>=120)continue;
    const a=(sy*112+sx)*4,b=(py*112+px)*4;for(let j=0;j<4;j++)out.data[b+j]=src.data[a+j]
   }
   wg.putImageData(out,0,0);
  }
  const pixels=wg.getImageData(0,0,112,120).data;let minX=112,maxX=-1,maxY=-1;
  for(let py=0;py<120;py++)for(let px=0;px<112;px++)if(pixels[(py*112+px)*4+3]){minX=Math.min(minX,px);maxX=Math.max(maxX,px);maxY=Math.max(maxY,py)}
  if(maxY<0)return false;result=canvas();const q=result.getContext('2d');q.imageSmoothingEnabled=false;
  const dx=id==='ollie'?0:56-Math.floor((minX+maxX+1)/2),dy=109-maxY;q.drawImage(warp,dx,dy);
  if(hopPressCache.size>=80)hopPressCache.delete(hopPressCache.keys().next().value);hopPressCache.set(key,result)
 }
 const k=w/112;g.imageSmoothingEnabled=false;g.drawImage(result,Math.round(x-56*k),Math.round(y-110*k),w,Math.round(120*k));return true;
}
// Approved opposite-sport aerial key poses. Recompose the live ski wardrobe
// before masking/turning, so the head, outfit, skis and poles travel with Blake.
const aerialCache=new Map();
function crossSportCellReady(pose,eq){
 if(!art(pose))return false;
 const variant=parkBareVariant(eq);if(variant&&!art('bare-'+pose+'-'+variant))return false;
 if(eq){const ids=[!['helmet','ski_helmet','blackhawk-flight-helmet'].some(k=>eq[k])&&(eq['gift-beanie']?'gift-beanie':eq['gift-cap']?'gift-cap':null),!['goggles','ski_goggles','blackhawk-flight-helmet'].some(k=>eq[k])&&eq['gift-sunglasses']&&'gift-sunglasses',!['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].some(k=>eq[k])&&['gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(k=>eq[k]),!['gloves','riding_gloves'].some(k=>eq[k])&&eq['gift-knit-gloves']&&'gift-knit-gloves'];
  if(ids.some(v=>v&&!art('apparel-'+pose+'-'+v)))return false;
  if(eq['blackhawk-flight-helmet']&&(!flightAtlas?.complete||!flightAtlas.naturalWidth))return false;
  if(['helmet','ski_helmet','goggles','ski_goggles'].some(k=>eq[k])&&!art('headGear'))return false;
  if(['insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'].some(k=>eq[k])&&!parkGarmentMask(pose,'shirtless'))return false;
  if(['blackpants','snow_pants'].some(k=>eq[k])&&!parkGarmentMask(pose,'boxers'))return false;
 }return true;
}
function buildRearAerial(id,eq,straight,crouch){
 const canvas=()=>{const c=document.createElement('canvas');c.width=112;c.height=120;return c};
 const ctx=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g};
 const cell=pose=>{if(!crossSportCellReady(pose,eq))return null;const c=canvas();return drawPose(ctx(c),pose,56,110,112,{view:'park',eq})?c:null};
 const mask=(image,keep)=>{const c=canvas(),g=ctx(c);g.drawImage(image,0,0);const pixels=g.getImageData(0,0,112,120);
  for(let y=0;y<120;y++)for(let x=0;x<112;x++)if(!keep(x,y)){const i=(y*112+x)*4;pixels.data.fill(0,i,i+4)}
  g.putImageData(pixels,0,0);return c};
 // Use the actual straight-ski wardrobe as the equipment color reference.
 // Existing side/front cells have cyan ski paint baked in; tint only paint
 // below the torso. The poles, outlines, hair and garment colors stay untouched.
 if(!straight||((straight.naturalWidth||straight.width)!==112)||((straight.naturalHeight||straight.height)!==120))return null;
 const reference=canvas(),rg=ctx(reference);rg.drawImage(straight,0,0);const referencePixels=rg.getImageData(0,0,112,120).data;
 const palette=new Map();for(let y=96;y<110;y++)for(let x=36;x<77;x++){const i=(y*112+x)*4,r=referencePixels[i],g=referencePixels[i+1],b=referencePixels[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);if(referencePixels[i+3]<128||hi<70||hi-lo<18)continue;const key=[r,g,b].join(',');palette.set(key,(palette.get(key)||0)+1)}
 const main=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number);
 const gearPaint=c=>{if(!main||!c)return c;const g=ctx(c),pix=g.getImageData(0,0,112,120),d=pix.data;
  for(let y=67;y<120;y++)for(let x=0;x<112;x++){const i=(y*112+x)*4,r=d[i],v=d[i+1],b=d[i+2];if(d[i+3]<128||v<105||v<r+35||b<r+35)continue;const lum=(.3*r+.59*v+.11*b)/(0.3*72+0.59*215+0.11*193);for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,Math.round(main[k]*lum)))}
  g.putImageData(pix,0,0);return c};
 const right=gearPaint(cell('rear-ski360-right'));if(!right)return null;
 if(id==='spin2160'){
  const front=gearPaint(cell('rear-ski360-front')),left=gearPaint(cell('rear-ski360-left'));
  if(!front||!left||!crouch||((crouch.naturalWidth||crouch.width)!==112))return null;
  const rear=canvas();ctx(rear).drawImage(crouch,0,0);
  // The side poses are already tucked, while the front pose needs the
  // lower torso compressed to keep the knees high. Retain the exact face,
  // helmet, arms, boots, tips and tails, and a fixed ski-contact anchor.
  const tuck=canvas(),tg=ctx(tuck);
  for(const [sy,sh,dy,dh] of [[0,40,12,40],[40,37,52,25],[77,43,77,43]])tg.drawImage(front,0,sy,112,sh,0,dy,112,dh);
  const cels=[rear,right,tuck,left];
  if(!eq?.ski_poles){
   // Existing pole shafts extend outside the rider silhouette. Mask only
   // those registered outer shaft regions, not the hands or skis.

   const poleMasks=[
    ()=>false,
    (x,y)=>y>=58&&y<=91&&(x<35||(x<39&&y>=68&&y<=88)),
    (x,y)=>y>=65&&y<=84&&(x<27||x>84),
    (x,y)=>y>=54&&y<=88&&(x>78||(x>73&&y>=68))
   ];
   for(let n=1;n<cels.length;n++){const g=ctx(cels[n]),im=g.getImageData(0,0,112,120);
    for(let y=0;y<120;y++)for(let x=0;x<112;x++)if(poleMasks[n](x,y)){const j=(y*112+x)*4;im.data.fill(0,j,j+4)}
    g.putImageData(im,0,0);
   }
  }
  // All angles must wear the boot color of the actually equipped crouch,
  // including the default brown rental ski boots and branded boot palettes.
  const rearPixels=ctx(rear).getImageData(0,0,112,120).data,bootColors=new Map();
  for(let y=82;y<96;y++)for(let x=38;x<77;x++){const j=(y*112+x)*4,r=rearPixels[j],v=rearPixels[j+1],b=rearPixels[j+2];if(rearPixels[j+3]&&Math.max(r,v,b)>58&&!(b>r+10&&v>r+10)&&!(r>v*1.7&&v<52)){const key=[r,v,b].join(',');bootColors.set(key,(bootColors.get(key)||0)+1)}}
  const sorted=[...bootColors.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5).map(v=>v[0].split(',').map(Number)).sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));
  if(sorted.length>=2){
   const low=sorted[0],high=sorted.at(-1),regions=[null,[44,81,77,102],[43,80,69,97],[41,80,73,102]];
   for(let n=1;n<4;n++){const [x0,y0,x1,y1]=regions[n],g=ctx(cels[n]),im=g.getImageData(0,0,112,120),d=im.data;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const j=(y*112+x)*4,r=d[j],v=d[j+1],b=d[j+2];if(d[j+3]&&r>v+5&&b>v+8&&b>=r&&Math.max(r,v,b)>45){const t=clamp((.3*r+.59*v+.11*b-50)/130);for(let k=0;k<3;k++)d[j+k]=Math.round(low[k]+(high[k]-low[k])*t)}}
    g.putImageData(im,0,0);
   }
  }
  if(cels.some(c=>!ctx(c).getImageData(0,0,112,120).data.some((v,i)=>i%4===3&&v>0)))return null;
  return cels;
 }

 if(id==='helicopter'){
  const spread=cell('rear-ski-spread-eagle'),front=gearPaint(cell('rear-ski360-front')),left=gearPaint(cell('rear-ski360-left'));if(!spread||!front||!left)return null;
  // Exact approved draft masks; right and left cels retain actual composed gear.
  const upper=(x,y)=>y<62||((x<17||x>97)&&y<68);
  const lower=(x,y)=>(y>=59&&y<72&&x>=43&&x<=69)||(y>=72&&y<88&&x>=39&&x<=73)||(y>=88&&x>=36&&x<=76);
  const rear=mask(spread,upper);ctx(rear).drawImage(mask(straight,lower),0,0);
  const fore=mask(front,(x,y)=>!(y>=39&&y<84&&(x<42||x>71)));
  ctx(fore).drawImage(mask(spread,(x,y)=>upper(x,y)&&!(x>=47&&x<=65)&&y>=34),0,0);
  return [rear,right,fore,left,rear];
 }
 const open=gearPaint(cell('rear-ski-glide'));if(!open)return null;
 const compressed=canvas(),cg=ctx(compressed);
 for(const [sy,sh,dy,dh] of [[0,58,0,58],[58,25,58,15],[83,37,73,37]])cg.drawImage(right,0,sy,112,sh,0,dy,112,dh);
 const pixels=cg.getImageData(0,0,112,120).data;let maxY=-1;
 for(let y=0;y<120;y++)for(let x=0;x<112;x++)if(pixels[(y*112+x)*4+3])maxY=y;
 if(maxY<0)return null;const tuck=canvas();ctx(tuck).drawImage(compressed,0,109-maxY);
 return [tuck,open];
}
function drawRearAerial(g,id,x,y,w,progress,eq,straight){
 if(typeof document==='undefined'||!['helicopter','tamedog'].includes(id))return false;
 const p=clamp(progress),sig=id+'|'+JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let rec=aerialCache.get(sig);
 if(rec&&rec.straight!==straight)rec=null;
 if(!rec){const cells=buildRearAerial(id,eq,straight);if(!cells)return false;
  rec={cells,straight};if(aerialCache.size>=32)aerialCache.delete(aerialCache.keys().next().value);aerialCache.set(sig,rec)}
 const k=w/112;g.imageSmoothingEnabled=false;
 if(id==='helicopter'){const i=Math.min(4,Math.round(4*p));g.drawImage(rec.cells[i],Math.round(x-56*k),Math.round(y-110*k),w,Math.round(120*k))}
 else{const angle=2*Math.PI*(p*p*(3-2*p));g.save();g.translate(Math.round(x),Math.round(y-54*k));g.rotate(angle);g.drawImage(rec.cells[p<.72?0:1],-56*k,-56*k,w,120*k);g.restore()}
 return true;
}

// Ski Tripod uses the approved inverted rider, not a generic skier or a
// snowboard merely recolored. Remove only the separately traced board pixels
// and draw the two attached ski blades behind the original boots.
const tripodBoardMask=[[14,63,74],[15,65,72],[16,63,73],[17,63,73],[18,63,73],[19,62,73],[20,62,73],[21,62,72],[22,63,72],[23,64,72],[24,65,71],[25,66,71],[26,66,70],[27,65,69],[28,65,69],[29,64,68],[30,64,67],[31,63,67],[32,63,66],[33,62,66],[34,60,65],[35,57,64],[36,57,62],[37,56,62],[38,56,61],[39,55,60],[40,55,60],[41,54,59],[42,53,59],[43,53,58],[44,53,58],[45,53,57],[46,53,56],[47,52,56],[48,52,55],[49,51,55],[50,50,54],[51,49,53],[52,49,53],[53,47,52],[54,45,51],[55,44,51],[56,43,50],[57,43,49],[58,41,49],[59,41,48],[60,40,47],[61,39,46],[62,38,46],[63,39,44],[56,42,43],[57,42,43],[15,64,65],[39,60,61],[40,54,55]];
const tripodSkiCache=new Map();
function drawRearTripod(g,x,y,w,body,straight,eq){
 if(typeof document==='undefined'||!body||!straight||((body.naturalWidth||body.width)!==80))return false;
 const key=JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let rec=tripodSkiCache.get(key);
 if(rec&&(rec.body!==body||rec.straight!==straight))rec=null;
 if(!rec){
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const c=canvas(80,80),b=canvas(80,80),r=canvas(112,120),cg=c.getContext('2d'),bg=b.getContext('2d'),rg=r.getContext('2d');
  for(const q of [cg,bg,rg])q.imageSmoothingEnabled=false;
  rg.drawImage(straight,0,0);const pixels=rg.getImageData(0,0,112,120).data,palette=new Map();
  for(let yy=96;yy<110;yy++)for(let xx=36;xx<77;xx++){const i=(yy*112+xx)*4,p=[pixels[i],pixels[i+1],pixels[i+2]],hi=Math.max(...p),lo=Math.min(...p);if(pixels[i+3]<128||hi<70||hi-lo<18)continue;const k=p.join(',');palette.set(k,(palette.get(k)||0)+1)}
  const main=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number)||[76,188,185];
  const ink='#23212b',tone=t=>'rgb('+main.map(v=>Math.min(255,Math.round(v*t))).join(',')+')';
  // Physical skis flare apart around the two boot contacts; hands plant at the
  // same anchor as the approved Tripod. Pixel-center raster, no blur.
  const blade=(x0,y0,x1,y1,t)=>{const dx=x1-x0,dy=y1-y0,len=dx*dx+dy*dy;
   for(let yy=0;yy<80;yy++)for(let xx=0;xx<80;xx++){const u=clamp(((xx-x0)*dx+(yy-y0)*dy)/len),dist=Math.hypot(xx-x0-u*dx,yy-y0-u*dy);if(dist>2.6)continue;cg.fillStyle=dist>1.5?ink:tone(t*(dist<.65?1.09:1));cg.fillRect(xx,yy,1,1)}
  };
  blade(52,51,74,9,.78);blade(34,64,70,35,1.0);
  bg.drawImage(body,0,0);for(const [yy,x0,x1] of tripodBoardMask)bg.clearRect(x0,yy,x1-x0,1);
  const rentals=root.SundanceRentals;if(eq?.ski_boots&&rentals?.look?.()?.ski_boots){const im=bg.getImageData(0,0,80,80),d=im.data;for(let yy=14;yy<58;yy++)for(let xx=40;xx<80;xx++){const j=(yy*80+xx)*4,r=d[j],v=d[j+1],b=d[j+2];if(d[j+3]&&r>v+10&&b>v+10&&b>=r&&Math.max(r,v,b)<190){const p=rentals.tint('ski_boots',[r,v,b]);for(let k=0;k<3;k++)d[j+k]=p[k]}}bg.putImageData(im,0,0)}
  cg.drawImage(b,0,0);rec={image:c,body,straight};if(tripodSkiCache.size>=32)tripodSkiCache.delete(tripodSkiCache.keys().next().value);tripodSkiCache.set(key,rec);
 }
 const k=w/80;g.imageSmoothingEnabled=false;g.drawImage(rec.image,Math.round(x-40*k),Math.round(y-64*k),w,w);return true;
}


// A ski-specific 32-cell Wildcat: registered board removal, two skis at
// the traced boot contacts, and garment repairs sampled from each actual
// composed cell. The original board atlas and all its wardrobe layers
// remain untouched. No new generic rotation or altered trick timing.
const skiWildcatArt={};
if(typeof Image!=='undefined')for(const n of ['remove-mask','ski-equipment','repair-source','ski-poles']){
 const im=new Image();im.src=(root.SKI_ART_BASE||'')+'terrain-park/assets/baby-tricks/wildcat/ski/wildcat-'+n+'.png';skiWildcatArt[n]=im;
}
const skiWildcatCache=new Map();
const skiWildcatBootContacts=[[[42.0,77.0],[70.0,79.0]],[[43.33,73.67],[71.67,76.67]],[[44.67,70.33],[73.33,74.33]],[[46.0,67.0],[75.0,72.0]],[[47.0,63.33],[74.67,67.0]],[[48.0,59.67],[74.33,62.0]],[[49.0,56.0],[74.0,57.0]],[[48.0,56.33],[75.67,52.0]],[[47.0,56.67],[77.33,47.0]],[[46.0,57.0],[79.0,42.0]],[[48.33,52.33],[80.0,37.0]],[[50.67,47.67],[81.0,32.0]],[[53.0,43.0],[82.0,27.0]],[[51.33,45.0],[80.0,29.33]],[[49.67,47.0],[78.0,31.67]],[[48.0,49.0],[76.0,34.0]],[[47.0,50.33],[75.0,36.0]],[[46.0,51.67],[74.0,38.0]],[[45.0,53.0],[73.0,40.0]],[[44.0,52.33],[73.0,43.33]],[[43.0,51.67],[73.0,46.67]],[[42.0,51.0],[73.0,50.0]],[[41.67,51.67],[73.0,54.67]],[[41.33,52.33],[73.0,59.33]],[[41.0,53.0],[73.0,64.0]],[[42.67,57.0],[73.0,67.67]],[[44.33,61.0],[73.0,71.33]],[[46.0,65.0],[73.0,75.0]],[[44.67,68.33],[72.0,76.0]],[[43.33,71.67],[71.0,77.0]],[[42.0,75.0],[70.0,78.0]],[[42.0,77.0],[70.0,79.0]]];
function drawRearWildcat(g,x,y,w,p,eq,straight,preview=false){
 if(typeof document==='undefined'||!straight||!root.BabyTrickArt?.drawFrame||(!preview&&(p<=.08||p>=.88)))return false;
 if(!['remove-mask','ski-equipment','repair-source','ski-poles'].every(n=>skiWildcatArt[n]?.complete&&skiWildcatArt[n].naturalWidth===896&&skiWildcatArt[n].naturalHeight===448))return false;
 const i=Math.round(clamp((p-.08)/.80)*31),sx=i%8*112,sy=Math.floor(i/8)*112;
 const key=i+'|'+JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let rec=skiWildcatCache.get(key);
 if(rec&&rec.straight!==straight)rec=null;
 if(!rec){
  const cv=()=>{const c=document.createElement('canvas');c.width=c.height=112;return c},ctx=c=>{const q=c.getContext('2d');q.imageSmoothingEnabled=false;return q};
  const body=cv(),bg=ctx(body),bodyEq={...(eq||{}),__skiWildcat:true};
  // Always trace the original board footprint, even if an old save has
  // stale snowboard pieces set alongside its current skis.
  for(const id of Object.keys(bodyEq))if(['board','all_mountain_snowboard','splitboard','jib_saw','bindings','snowboard_bindings','snowboard_boots','boots'].includes(id)||id.startsWith('board_'))bodyEq[id]=false;
  if(!root.BabyTrickArt.drawFrame(bg,'blake','laidoutwildcat',i/31,56,55,112,bodyEq,'rear'))return false;
  const get=n=>{const c=cv(),q=ctx(c);q.drawImage(skiWildcatArt[n],sx,sy,112,112,0,0,112,112);return c};
  const mask=ctx(get('remove-mask')).getImageData(0,0,112,112).data,repair=ctx(get('repair-source')).getImageData(0,0,112,112).data;
  const original=bg.getImageData(0,0,112,112),pixels=bg.createImageData(112,112);pixels.data.set(original.data);
  for(let j=0;j<pixels.data.length;j+=4)if(mask[j+3]){
   if(repair[j+3]){const a=(repair[j+1]*112+repair[j])*4;for(let k=0;k<4;k++)pixels.data[j+k]=original.data[a+k]}
   else pixels.data.fill(0,j,j+4);
  }
  const rentals=root.SundanceRentals,bootLook=eq?.ski_boots&&rentals?.look?.()?.ski_boots;
  if(bootLook)for(const [ax,ay] of skiWildcatBootContacts[i])for(let yy=Math.max(0,Math.floor(ay-8));yy<=Math.min(111,Math.ceil(ay+8));yy++)for(let xx=Math.max(0,Math.floor(ax-8));xx<=Math.min(111,Math.ceil(ax+8));xx++){
   if(Math.hypot(xx-ax,yy-ay)>8)continue;const j=(yy*112+xx)*4,d=pixels.data,r=d[j],v=d[j+1],b=d[j+2];if(d[j+3]&&r>v+10&&b>v+10&&b>=r&&Math.max(r,v,b)<190){const p=rentals.tint('ski_boots',[r,v,b]);for(let k=0;k<3;k++)d[j+k]=p[k]}
  }
  bg.putImageData(pixels,0,0);
  const equipment=get('ski-equipment'),eg=ctx(equipment),ep=eg.getImageData(0,0,112,112);
  const ref=cv(),rg=ctx(ref);rg.drawImage(straight,0,0,112,120,0,0,112,112);const rd=rg.getImageData(0,0,112,112).data;
  const palette=new Map(),bootColors=new Map();
  for(let yy=76;yy<103;yy++)for(let xx=36;xx<77;xx++){const j=(yy*112+xx)*4,r=rd[j],v=rd[j+1],b=rd[j+2],hi=Math.max(r,v,b),lo=Math.min(r,v,b);if(rd[j+3]<128||hi<70)continue;
   const key=[r,v,b].join(',');if(yy>=90&&hi-lo>=18)palette.set(key,(palette.get(key)||0)+1);else if(yy>=76&&yy<90&&!(v>r+25&&b>r+25)&&!(r>v+55&&r>b+55))bootColors.set(key,(bootColors.get(key)||0)+1);
  }
  const main=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number),boot=[...bootColors.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number);
  for(let j=0;j<ep.data.length;j+=4){
   const r=ep.data[j],v=ep.data[j+1],b=ep.data[j+2];if(!ep.data[j+3])continue;
   if(main&&v>r+30&&b>r+30){const t=(.3*r+.59*v+.11*b)/(.3*78+.59*195+.11*193);for(let k=0;k<3;k++)ep.data[j+k]=Math.min(255,Math.round(main[k]*t))}
   else if(bootLook&&r>v+15&&b>v+15&&b>75){const p=rentals.tint('ski_boots',[r,v,b]);for(let k=0;k<3;k++)ep.data[j+k]=p[k]}
   else if(boot&&r>v+15&&b>v+15&&b>75){const t=(.3*r+.59*v+.11*b)/(.3*93+.59*55+.11*110);for(let k=0;k<3;k++)ep.data[j+k]=Math.min(255,Math.round(boot[k]*t))}
  }
  eg.putImageData(ep,0,0);const result=eq?.ski_poles?get('ski-poles'):cv(),q=ctx(result);q.drawImage(equipment,0,0);q.drawImage(body,0,0);
  rec={image:result,straight};if(skiWildcatCache.size>=96)skiWildcatCache.delete(skiWildcatCache.keys().next().value);skiWildcatCache.set(key,rec);
 }
 const k=w/112;g.imageSmoothingEnabled=false;g.drawImage(rec.image,Math.round(x-56*k),Math.round(y-55*k),w,w);return true;
}

// The approved Penguin Slide is a prone, low contact pose. Preserve the
// actual dressed rider and replace only the original board footprint with
// two ski blades attached at the raised boots.
const penguinBodyArt=new Map(),penguinBodyCache=new Map();
function composeRearPenguin(eq,base){
 const P=root.ParkOutfit,M=root.ParkOutfitManifest?.poses?.['rear-penguinslide'];if(!P||!M)return null;
 const key=JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');if(penguinBodyCache.has(key))return penguinBodyCache.get(key);
 const snapshot=P.sanitize(eq),sel=P.selected(snapshot,M),layers=[];
 // Board and binding geometry replaced by skis. The old binding fill is
 // retained as the visible second boot, but it no longer selects a board.
 const get=path=>{if(!penguinBodyArt.has(path)){const im=new Image();im.src=path;penguinBodyArt.set(path,im)}return penguinBodyArt.get(path)};
 for(const slot of ['body','jacket','pants','gloves','boots','bindings','helmet','goggles']){
  const id=slot==='boots'?'boots':slot==='bindings'?'bindings':sel[slot],path=id&&M.options?.[id]||M.layers[slot];
  if(!path||(['helmet','goggles'].includes(slot)&&!id))continue;
  const im=get(path);if(!im.complete||im.naturalWidth!==112||im.naturalHeight!==120)return null;
  layers.push({slot,id,im});
 }
 const c=document.createElement('canvas');c.width=112;c.height=120;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 // Image dimensions alone do not prove decoded pixels (especially on a cold
 // start). Do not freeze an all-transparent or partly loaded body in cache.
 for(const {im} of layers){g.clearRect(0,0,112,120);g.drawImage(im,0,0);if(!g.getImageData(0,0,112,120).data.some((v,i)=>i%4===3&&v))return null}
 g.clearRect(0,0,112,120);
 const B=root.SundanceBare,skin=B?.SKIN||[[206,151,107],[226,169,119],[236,188,139]],underwear=B?.underwear(eq)||'',shorts=B?.shorts(eq)||[[214,204,196],[255,246,230],[255,249,240]];
 for(const {slot,id,im} of layers){
  if(!id&&['jacket','pants','gloves'].includes(slot)){
   // The prone cel has the hips far from the upright waist radius. Register
   // the skin and underwear directly to its original opaque garment pixels.
   const m=document.createElement('canvas');m.width=112;m.height=120;const q=m.getContext('2d');q.drawImage(im,0,0);const px=q.getImageData(0,0,112,120),v=px.data;
   for(let yy=0;yy<120;yy++)for(let xx=0;xx<112;xx++){const i=(yy*112+xx)*4;if(!v[i+3])continue;const lum=.3*v[i]+.59*v[i+1]+.11*v[i+2];if(lum<42)continue;
    const hip=slot==='pants'&&((underwear==='gift-panties'&&xx<=72&&yy>=84)||((underwear!=='gift-panties')&&xx<=77&&yy>=80));
    const color=(hip?shorts:skin)[lum<80?0:lum<150?1:2];v[i]=color[0];v[i+1]=color[1];v[i+2]=color[2]
   }
   q.putImageData(px,0,0);g.drawImage(m,0,0)
  }else g.drawImage(root.SundanceRentals?.paint(id,im)||im,0,0);
 }
 if(penguinBodyCache.size>=32)penguinBodyCache.delete(penguinBodyCache.keys().next().value);penguinBodyCache.set(key,c);return c;
}
const penguinBoardMask=[[44,79,88],[45,79,88],[46,75,90],[47,75,90],[48,73,92],[49,72,92],[50,72,92],[51,72,92],[52,72,92],[53,72,94],[54,72,94],[55,70,94],[56,70,96],[57,71,77],[57,82,96],[58,71,77],[58,82,96],[59,84,96],[60,84,96],[61,86,98],[62,86,98],[63,88,98],[64,88,98],[65,88,100],[66,88,100],[67,86,100],[68,86,100],[69,92,100],[70,92,100],[71,92,102],[72,94,102],[73,96,102],[74,96,102],[75,96,102],[76,98,104],[77,98,104],[78,98,104],[79,98,104],[80,96,104],[81,96,104],[82,96,106],[83,94,106],[84,94,106],[85,94,106],[86,93,106],[87,93,106],[88,92,106],[89,92,106],[90,90,106],[91,90,106],[92,88,104],[93,87,104],[94,87,104],[95,87,104],[96,85,102],[97,85,102],[98,90,97],[99,90,97]],penguinSkiCache=new Map();
function drawRearPenguin(g,x,y,w,body,straight,eq){
 if(typeof document==='undefined'||!body||!straight||((body.naturalWidth||body.width)!==112))return false;
 const key=JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let rec=penguinSkiCache.get(key);if(rec&&(rec.body!==body||rec.straight!==straight))rec=null;
 if(!rec){
  const cv=()=>{const c=document.createElement('canvas');c.width=112;c.height=120;return c},ctx=c=>{const q=c.getContext('2d');q.imageSmoothingEnabled=false;return q};
  const c=cv(),b=cv(),r=cv(),cg=ctx(c),bg=ctx(b),rg=ctx(r);
  rg.drawImage(straight,0,0);const pixels=rg.getImageData(0,0,112,120).data,palette=new Map();
  for(let yy=96;yy<110;yy++)for(let xx=36;xx<77;xx++){const i=(yy*112+xx)*4,p=[pixels[i],pixels[i+1],pixels[i+2]],hi=Math.max(...p),lo=Math.min(...p);if(pixels[i+3]<128||hi<70||hi-lo<18)continue;const k=p.join(',');palette.set(k,(palette.get(k)||0)+1)}
  const main=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number)||[76,188,185];
  const ink='#151019',tone=t=>'rgb('+main.map(v=>Math.min(255,Math.round(v*t))).join(',')+')';
  const blade=(x0,y0,x1,y1,t)=>{const dx=x1-x0,dy=y1-y0,len=dx*dx+dy*dy;
   for(let yy=0;yy<120;yy++)for(let xx=0;xx<112;xx++){const u=clamp(((xx-x0)*dx+(yy-y0)*dy)/len),dist=Math.hypot(xx-x0-u*dx,yy-y0-u*dy);if(dist>3)continue;cg.fillStyle=dist>1.8?ink:tone(t*(dist<.7?1.14:1));cg.fillRect(xx,yy,1,1)}
  };
  blade(56,46,102,76,.78);blade(66,66,108,95,1.0);
  bg.drawImage(body,0,0);for(const [yy,x0,x1] of penguinBoardMask)bg.clearRect(x0,yy,x1-x0,1);
  const rentals=root.SundanceRentals;if(eq?.ski_boots&&rentals?.look?.()?.ski_boots){const im=bg.getImageData(0,0,112,120),d=im.data;for(let yy=55;yy<85;yy++)for(let xx=70;xx<100;xx++){const j=(yy*112+xx)*4,r=d[j],v=d[j+1],b=d[j+2];if(d[j+3]&&r>v+10&&b>v+10&&b>=r&&Math.max(r,v,b)<190){const p=rentals.tint('ski_boots',[r,v,b]);for(let k=0;k<3;k++)d[j+k]=p[k]}}bg.putImageData(im,0,0)}
  cg.drawImage(b,0,0);rec={image:c,body,straight};if(penguinSkiCache.size>=32)penguinSkiCache.delete(penguinSkiCache.keys().next().value);penguinSkiCache.set(key,rec);
 }
 const k=w/112;g.imageSmoothingEnabled=false;g.drawImage(rec.image,Math.round(x-56*k),Math.round(y-110*k),w,Math.round(120*k));return true;
}

// Ski Cork uses the original 48 registered body poses with individually
// foot-anchored skis and a free-hand pole, never the old snowboard artwork.
const quadSkiArt={},quadSkiCache=new Map();
function drawRearQuad(g,x,y,w,p,eq,straight,preview=false){
 if(typeof document==='undefined'||!root.BabyTrickArt||!straight||(!preview&&(p<.04||p>.94)))return false;
 const i=Math.round(clamp((p-.04)/.90)*47),sx=i%8*96,sy=Math.floor(i/8)*96;
 const asset=n=>{if(!quadSkiArt[n]){const im=new Image();im.src=(root.SKI_ART_BASE||'')+'terrain-park/assets/baby-tricks/quad-blake/rear/ski/quad-ski-'+n+'.png';quadSkiArt[n]=im}return quadSkiArt[n]};
 const skis=asset('equipment'),pole=asset('pole');
 if(!skis.complete||!skis.naturalWidth||!pole.complete||!pole.naturalWidth)return false;
 const key=[i,JSON.stringify(eq||{}),root.SundanceRentals?.lookKey?.()||''].join('|');
 let c=quadSkiCache.get(key);
 if(!c){
  const cv=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a},body=cv(96,96),bg=body.getContext('2d');
  if(!root.BabyTrickArt.drawFrame(bg,'blake','quadcork1800grab',i/47,48,47,96,{...eq,__skiQuad:true},'rear'))return false;
  if(!bg.getImageData(0,0,96,96).data.some((v,j)=>j%4===3&&v))return false;
  c=cv(96,96);const cg=c.getContext('2d'),gear=cv(96,96),gg=gear.getContext('2d'),sample=cv(112,120),sg=sample.getContext('2d');
  cg.imageSmoothingEnabled=false;gg.imageSmoothingEnabled=false;
  sg.drawImage(straight,0,0);const pix=sg.getImageData(0,0,112,120).data,pal=new Map();
  for(let yy=96;yy<110;yy++)for(let xx=36;xx<77;xx++){const j=(yy*112+xx)*4,v=[pix[j],pix[j+1],pix[j+2]],hi=Math.max(...v),lo=Math.min(...v);if(pix[j+3]<128||hi<70||hi-lo<18)continue;const k=v.join(',');pal.set(k,(pal.get(k)||0)+1)}
  const main=[...pal.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number)||[76,188,185];
  gg.drawImage(skis,sx,sy,96,96,0,0,96,96);const im=gg.getImageData(0,0,96,96),d=im.data;
  if(!d.some((v,j)=>j%4===3&&v))return false;
  for(let j=0;j<d.length;j+=4)if(d[j+3]&&d[j+1]>d[j]+15&&d[j+2]>d[j]+15){const t=Math.max(d[j+1],d[j+2])/188;for(let k=0;k<3;k++)d[j+k]=Math.max(0,Math.min(255,Math.round(main[k]*t)))}
  gg.putImageData(im,0,0);
  if(eq?.ski_poles)cg.drawImage(pole,sx,sy,96,96,0,0,96,96);
  cg.drawImage(gear,0,0);cg.drawImage(body,0,0);
  if(quadSkiCache.size>=192)quadSkiCache.delete(quadSkiCache.keys().next().value);quadSkiCache.set(key,c);
 }
 const k=w/96;g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x-48*k),Math.round(y-47*k),w,w);return true;
}

// Six upright yaw turns with the ski-specific rear, right, front and left
// cels. Original engine progress controls the entire trick, not a new timer.
const spin2160Cache=new Map();
function spin2160Phase(progress){
 const p=clamp(progress),step=Math.min(24,Math.floor(p*24+.5));
 return {turns:6,step,cel:step%4,progress:p};
}
function drawRearSpin2160(g,x,y,w,p,eq,straight,crouch){
 if(typeof document==='undefined'||!straight||!crouch)return false;
 const key=JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let rec=spin2160Cache.get(key);
 if(rec&&(rec.straight!==straight||rec.crouch!==crouch))rec=null;
 if(!rec){const cells=buildRearAerial('spin2160',eq,straight,crouch);if(!cells)return false;
  rec={cells,straight,crouch};if(spin2160Cache.size>=32)spin2160Cache.delete(spin2160Cache.keys().next().value);spin2160Cache.set(key,rec)}
 const phase=spin2160Phase(p),k=w/112;
 g.imageSmoothingEnabled=false;g.drawImage(rec.cells[phase.cel],Math.round(x-56*k),Math.round(y-110*k),w,Math.round(120*k));return true;
}

// A genuine two-ski version of the approved rear Suitcase pose. Only the
// board and the parts it hid are replaced. The original independently drawn
// wardrobe, face, hair and registered hands remain the authoritative pixels.
const skiSuitcaseArt=new Map(),skiSuitcaseCache=new Map();
function drawRearSkiSuitcase(g,x,y,w,p,eq,straight,preview=false){
 if(typeof document==='undefined'||!root.SundanceRearSuitcase||!straight||(!preview&&(p<.18||p>.82)))return false;
 const variant=root.SundanceRearSuitcase.nativeVariant(eq||{})||'dressed';
 const asset=(name)=>{if(!skiSuitcaseArt.has(name)){const im=new Image();im.src=(root.SKI_ART_BASE||'')+'terrain-park/assets/rear-suitcase/'+name+'.png';skiSuitcaseArt.set(name,im)}return skiSuitcaseArt.get(name)};
 const names=['remove','repair','cover','far','near','pole'],ims=Object.fromEntries(names.map(n=>[n,asset('ski/'+variant+'-'+n)]));
 const own=asset((variant==='dressed'?'':'variants/'+variant+'/')+'ownership');
 if(!Object.values(ims).every(im=>im.complete&&im.naturalWidth>0)||!own.complete||own.naturalWidth!==80)return false;
 const stableEq={...eq};for(const key of root.SundanceRearSuitcase.boards||[])stableEq[key]=false;stableEq.board=false;stableEq.snowboard_bindings=false;stableEq.bindings=false;
 const source=root.SundanceRearSuitcase.draw(stableEq);
 if(!source||((source.naturalWidth||source.width)!==80)||(variant!=='dressed'&&source.suitcaseNative!==variant))return false;
 const key=[variant,JSON.stringify(eq||{}),root.SundanceRentals?.lookKey?.()||''].join('|');
 let rec=skiSuitcaseCache.get(key);if(rec&&(rec.source!==source||rec.straight!==straight))rec=null;
 if(!rec){
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},ctx=c=>{const a=c.getContext('2d');a.imageSmoothingEnabled=false;return a};
  const layer=(im,w,h)=>{const c=cv(w,h);ctx(c).drawImage(im,0,0);return c},pixels=(im,w,h)=>ctx(layer(im,w,h)).getImageData(0,0,w,h).data;
  const body=cv(80,80),bg=ctx(body);bg.drawImage(source,0,0);const data=bg.getImageData(0,0,80,80),d=data.data;
  const mask=pixels(ims.remove,80,80),repair=pixels(ims.repair,80,80),cover=pixels(ims.cover,80,80),owner=pixels(own,80,80);
  // Avoid caching a partially decoded image on a cold start.
  if(!d.some((v,i)=>i%4===3&&v)||!mask.some((v,i)=>i%4===3&&v)||!repair.some((v,i)=>i%4===3&&v))return false;
  const rentals=root.SundanceRentals;
  if(eq?.ski_boots||eq?.loanerboots){
   for(let j=0;j<d.length;j+=4)if(owner[j+3]&&owner[j]===150&&d[j+3]&&Math.max(d[j],d[j+1],d[j+2])>42){
    const lum=.3*d[j]+.59*d[j+1]+.11*d[j+2],t=clamp((lum-42)/125),dark=[62,36,34],light=[238,216,174],color=dark.map((v,k)=>Math.round(v+(light[k]-v)*t));
    const tone=rentals?.look?.()?.ski_boots?rentals.tint('ski_boots',color):color;for(let k=0;k<3;k++)d[j+k]=tone[k];
   }
  }
  const donor=new Uint8ClampedArray(d);
  for(let j=0;j<d.length;j+=4){if(mask[j+3])d.fill(0,j,j+4);if(repair[j+3]){if(repair[j+2]===2){d.set([21,16,25,255],j)}else{const n=(repair[j+1]*80+repair[j])*4;d.set(donor.slice(n,n+4),j)}}}
  bg.putImageData(data,0,0);
  const sample=pixels(straight,112,120),palette=new Map();for(let yy=96;yy<110;yy++)for(let xx=36;xx<77;xx++){const j=(yy*112+xx)*4,v=[sample[j],sample[j+1],sample[j+2]],hi=Math.max(...v),lo=Math.min(...v);if(sample[j+3]<128||hi<70||hi-lo<18)continue;const k=v.join(',');palette.set(k,(palette.get(k)||0)+1)}
  const main=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]?.split(',').map(Number)||[76,188,185];
  const equipment=(im,far)=>{const c=layer(im,96,96),a=ctx(c),p=a.getImageData(0,0,96,96),d=p.data;for(let j=0;j<d.length;j+=4)if(d[j+3]&&d[j+1]>d[j]+15&&d[j+2]>d[j]+15){const t=Math.max(d[j+1],d[j+2])/188;for(let k=0;k<3;k++)d[j+k]=Math.max(0,Math.min(255,Math.round(main[k]*t)))}a.putImageData(p,0,0);return c};
  const c=cv(96,96),cg=ctx(c),far=equipment(ims.far,true),near=equipment(ims.near,false);
  if(!ctx(far).getImageData(0,0,96,96).data.some((v,i)=>i%4===3&&v)||!ctx(near).getImageData(0,0,96,96).data.some((v,i)=>i%4===3&&v))return false;
  if(eq?.ski_poles)cg.drawImage(ims.pole,0,0);cg.drawImage(far,0,0);cg.drawImage(body,8,8);cg.drawImage(near,0,0);
  // Redraw the grabbing glove and attached boot above the near ski. Both
  // skis stay connected; the near hand wraps over the ski rather than floats.
  for(let j=0;j<d.length;j+=4)if(!cover[j+3])d.fill(0,j,j+4);
  bg.putImageData(data,0,0);cg.drawImage(body,8,8);
  rec={c,source,straight};if(skiSuitcaseCache.size>=32)skiSuitcaseCache.delete(skiSuitcaseCache.keys().next().value);skiSuitcaseCache.set(key,rec);
 }
 const k=w/80;g.imageSmoothingEnabled=false;g.drawImage(rec.c,Math.round(x-48*k),Math.round(y-80*k),Math.round(96*k),Math.round(96*k));return true;
}

function draw(g,id,img,x,y,w,progress=0,options={}){
 if(!get(id))return false;
 const view=options.view||'front',pose=poseFor(id,progress,view);
 if(drawPose(g,pose,x,y,w,options))return true;
 // While approved assets load, keep the real equipped skier, never a distorted snowboard pose.
 if(!img)return false;
 g.imageSmoothingEnabled=false;g.drawImage(img,Math.round(x-w/2),Math.round(y-w*57/64),w,w);return true;
}
/* The dressed skier as PNGs, for the minigames that do not load the atlas. */
function frames(eq){
 const out={};
 const S=typeof SundanceSprites!=='undefined'?SundanceSprites:root.SundanceSprites;
 if(!S||typeof document==='undefined')return out;
 for(const motion of ['glide','brake','turn-left','turn-right']){
  try{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(S.blake(g,'ski-'+motion,eq,32,57,64))out[motion]=c.toDataURL()}catch{}
 }
 // Trick poses in the same outfit, so the half-pipe and park match the mountain.
 for(const pose of ['front-neutral','left','right','rear-neutral','front-spread','front-mute']){const c=dressedPose(pose,eq);try{if(c)out['trick-'+pose]=c.toDataURL()}catch{}}
 return out;
}
function load(sent){
 const out={};
 for(const [k,src] of Object.entries(sent||{}))if(typeof src==='string'&&src.startsWith('data:image/png')){const im=new Image();im.src=src;out[k]=im}
 return out;
}
// Opposite-sport board variants use registered native upper bodies and the
// outfitted rear nollie lower body. Both boots stay attached to ONE snowboard.
const boardGrabCache=new WeakMap();
const boardGrabIds=['spreadeagle','mutegrab'];
function boardGrabCell(id,eq,board){
 if(!boardGrabIds.includes(id)||!board||(board.naturalWidth||board.width)!==112||(board.naturalHeight||board.height)!==120)return null;
 const spread=id==='spreadeagle',pose=spread?'rear-ski-spread-eagle':'rear-ski-mute-grab';
 if(!crossSportCellReady(pose,eq))return null;
 const sig=id+'|'+JSON.stringify(eq||{})+'|'+(root.SundanceRentals?.lookKey?.()||'');
 let cells=boardGrabCache.get(board);if(!cells){cells=new Map();boardGrabCache.set(board,cells)}if(cells.has(sig))return cells.get(sig);
 const canvas=()=>{const c=document.createElement('canvas');c.width=112;c.height=120;return c};
 const ctx=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g};
 const mask=(c,poly,extra=()=>true)=>{const g=ctx(c),d=g.getImageData(0,0,112,120);for(let y=0;y<120;y++)for(let x=0;x<112;x++){let keep=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[u,v]=poly[j];if((b>y+.5)!==(v>y+.5)&&x+.5<(u-a)*(y+.5-b)/(v-b)+a)keep=!keep}const k=(y*112+x)*4;if(!keep||!extra(x,y,d.data,k))d.data[k+3]=0}g.putImageData(d,0,0);return c};
 const lower=canvas();ctx(lower).drawImage(board,0,0);
 mask(lower,[[35,61],[39,56],[47,53],[52,49],[64,49],[65,59],[69,65],[73,65],[112,77],[112,120],[0,120],[0,69],[35,69]]);
 const upper=canvas();if(!drawPose(ctx(upper),pose,56,110,112,{view:'park',eq}))return null;
 if(spread)mask(upper,[[0,0],[112,0],[112,45],[101,45],[99,46],[89,46],[75,49],[71,61],[62,67],[38,67],[36,53],[23,49],[21,43],[17,41],[0,41]]);
 else mask(upper,[[0,0],[112,0],[112,73],[88,73],[80,65],[73,60],[67,62],[62,63],[37,69],[33,66],[30,60],[30,49],[22,42],[16,40],[0,40]],(x,y,p,k)=>!(x<31&&y>41)&&!(x>85&&y>68&&p[k+1]>p[k]*1.3&&p[k+2]>p[k]*1.1));
 const c=canvas(),g=ctx(c);
 if(spread)g.drawImage(lower,0,49,112,62,0,56,112,54);
 else {g.save();g.translate(112+7,0);g.scale(-1,1);g.drawImage(lower,0,49,112,62,0,50,112,49);g.restore()}
 // Complete the garment seam at the newly fitted waist. The native donor's
 // waistband was partly hidden under the old top, so fit coverage to this
 // registered torso instead of leaving it as a disconnected side fragment.
 const upperPixels=ctx(upper).getImageData(0,0,112,120).data;
 g.drawImage(upper,0,spread?0:4);
 if(eq&&Object.keys(eq).length&&root.SundanceBare){
  const bare=root.SundanceBare,off=bare.missing(eq),top=['gift-long-sleeve','gift-tee-pine','gift-tee-teal'].some(k=>eq[k]),d=g.getImageData(0,0,112,120),p=d.data;
  for(let y=0;y<120;y++)for(let x=0;x<112;x++){const i=(y*112+x)*4;if(p[i+3]<128)continue;const [r,v,b]=p.subarray(i,i+3);
   const upperY=y-(spread?0:4),onUpper=upperY>=0&&upperY<120&&upperPixels[(upperY*112+x)*4+3]>=128;
   const hand=spread?((x>=17&&x<=30||x>=88&&x<=103)&&y>=32&&y<=46):((x>=27&&x<=39&&y>=35&&y<=47)||(x>=88&&x<=99&&y>=64&&y<=76));
   if(onUpper&&hand&&r>35&&b>v*1.1&&r>v*1.1&&!eq['gift-knit-gloves']&&(off.gloves||eq.riding_gloves)){const ramp=off.gloves?bare.SKIN:[[54,62,55],[63,67,87],[181,117,76]];p.set(ramp[(r+v+b)>270?2:(r+v+b)>150?1:0],i)}
   if(off.pants&&!onUpper){const mid=spread?52:57,waist=spread?64:64-(x-52)*.23,depth=y-waist,box=eq['gift-boxers']||!eq['gift-panties'],span=box?17:Math.max(4,17-depth*1.1);
    if(depth>=-1&&depth<=(box?12:9)&&Math.abs(x-mid)<span&&r>120&&r>v&&v>b*.95){const ramp=bare.shorts(eq),tone=depth<1?0:(r+v+b>495?2:1);p.set(ramp[tone],i)}
   }
   // Remove residual tiny cuff/shoulder marks from the original ski shirt
   // when there is no shirt; maintain dark outer silhouette.
   if(off.jacket&&!top&&onUpper&&y>=34&&y<70&&((r>v*1.5&&b>v*1.2&&r>120)||(x>35&&x<76&&r>65&&b>v+12&&r>=b))){p.set(bare.SKIN[r+v+b>420?2:1],i)}
  }g.putImageData(d,0,0);
 }
 c.complete=true;c.naturalWidth=112;c.naturalHeight=120;
 if(cells.size>=32)cells.clear();cells.set(sig,c);return c;
}

// Opposite-sport Cat Track Flap: preserve the actual outfitted rear ski glide,
// including both contact points and poles. The existing 500ms cycle moves
// arms and their held poles; all lower body pixels stay fixed.
const skiFlapCache=new WeakMap();
function rearSkiFlapCell(straight,phase){
 if(!straight||(straight.naturalWidth||straight.width)!==112||(straight.naturalHeight||straight.height)!==120)return null;
 const flap=root.SundanceCatTrackFlap;if(!flap?.frameIndex)return null;const n=flap.frameIndex(phase);
 let cached=skiFlapCache.get(straight);if(!cached){cached=new Map();skiFlapCache.set(straight,cached)}if(cached.has(n))return cached.get(n);
 const canvas=()=>{const c=document.createElement('canvas');c.width=112;c.height=120;return c},ctx=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g};
 const native=canvas(),ng=ctx(native);ng.drawImage(straight,0,0);const full=ng.getImageData(0,0,112,120);
 const edge=y=>y<52?48:y<55?47:y<61?45:y<66?42:Math.max(26,42-(y-66)*.58);
 const arm=(x,y,side)=>y>=38&&(side<0?x<edge(y):x>112-edge(y));
 const layer=keep=>{const c=canvas(),g=ctx(c),data=g.createImageData(112,120);data.data.set(full.data);for(let y=0;y<120;y++)for(let x=0;x<112;x++)if(!keep(x,y))data.data[(y*112+x)*4+3]=0;g.putImageData(data,0,0);return c};
 const body=layer((x,y)=>!arm(x,y,-1)&&!arm(x,y,1)),out=canvas(),g=ctx(out),angle=[8,16,5,12][n];
 for(const side of [-1,1]){const a=layer((x,y)=>arm(x,y,side)),cx=side<0?45:67,cy=39;g.save();g.translate(cx,cy);g.rotate(-side*angle*Math.PI/180);g.drawImage(a,-cx,-cy);g.restore()}g.drawImage(body,0,0);
 out.complete=true;out.naturalWidth=112;out.naturalHeight=120;cached.set(n,out);return out;
}

// Ski Cat Track Flap for the existing forward-facing downhill and Pipeline
// camera. Preserve the actual layered rider, skis, boots, poles and gear.
// The lean cells are the game's native ski turn-left/right sprites, not
// snowboard profile artwork. Four wrist/arm beats share the approved clock.
const forwardFlapCache=new WeakMap();
function frontSkiFlapCell(base,motion,phase){
 if(!base||(base.naturalWidth||base.width)!==64||(base.naturalHeight||base.height)!==64||base.complete===false)return null;
 const flap=root.SundanceCatTrackFlap;if(!flap?.frameIndex)return null;
 const n=flap.frameIndex(phase),turn=motion==='turn-left'?-1:motion==='turn-right'?1:0,shift=turn*2,key=motion+'|'+n;
 let cells=forwardFlapCache.get(base);if(!cells){cells=new Map();forwardFlapCache.set(base,cells)}if(cells.has(key))return cells.get(key);
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=64;return c},ctx=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g};
 const native=make(),ng=ctx(native);ng.drawImage(base,0,0,64,64);const pixels=ng.getImageData(0,0,64,64);
 // Bent-at-the-waist silhouette: hips and ski/boot contact stay fixed;
 // shoulders curve behind a lowered, foreshortened head. The head is
 // still the actual equipped artwork, not a substitute face or helmet.
 const arm=(x,y,side)=>y>=27&&(side<0?x<(y<41?24+shift:21):x>=(y<41?41+shift:44));
 const layer=keep=>{const c=make(),g=ctx(c),d=g.createImageData(64,64);d.data.set(pixels.data);for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(!keep(x,y))d.data[(y*64+x)*4+3]=0;g.putImageData(d,0,0);return c};
 const body=layer((x,y)=>y>=27&&!arm(x,y,-1)&&!arm(x,y,1)),head=layer((x,y)=>y<27),out=make(),g=ctx(out),angle=[17,27,12,23][n];
 // Original knees, pants, skis and boots are unmoved.
 g.drawImage(body,0,39,64,25,0,39,64,25);
 // The raised upper back behind the head makes the fold read from front.
 g.drawImage(body,0,27,64,12,0,23,64,16);
 for(const side of [-1,1]){
  const a=layer((x,y)=>arm(x,y,side)),cx=(side<0?24:41)+shift,cy=29+turn*side*2;
  g.save();g.translate(cx,cy-3);g.rotate(-side*angle*Math.PI/180);g.drawImage(a,-cx,-cy);g.restore()
 }
 // Face points down; preserve the broad hair/helmet silhouette and place
 // the chin over the chest, rather than merely bobbing an upright rider.
 const dip=[16,17,15,16][n];
 g.drawImage(head,0,0,64,18,0,dip,64,18);
 g.drawImage(head,0,18,64,9,0,dip+18,64,6);
 // Nearest-neighbor rotation can leave a one- or two-pixel island at a
 // sleeve seam. Remove only tiny detached transformed pixels, never
 // pixels belonging to the stationary source body.
 const result=g.getImageData(0,0,64,64),d=result.data,stationary=ctx(body).getImageData(0,0,64,64).data,seen=new Uint8Array(4096);
 for(let i=0;i<4096;i++){if(seen[i]||!d[i*4+3])continue;const q=[i];seen[i]=1;let keep=false;
  for(let j=0;j<q.length;j++){const a=q[j],x=a%64,y=a>>6;if(stationary[a*4+3])keep=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(x+dx<0||x+dx>=64||y+dy<0||y+dy>=64)continue;const b=(y+dy)*64+x+dx;if(!seen[b]&&d[b*4+3]){seen[b]=1;q.push(b)}}}
  if(!keep&&q.length<=2)for(const a of q)d[a*4+3]=0;
 }g.putImageData(result,0,0);
 out.complete=true;out.naturalWidth=64;out.naturalHeight=64;cells.set(key,out);return out;
}
function drawFrontSkiFlap(g,base,motion,phase,x,y,w){
 const im=frontSkiFlapCell(base,motion,phase);if(!im)return false;
 g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x-w/2),Math.round(y-w*57/64),w,w);return true;
}
const api=Object.freeze({frontSkiFlapCell,drawFrontSkiFlap,LIST,ART,get,is,known,art,draw,drawPose,drawRearHopPress,drawRearAerial,drawRearTripod,drawRearWildcat,poseFor,frames,load,composeRearPenguin,drawRearPenguin,drawRearQuad,drawRearSpin2160,spin2160Phase,drawRearSkiSuitcase,boardGrabCell,rearSkiFlapCell});
root.SundanceSkiTricks=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
