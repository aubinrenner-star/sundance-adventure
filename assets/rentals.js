/* SMO 2.0 rentals. Shared by the main game and the downhill run.
   Prices, packages and 30-minute duration approved; artwork is previewed in Build 241. */
(function(root){'use strict';
const SECONDS=30*60; // one "ski day" of active play; the game has no day clock yet
const PIECE_PRICE=1;
// Stats use the downhill's own gear numbers. A package REPLACES gear bonuses for the stats it lists; nothing stacks.
const PACKAGES={
 cruiser:{name:'Cruiser',price:3,good:'Speed +5%, pickup to speed +10%, recovery −20%',bad:'Trick points −5%',stats:{speed:1.05,accel:1.1,recovery:.8,trick:.95}},
 treasure:{name:'Treasure Hunter',price:4,good:'Coin pickup radius +50%',bad:'Speed −3%',stats:{coinRadius:12,speed:.97}},
 stomp:{name:'Stomp',price:5,good:'Jump height +15%, landing window +0.1 sec, reaction time +10%',bad:'Speed −3%',stats:{air:1.15,landing:100,vision:1.1,speed:.97}},
 showtime:{name:'Showtime',price:7,good:'Trick points +12%, air trick points +5%, landing window +0.1 sec',bad:'Wipeouts cost 15% more points',stats:{trick:1.12,airScore:1.05,landing:100,penalty:1.15}}
};
// Which existing art each rented piece wears. The first piece is the one that carries the package stats.
const SETUPS={ski:['shop_skis','ski_boots','ski_poles','ski_helmet'],snowboard:['all_mountain_snowboard','snowboard_boots','snowboard_bindings','ski_helmet']};
const BASIC={ski:[['skis','shop_skis'],['loanerboots','ski_boots']],snowboard:[['board','all_mountain_snowboard','splitboard','jib_saw'],['boots','snowboard_boots'],['bindings','snowboard_bindings','jib_saw']]};
const NAMES={shop_skis:'Skis',ski_boots:'Ski Boots',ski_poles:'Ski Poles',all_mountain_snowboard:'Snowboard',snowboard_boots:'Board Boots',snowboard_bindings:'Bindings',skis:'Skis',loanerboots:'Ski Boots',board:'Snowboard',boots:'Board Boots',bindings:'Bindings',ski_helmet:'Helmet'};
const SLOT={shop_skis:'Board',skis:'Board',all_mountain_snowboard:'Board',board:'Board',ski_boots:'Boots',loanerboots:'Boots',snowboard_boots:'Boots',boots:'Boots',snowboard_bindings:'Bindings',bindings:'Bindings',ski_poles:'Poles',ski_helmet:'Helmet'};
/* LOOKS. One design per package, applied to every rented piece (board or skis, boots, bindings, poles, helmet).
   Today each look recolors the existing art (dark to light ramp, outlines kept).
   REAL SPRITES: draw a PNG the same size as the original, save it as
   assets/rentals/<design>/<ending>, and list the ending under that design's `art`, e.g.
     art:['layers-crew-v27/shop-skis.png']
   Nothing else changes; every screen that draws that layer picks it up. */
const DESIGNS={
 cruiser:{label:'Glacier Blue',ramp:['#233c57','#3070a4','#94dfee','#e4f9fa'],art:["items/all_mountain_snowboard.png","items/shop_skis.png","items/ski_boots.png","items/ski_helmet.png","items/ski_poles.png","items/snowboard_bindings.png","items/snowboard_boots.png","layers-crew-v27/all-mountain-snowboard.png","layers-crew-v27/shop-skis.png","layers-crew-v27/ski-boots.png","layers-crew-v27/ski-helmet.png","layers-crew-v27/ski-poles.png","layers-crew-v27/snowboard-bindings.png","layers-crew-v27/snowboard-boots.png","lift-v35/all-mountain-snowboard-dangling.png","lift-v35/shop-skis-dangling.png"]},
 treasure:{label:'Gold Rush',ramp:['#4d341a','#bd7920','#f8cd4f','#fff0b0'],art:["items/all_mountain_snowboard.png","items/shop_skis.png","items/ski_boots.png","items/ski_helmet.png","items/ski_poles.png","items/snowboard_bindings.png","items/snowboard_boots.png","layers-crew-v27/all-mountain-snowboard.png","layers-crew-v27/shop-skis.png","layers-crew-v27/ski-boots.png","layers-crew-v27/ski-helmet.png","layers-crew-v27/ski-poles.png","layers-crew-v27/snowboard-bindings.png","layers-crew-v27/snowboard-boots.png","lift-v35/all-mountain-snowboard-dangling.png","lift-v35/shop-skis-dangling.png"]},
 stomp:{label:'Fire Red',ramp:['#4d2021','#b7352b','#f97242','#ffde9c'],art:["items/all_mountain_snowboard.png","items/shop_skis.png","items/ski_boots.png","items/ski_helmet.png","items/ski_poles.png","items/snowboard_bindings.png","items/snowboard_boots.png","layers-crew-v27/all-mountain-snowboard.png","layers-crew-v27/shop-skis.png","layers-crew-v27/ski-boots.png","layers-crew-v27/ski-helmet.png","layers-crew-v27/ski-poles.png","layers-crew-v27/snowboard-bindings.png","layers-crew-v27/snowboard-boots.png","lift-v35/all-mountain-snowboard-dangling.png","lift-v35/shop-skis-dangling.png"]},
 showtime:{label:'Neon Violet',ramp:['#3b2156','#7c40b9','#db7afb','#a3fbe0'],art:["items/all_mountain_snowboard.png","items/shop_skis.png","items/ski_boots.png","items/ski_helmet.png","items/ski_poles.png","items/snowboard_bindings.png","items/snowboard_boots.png","layers-crew-v27/all-mountain-snowboard.png","layers-crew-v27/shop-skis.png","layers-crew-v27/ski-boots.png","layers-crew-v27/ski-helmet.png","layers-crew-v27/ski-poles.png","layers-crew-v27/snowboard-bindings.png","layers-crew-v27/snowboard-boots.png","lift-v35/all-mountain-snowboard-dangling.png","lift-v35/shop-skis-dangling.png"]},
 basic:{label:'Shop Gray',ramp:['#3a4048','#66707c','#98a3ae','#d5dde4'],art:[]}
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function sanitize(r){
 if(!r||typeof r!=='object'||!own(SETUPS,r.sport)||!(r.package==='basic'||own(PACKAGES,r.package)))return null;
 const list=v=>Array.isArray(v)?[...new Set(v.filter(id=>typeof id==='string'&&own(SLOT,id)))]:[];
 const pieces=list(r.pieces);if(!pieces.length||!Number.isFinite(r.until))return null;
 return {package:r.package,sport:r.sport,pieces,worn:list(r.worn).filter(id=>pieces.includes(id)),until:r.until,day:Number.isFinite(r.day)?r.day:1,
  before:Array.isArray(r.before)?r.before.filter(id=>typeof id==='string').slice(0,8):[],warned:!!r.warned}
}
// Pieces Blake is missing for a sport, judged by what he OWNS.
function missing(sport,ownedIds){
 const absent=BASIC[sport].filter(group=>!group.some(id=>ownedIds.includes(id))).map(group=>group[0]);
 if(sport==='snowboard'&&(absent.includes('board')||absent.includes('bindings')))return ['board','bindings',...(absent.includes('boots')?['boots']:[])];
 return absent
}
const boardPair=pieces=>[['board','bindings'],['all_mountain_snowboard','snowboard_bindings']].find(pair=>pair.every(id=>pieces.includes(id)));
const visiblePieces=pieces=>{const pair=boardPair(pieces);return pair?pieces.filter(id=>id!==pair[1]):pieces.slice()};
const pieceName=(pieces,id)=>boardPair(pieces)?.[0]===id?NAMES[id]+' with bindings':NAMES[id];
const basicPrice=pieces=>visiblePieces(pieces).length*PIECE_PRICE;
const pairedIds=(r,id)=>{const pair=r?.sport==='snowboard'&&boardPair(r.pieces);return pair&&pair.includes(id)?pair:[id]};
function create({kind,sport,pieces,now,day}){return {package:kind,sport,pieces:[...pieces],worn:[],until:now+SECONDS,day,before:[],warned:false}}
const wears=(r,id)=>!!r&&r.worn.includes(id);
// slotOf(id) is the game's slot for any gear id, so owned gear and rentals never share a slot.
function wear(r,equipped,id,slotOf){
 if(!r||!r.pieces.includes(id))return false;
 for(const piece of pairedIds(r,id)){for(const other of Object.keys(equipped))if(other!==piece&&equipped[other]&&slotOf(other)===SLOT[piece]){equipped[other]=false;r.worn=r.worn.filter(x=>x!==other)}
 equipped[piece]=true;if(!r.worn.includes(piece))r.worn.push(piece)}return true
}
function unwear(r,equipped,id){if(!wears(r,id))return false;for(const piece of pairedIds(r,id)){r.worn=r.worn.filter(x=>x!==piece);equipped[piece]=false}return true}
function wearAll(r,equipped,slotOf){
 // His own ski helmet stays on: swapping it for the rental one would cost him its bonus.
 const keep=equipped.ski_helmet?'ski_helmet':'',pieces=r.pieces.filter(id=>id!==keep);
 const slots=new Set(pieces.map(id=>SLOT[id]));if(r.sport==='ski')slots.add('Bindings');
 r.before=Object.keys(equipped).filter(id=>equipped[id]&&slots.has(slotOf(id))&&!root.SundanceGear?.shadow(equipped,id));
 for(const id of r.before)equipped[id]=false;
 for(const id of pieces)wear(r,equipped,id,slotOf)
}
// Something else took a piece off (selling, a quest): stop treating it as worn.
function reconcile(r,equipped){if(!r)return;r.worn=r.worn.filter(id=>equipped[id]);const pair=boardPair(r.pieces);if(pair&&pair.some(id=>r.worn.includes(id))&&!pair.every(id=>r.worn.includes(id)))for(const id of pair){if(r.worn.includes(id))equipped[id]=false;r.worn=r.worn.filter(x=>x!==id)}}
function finish(r,equipped,ownedIds,slotOf){
 for(const id of r.worn)equipped[id]=false;
 const filled=slot=>slot==='Bindings'&&equipped.jib_saw||Object.keys(equipped).some(id=>equipped[id]&&slotOf(id)===slot);
 for(const id of r.before)if(ownedIds.includes(id)&&!filled(slotOf(id)))equipped[id]=true;
 // Never leave a slot bare if he owns something for it (the thing he wore before may have been sold).
 for(const slot of new Set(r.pieces.map(id=>SLOT[id])))if(slot!=='Poles'&&slot!=='Helmet'&&!filled(slot)){const spare=ownedIds.find(id=>slotOf(id)===slot&&!['skis','shop_skis','loanerboots','ski_boots'].includes(id));if(spare)equipped[spare]=true}
}
const expired=(r,now,day)=>!!r&&(now>=r.until||day!==r.day);
const active=r=>!!r&&r.package!=='basic'&&wears(r,SETUPS[r.sport][0]);
// What the downhill run needs: which worn pieces are rented, and whether the package counts.
const payload=r=>r?{package:r.package,active:active(r),ids:[...r.worn]}:null;
function ride(ridingStats,equipment,wax,tune,rented){
 if(!rented||!Array.isArray(rented.ids))return ridingStats(equipment,wax,tune);
 // Rented pieces never earn the shop-gear bonus of the item they look like.
 const mine={...equipment};for(const id of rented.ids)mine[id]=false;
 const stats=ridingStats(mine,wax,tune),pack=rented.active&&own(PACKAGES,rented.package)?PACKAGES[rented.package].stats:null;
 for(const [k,v] of Object.entries(pack||{}))stats[k]=k==='speed'?(wax?Math.max(v,stats.speed):v):k==='landing'?v+(tune?75:0):v;
 return stats
}
const rgbOf=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),lum=(r,g,b)=>.3*r+.59*g+.11*b;
const shade=(design,t)=>rgbOf(DESIGNS[design].ramp[Math.max(0,Math.min(3,Math.floor(t*4)))]);
// Which rented pieces are being worn right now. Read from the save so every page agrees.
let seen=null,worn={},checked=0;
function look(){
 const now=Date.now();if(seen!==null&&now-checked<250)return worn;checked=now;
 let raw='',gear='';try{raw=root.localStorage?.getItem('sundance-v10-progress')||'';gear=root.localStorage?.getItem('sundance-v10-equipment')||''}catch{}
 if(raw+gear===seen)return worn;seen=raw+gear;worn={};
 try{const eq=JSON.parse(gear);for(const v of root.SundanceGear?.ITEMS||[])if(eq[v.id]&&eq[v.base])worn[v.base]=v.id}catch{}
 try{const r=sanitize(JSON.parse(raw).rental);if(r)for(const id of r.worn)worn[id]=r.package}catch{}
 return worn
}
const refresh=()=>{seen=null};
let artRevision=0;
const lookKey=()=>{const key=Object.entries(look()).map(e=>e.join(':')).join(',');return key?key+'@'+artRevision:''};
const scriptDir=(()=>{try{return root.document.currentScript.src.replace(/[^/]*$/,'')}catch{return 'assets/'}})();
const painted=new WeakMap(),swapped={};
function recolor(design,source){
 if(!source||!root.document?.createElement)return source;
 const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;if(!w||!h||source.complete===false)return source;
 const file=String(source.src||'').split('?')[0],ending=DESIGNS[design].art.find(a=>file.endsWith(a));
 if(ending){const url=scriptDir+'rentals/'+design+'/'+ending;let im=swapped[url];if(!im){im=swapped[url]=new root.Image();im.onload=()=>{artRevision++};im.src=url}if(im.complete&&im.naturalWidth===w&&im.naturalHeight===h)return im}
 let per=painted.get(source);if(!per)painted.set(source,per={});if(per[design])return per[design];
 try{
  const c=root.document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,0,0);
  const d=g.getImageData(0,0,w,h),p=d.data;let lo=255,hi=0;
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const l=lum(p[i],p[i+1],p[i+2]);if(l<45)continue;lo=Math.min(lo,l);hi=Math.max(hi,l)}
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const l=lum(p[i],p[i+1],p[i+2]);if(l<45)continue;const col=shade(design,(l-lo)/(hi-lo||1));p[i]=col[0];p[i+1]=col[1];p[i+2]=col[2]}
  g.putImageData(d,0,0);c.complete=true;c.naturalWidth=w;c.naturalHeight=h;return per[design]=c
 }catch{return source}
}
// Hooks for the renderers: a layer image for a gear id, or one colour of a palette swap.
const paint=(id,source)=>{const design=look()[id];return design?recolor(design,source):source};
const tint=(id,colour)=>{const design=look()[id];return design&&colour?shade(design,(lum(...colour)-45)/185):colour};
const icons={};
function icon(design,src){
 if(!DESIGNS[design]||!root.Image)return src;
 const ending=DESIGNS[design].art.find(a=>String(src).split('?')[0].endsWith(a));if(ending)return scriptDir+'rentals/'+design+'/'+ending;
 let im=icons[src];if(!im){im=icons[src]=new root.Image();im.src=src}
 if(!im.complete||!im.naturalWidth)return src;
 const out=recolor(design,im);return out===im?src:out.toDataURL?out.toDataURL('image/png'):out.src||src
}
const api={DESIGNS,look,refresh,lookKey,recolor,paint,tint,icon,SECONDS,PIECE_PRICE,PACKAGES,SETUPS,NAMES,SLOT,sanitize,missing,visiblePieces,pieceName,basicPrice,create,wears,wear,unwear,wearAll,reconcile,finish,expired,active,payload,ride};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SundanceRentals=api;
})(typeof globalThis!=='undefined'?globalThis:this);
