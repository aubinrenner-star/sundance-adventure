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
function buildRearAerial(id,eq,straight){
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
const api=Object.freeze({LIST,ART,get,is,known,art,draw,drawPose,drawRearHopPress,drawRearAerial,poseFor,frames,load});
root.SundanceSkiTricks=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
