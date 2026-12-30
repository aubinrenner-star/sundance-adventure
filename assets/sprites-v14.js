/* Build 14 – shared game and QA renderer. All source PNGs preserved. */
const SundanceSprites = (() => {
 const names={"jacket": "ski-swap-jacket", "blackpants": "thrift-store-seconds", "pants": "staff-issued-reds", "gloves": "lost-and-founds-gloves", "helmet": "bike-helmet", "goggles": "fog-machines-goggles", "board": "yard-sale-special", "boots": "rental-retirees", "bindings": "k2-step-ins", "skis": "staff-loaner-skis", "loanerboots": "staff-loaner-ski-boots", "ski_helmet": "ski-helmet", "ski_goggles": "ski-goggles", "riding_gloves": "riding-gloves", "snowboard_bindings": "snowboard-bindings", "insulated_jacket": "insulated-jacket", "snow_pants": "snow-pants", "ski_boots": "ski-boots", "snowboard_boots": "snowboard-boots", "shop_skis": "shop-skis", "ski_poles": "ski-poles", "all_mountain_snowboard": "all-mountain-snowboard", "splitboard": "splitboard"}, poses={"s-idle": {"index": 0, "rect": [0, 0, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "S", "motion": "idle"}, "s-step-a": {"index": 1, "rect": [64, 0, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "S", "motion": "step-a"}, "s-step-b": {"index": 2, "rect": [128, 0, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "S", "motion": "step-b"}, "n-idle": {"index": 3, "rect": [192, 0, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "N", "motion": "idle"}, "n-step-a": {"index": 4, "rect": [256, 0, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "N", "motion": "step-a"}, "n-step-b": {"index": 5, "rect": [0, 64, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "N", "motion": "step-b"}, "e-idle": {"index": 6, "rect": [64, 64, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "E", "motion": "idle"}, "e-step-a": {"index": 7, "rect": [128, 64, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "E", "motion": "step-a"}, "e-step-b": {"index": 8, "rect": [192, 64, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "E", "motion": "step-b"}, "w-idle": {"index": 9, "rect": [256, 64, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "W", "motion": "idle"}, "w-step-a": {"index": 10, "rect": [0, 128, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "W", "motion": "step-a"}, "w-step-b": {"index": 11, "rect": [64, 128, 64, 64], "anchor": [32, 56], "state": "walk", "facing": "W", "motion": "step-b"}, "ski-glide": {"index": 12, "rect": [128, 128, 64, 64], "anchor": [32, 57], "state": "ski", "facing": "S", "motion": "glide"}, "ski-turn-left": {"index": 13, "rect": [192, 128, 64, 64], "anchor": [32, 57], "state": "ski", "facing": "S", "motion": "turn-left"}, "ski-turn-right": {"index": 14, "rect": [256, 128, 64, 64], "anchor": [32, 57], "state": "ski", "facing": "S", "motion": "turn-right"}, "ski-brake": {"index": 15, "rect": [0, 192, 64, 64], "anchor": [32, 57], "state": "ski", "facing": "S", "motion": "brake"}, "snowboard-glide": {"index": 16, "rect": [64, 192, 64, 64], "anchor": [32, 57], "state": "snowboard", "facing": "S", "motion": "glide"}, "snowboard-turn-left": {"index": 17, "rect": [128, 192, 64, 64], "anchor": [32, 57], "state": "snowboard", "facing": "S", "motion": "turn-left"}, "snowboard-turn-right": {"index": 18, "rect": [192, 192, 64, 64], "anchor": [32, 57], "state": "snowboard", "facing": "S", "motion": "turn-right"}, "snowboard-brake": {"index": 19, "rect": [256, 192, 64, 64], "anchor": [32, 57], "state": "snowboard", "facing": "S", "motion": "brake"}}, npcBounds={"cam": {"image": "assets/world/cam.png", "bounds": [0, 0, 286, 362], "size": [286, 362], "anchor": "bottom center"}, "aubin": {"image": "assets/world/aubin.png", "bounds": [0, 0, 31, 60], "size": [31, 60], "anchor": "bottom center"}, "aubin-seated-bench": {"image": "assets/world/aubin-seated-bench.png", "bounds": [131, 39, 1046, 1416], "size": [1086, 1448], "anchor": "bottom center"}, "warmKid": {"image": "assets/world/warmKid.png", "bounds": [8, 8, 174, 355], "size": [182, 363], "anchor": "bottom center"}, "ski-kid2": {"image": "assets/world/ski-kid2.png", "bounds": [8, 8, 233, 305], "size": [241, 313], "anchor": "bottom center"}, "snowboard-kid4": {"image": "assets/world/snowboard-kid4.png", "bounds": [8, 8, 224, 319], "size": [232, 327], "anchor": "bottom center"}, "ski-kid4": {"image": "assets/world/ski-kid4.png", "bounds": [8, 8, 233, 302], "size": [241, 310], "anchor": "bottom center"}, "cafeStaff": {"image": "assets/world/cafeStaff.png", "bounds": [0, 0, 347, 470], "size": [348, 702], "anchor": "bottom center"}, "kelly": {"image": "assets/world/kelly.png", "bounds": [8, 8, 232, 404], "size": [240, 412], "anchor": "bottom center"}, "warmKidMug": {"image": "assets/world/warmKidMug.png", "bounds": [8, 8, 181, 355], "size": [189, 363], "anchor": "bottom center"}, "snowboard-kid3": {"image": "assets/world/snowboard-kid3.png", "bounds": [8, 8, 223, 320], "size": [231, 328], "anchor": "bottom center"}, "snowboard-kid1": {"image": "assets/world/snowboard-kid1.png", "bounds": [8, 8, 225, 316], "size": [233, 324], "anchor": "bottom center"}, "yurtMom": {"image": "assets/world/yurtMom.png", "bounds": [0, 0, 34, 60], "size": [34, 60], "anchor": "bottom center"}, "yurtCareMom": {"image": "assets/world/yurtCareMom.png", "bounds": [0, 0, 34, 60], "size": [34, 60], "anchor": "bottom center"}, "ski-kid3": {"image": "assets/world/ski-kid3.png", "bounds": [8, 8, 232, 302], "size": [240, 310], "anchor": "bottom center"}, "snowboard-kid2": {"image": "assets/world/snowboard-kid2.png", "bounds": [8, 8, 224, 322], "size": [232, 330], "anchor": "bottom center"}, "ski-kid1": {"image": "assets/world/ski-kid1.png", "bounds": [8, 8, 230, 300], "size": [238, 308], "anchor": "bottom center"}}, layerRules={"ski-swap-jacket": {"slot": "torso", "inventoryArtFilename": "Ski-Swap-Jacket-48x64.png", "atlas": "layers/ski-swap-jacket.png", "drawIn": ["walk", "ski", "snowboard"]}, "insulated-jacket": {"slot": "torso", "inventoryArtFilename": "Insulated-Jacket.png", "atlas": "layers/insulated-jacket.png", "drawIn": ["walk", "ski", "snowboard"]}, "thrift-store-seconds": {"slot": "legs", "inventoryArtFilename": "Thrift-Store-Seconds-48x64.png", "atlas": "layers/thrift-store-seconds.png", "drawIn": ["walk", "ski", "snowboard"]}, "staff-issued-reds": {"slot": "legs", "inventoryArtFilename": "Staff-Issued-Reds-48x64.png", "atlas": "layers/staff-issued-reds.png", "drawIn": ["walk", "ski", "snowboard"]}, "snow-pants": {"slot": "legs", "inventoryArtFilename": "Snow-Pants.png", "atlas": "layers/snow-pants.png", "drawIn": ["walk", "ski", "snowboard"]}, "rental-retirees": {"slot": "boots", "inventoryArtFilename": "Rental-Retirees-Simplified-48x64.png", "atlas": "layers/rental-retirees.png", "drawIn": ["walk", "ski", "snowboard"]}, "snowboard-boots": {"slot": "boots", "inventoryArtFilename": "Snowboard-Boots.png", "atlas": "layers/snowboard-boots.png", "drawIn": ["walk", "ski", "snowboard"]}, "ski-boots": {"slot": "boots", "inventoryArtFilename": "Ski-Boots.png", "atlas": "layers/ski-boots.png", "drawIn": ["walk", "ski", "snowboard"]}, "staff-loaner-ski-boots": {"slot": "boots", "inventoryArtFilename": "Staff-Loaner-Ski-Boots-64x64-REVIEW.png", "atlas": "layers/staff-loaner-ski-boots.png", "drawIn": ["walk", "ski", "snowboard"]}, "lost-and-founds-gloves": {"slot": "hands", "inventoryArtFilename": "Lost-and-Founds-Gloves-48x64.png", "atlas": "layers/lost-and-founds-gloves.png", "drawIn": ["walk", "ski", "snowboard"]}, "riding-gloves": {"slot": "hands", "inventoryArtFilename": "Upgraded-Gloves.png", "atlas": "layers/riding-gloves.png", "drawIn": ["walk", "ski", "snowboard"]}, "bike-helmet": {"slot": "helmet", "inventoryArtFilename": "Bike-Helmet-48x64.png", "atlas": "layers/bike-helmet.png", "drawIn": ["walk", "ski", "snowboard"]}, "ski-helmet": {"slot": "helmet", "inventoryArtFilename": "Ski-Helmet.png", "atlas": "layers/ski-helmet.png", "drawIn": ["walk", "ski", "snowboard"]}, "fog-machines-goggles": {"slot": "goggles", "inventoryArtFilename": "Fog-Machines-Goggles-48x64.png", "atlas": "layers/fog-machines-goggles.png", "drawIn": ["walk", "ski", "snowboard"]}, "ski-goggles": {"slot": "goggles", "inventoryArtFilename": "Ski-Goggles.png", "atlas": "layers/ski-goggles.png", "drawIn": ["walk", "ski", "snowboard"]}, "yard-sale-special": {"slot": "board", "inventoryArtFilename": "Yard-Sale-Special-48x64.png", "atlas": "layers/yard-sale-special.png", "drawIn": ["snowboard"]}, "all-mountain-snowboard": {"slot": "board", "inventoryArtFilename": "All-Mountain-Snowboard.png", "atlas": "layers/all-mountain-snowboard.png", "drawIn": ["snowboard"]}, "splitboard": {"slot": "board", "inventoryArtFilename": "Splitboard.png", "atlas": "layers/splitboard.png", "drawIn": ["snowboard"]}, "staff-loaner-skis": {"slot": "skis", "inventoryArtFilename": "Staff loaner skis \u2014 Bag icon.png", "atlas": "layers/staff-loaner-skis.png", "drawIn": ["ski"]}, "shop-skis": {"slot": "skis", "inventoryArtFilename": "Skis.png", "atlas": "layers/shop-skis.png", "drawIn": ["ski"]}, "k2-step-ins": {"slot": "bindings", "inventoryArtFilename": "K2-Step-Ins-Simplified-48x64.png", "atlas": "layers/k2-step-ins.png", "drawIn": ["snowboard"]}, "snowboard-bindings": {"slot": "bindings", "inventoryArtFilename": "Snowboard-Bindings.png", "atlas": "layers/snowboard-bindings.png", "drawIn": ["snowboard"]}, "ski-poles": {"slot": "poles", "inventoryArtFilename": "Ski-Poles.png", "atlas": "layers/ski-poles.png", "drawIn": ["ski"]}}, slotOrder=["board", "skis", "poles", "base", "legs", "torso", "hands", "bindings", "boots", "helmet", "goggles"];
 names['blackhawk-flight-helmet']='blackhawk-flight-helmet';layerRules['blackhawk-flight-helmet']={slot:'helmet',drawIn:['walk','ski','snowboard']};
 for(const id of ["gift-hoodie", "gift-hoodie-navy", "gift-hoodie-olive"]){names[id]=id;layerRules[id]={slot:'torso',drawIn:['walk','ski','snowboard']}}
 const casual={"gift-cap":"helmet","gift-beanie":"helmet","gift-sunglasses":"goggles","gift-knit-gloves":"hands","gift-socks":"boots","gift-long-sleeve":"torso","gift-tee-teal":"torso","gift-tee-pine":"torso"};
 for(const [id,slot] of Object.entries(casual)){names[id]=id;layerRules[id]={slot,drawIn:['walk','ski','snowboard'],underlayer:true}}
 const layers={}, students={}, npcs={}, cache=new Map(), npcCache=new Map();
 function load(url){if(typeof Image==='undefined') return null; const img=new Image();img.src=(typeof SUNDANCE_SPRITE_ROOT==='string'?SUNDANCE_SPRITE_ROOT:'')+url;return img}
 const ready=im=>!!(im&&im.complete&&im.naturalWidth&&im.naturalHeight);
 for(const n of ['base',...Object.values(names)])layers[n]=load('assets/characters/layers-crew-v27/'+n+'.png');
 for(const sport of ['ski','snowboard'])for(let i=1;i<=4;i++)for(const motion of ['glide','turn-left','turn-right','brake']){const n=sport+'-student-'+i+'-'+motion;students[n]=load('assets/characters/student-motion/'+n+'.png')}
 for(const n of Object.keys(npcBounds))npcs[n]=load(npcBounds[n].image);
 // Unmounted world variants are separate from the approved riding PNGs.
 for(const [name,file] of Object.entries({'cam-standing':'cam.png','ollie-standing':'Ollie-Standing-No-Skis.png','nadia-side-standing':'Nadia-Side-Standing-No-Skis.png','nadia-student-side-standing':'Nadia-Student-Side-Standing-No-Skis.png'}))npcs[name]=load('assets/characters/standing/'+file);
 for(const n of ['ski-flag','snowboard-flag','lift','dani','nadia','nadia-student','nadia-side','nadia-student-side','patrol-standing'])npcs[n]=load('assets/world/'+n+'.png');
 function mode(key){return key.startsWith('ski-')?'ski':key.startsWith('snowboard-')?'snowboard':'walk'}
 function visible(key,eq){
   const kind=mode(key), active=new Map();
   for(const [id,n] of Object.entries(names)){const rule=layerRules[n];if(eq['blackhawk-flight-helmet']&&(rule.slot==='goggles'||rule.slot==='helmet'&&id!=='blackhawk-flight-helmet'))continue;if(eq[id]&&rule.drawIn.includes(kind)&&(!rule.underlayer||!active.has(rule.slot)))active.set(rule.slot,n)}
   // Loaner and rental skis come with poles: nobody skis without them.
   if(kind==='ski'&&active.has('skis')&&!active.has('poles'))active.set('poles','ski-poles');
   return slotOrder.map(slot=>slot==='base'?'base':active.get(slot)).filter(Boolean)
 }
 function underwearId(eq){return eq?.['gift-panties']?'gift-panties':eq?.['gift-boxers']?'gift-boxers':''}
 function paintUnderwear(g,frame,eq){
 const id=underwearId(eq);if(!id)return;
 const image=g.getImageData(0,0,64,64),p=image.data;
 const pink=id==='gift-panties',ramp=pink?[[75,20,43],[161,34,76],[218,79,116],[245,133,161]]:[[18,30,58],[39,63,114],[79,107,162],[145,188,221]];
 const first=frame.index===0?34:([3,6,9].includes(frame.index)?37:([15,19].includes(frame.index)?38:36));
 const end=frame.index===0?41:([3,6,9].includes(frame.index)?45:44);
 const white=(x,y)=>{const i=(y*64+x)*4;return p[i+3]>=200&&Math.min(p[i],p[i+1],p[i+2])>=185&&Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])<=45};
 const sets=[];for(let y=first;y<=end;y++){const xs=[];for(let x=24;x<=40;x++)if(white(x,y))xs.push(x);sets.push(xs)}
 const mainXs=sets.flat();if(!mainXs.length)return;
 const mid=(Math.min(...mainXs)+Math.max(...mainXs))/2;
 const put=(x,y,rgb)=>{const i=(y*64+x)*4;p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2]};
 const skin=(x,y)=>{for(let t=end+2;t<=Math.min(end+7,51);t++){const i=(t*64+x)*4;if(p[i+3]>180&&p[i]>150&&p[i]>p[i+1]+15&&p[i+1]>p[i+2]+10)return [p[i],p[i+1],p[i+2]];}return [234,180,135]};
 const side=frame.facing==='E'||frame.facing==='W',rear=frame.facing==='N';
 // Rear thong: continuous waistband and a narrow covered center panel.
 if(pink&&rear){
  for(let y=first;y<=end;y++){
   const xs=sets[y-first];if(!xs.length)continue;const lo=Math.min(...xs),hi=Math.max(...xs),t=y-first;
   const half=[7,7,5,4,3,2,1.5,1.5,1.5,1.5][Math.min(t,9)];
   const left=Math.max(lo,Math.ceil(mid-half)),right=Math.min(hi,Math.floor(mid+half));
   for(let x=lo;x<=hi;x++){
    const i=(y*64+x)*4;if(p[i+3]<200)continue;
    if(x>=left&&x<=right){put(x,y,t===0?ramp[0]:t===1?ramp[3]:x===left||x===right?ramp[0]:ramp[1]);}
    else if(white(x,y)||Math.max(p[i],p[i+1],p[i+2])<95)put(x,y,[234,180,135]);
   }
  }
  // Replace the old horizontal boxer hem where upper legs continue; never touch the surrounding outline.
  const xs=sets.at(-1);if(xs.length){const lo=Math.min(...xs),hi=Math.max(...xs),y=end+1;for(let x=lo;x<=hi;x++){const i=(y*64+x)*4;if(p[i+3]>=200&&Math.max(p[i],p[i+1],p[i+2])<95){if(Math.abs(x-mid)<=1.5)put(x,y,ramp[0]);else put(x,y,[234,180,135]);}}}
  g.putImageData(image,0,0);return;
 }

 for(let y=first;y<=end;y++){
  const xs=sets[y-first],lo=Math.min(...xs),hi=Math.max(...xs);
  // Brief leg openings: leave full seat coverage, only taper lower outer corners.
  const taper=pink?(rear?(y>=end-4?Math.min(4,1+y-(end-4)):0):(y>=end-3?(y===end-3?1:y===end-2?2:3):0)):0;
  const safeTaper=rear?Math.min(taper,Math.max(0,Math.floor((hi-lo-4)/2))):taper;const cutL=lo+safeTaper,cutR=hi-safeTaper;
  for(const x of xs){
   if(taper&&hi-lo>=6&&((x<cutL)||(x>cutR))){put(x,y,[234,180,135]);continue}
   const waistband=y===first||y===first+1;
   const edge=taper&&(x===cutL||x===cutR);
   let color=waistband?ramp[y===first?0:3]:edge?ramp[0]:ramp[1];
   if(!waistband&&!edge&&y!==end&&x===lo)color=ramp[2];
   put(x,y,color);
  }
  // Briefs have a continuous fabric panel. Only replace the old internal seam,
  // never exterior silhouette, skin, transparent pixels or the lower hem.
  if(pink&&hi-lo>=4)for(let x=cutL+1;x<cutR;x++){
   const i=(y*64+x)*4;
   if(p[i+3]>=200&&Math.max(p[i],p[i+1],p[i+2])<95)put(x,y,y===first?ramp[0]:y===first+1?ramp[3]:ramp[1]);
  }
 }
 if(pink){
  const xs=sets.at(-1);if(xs.length){let lo=Math.min(...xs),hi=Math.max(...xs);for(const x of (rear?[lo,lo+1,lo+2,lo+3,hi-3,hi-2,hi-1,hi]:[lo,lo+1,lo+2,hi-2,hi-1,hi])){const y=end+1,i=(y*64+x)*4;if(p[i+3]>180&&Math.max(p[i],p[i+1],p[i+2])<85)put(x,y,skin(x,y));}}
 }
 // Tiny Sundance sun mark; deliberately just a gold pixel pair, not illegible text.
 
 g.putImageData(image,0,0);
}
 function composite(key,eq){
   const frame=poses[key];if(!frame)return null;
   const list=visible(key,eq),signature=key+'|'+list.join(',')+'|'+underwearId(eq)+'|'+(globalThis.SundanceRentals?.lookKey()||'');
   if(cache.has(signature))return cache.get(signature);
   // Do not publish a partly loaded avatar, or sample neighboring cells.
   if(list.some(n=>!ready(layers[n])||layers[n].naturalWidth!==320||layers[n].naturalHeight!==256))return null;
   const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
   for(const n of list){g.drawImage(globalThis.SundanceRentals?.paint(Object.keys(names).find(id=>names[id]===n),layers[n])||layers[n],...frame.rect,0,0,64,64);if(n==='base'&&!list.some(n=>layerRules[n]?.slot==='legs'))paintUnderwear(g,frame,eq)}
   if(cache.size>=192)cache.delete(cache.keys().next().value);
   cache.set(signature,c);return c
 }
 function blake(g,key,eq,anchorX,anchorY,size=32,drawHeight=size){
   const c=composite(key,eq);if(!c)return false;const a=poses[key].anchor;
   g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(anchorX-a[0]*size/64),Math.round(anchorY-a[1]*drawHeight/64),size,drawHeight);return true
 }
 // Standing or gliding on skis where Blake moves freely, in the direction he faces. Same art scale as every other pose.
 const skiCache=new Map();
 function ski(g,eq,x,y,elapsed,facing,size=32){
   if(facing!=='l'&&facing!=='r'&&facing!=='u')return blake(g,'ski-glide',eq,x,y,size);
   const phase=elapsed>0?Math.floor(elapsed*1000/220)%2:0,side=facing!=='u',list=visible('ski-glide',eq),skis=list.find(n=>layerRules[n]?.slot==='skis');
   const body=composite(side?'e-idle':'n-idle',eq);if(!skis||!body||!ready(layers[skis]))return blake(g,'ski-glide',eq,x,y,size);
   const key=[phase,side,...visible('e-idle',eq),underwearId(eq),skis,globalThis.SundanceRentals?.lookKey()||''].join('|');
   let c=skiCache.get(key);if(!c){
    c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
    const art=globalThis.SundanceRentals?.paint(Object.keys(names).find(id=>names[id]===skis),layers[skis])||layers[skis];
    const t=document.createElement('canvas');t.width=t.height=64;const z=t.getContext('2d');z.drawImage(art,...poses['ski-glide'].rect,0,0,64,64);
    const p=z.getImageData(0,0,64,64).data,tones=new Map();for(let i=0;i<p.length;i+=4){if(p[i+3]<128||Math.max(p[i],p[i+1],p[i+2])<70)continue;const k=[p[i],p[i+1],p[i+2]].join(',');tones.set(k,(tones.get(k)||0)+1)}
    const [main='80,130,190',trim='235,225,190']=[...tones].sort((a,b)=>b[1]-a[1]).map(v=>v[0]);
    const px=(color,x,y,w=1,h=1)=>{q.fillStyle=color;q.fillRect(x,y,w,h)},ink='#26212c',steel='#aeb6bb';
    const pole=(x0,y0,x1,y1)=>{const n=y1-y0;for(let i=0;i<=n;i++){const a=Math.round(x0+(x1-x0)*i/n);px(ink,a-1,y0+i,3);}for(let i=0;i<n;i++)px(steel,Math.round(x0+(x1-x0)*i/n),y0+i);px(ink,x1-2,y1-2,5)};
    if(side){
     const long=(x0,y0,color)=>{px(ink,x0,y0,46,4);px(ink,x0+43,y0-2,5,4);px('rgb('+color+')',x0+1,y0+1,44,2);px('rgb('+color+')',x0+44,y0-1,3,2)};
     long(6,54,trim);pole(36,35,phase?33:25,57);q.drawImage(body,0,-1);long(9,57,main);pole(40,36,phase?30:37,59)
    }else{
     q.drawImage(t,0,50,64,14,0,50,64,14);q.drawImage(body,0,-2);
     pole(20,38,phase?14:16,57);pole(44,38,phase?50:48,57)
    }
    if(skiCache.size>=64)skiCache.delete(skiCache.keys().next().value);skiCache.set(key,c)
   }
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(facing==='l')g.scale(-1,1);
   g.drawImage(c,-size/2,-57*size/64,size,size);g.restore();return true
 }
 const kickCache=new Map(),kickAtlas=load('assets/characters/walk/blake-crew-motion.png');
 // Approved side profile, two walking strides, push and glide. All gear is taken from the active outfit.
 function crewMotion(g,eq,x,y,phase,facing,size=32,riding=false){
   if(!['l','r'].includes(facing)||!ready(kickAtlas))return false;
   const walk=visible('e-idle',eq),ride=visible('snowboard-glide',eq),piece=(list,slot)=>list.find(n=>layerRules[n]?.slot===slot);
   const board=piece(ride,'board'),binding=piece(ride,'bindings'),torso=piece(walk,'torso'),legs=piece(walk,'legs'),head=piece(walk,'helmet'),eyes=piece(walk,'goggles'),boots=piece(walk,'boots'),hands=piece(walk,'hands');
   // For partly dressed outfits, use the proper existing layered art rather than bake in clothing.
   if(!torso||!legs||!boots||walk.some(n=>!ready(layers[n]))||riding&&(!board||!binding||!ready(layers[board])||!ready(layers[binding])))return false;
   const variant=globalThis.SundanceRentals?.lookKey()||'',key=[phase,...walk,underwearId(eq),riding?board:'',riding?binding:'',variant].join('|');
   let c=kickCache.get(key);if(!c){
    c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
    const frame=poses['snowboard-glide'],side=poses['e-idle'],paint=n=>globalThis.SundanceRentals?.paint(Object.keys(names).find(id=>names[id]===n),layers[n])||layers[n];
    if(riding){q.drawImage(paint(board),...frame.rect,4,8,64,64);q.drawImage(paint(binding),...frame.rect,4,8,64,64)}
    const body=document.createElement('canvas');body.width=body.height=72;const v=body.getContext('2d');v.imageSmoothingEnabled=false;v.drawImage(kickAtlas,phase*72,0,72,72,0,0,72,72);
    const pix=v.getImageData(0,0,72,72),d=pix.data;
    // Use the actual rendered outfit's color palette, including rental/brand variants.
    const palette=n=>{if(!n||!ready(layers[n]))return [];const a=document.createElement('canvas');a.width=a.height=64;const z=a.getContext('2d');z.drawImage(paint(n),...side.rect,0,0,64,64);const p=z.getImageData(0,0,64,64).data,count=new Map();for(let i=0;i<p.length;i+=4){if(p[i+3]<128||Math.max(p[i],p[i+1],p[i+2])<40)continue;const k=[p[i],p[i+1],p[i+2]].join(',');count.set(k,(count.get(k)||0)+1)}return [...count].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k])=>k.split(',').map(Number))};
    const jacket=palette(torso),pants=palette(legs),shoe=palette(boots),mitten=hands?palette(hands):[[226,169,119]],waist=[44,44,44,45,45][phase],neck=[28,28,28,30,30][phase];
    const standard=torso==='ski-swap-jacket'&&!variant.includes('jacket:')&&!variant.includes('jacket_'),red=legs==='staff-issued-reds'&&!variant.includes('pants:'),choose=(colors,index=0)=>colors[index]||colors[0];
    const tee=torso.startsWith('gift-tee-'),wrists=[];if(tee)for(let py=neck+5;py<=waist+2;py++)for(let px=0;px<72;px++){const i=(py*72+px)*4,r=d[i],gg=d[i+1],b=d[i+2],hi=Math.max(r,gg,b),lo=Math.min(r,gg,b);if(d[i+3]>=128&&b>=r&&gg>=r&&hi-lo<55&&hi>40&&hi<135)wrists.push([px,py])}
    for(let py=0;py<72;py++)for(let px=0;px<72;px++){
     const i=(py*72+px)*4;if(d[i+3]<128){d[i+3]=0;continue}d[i+3]=255;
     const r=d[i],gg=d[i+1],b=d[i+2],lo=Math.min(r,gg,b),hi=Math.max(r,gg,b),cyan=gg>r+20&&b>r+20,magenta=b>gg*1.18&&r>gg*1.2;
     let color=null,base=0;
     if(!standard&&py>=neck-2&&py<waist+1&&(magenta||cyan)&&hi>50){color=tee&&wrists.some(([wx,wy])=>Math.hypot(wx-px,wy-py)<6)?[226,169,119]:choose(jacket,cyan?1:magenta&&r>160?2:0);base=150}
     if(!red&&py>=waist-2&&py<58&&r>gg*1.45&&r>b*1.4&&r>65){color=choose(pants);base=220}
     if(py>=waist+6&&hi-lo<35&&hi>45){color=choose(shoe,hi>190?2:0);base=hi>190?230:110}
     if(py>=neck+5&&py<=waist+2&&b>=r&&gg>=r&&hi-lo<55&&hi>40&&hi<135){color=choose(mitten);base=87}
     if(color){const f=Math.max(.72,Math.min(1.20,hi/base));for(let z=0;z<3;z++)d[i+z]=Math.min(255,Math.round(color[z]*f))}
    }
    v.putImageData(pix,0,0);q.drawImage(body,0,0);
    // Use actual helmet and goggle layers without replacing the new face.
    const hx=[22,23,24,20,23][phase],hy=[3,3,3,6,5][phase];
    if(head)(head.startsWith('gift-')||head==='blackhawk-flight-helmet')?q.drawImage(paint(head),...side.rect,hx-18,hy,64,64):q.drawImage(paint(head),side.rect[0]+18,side.rect[1],30,20,hx,hy,30,20);
    // Eyewear atlases are already registered to e-idle's eye. Align that eye
    // (36,16) to the actual eye in each motion cel, rather than shifting the
    // whole layer down from the helmet anchor and putting lenses on the cheek.
    const ex=[5,6,7,5,7][phase],ey=[4,4,4,7,6][phase];
    if(eyes)q.drawImage(paint(eyes),...side.rect,ex-2,ey-(eyes==='gift-sunglasses'?2:0),64,64);
    if(kickCache.size>=160)kickCache.delete(kickCache.keys().next().value);kickCache.set(key,c);
   }
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(facing==='l')g.scale(-1,1);
   g.drawImage(c,-36*size/64,-63*size/64,72*size/64,72*size/64);g.restore();return true
 }
 // Approved 4-direction locomotion sheet; UV map points into the actual registered gear layers.
 const unifiedAtlas=load('assets/characters/walk/blake-unified-chestnut.png'),unifiedUV=load('assets/characters/walk/blake-unified-uv.png'),unifiedCache=new Map(),unifiedHead=[[[4,4],[4,4],[4,3],[4,4],[4,4],[4,3],[4,4],[4,4],[4,2],[4,3],[4,4],[4,2],[4,3]],[[4,4],[4,4],[4,3],[4,4],[4,4],[4,3],[4,4],[4,4],[4,2],[4,3],[4,4],[4,2],[4,3]],[[4,4],[4,4],[4,3],[4,4],[4,4],[4,3],[4,4],[6,4],[6,2],[6,3],[6,4],[6,2],[6,3]],[[4,4],[4,4],[4,3],[4,4],[4,4],[4,3],[4,4],[2,4],[2,2],[2,3],[2,4],[2,2],[2,3]]];
 function unifiedWalk(g,eq,x,y,elapsed,boost,facing,size=32){
  const row={d:0,u:1,r:2,l:3}[facing];if(row===undefined||!ready(unifiedAtlas)||!ready(unifiedUV))return false;
  const key=['s-idle','n-idle','e-idle','w-idle'][row],rect=poses[key].rect,walk=visible(key,eq),piece=s=>walk.find(n=>layerRules[n]?.slot===s),gear=['torso','legs','boots','hands'].map(piece),head=piece('helmet'),eyes=piece('goggles');
  // Approved run poses can sample existing bare hands/feet from the base atlas.
  // Keep ordinary partial walking on its existing renderer; B-run samples the actual bare/underwear base.
  if((!boost||elapsed<=0)&&gear.some(n=>!n)||walk.some(n=>!ready(layers[n])))return false;
  const col=elapsed>0?(boost?7+Math.floor(elapsed*16)%6:1+Math.floor(elapsed*10)%6):0,variant=globalThis.SundanceRentals?.lookKey()||'',sig=[row,col,...walk,variant,!gear[1]?underwearId(eq):''].join('|');let c=unifiedCache.get(sig);
  if(!c){
   c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(unifiedAtlas,col*72,row*72,72,72,0,0,72,72);
   const scratch=document.createElement('canvas');scratch.width=scratch.height=72;const z=scratch.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(unifiedUV,col*72,row*72,72,72,0,0,72,72);const map=z.getImageData(0,0,72,72).data;
   const paint=n=>globalThis.SundanceRentals?.paint(Object.keys(names).find(id=>names[id]===n),layers[n])||layers[n];
   const ordinary=['ski-swap-jacket','staff-issued-reds','rental-retirees','lost-and-founds-gloves'];
   const samples=gear.map((n,i)=>{if(n===ordinary[i]&&!variant)return null;z.clearRect(0,0,72,72);if(!n||n.startsWith('gift-tee-')){z.drawImage(layers.base,...rect,0,0,64,64);if(!n&&i===1)paintUnderwear(z,poses[key],eq)}if(n)z.drawImage(paint(n),...rect,0,0,64,64);return z.getImageData(0,0,64,64).data});
   const pix=q.getImageData(0,0,72,72),d=pix.data;for(let i=0;i<d.length;i+=4){if(!map[i+3])continue;const sample=samples[map[i+2]-1];if(!sample)continue;const at=(map[i+1]*64+map[i])*4;if(sample[at+3]!==255){if(!gear[map[i+2]-1]||gear[map[i+2]-1]?.startsWith('gift-tee-')){d[i]=d[i+1]=d[i+2]=d[i+3]=0;continue}return false}d[i]=sample[at];d[i+1]=sample[at+1];d[i+2]=sample[at+2]}
   q.putImageData(pix,0,0);const [hx,hy]=unifiedHead[row][col];for(const n of [head,eyes])if(n)q.drawImage(paint(n),...rect,hx,hy,64,64);
   if(unifiedCache.size>=192)unifiedCache.delete(unifiedCache.keys().next().value);unifiedCache.set(sig,c)
  }
  g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x-36*size/64),Math.round(y-61*size/64),72*size/64,72*size/64);return true
 }
 function sideWalk(g,eq,x,y,step,facing,size=32){return crewMotion(g,eq,x,y,step===1?1:step===2?2:0,facing,size,false)}
 function kick(g,eq,x,y,elapsed,facing,size=32){
   if(!['l','r'].includes(facing))return false;
   const phase=elapsed>0&&Math.floor(elapsed*1000)%700<230?3:4;
   return crewMotion(g,eq,x,y,phase,facing,size,true)
 }
 // Normalize source sprites at the *physical* 2x scene resolution, maintaining
 // aspect ratio and stable bottom-center anchors. Ignore transparent RGB and
 // remove low-alpha halos from the handful of non-binary originals.
 function npcCell(name,w,h){
   const im=npcs[name];if(!ready(im))return null;
   const key=name+'|'+w+'|'+h;if(npcCache.has(key))return npcCache.get(key);
   const b=npcBounds[name]?.bounds||[0,0,im.naturalWidth,im.naturalHeight],sw=b[2]-b[0],sh=b[3]-b[1];
   const scale=Math.min(w/sw,h/sh),dw=Math.max(1,Math.round(sw*scale)),dh=Math.max(1,Math.round(sh*scale));
   const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
   g.drawImage(im,b[0],b[1],sw,sh,Math.round((w-dw)/2),h-dh,dw,dh);
   const data=g.getImageData(0,0,w,h);for(let i=0;i<data.data.length;i+=4){if(data.data[i+3]<128){data.data[i]=data.data[i+1]=data.data[i+2]=data.data[i+3]=0}else data.data[i+3]=255}g.putImageData(data,0,0);
   npcCache.set(key,c);return c
 }
 function npc(g,name,x,y,w,h){const c=npcCell(name,w*2,h*2);if(!c)return false;g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x),Math.round(y),w,h);return true}
 function student(g,sport,n,motion,x,y,size=32){const im=students[sport+'-student-'+n+'-'+motion];if(!ready(im)||im.naturalWidth!==64||im.naturalHeight!==64)return false;g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x-size/2),Math.round(y-55*size/64),size,size);return true}
 return {blake,kick,ski,sideWalk,unifiedWalk,npc,student,composite,npcCell,visible,names,poses,npcBounds,layerRules,slotOrder,ready:()=>[...Object.values(layers),...Object.values(students),...Object.values(npcs)].every(ready)};
})();
