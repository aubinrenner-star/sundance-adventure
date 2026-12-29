/* Approved Cat Track Flap artwork and outfit registration. Native game pixels:
 * four frames, 500ms cycle, fixed board/body; only the two wrists move.
 * Caller starts motion only after a clean landing, during the 2s forced boost.
 */
(function(root){'use strict';
const views={'front':{w:88,h:78,anchor:[44,72],helmet:[29,27,29,18],goggles:[32,43,24,7]},
 'rear':{w:88,h:78,anchor:[44,72],helmet:[43,8,24,15],goggles:[44,21,22,2],rear:true},
 'profile':{w:96,h:78,anchor:[44,72],helmet:[51,22,31,19],goggles:[55,39,25,7]},
 'three-quarter':{w:96,h:78,anchor:[44,72],helmet:[49,24,31,19],goggles:[53,41,25,7]}};
const gearRows={ski_helmet:{s:[0,0,29,18],n:[32,0,29,18]},helmet:{s:[0,20,29,14],n:[32,20,29,14]},ski_goggles:{s:[0,40,24,7],n:[32,40,22,2]},goggles:{s:[0,60,24,7],n:[32,60,22,2]}};
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),key=(r,g,b)=>r+','+g+','+b,lum=(r,g,b)=>.3*r+.59*g+.11*b;
// Exact palette classes from the approved sprite source, not image-wide hue guesses.
const COLORS={jacket:['#60367e','#8c4ca4','#bd6aa8','#df6abd','#60bfc2'],pants:['#91231f','#d42e2b','#ed4942'],gloves:['#365162','#7896a3'],boots:['#3c3459','#8973ac'],board:['#358c96','#61c1c3','#9c477f']};
const kind=Object.fromEntries(Object.entries(COLORS).flatMap(([slot,cs])=>cs.map((c,i)=>[key(...rgb(c)),[slot,i]])));
const ramps={
 'gift-hoodie':['#25232a','#3a393f','#545158','#a34e5c','#815345'],
 'gift-hoodie-navy':['#1b1f2d','#292e3f','#404960','#607093','#435072'],
 'gift-hoodie-olive':['#293122','#3f4a34','#4e5e40','#939f76','#7b8a65'],
 insulated_jacket:['#243c48','#315c68','#45707c','#e4d4a4','#d7b786'],
 blackpants:['#333440','#46474e','#65666c'],snow_pants:['#273449','#3d4b61','#737f93'],
 riding_gloves:['#3f4357','#b5754c'],snowboard_boots:['#343339','#9a9856'],
 snowboard_bindings:['#25353d','#b5c8cd'],all_mountain_snowboard:['#ce943f','#f6d473','#a94d3c'],splitboard:['#456f70','#c6b878','#b45c41'],
 jib_saw:['#4c526e','#9daecb','#d65c4c']
};
const defaultEq=()=>({jacket:true,pants:true,gloves:true,boots:true,board:true,bindings:true});
function readEquipment(storage=root.localStorage){try{const x=JSON.parse(storage?.getItem('sundance-v10-equipment')||'null');return x&&typeof x==='object'&&!Array.isArray(x)?x:null}catch{return null}}
const has=(e,...ids)=>ids.some(k=>e[k]);
const flightAtlas=typeof Image==='undefined'?null:new Image();if(flightAtlas)flightAtlas.src=(root.document?.currentScript?.src||'assets/cat-track-flap.js').replace(/cat-track-flap\.js(?:\?.*)?$/,'characters/layers-crew-v27/blackhawk-flight-helmet.png');
function selected(e){return{jacket:['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie','insulated_jacket','jacket','gift-long-sleeve','gift-tee-teal','gift-tee-pine'].find(id=>e[id]),pants:['snow_pants','blackpants','pants'].find(id=>e[id]),gloves:['riding_gloves','gloves','gift-knit-gloves'].find(id=>e[id]),boots:['snowboard_boots','boots','gift-socks'].find(id=>e[id]),board:['jib_saw','splitboard','all_mountain_snowboard','board'].find(id=>e[id]),bindings:e.jib_saw?'snowboard_bindings':['snowboard_bindings','bindings'].find(id=>e[id]),helmet:e['blackhawk-flight-helmet']?'blackhawk-flight-helmet':e.ski_helmet?'ski_helmet':e.helmet?'helmet':e['gift-beanie']?'gift-beanie':e['gift-cap']?'gift-cap':null,goggles:e['blackhawk-flight-helmet']?null:e.ski_goggles?'ski_goggles':e.goggles?'goggles':e['gift-sunglasses']?'gift-sunglasses':null}}
function gearTint(id,c,e){if(!id||!c)return c;
 // Explicit host equipment variant takes precedence over stale localStorage.
 const variant=(root.SundanceGear?.ITEMS||[]).find(v=>v.base===id&&e[v.id]);
 const ramp=variant&&root.SundanceRentals?.DESIGNS?.[variant.id]?.ramp;
 if(ramp){const t=Math.max(0,Math.min(3,Math.floor((lum(...c)-45)/185*4)));return rgb(ramp[t])}
 return root.SundanceRentals?.tint(id,c)||c;
}
const SKIN=['#ce976b','#e2a977','#ecbc8b'].map(rgb);
// Downhill cameras face uphill toward the approaching rider. Use the
// existing forward art for a straight descent, angled/profile for lateral
// travel, and mirror the approved right-facing cels for leftward travel.
// Rear art is reserved for a rear-view camera, not a downhill turn.
function downhillHeading(vx=0){const speed=Math.abs(vx);return {view:speed>35?'profile':speed>8?'three-quarter':'front',mirror:vx< -8}}
function frameIndex(elapsed){let m=((Math.max(0,Number(elapsed)||0)*1000)%500+500)%500;return m<140?0:m<250?1:m<390?2:3}
function active(until,time,ground=true,crash=0){return !!ground&&!(Number(crash)>0)&&Number(until)>Number(time)}
const elapsed=(until,time)=>Math.max(0,Math.min(2,2-(Number(until)-Number(time))));
function create(prefix,makeImage=src=>{const i=new root.Image();i.src=src;return i},makeCanvas=()=>root.document.createElement('canvas')){
 const art={};for(const actor of ['blake','kasey'])for(const view of Object.keys(views))art[actor+'-'+view]=makeImage(prefix+'characters/cat-track-flap/'+actor+'-'+view+'.png');
 const casualIds=['gift-cap','gift-beanie','gift-sunglasses','gift-long-sleeve','gift-tee-teal','gift-tee-pine','gift-knit-gloves','gift-socks'],casual={};
 for(const v of Object.keys(views))for(const id of casualIds)casual[v+'|'+id]=makeImage(prefix+'characters/cat-track-flap/apparel-'+v+'-'+id+'.png');
 const head=makeImage(prefix+'characters/ski-clinic/park-head-gear.png'),cache=new Map();
 const ready=i=>!!i&&(i.complete!==false)&&!!(i.naturalWidth||i.width);
 const canvas=(w,h)=>{const c=makeCanvas();c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]};
 function image(view,index,equip,actor='blake'){
  const v=views[view],im=art[actor+'-'+view];if(!v||!ready(im))return null;
  const e=equip==null?defaultEq():equip,index0=((index|0)%4+4)%4,sel=selected(e),hReady=ready(head),options=[sel.jacket,sel.gloves,sel.boots,sel.helmet,sel.goggles].filter(id=>casualIds.includes(id)),cReady=options.every(id=>ready(casual[view+'|'+id])),sig=actor+'|'+view+'|'+index0+'|'+JSON.stringify(e)+'|'+(root.SundanceRentals?.lookKey?.()||'')+'|'+hReady+'|'+cReady+'|'+ready(flightAtlas);
  if(cache.has(sig))return cache.get(sig);
  const [c,g]=canvas(v.w,v.h);g.drawImage(im,index0*v.w,0,v.w,v.h,0,0,v.w,v.h);
  if(actor==='blake'){
   const pix=g.getImageData(0,0,v.w,v.h),d=pix.data;
   for(let n=0,i=0;i<d.length;i+=4,n++){
    if(!d[i+3])continue;const tag=kind[key(d[i],d[i+1],d[i+2])];if(!tag)continue;
    const [slot,shade]=tag,x=n%v.w,y=n/v.w|0;
    // The body pose itself and original head stay unchanged.
    let id=sel[slot],col=[d[i],d[i+1],d[i+2]];
    if(!id&&['jacket','pants','gloves','boots'].includes(slot)){
     const ramp=slot==='pants'&&y<53?(root.SundanceBare?.shorts(e)||['#d6ccc4','#fff6e6','#fff9f0'].map(rgb)):SKIN;
     col=ramp[Math.min(ramp.length-1,shade)];
    }else if(id&&ramps[id])col=rgb(ramps[id][Math.min(shade,ramps[id].length-1)]);
    // Existing boot highlight is the visible binding strap in this compact pose.
    if(slot==='boots'&&shade===1&&sel.bindings==='snowboard_bindings'){
      id=sel.bindings;col=rgb(ramps.snowboard_bindings[1]);
    }
    if(slot==='board'&&id==='splitboard'&&Math.abs(x-v.anchor[0])<=1)col=rgb('#263b40');
    if(slot==='board'&&id==='jib_saw'&&x%8<2)col=rgb('#d65c4c');
    col=gearTint(id,col,e);d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];
   }g.putImageData(pix,0,0);
   // Existing directional helmet/goggle art. Rear strap replaces, never reuses, the front amber lens.
   // Do not cache half-loaded helmet/goggle composites.
   if(hReady)for(const slot of ['helmet','goggles']){
    const id=sel[slot];if(id==='blackhawk-flight-helmet'&&ready(flightAtlas)){const dst=v.helmet,src=v.rear?[210,1,29,24]:view==='profile'||view==='three-quarter'?[83,65,26,24]:[18,1,29,24];g.drawImage(flightAtlas,...src,dst[0],dst[1],dst[2],Math.round(dst[2]*src[3]/src[2]));continue}if(!id||!gearRows[id])continue;const src=gearRows[id][v.rear?'n':'s'],dst=v[slot].slice();
    if(slot==='helmet'&&id==='helmet')dst[3]=Math.round(dst[3]*14/18);
    const [layer,q]=canvas(dst[2],dst[3]);q.drawImage(head,...src,0,0,dst[2],dst[3]);
    const p=q.getImageData(0,0,dst[2],dst[3]),a=p.data;for(let i=0;i<a.length;i+=4)if(a[i+3]&&lum(a[i],a[i+1],a[i+2])>40){const col=gearTint(id,[a[i],a[i+1],a[i+2]],e);a[i]=col[0];a[i+1]=col[1];a[i+2]=col[2]}q.putImageData(p,0,0);
    g.drawImage(layer,dst[0],dst[1]);
   }
   for(const id of options){const layer=casual[view+'|'+id];if(ready(layer))g.drawImage(layer,index0*v.w,0,v.w,v.h,0,0,v.w,v.h)}
  }
  if(actor!=='blake'||cReady&&(hReady||(!sel.helmet&&!sel.goggles))){if(cache.size>300)cache.clear();cache.set(sig,c)}return c;
 }
 function draw(g,view,x,y,scale,phase,equip,actor='blake',mirror=false){const v=views[view],im=image(view,frameIndex(phase),equip,actor);if(!im)return false;g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(mirror)g.scale(-1,1);g.drawImage(im,-v.anchor[0]*scale,-v.anchor[1]*scale,v.w*scale,v.h*scale);g.restore();return true}
 return{image,draw};
}
const api={views,COLORS,selected,downhillHeading,frameIndex,active,elapsed,readEquipment,create};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else{const path=(()=>{try{return root.document.currentScript.src.replace(/[^/]*$/,'')}catch{return 'assets/'}})();const renderer=typeof root.Image!=='undefined'?create(path):null;root.SundanceCatTrackFlap={...api,...renderer}}
})(typeof globalThis!=='undefined'?globalThis:this);
