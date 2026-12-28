/* Builds Polaroid pictures on a small native canvas from approved art. No UI screenshots. */
(function(root){'use strict';
const W=160,H=120,PRINT_W=172,PRINT_H=156,EXPORT_SCALE=6;
const R='lift-operator/assets/riders/', S='assets/characters/standing/', A='assets/world/';
/* The approved front-facing character sprites and Blake's outfit layers share one pixel scale,
   so they are used at their own size (groups) or doubled (selfies, portraits), never resampled.
   h is only for larger world art, which is reduced to that height with the finale's clean resize.
   silly lists approved art that looks different from the classic sprite. */
const rider=(name,file,extra={})=>({name,src:R+file+'.png',...extra});
const CAST={
 aubin:rider('Aubin','aubin',{selfieSrc:'assets/characters/finale/aubin-front.png'}),kelly:rider('Kelly','kelly'),brett:rider('Brett','brett'),cam:rider('Cam','cam'),
 rob:rider('Rob','rob',{silly:{src:S+'rob-hiding-tree.png',h:70,solo:true}}),tom:rider('Tom','tom'),caleb:rider('Caleb','caleb'),
 kasey:rider('Kasey','kasey'),kenzie:rider('Kenzie','kenz'),
 kelsie:rider('Kelsie','kelsie',{silly:{src:S+'kelsie-grumpy-snowboard.png',h:63}}),
 ollie:rider('Ollie','ollie',{kid:true,selfieSrc:S+'Ollie-Standing-No-Skis.png'}),rj:rider('RJ','rj',{kid:true,selfieSrc:S+'RJ-Standing-No-Skis.png'}),dottie:rider('Dottie','dottie',{kid:true}),
 dani:rider('Dani','dani'),nadia:rider('Nadia','nadia'),
 nadiaStudent:{name:'Nadia’s student',src:A+'nadia-student.png',kid:true},
 warmKid:{name:'Yurt kid',src:A+'warmKid.png',h:48,kid:true},
 yurtMom:rider('Yurt Mom','yurt-mom'),
 yurtCareMom:{name:'Yurt Grandma',src:A+'yurtCareMom.png'},
 patrol:rider('Ski Patrol','patrol'),
 bouncer:{name:'Bouncer',src:A+'owl-bar-bouncer.png',h:62},
 liftie:rider('Liftie','ray-liftie'),jakesLiftie:rider('Jake’s liftie','jakes-liftie'),
 jakesMidLiftie:{name:'Midload liftie',src:S+'jakes-midload-lifty.png'},
 flatheadLiftie:{name:'Flathead liftie',src:S+'flathead-lifty.png'},
 handleTowLiftie:{name:'Tow liftie',src:S+'handle-tow-lifty.png'},
 cafeStaff:rider('Café worker','cafe-staff'),
 giftStaff:{name:'Store worker',src:A+'general-store-staff.png',h:40,waist:true},
 owlStaff:{name:'Bartender',src:A+'owl-bar-bartender.png',waist:true}
};
const DYNAMIC=new Map(),waves={kasey:4,brett:5,rob:6};
const resetSubjects=()=>DYNAMIC.clear();
function registerSubject(id,name,art){if(!art)return null;DYNAMIC.set(id,{name,art});return id}
const hasSubject=id=>!!CAST[id]||DYNAMIC.has(id);
const hasWave=who=>who.some(id=>waves[id]);
const compatible=eq=>!!eq?.jacket&&!!eq?.blackpants&&!!eq?.boots&&!!eq?.gloves&&Object.entries(eq).every(([k,v])=>!v||['jacket','blackpants','boots','gloves'].includes(k));
const hugIndex=(who,outfit)=>who.length===2&&who.includes('blake')&&compatible(outfit)?({kasey:7,brett:8,rob:9}[who.find(x=>x!=='blake')]||0):0;
const hasHug=(who,outfit)=>!!hugIndex(who,outfit);
const cache=new Map();
function image(src){
 if(!cache.has(src))cache.set(src,new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>{cache.delete(src);ok(null)};im.src=src}));
 return cache.get(src)
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]}
/* Crop to visible pixels so height means head-to-boots. */
function trim(source,rect){
 const [sx,sy,sw,sh]=rect||[0,0,source.naturalWidth||source.width,source.naturalHeight||source.height];
 const [c,g]=canvas(sw,sh);g.drawImage(source,sx,sy,sw,sh,0,0,sw,sh);
 const d=g.getImageData(0,0,sw,sh).data;let l=sw,t=sh,r=0,b=0;
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(d[(y*sw+x)*4+3]>=128){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}
 if(r<l)return c;const [o,og]=canvas(r-l+1,b-t+1);og.drawImage(c,l,t,o.width,o.height,0,0,o.width,o.height);return o
}
/* Whole-number enlargement only. */
function sprite(art,k){
 const [c,g]=canvas(art.width*k,art.height*k);g.drawImage(art,0,0,c.width,c.height);
 const data=g.getImageData(0,0,c.width,c.height),p=data.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]<128?0:255;g.putImageData(data,0,0);return c
}
/* Large approved art is reduced once to the shared character scale. */
function reduce(art,h){
 if(!h||art.height<=h)return art;
 if(root.FinaleArt)return root.FinaleArt.fit(art,h,'photo-'+art.width+'x'+art.height+'-'+h+'-'+(art.photoKey||''));
 const [c,g]=canvas(Math.round(art.width*h/art.height),h);g.drawImage(art,0,0,c.width,c.height);return c
}
function blakeArt(outfit){
 /* SundanceSprites is a top-level const, so it is not a property of window. */
 const c=typeof SundanceSprites==='undefined'?null:SundanceSprites.composite('s-idle',outfit);return c?trim(c):null
}
async function blakeReady(outfit){
 for(let i=0;i<100;i++){const c=blakeArt(outfit);if(c)return c;await new Promise(ok=>setTimeout(ok,50))}
 throw Error('Blake’s sprite did not load')
}
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function snowGround(g,top){
 fill(g,'#edf5fc',0,top,W,H-top);
 for(let x=0;x<W;x+=8)fill(g,'#edf5fc',x,top-((x*7)%5),8,5);
 for(let i=0;i<130;i++){const x=(i*73+i*i*11)%W,y=top+3+(i*47+i*i*17)%(H-top-3);fill(g,['#d0e3f3','#dfedf9','#c1d6e5'][i%3],x,y,1+i%3,1)}
}
function neutralSky(g,shift){
 fill(g,'#9cc7e8',0,0,W,26);fill(g,'#b4d6ee',0,26,W,18);fill(g,'#cfe6f5',0,44,W,36);
 const ridge=(colour,base,rise,period,offset)=>{for(let x=0;x<W;x++){const p=((x+offset)%period)/period,y=Math.round(base-rise*(1-Math.abs(p*2-1)));fill(g,colour,x,y,1,80-y)}};
 ridge('#8fb2cf',68,28,112,shift+20);ridge('#c4daea',76,18,76,shift*3);
}
async function backdrop(scene,view){
 const [c,g]=canvas(W,H);fill(g,'#bcd9eb',0,0,W,H);
 if(scene.kind==='room'){
  const src=scene.image?await image(A+scene.image+'.png'):view.room;
  if(src){
   const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
   const x=Math.max(0,Math.min(w-W,Math.round((view.x??w/2)-W/2))),y=Math.max(0,Math.min(h-H,scene.top));
   fill(g,'#2b2430',0,0,W,H);g.drawImage(src,x,y,Math.min(W,w),Math.min(H,h),Math.max(0,(W-w)>>1),0,Math.min(W,w),Math.min(H,h));
   return c
  }
 }
 if(scene.kind==='room'||scene.kind==='plain'){fill(g,'#8b5a3c',0,0,W,H);for(let y=8;y<H;y+=10)fill(g,'#74493a',0,y,W,1);fill(g,'#4d342d',0,70,W,3);return c}
 if(scene.kind==='village'&&view.room){
  /* East Village: the actual street art around the buildings nearest Blake. */
  const x=Math.max(110,Math.min(230,Math.round((view.x||240)-W/2))),y=Math.max(30,Math.min(110,Math.round((view.y||190)-100)));
  g.drawImage(view.room,x,y,W,H,0,0,W,H);return c
 }
 /* The view from Bearclaw's deck belongs to the deck only. Everywhere else gets a plain sky. */
 if(scene.kind==='deck'){const view=await image(A+'bearclaw-v85/bearclaw-deck-view.png');if(view)g.drawImage(view,Math.min(80,scene.sky||0),0,W,80,0,0,W,80);else neutralSky(g,scene.sky||0)}
 else neutralSky(g,scene.sky||0);
 if(scene.kind==='deck'){
  fill(g,'#a37a55',0,76,W,H-76);
  for(let y=80;y<H;y+=6){fill(g,'#74553c',0,y,W,1);for(let x=(y/6%2)*28;x<W;x+=56)fill(g,'#967052',x,y+1,1,5)}
 }else snowGround(g,74);
 if(scene.cable){g.fillStyle='#31424a';for(let x=0;x<W;x++)g.fillRect(x,6+Math.round(x*.16),1,1)}
 for(const [file,x,y,k=1] of scene.art||[]){const im=await image(A+file+'.png');if(im)g.drawImage(im,x,y,im.naturalWidth*k,im.naturalHeight*k)}
 if(scene.kind==='deck'){
  fill(g,'#66503e',0,84,W,3);fill(g,'#d7e4e8',0,84,W,1);for(let x=7;x<W;x+=29)fill(g,'#5f4c3e',x,84,2,10);
  const table=await image(A+'bearclaw-v85/deck-picnic-table.png');if(table){g.drawImage(table,-18,90);g.drawImage(table,122,90)}
 }
 return c
}
const hasSilly=(who,mode)=>who.some(id=>{const x=CAST[id]?.silly;return !!x&&(!x.solo||mode==='portrait')});
async function actor(id,outfit,pose,mode){
 if(id==='blake')return {id,art:await blakeReady(outfit)};
 const dynamic=DYNAMIC.get(id);if(dynamic)return {id,kid:true,art:trim(dynamic.art)};
 const c=CAST[id];if(!c)return null;
 if(pose==='wave'&&waves[id]){const im=await image('assets/photo/poses/pose-'+waves[id]+'.png');if(im)return {id,art:trim(im)}}
 const look=pose==='silly'&&c.silly&&(!c.silly.solo||mode==='portrait')?c.silly:c;
 const src=pose==='classic'&&look.selfieSrc&&(mode!=='group'||id!=='ollie')?look.selfieSrc:look.src;
 const im=await image(src);if(!im)return null;
 const art=trim(im);art.photoKey=src;
 return {id,full:!!look.solo,kid:!!c.kid,waist:!!c.waist,art:reduce(art,look.h)}
}
/* Placement: whole-number scale, left edge and top. Returned back to front. */
function layout(mode,actors){
 if(mode==='landscape'||!actors.length)return [];
 const size=(a,k)=>[a.art.width*k,a.art.height*k];
 /* Portraits and selfies are chest-up: tall people run off the bottom, small ones show whole. */
 const top=(a,k,y)=>a.art.height*k<H-y?H-a.art.height*k:y;
 const place=(a,k,x,y)=>({a,k,x:Math.round(x),y:Math.round(y),w:size(a,k)[0],h:size(a,k)[1]});
 if(mode==='portrait'){const a=actors[0],k=a.full?1:2,[w,h]=size(a,k);return [place(a,k,(W-w)/2,a.full?H-h-5:top(a,k,14))]}
 if(mode==='selfie'){
  // This is the camera's point of view, not a third-person camera-holding pose.
  // Place the sprite heads inside the frame and the waist at its lower edge.
  // Integer-only scaling leaves the original face and outfit pixels intact.
  const blake=actors.find(a=>a.id==='blake')||actors[0],line=[blake,...actors.filter(a=>a!==blake)];
  if(line.length>=3){
   // Native back rows, larger near faces, with shoulders instead of dangling bodies.
   const kidOrder=a=>({rj:3,ollie:2,dottie:1}[a.id]||4);
   const sorted=line.slice(1).sort((a,b)=>(b.kid?0:1)-(a.kid?0:1)||(a.kid&&b.kid?kidOrder(b)-kidOrder(a):b.art.height-a.art.height));
   const near=[blake,...sorted.splice(-Math.min(2,sorted.length))],back=sorted.length>4?sorted.slice(0,Math.ceil(sorted.length/2)):[],mid=sorted.slice(back.length),out=[];
   for(const [row,top] of [[back,2],[mid,31]]){
    if(!row.length)continue;
    const few=sorted.length<=2&&row.length<=2;
    const scale=few?2:1,half=Math.ceil(Math.max(...row.map(a=>a.art.width*scale))/2);
    const gap=row.length>1?Math.min(row.length<=3?(few?58:42):W,Math.max(1,Math.floor((W-2*half-4)/(row.length-1)))):0;
    row.forEach((a,i)=>out.push({...place(a,scale,W/2+(i-(row.length-1)/2)*gap-a.art.width*scale/2,few?5:top),upper:Math.round(a.art.height*scale*.82)}));
   }
   let scales=near.map(a=>a.kid&&a.art.height>65?1:2),widths=()=>near.map((a,i)=>a.art.width*scales[i]),overlap=()=>Math.min(12,Math.floor(Math.min(...widths())*.23)),span=()=>widths().reduce((sum,v)=>sum+v,0)-overlap()*(near.length-1);
   while(span()>W-4&&scales.some(k=>k>1)){const wi=widths(),candidate=wi.map((v,i)=>({v,i})).filter(p=>scales[p.i]>1).sort((a,b)=>b.v-a.v)[0];scales[candidate.i]--;}
   let x=(W-span())/2;
   for(const [i,a] of near.entries()){
    const k=scales[i],h=a.art.height*k;
    out.push(place(a,k,x,Math.max(60,Math.round(H-h*(a.id==='dottie'?.78:.62)))));x+=a.art.width*k-overlap();
   }
   return out;
  }

  const shots=line.map(a=>({a,k:Math.max(1,Math.min(line.length===1?5:4,Math.round((a.kid||CAST[a.id]?.kid?145:174)/a.art.height)))}));
  const width=p=>p.a.art.width*p.k,overlap=()=>line.length>1?Math.min(20,Math.floor(Math.min(...shots.map(width))*.22)):0;
  const span=()=>shots.reduce((sum,p)=>sum+width(p),0)-overlap()*(shots.length-1);
  while(span()>W-4&&shots.some(p=>p.k>1)){
   const widest=shots.filter(p=>p.k>1).sort((a,b)=>width(b)-width(a))[0];widest.k--;
  }
  // Never lose a face if a multi-subject caller supplies more than the usual pair.
  // Additional people use a second, staggered row instead of off-screen placement.
  if(span()>W-4){
   const cut=Math.ceil(shots.length/2),rows=[shots.slice(0,cut),shots.slice(cut)],out=[];
   for(let r=0;r<rows.length;r++){const row=rows[r],gap=W/(row.length+1);
    row.forEach((p,i)=>out.push(place(p.a,p.k,gap*(i+1)-width(p)/2,r?H*.55:H*.12)));
   }
   return out;
  }
  let x=(W-span())/2;const out=[];
  for(let i=0;i<shots.length;i++){
   const p=shots[i],h=p.a.art.height*p.k,y=Math.max(3,Math.min(H-10,Math.round(H-h*.62)));
   out.push(place(p.a,p.k,x,y));
   x+=width(p)-overlap();
  }
  return out.reverse();
 }
 /* Group: Blake in the middle of the front row, shorter people in front, taller behind and between. */
 const blake=actors.find(a=>a.id==='blake'),others=actors.filter(a=>a!==blake).sort((a,b)=>b.art.height-a.art.height);
 const n=actors.length,rows=n<4?1:n>12?3:2,short=others.filter(a=>a.art.height<55).length,front=Math.min(n-1,Math.max(Math.ceil(n/2),short+1)),counts=rows===1?[n]:rows===2?[n-front,front]:[Math.floor(n/3),Math.floor((n+1)/3),Math.floor((n+2)/3)];
 // A three-row crowd needs a little more clearance below the rear faces.
 const feet=rows===1?[112]:rows===2?[92,116]:[65,94,116];
 const lines=[];let at=0;
 counts.forEach((c,r)=>{const front=r===rows-1,take=front&&blake?c-1:c;const line=others.slice(at,at+take);at+=take;if(front&&blake)line.splice(Math.floor(line.length/2),0,blake);lines.push(line)});
 const gap=Math.min(rows===1?34:30,Math.floor(120/(Math.max(...counts)-.5))),out=[];
 lines.forEach((line,r)=>{
  /* Equal rows are shifted half a place apart so no face sits behind another. */
  const even=rows>1&&Math.abs(line.length-(lines[r+1]||lines[r-1]).length)%2===0?(r%2===0?-gap/4:gap/4):0;
  line.forEach((a,i)=>{const cx=W/2+(i-(line.length-1)/2)*gap+even;out.push(place(a,1,cx-a.art.width/2,feet[r]-a.art.height))})
 });
 return out
}
// Replace the original lowered sleeve only in the selfie. The world avatar
// and its equipment remain untouched. The bottom-relative shoulder/torso
// cut follows the layered s-idle pose even when its helmet changes height.
function selfieBody(art){
 const [c,g]=canvas(art.width,art.height);g.drawImage(art,0,0);
 const side=Math.max(1,Math.round(art.width/2-6));
 const y0=Math.max(0,art.height-29);g.clearRect(0,y0,side,13);
 // Reclose the dark torso outline exposed by the moved sleeve.
 const d=g.getImageData(0,0,c.width,c.height).data;
 for(let y=y0;y<Math.min(c.height,y0+13);y++){if(d[(y*c.width+side)*4+3]>=128)fill(g,'#171722',side,y,1,1)}
 return c;
}
/* A little of the picture-taker's sleeve enters the lower corner in a real
 * selfie. Use the current avatar's own sleeve pixels, on its integer pixel
 * grid; the hand and camera remain beyond the lens/frame. */
function selfieArm(g,p){
 const a=p.a.art,w=a.width,h=a.height,k=p.k,d=a.getContext('2d').getImageData(0,0,w,h).data;
 const shades=new Map();
 for(let y=Math.floor(h*.45);y<Math.ceil(h*.66);y++)for(let x=0;x<Math.ceil(w*.35);x++){
  const i=(y*w+x)*4,r=d[i],gg=d[i+1],b=d[i+2];if(d[i+3]<128||Math.max(r,gg,b)<48)continue;
  const key=[r,gg,b].join(',');shades.set(key,(shades.get(key)||0)+1);
 }
 const ranked=[...shades].sort((a,b)=>b[1]-a[1]).map(([key])=>key.split(',').map(Number));
 if(!ranked.length)return;
 const main=ranked[0],lum=c=>c[0]*.30+c[1]*.59+c[2]*.11,shade=ranked.filter(c=>lum(c)<lum(main)*.90).sort((a,b)=>lum(b)-lum(a))[0]||main.map(c=>Math.floor(c*.68));
 const colour=c=>'rgb('+c.join(',')+')';
 // The camera is reaching out from the shoulder, not toward the ground.
 // Draw leftward along the camera axis with an expanding sleeve silhouette.
 // The foreshortened near end passes completely beyond the left frame edge.
 const x0=Math.round((p.x+p.w*.26)/k),y0=Math.round((p.y+p.h*.43)/k),xEnd=-4;
 const n=x0-xEnd,angle=.86;
 for(let j=0;j<=n;j++){
  const t=j/n,x=(x0-j)*k,cy=Math.round(y0-j*angle),r=Math.round(2+4*t);
  fill(g,'#171722',x,(cy-r-1)*k,k,(r*2+3)*k);
  fill(g,colour(main),x,(cy-r)*k,k,(r*2+1)*k);
  fill(g,colour(shade),x,(cy+r-1)*k,k,2*k);
 }

}
async function compose({scene,view={},mode,who=[],outfit={},pose='classic',object=null}){
 if(object?.file){const im=await image('assets/world/'+object.file);if(im){
  const bg=await backdrop({...scene,art:[],peopleArt:undefined},view),g=bg.getContext('2d'),src=trim(im);
  const k=Math.min(3,Math.max(1,Math.floor(Math.min(140/src.width,104/src.height)))),w=Math.min(140,src.width*k),h=Math.round(src.height*w/src.width),fitH=Math.min(104,h),fitW=Math.round(w*fitH/h);
  g.imageSmoothingEnabled=false;g.drawImage(src,Math.round((W-fitW)/2),Math.max(7,H-fitH-8),fitW,fitH);return bg
 }}
 if(object?.art){const [c,g]=canvas(W,H);g.drawImage(object.art,0,12,W,120,0,0,W,H);return c}
 const framed=who.length&&mode!=='group'&&scene.peopleArt;
 const bg=await backdrop(framed?{...scene,art:scene.peopleArt}:scene,view),g=bg.getContext('2d');g.imageSmoothingEnabled=false;
 if(pose==='hug'&&hasHug(who,outfit)){const im=await image('assets/photo/poses/pose-'+hugIndex(who,outfit)+'.png');if(im){const src=trim(im);const k=mode==='selfie'?Math.max(2,Math.min(4,Math.floor((W-4)/src.width))):2,art=sprite(src,k);g.drawImage(art,Math.round((W-art.width)/2),mode==='selfie'?Math.max(3,Math.round(H-art.height*.62)):Math.round((H-art.height)/2));return bg}}
 const actors=[];for(const id of who){const a=await actor(id,outfit,pose,mode);if(a)actors.push(a)}
 for(const p of layout(mode,actors)){
  const s=sprite(mode==='selfie'&&p.a.id==='blake'?selfieBody(p.a.art):p.a.art,p.k);
  if(mode!=='selfie'&&!p.a.waist&&p.y+p.h<=H){g.fillStyle='rgba(36,55,82,.22)';g.fillRect(p.x+3,p.y+p.h-2,Math.max(2,p.w-6),3)}
  if(p.upper)g.drawImage(s,0,0,s.width,Math.min(s.height,p.upper),p.x,p.y,s.width,Math.min(s.height,p.upper));else g.drawImage(s,p.x,p.y);
  if(mode==='selfie'&&p.a.id==='blake')selfieArm(g,p);
  if(p.a.waist&&p.k===1){const y=p.y+p.h;fill(g,'#4d342d',p.x-6,y-1,p.w+12,3);fill(g,'#8b5a3c',p.x-6,y+2,p.w+12,9)}
 }
 return bg
}
function fit(g,text,width){
 if(g.measureText(text).width<=width)return text;
 while(text.length>1&&g.measureText(text+'…').width>width)text=text.slice(0,-1);
 return text+'…'
}
const displayName=id=>id==='blake'?'Blake':CAST[id]?.name||DYNAMIC.get(id)?.name||id;
function subjectLine(meta){const who=meta.who||[];return !who.length?'Scenery':who.length>3?displayName(who[0])+' + '+(who.length-1)+' friends':who.map(displayName).join(' & ')}
/* Text is drawn apart and hardened to single pixels, so captions stay sharp when enlarged. */
function label(g,text,y,colour){
 const [c,t]=canvas(PRINT_W,PRINT_H);t.font='16px MonogramExtended,monospace';t.textAlign='center';t.fillStyle=colour;t.fillText(fit(t,text,162),86,y);
 const d=t.getImageData(0,0,PRINT_W,PRINT_H),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]<110?0:255;t.putImageData(d,0,0);g.drawImage(c,0,0)
}
/* White-bordered Polaroid at native size: location first, then the caption or who is in it. */
function print(photo,meta,scale=1){
 const [c,g]=canvas(PRINT_W,PRINT_H);
 fill(g,'#243752',0,0,PRINT_W,PRINT_H);fill(g,'#fffdf1',1,1,PRINT_W-2,PRINT_H-2);
 fill(g,'#d8d2bd',5,5,W+2,H+2);g.drawImage(photo,6,6,W,H);
 label(g,meta.place||'Sundance',138,'#243752');
 label(g,meta.caption||subjectLine(meta),150,'#3f5670');
 if(scale===1)return c;
 const [big,bg]=canvas(PRINT_W*scale,PRINT_H*scale);bg.drawImage(c,0,0,big.width,big.height);return big
}
async function raiseArt(outfit){if(compatible(outfit)){const im=await image('assets/photo/poses/pose-2.png');if(im){const [c,g]=canvas(50,56);g.drawImage(im,0,0);return c.toDataURL()}}const art=await blakeReady(outfit),[c,g]=canvas(64,64),im=await image('assets/photo/poses/pose-2.png');
 const x=Math.round((64-art.width)/2),y=64-art.height;g.drawImage(art,x,y);
 if(im){/* approved lens and hands over the currently worn outfit */g.drawImage(im,16,13,10,8,Math.round(32-art.width*.15),y+Math.round(art.height*.22),Math.max(8,Math.round(art.width*.38)),Math.max(7,Math.round(art.height*.18)))}
 return c.toDataURL()}
const toBlob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Could not render the photo')),'image/png'));
root.SundancePhotoCompositor={W,H,EXPORT_SCALE,CAST,compose,print,layout,hasSilly,hasWave,hasHug,hasSubject,registerSubject,resetSubjects,raiseArt,image,toBlob,displayName,subjectLine};
if(typeof module==='object'&&module.exports)module.exports=root.SundancePhotoCompositor;
})(typeof globalThis==='object'?globalThis:this);
