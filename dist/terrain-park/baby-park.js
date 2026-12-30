'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
const parkAudio=(id)=>{try{window.SundanceAudio?.effect?.(id)}catch{}};
const parkAudioScene=()=>{try{window.SundanceAudio?.scene?.('park')}catch{}};
const P=ParkEngine,COURSE=P.COURSE||null,$=id=>document.getElementById(id),g=$('park').getContext('2d'),ui=$('ui'),hint=$('hint');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const legacyTop=!COURSE&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='top';
const replayPark=!COURSE&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('replay');let replayParkLearned=null;try{if(replayPark)replayParkLearned=JSON.parse(localStorage.getItem('sundance-v10-progress')||'{}').downhillProgress?.learned||[]}catch{replayParkLearned=[]}
const s=P.create(Date.now(),replayParkLearned||P.TRICKS.filter(t=>!['penguinslide','back360','spin2160','helicopter','indy','cattrackflap'].includes(t.id)&&(!legacyTop||t.id!=='tamedog')).map(t=>t.id)),load=name=>{let im=new Image();im.src='assets/'+name+'.png';return im};
const arts=Object.fromEntries(['downhill','ollie','nollie','nosepress','tailpress','penguinslide','wipeout','pine','coin','red-rail','a-frame','rainbow-rail','zigzag-rail','wide-box','raised-box','quarter-pipe','kicker'].map(n=>[n,load(n)]));
// The accepted side-on Tripod is anchored to its two palms and board nose;
 // the rear-view park uses this same legible snow-contact pose, never a rail.
 const tripodBase=new Image();tripodBase.src='../downhill/assets/tripod.png';arts.tripod=tripodBase;
 for(const id of ['back360','spin2160','front180','helicopter']){const im=new Image();im.src=id==='helicopter'?'assets/helicopter.png':'../downhill/assets/'+id+'.png';arts[id]=im}
 const recordKey=COURSE?COURSE.recordKey:'sundance-terrain-park-prototype-records-v2';
function readParkRecords(){try{const r=JSON.parse(localStorage.getItem(recordKey)||'null'),legacy=COURSE?{}:JSON.parse(localStorage.getItem('sundance-terrain-park-prototype-best-v1')||'{}');const best={},legacyBest={};for(const line of P.LINES){const values=[legacy[line.id],r?.legacyBest?.[line.id],r?.scoreProfile===2?undefined:r?.best?.[line.id]].filter(v=>Number.isSafeInteger(v)&&v>=0);if(values.length)legacyBest[line.id]=Math.max(...values);if(r?.scoreProfile===2&&Number.isSafeInteger(r?.best?.[line.id]))best[line.id]=r.best[line.id]}return{best,legacyBest,coins:Number.isSafeInteger(r?.coins)&&r.coins>=0?r.coins:0}}catch{return{best:{},legacyBest:{},coins:0}}}
const embeddedPark=!!COURSE&&typeof location!=='undefined'&&typeof window.parent!=='undefined'&&window.parent!==window&&new URLSearchParams(location.search).get('embed')==='1';
let parkRunId=null,parkLineRunId=0,parkLastRun=null,parkSentLine=0,parkPackSent=false,parkLastHealth=null,parkExitSent=false,parkEquipment=null;
if(embeddedPark)document.documentElement.classList.add('embedded-park');
const parkPost=(type,fields={})=>{if(embeddedPark)window.parent.postMessage({type,runId:parkRunId,...fields},location.origin)};
const savedRecords=embeddedPark?{best:{},legacyBest:{},coins:0}:readParkRecords();Object.assign(s.best,savedRecords.best);s.legacyBest=savedRecords.legacyBest||{};s.recordCoins=savedRecords.coins;
function persistParkResult(){const q=s.run?.result;if(!q)return;if(embeddedPark)return;const latest=readParkRecords(),id=P.LINES[s.line].id,earned=q.record&&q.total>(latest.best[id]||0)&&((latest.best[id]||0)>0||q.total>(latest.legacyBest[id]||0));s.recordCoins=Math.max(latest.coins,s.recordCoins-(q.record?1:0))+(earned&&!COURSE?1:0);q.record=earned;for(const line of P.LINES)s.best[line.id]=Math.max(s.best[line.id]||0,latest.best[line.id]||0);q.best=s.best[id];try{localStorage.setItem(recordKey,JSON.stringify({scoreProfile:2,best:s.best,legacyBest:latest.legacyBest,coins:s.recordCoins}))}catch{}}
let last=performance.now(),markup='',lastPhase='',previousHint='';
const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function image(im,x,y,w,h){if(im&&(im.complete&&im.naturalWidth||im.getContext&&im.width))g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function project(x,y,sy){return{x:Math.round(x+(y-sy)*.13),y:Math.round(60+(y-sy)*.88)}}
function feature(f,sy){const p=project(f.x,f.y,sy),x=p.x,y=p.y,w=f.width;
 if(y<-20||y>165)return;
 // Long, shallow approach guides; the rail/box remains individually visible.
 rect('#adcbd8',x-w,y-12,w*2,24);rect('#f4f8fa',x-w+2,y-11,w*2-4,22);
 const art=arts[f.variant];if(art?.complete&&art.naturalWidth){let aw=f.type==='jump'?w*2:36,ah=f.type==='jump'?30:50;image(art,x-aw/2,y-ah/2,aw,ah)}else{rect('#9b4b43',x-2,y-23,4,45)}
 rect('#435b6b',x-w-3,y-18,2,16);rect('#435b6b',x+w+1,y-18,2,16);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x-w-2,y-18,5,5);rect(f.type==='jump'?'#e4ae5f':'#699fa4',x+w-2,y-18,5,5);
}
function drawTop(){
 const r=s.run,l=P.LINES[s.line],sy=r?.y||0;rect('#edf4f7',0,0,160,144);
 for(let y=Math.floor((sy-80)/9)*9;y<sy+110;y+=9){const a=project(12,y,sy),b=project(148,y,sy);rect('#d2e4eb',a.x,a.y,b.x-a.x,9);rect('#e5eff3',a.x+4,a.y,b.x-a.x-8,9);for(const xx of [32,80,128]){const p=project(xx,y,sy);if(y%27===0)rect('#d0e0e5',p.x,p.y,4,1)}}
 for(let y=Math.floor((sy-75)/34)*34;y<sy+108;y+=34)for(const x of [5,155]){const p=project(x,y,sy);image(arts.pine,p.x-7,p.y-16,14,21)}
 for(const f of l.features)feature(f,sy);for(const c of l.coins)if(!r?.coinPassed.has(c.id)){const p=project(c.x,c.y,sy);if(p.y>0&&p.y<144)image(arts.coin,p.x-4,p.y-6,9,9)}
 if(ipodOut){const p=project(80,IPOD_Y[l.id],sy);if(p.y>-14&&p.y<158)image(ipodArt,p.x-7,p.y-9,14,14)}
 drawCrewTop(r,sy)
 if(r&&s.mode==='rescue'){drawPatrolRescue(project(r.x,r.y,sy),false);return}if(r){const p=project(r.x,r.y,sy);let pose=r.flash>0?'wipeout':r.hop||r.flatHop>0||s.mode==='takeoff'||r.takeoffArmed&&!r.move?'ollie':r.takeoffArmed&&r.move?(r.feature?.type==='jump'?(r.move.pose||r.move.id):'ollie'):s.mode==='balance'?(r.move?.pose||r.move?.id||'nosepress'):s.mode==='land'?(r.move?.pose||r.move?.id||'ollie'):'downhill',lift=r.hop?Math.sin(Math.min(1,r.hop.elapsed/r.hop.duration)*Math.PI)*7:r.flatHop>0?Math.sin(Math.PI*(1-r.flatHop/.38))*10:r.takeoffArmed?P.approachLift(r,s.line):s.mode==='land'?(r.feature?.type==='jump'?(s.line===2?6:8)*Math.cos(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1)/2)+(s.line===2?3:5)*Math.sin(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1)):6*Math.sin(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1))):0;
 if(pose==='ski360')pose='back360';if(pose==='cattrackflap')pose='ollie';if(r.move?.id==='tripod'){pose=s.mode==='land'?'tripod':'ollie';if(s.mode==='land')lift=0}if(r.move?.id==='penguinslide'&&(r.takeoffArmed||s.mode==='land'))pose='ollie';if(s.mode==='ride'&&r.time<r.slideUntil&&r.flash<=0){pose='penguinslide';lift=0;drawPenguinPuffs(p.x,p.y,r.time)}if(s.mode==='takeoff')lift=(s.line===2?6:8)*Math.cos(Math.PI*P.clamp(r.stage/P.takeoffDuration(s),0,1)/2);if(s.mode==='balance'&&r.feature)lift+=P.railProfile(r.feature,r.stage/P.balanceDuration(r.feature)).height;if(s.mode==='land'&&r.feature?.type!=='jump'&&r.feature)lift+=P.railProfile(r.feature,1).height*(1-Math.min(1,r.stage/P.landingWindow(s).duration));if(s.ski)drawParkSkier(r,p.x,p.y-lift,'front',32);else if(globalThis.SundanceCatTrackFlap?.active(r.flapUntil,r.time,s.mode==='ride'&&!r.hop&&!r.flatHop&&!r.takeoffArmed,r.flash)&&SundanceCatTrackFlap.draw(g,'front',p.x,p.y,.5,SundanceCatTrackFlap.elapsed(r.flapUntil,r.time),currentParkGear())){}else if(pose==='indy'){const p0=s.mode==='land'?r.stage/P.landingWindow(s).duration:0;if(p0<.18||p0>.82)image(arts.ollie,p.x-20,p.y-32-lift,40,40);else{const base=typeof SundanceSpinOutfit!=='undefined'?SundanceSpinOutfit.indyFrame(indyFrontArt,false):null;image(spinComposer?.draw('indy',currentParkGear(),base)||base||arts.ollie,p.x-20,p.y-36-lift,40,40)}}else if(['back360','spin2160','front180','helicopter'].includes(pose)&&typeof SundanceTrickMotion!=='undefined'){const w=P.landingWindow(s),progress=s.mode==='land'?r.stage/w.duration:0;if(s.mode!=='land'||progress<P.JUMP_LIP)image(arts.ollie,p.x-20,p.y-32-lift,40,40);else SundanceTrickMotion.draw(g,rearPose(pose),p.x,p.y-lift,40,pose,P.spinProgress(s))}else image(pose==='tripod'?dressedParkTripod():pose==='cattrackflap'?(Math.floor(r.time*8)%2?arts.ollie:rearPose(pose)):arts[pose]||arts.downhill,p.x-20,p.y-32-lift,40,40);
 if(r.flash>0){rect('#fffdf1',p.x-12,p.y-39,24,8);g.fillStyle='#81283f';g.font='8px Snow';g.textAlign='center';g.fillText('OOF!',p.x,p.y-33);g.textAlign='left'}
 }
}
// Rear view projection: a fixed camera behind Blake, with lane depth toward
// the same downhill physics coordinates. Optional ?view=top compares old view.
const topView=!COURSE&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='top';
const REAR_POSES=['downhill','crouch','ski-straight-glide','ski-straight-crouch','left','right','ollie','nollie','nosepress','tailpress','wipeout','slide','penguinslide','tamedog-pop','tamedog-invert','tamedog-land'];
for(const name of [...REAR_POSES,'red-rail','a-frame','zigzag-rail','rainbow-rail','wide-box','raised-box','kicker','quarter-pipe'])arts['rear-'+name]=load('rear-'+name);
const outfit=typeof ParkOutfit!=='undefined'&&window.ParkOutfitManifest?ParkOutfit.createCompositor(window.ParkOutfitManifest,{loadImage:(path,ok,bad)=>{const im=new Image();im.onload=ok;im.onerror=bad;im.src=path;return im},canvasFactory:()=>document.createElement('canvas'),onGap:k=>console.warn('Park outfit fallback:',k)}):null;
function readParkEquipment(){if(!outfit)return;try{outfit.setEquipment(embeddedPark?parkEquipment:ParkOutfit.readEquipment(localStorage))}catch{outfit.setEquipment(null)}}
let deferredEquipment=false;
readParkEquipment();BabyTrickArt.preload(currentParkGear());window.addEventListener('storage',e=>{if(!embeddedPark&&outfit&&(e.key===ParkOutfit.KEY||e.key===null)){if(['select','prepare','results'].includes(s.mode))readParkEquipment();else deferredEquipment=true}});
function gearStatus(){if(topView||!outfit)return {ready:true,pending:0,errors:0};const state=outfit.readiness();const basePending=REAR_POSES.filter(p=>!arts['rear-'+p]?.complete).length,baseErrors=REAR_POSES.filter(p=>arts['rear-'+p]?.complete&&!arts['rear-'+p]?.naturalWidth).length;return{ready:state.ready&&!basePending&&!baseErrors,pending:state.pending+basePending,errors:state.errors+baseErrors}}
function tryStart(){if(!BabyTrickArt.preload(currentParkGear()))return false;const status=gearStatus();if(!status.ready){if(status.errors)outfit?.retryFailed();return false}return true}
const parkTripodPalette=(from,to)=>Object.fromEntries(from.map((rgb,i)=>[rgb.join(','),to[i]]));
const parkTripodPalettes={
"gift-hoodie-olive":parkTripodPalette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[63, 74, 52], [123, 138, 101], [78, 94, 64], [78, 94, 64], [41, 49, 34], [74, 88, 56], [147, 159, 118]]),

"gift-hoodie-navy":parkTripodPalette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[41, 46, 63], [67, 80, 114], [64, 73, 96], [64, 73, 96], [27, 31, 45], [39, 47, 72], [92, 108, 145]]),

"gift-hoodie":parkTripodPalette([[136, 75, 170], [223, 108, 187], [94, 191, 193], [156, 106, 194], [97, 58, 132], [205, 114, 202], [241, 161, 217]],[[58, 57, 63], [129, 53, 67], [84, 81, 88], [84, 81, 88], [37, 35, 42], [88, 32, 45], [163, 78, 92]]),

 blackpants:parkTripodPalette([[212,46,43],[231,60,56],[145,31,29],[183,61,80],[199,80,98],[125,41,56]],[[70,71,78],[101,102,108],[51,52,64],[70,71,78],[101,102,108],[51,52,64]]),
 snow_pants:parkTripodPalette([[212,46,43],[231,60,56],[145,31,29],[183,61,80],[199,80,98],[125,41,56]],[[61,75,97],[115,127,147],[39,52,73],[61,75,97],[115,127,147],[39,52,73]]),
 insulated_jacket:parkTripodPalette([[136,75,170],[223,108,187],[94,191,193],[156,106,194],[97,58,132],[205,114,202],[241,161,217]],[[49,92,104],[228,212,164],[215,183,134],[69,112,124],[36,60,72],[215,183,134],[244,231,192]]),
 all_mountain_snowboard:parkTripodPalette([[53,140,150],[97,193,195],[156,71,127]],[[206,148,63],[246,212,115],[169,77,60]]),
 splitboard:parkTripodPalette([[53,140,150],[97,193,195],[156,71,127]],[[69,111,112],[198,184,120],[180,92,65]]),
 riding_gloves:parkTripodPalette([[54,78,98],[104,131,147]],[[63,67,87],[181,117,76]]),
 snowboard_boots:parkTripodPalette([[60,52,89],[137,115,172],[224,216,184]],[[52,51,57],[154,152,86],[107,112,81]])
};
const tripodColorSource={'109,62,131':'136,75,170','93,55,110':'97,58,132','128,84,154':'156,106,194','64,181,181':'94,191,193','36,142,150':'94,191,193','108,205,204':'94,191,193','235,100,155':'223,108,187','189,66,117':'205,114,202'};
const tripodPurple=['109,62,131','93,55,110','128,84,154'],tripodTeal=['64,181,181','36,142,150','108,205,204'];
function tripodPixel(e,x,y,rgb){
 // Never recolor the face, hair, outline or transparent pixels.
 if(x>=16&&x<=30&&y>=46&&y<=60)return null
 if(typeof SundanceBare!=='undefined'){const off=SundanceBare.missing(e),skin=SundanceBare.SKIN[1],shade=SundanceBare.SKIN[0];
  if(off.pants&&x>=26&&y<46&&['169,59,84','126,42,70'].includes(rgb))return x<40?SundanceBare.shorts(e)[rgb==='126,42,70'?0:2]:rgb==='126,42,70'?shade:skin;
  if(off.jacket&&x<44&&tripodColorSource[rgb]&&!tripodPurple.includes(rgb))return skin;
  if(off.jacket&&x<39&&y<60&&tripodColorSource[rgb])return e['gift-long-sleeve']?(rgb==='93,55,110'?[121,121,128]:[229,219,202]):e['gift-tee-teal']?(rgb==='93,55,110'?[45,76,80]:[80,115,120]):e['gift-tee-pine']?(rgb==='93,55,110'?[32,55,40]:[60,87,67]):skin;
 }
 if(x>=26&&y<46&&['169,59,84','126,42,70'].includes(rgb)){
  const dark=rgb==='126,42,70';if(e.snow_pants)return dark?[61,75,97]:[115,127,147];if(e.blackpants)return dark?[70,71,78]:[101,102,108];return null
 }
 if(x>=40&&tripodTeal.includes(rgb)){
  const dark=rgb==='36,142,150';if(e.splitboard)return dark?[69,111,112]:[198,184,120];if(e.all_mountain_snowboard)return dark?[206,148,63]:[246,212,115];return null
 }
 if(x>=40&&y<58&&tripodPurple.includes(rgb)&&e.snowboard_boots)return rgb==='93,55,110'?[53,51,57]:rgb==='128,84,154'?[154,152,86]:[129,115,172];
 if(x<41&&y>=61&&tripodPurple.includes(rgb)&&e.riding_gloves)return rgb==='93,55,110'?[78,94,64]:[104,131,147];
 const jacket=['gift-hoodie-olive','gift-hoodie-navy','gift-hoodie'].find(k=>e[k])||(e.insulated_jacket?'insulated_jacket':null),source=tripodColorSource[rgb];
 if(x<39&&y<60&&jacket&&source)return parkTripodPalettes[jacket]?.[source]||null;
 return null
}
const parkTripodHeads=Object.fromEntries(['blackhawk-flight-helmet','bike-helmet','ski-helmet','fog-machines-goggles','ski-goggles'].map(id=>{const im=new Image();im.src='../downhill/assets/tamedog/invert/option-'+id+'.png';return[id,im]})),parkTripodCache=new Map(),parkTripodReady=im=>!!(im?.complete&&im.naturalWidth===80&&im.naturalHeight===80);
function dressedParkTripod(){
 let eq=parkEquipment||{};if(!embeddedPark&&typeof ParkOutfit!=='undefined')try{eq=ParkOutfit.readEquipment(localStorage)||{}}catch{}
 const im=tripodBase,ids=Object.keys(eq).filter(k=>eq[k]).sort();if(!im||!im.complete||!im.naturalWidth||!ids.length)return im;
 const helmet=eq['blackhawk-flight-helmet']?'blackhawk-flight-helmet':eq.ski_helmet?'ski-helmet':eq.helmet?'bike-helmet':null,goggles=eq['blackhawk-flight-helmet']?null:eq.ski_goggles?'ski-goggles':eq.goggles?'fog-machines-goggles':null;
 // These are existing approved inverted headgear sprites, re-registered to
 // the slightly smaller head on the Tripod pose (not upright overlays).
 const head=[
  helmet?{id:helmet==='blackhawk-flight-helmet'?helmet:eq.ski_helmet?'ski_helmet':'helmet',im:parkTripodHeads[helmet],src:helmet==='blackhawk-flight-helmet'?[25,50,27,24]:helmet==='ski-helmet'?[25,54,27,20]:[25,59,27,15],dst:helmet==='blackhawk-flight-helmet'?[16,47,15,15]:helmet==='ski-helmet'?[16,51,15,11]:[16,54,15,8]}:null,
  goggles?{im:parkTripodHeads[goggles],src:[26,54,24,7],dst:[17,49,14,5]}:null
 ].filter(Boolean);
 const R=globalThis.SundanceRentals,without=Object.keys(R?.look()||{}).filter(id=>eq[id]).map(id=>[id,{...eq,[id]:false}]);
 const key='tripod|'+ids.join(',')+'|'+(globalThis.SundanceRentals?.lookKey()||'');if(parkTripodCache.has(key))return parkTripodCache.get(key);
 try{
  const canvas=document.createElement('canvas');canvas.width=80;canvas.height=80;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0);
  const d=c.getImageData(0,0,80,80);for(let i=0;i<d.data.length;i+=4){const p=d.data;if(!p[i+3])continue;const n=i/4,rgb=[p[i],p[i+1],p[i+2]].join(','),x=n%80,y=Math.floor(n/80);let newColor=tripodPixel(eq,x,y,rgb);if(newColor){for(const [id,rest] of without)if(String(tripodPixel(rest,x,y,rgb))!==String(newColor))newColor=R.tint(id,newColor);p[i]=newColor[0];p[i+1]=newColor[1];p[i+2]=newColor[2]}}c.putImageData(d,0,0);
  for(const h of head)if(parkTripodReady(h.im))c.drawImage(R?.paint(h.id,h.im)||h.im,...h.src,...h.dst);
  if(head.every(h=>parkTripodReady(h.im)))parkTripodCache.set(key,canvas);return canvas
 }catch{return im}
}


const indyRearArt=new Image();indyRearArt.src='assets/indy-rear-approved.png';
const indyFrontArt=new Image();indyFrontArt.src='../downhill/assets/indy-approved.png';
const spinComposer=typeof SundanceSpinOutfit!=='undefined'?SundanceSpinOutfit.create('../downhill/assets/spin-outfits/'):null;
function currentParkGear(){if(embeddedPark)return parkEquipment||{};let eq={};try{eq=ParkOutfit.readEquipment(localStorage)||{}}catch{}return COURSE&&!Object.values(eq).some(Boolean)?COURSE.outfit:eq}
function rearPose(pose){if(pose==='ski360')pose='back360';else if(P.SKI.some(t=>t.id===pose))pose='ollie';if(BabyTrickArt.moveIds.includes(pose))pose='ollie';if(pose==='cattrackflap')return globalThis.SundanceCatTrackFlap?.image?.('rear',0,currentParkGear())||arts['rear-ollie'];if(pose==='indy'){const newRear=globalThis.SundanceRearSuitcase?.draw(currentParkGear());if(newRear)return newRear;const base=typeof SundanceSpinOutfit!=='undefined'?SundanceSpinOutfit.indyFrame(indyRearArt,true):null;return spinComposer?.draw('indy',currentParkGear(),base)||base||arts['rear-ollie']}if(pose==='tripod')return dressedParkTripod();if(['back360','spin2160','front180','helicopter'].includes(pose))return spinComposer?.draw(pose,currentParkGear(),arts[pose])||arts[pose];const im=arts['rear-'+pose];const base=im?.complete&&im.naturalWidth?im:arts['rear-downhill'];return outfit?.draw('rear-'+pose,base)||base}
const skiArt={};
function skiFrame(motion){return skiArt[motion]||skiArt.glide}
function aerialStraight(){const base=arts['rear-ski-straight-glide'];if(!base?.complete||!base.naturalWidth)return null;if(outfit?.readiness?.().pending)return null;return outfit?.draw('rear-ski-straight-glide',base)||base}
function skiPreview(move){const c=document.createElement('canvas');c.width=112;c.height=120;const g2=c.getContext('2d'),im=skiFrame('glide');if(['helicopter','tamedog'].includes(move?.id)&&SundanceSkiTricks.drawRearAerial(g2,move.id,56,110,112,.5,currentParkGear(),aerialStraight()))return c.toDataURL('image/png');if(move?.ski||move?.id==='back360'){c.width=84;c.height=90;SundanceSkiTricks.draw(g2,move.id==='back360'?'ski360':move.id,im,42,78,64,.45,{eq:currentParkGear(),cells:skiArt})}else if(!SundanceSkiTricks.drawPose(g2,'rear-ski-glide',56,110,112,{view:'park',eq:currentParkGear()})&&im?.complete&&im.naturalWidth)g2.drawImage(im,0,0,112,112);return c.toDataURL('image/png')}
function drawParkSkier(r,x,y,view='park',w=56){if(view==='park'&&r.flash<=0&&s.mode==='land'&&r.feature?.type==='jump'&&['helicopter','tamedog'].includes(r.move?.id)){const ww=P.landingWindow(s),p=P.clamp((r.stage/ww.duration-P.JUMP_LIP)/Math.max(.001,ww.from-P.JUMP_LIP),0,1);if(p>0&&p<1&&SundanceSkiTricks.drawRearAerial(g,r.move.id,x,y,w,p,currentParkGear(),aerialStraight()))return}if(view==='park'&&r.flash<=0&&['ollie','nosepress','tailpress'].includes(r.move?.id)){const rail=r.feature&&r.feature.type!=='jump',land=s.mode==='land',balance=s.mode==='balance',takeoff=s.mode==='takeoff';let strength=0;if(rail&&(balance||takeoff||land)){strength=balance?1:takeoff?P.clamp(r.stage/P.takeoffDuration(s)*2,0,1):P.clamp(1-r.stage/P.landingWindow(s).duration*1.8,0,1)}else if(land&&r.feature?.type==='jump'){const w=P.landingWindow(s),t=P.clamp(r.stage/w.duration,0,1);const u=(t-P.JUMP_LIP)/Math.max(.001,w.from-P.JUMP_LIP);strength=Math.min(P.clamp(u/.22,0,1),P.clamp((1-u)/.22,0,1))}if(strength&&SundanceSkiTricks.drawRearHopPress(g,r.move.id,x,y,w,strength,currentParkGear()))return}if(r.flash<=0&&(r.move?.ski||r.move?.id==='back360')&&(r.takeoffArmed||s.mode==='land')){const p=s.mode==='land'?P.clamp(r.stage/P.landingWindow(s).duration,0,1):0;if(SundanceSkiTricks.draw(g,r.move.id==='back360'?'ski360':r.move.id,skiFrame('glide'),x,y,w,r.move.id==='ski360'?Math.min(1,r.stage/.6):r.move.id==='back360'&&r.feature?.type==='jump'?(s.mode==='land'?P.spinProgress(s):0):p,{view,eq:currentParkGear(),cells:skiArt}))return}if(view==='park'&&r.flash<=0&&s.mode==='ride'&&!r.takeoffArmed&&!r.hop&&!r.flatHop&&Math.abs(r.vx)<=10){const pose=s.held.has('b')?'ski-straight-crouch':'ski-straight-glide',base=arts['rear-'+pose],im=base?.complete&&base.naturalWidth?(outfit?.draw('rear-'+pose,base)||base):null;if(im&&(im.naturalWidth||im.width)){const k=w/112;g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x-56*k),Math.round(y-110*k),w,Math.round(120*k));return}}if(view==='park'&&r.flash<=0&&SundanceSkiTricks.drawPose(g,'rear-ski-glide',x,y,w,{view,eq:currentParkGear()}))return;const im=skiFrame(r.flash>0?'brake':r.vx<-10?'turn-left':r.vx>10?'turn-right':'glide');if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x-w/2),Math.round(y-w*57/64),w,w);else SundanceSkiTricks.drawPose(g,view==='park'?'rear-ski-glide':'front-neutral',x,y,w,{view,eq:currentParkGear()})}
function posePreview(move){if(s.ski)return skiPreview(move);if(BabyTrickArt.moveIds.includes(move?.id))return BabyTrickArt.preview('blake',move.id,currentParkGear());const pose=move?.id==='tamedog'?'tamedog-invert':(move?.pose||move?.id||'downhill');const im=rearPose(pose);if(im?.getContext)try{return im.toDataURL('image/png')}catch{}return im?.src||arts['rear-downhill'].src}

let cameraRise=0; // Big Air: the ground drops away as Blake climbs, so height reads as height.
function rearProject(x,y,sy){const d=y-sy,scale=d>=0?1/(1+d/55):Math.min(1.55,1-d/55);if(COURSE)return{x:80+(x-80+(d>0?COURSE.bend(sy+d*.5)*d*d:0))*scale,y:23+(91+cameraRise)*scale,scale,d};return{x:80+(x-80)*scale,y:23+91*scale,scale,d}}
function polygon(c,pts){g.fillStyle=c;g.beginPath();g.moveTo(Math.round(pts[0].x),Math.round(pts[0].y));for(const p of pts.slice(1))g.lineTo(Math.round(p.x),Math.round(p.y));g.closePath();g.fill()}
function rearStrip(sy,y,width,color){const a=rearProject(80-width,y,sy),b=rearProject(80+width,y,sy),c=rearProject(80+width,y-10,sy),d=rearProject(80-width,y-10,sy);polygon(color,[a,b,c,d])}
function rearLine(color,a,b,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(Math.round(a.x),Math.round(a.y));g.lineTo(Math.round(b.x),Math.round(b.y));g.stroke()}
function fencePost(x,y,sy){const p=rearProject(x,y,sy);return{base:p,top:{x:p.x,y:p.y-14*p.scale},scale:p.scale}}
function rearFence(x,y,sy){const a=fencePost(x,y,sy),b=fencePost(x,y-30,sy);if(a.scale<.10)return;const blend=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 polygon('#be50453b',[a.top,b.top,b.base,a.base]);
 for(let i=0;i<=3;i++){const k=i/3;rearLine('#d34f3c',blend(a.top,a.base,k),blend(b.top,b.base,k),Math.max(.5,a.scale));}
 for(let i=0;i<=5;i++){const k=i/5;rearLine('#d34f3c',blend(a.top,b.top,k),blend(a.base,b.base,Math.min(1,k+.17)),Math.max(.5,a.scale));}
 rearLine('#973c36',a.top,a.base,Math.max(1,2*a.scale));rearLine('#f27b50',b.top,b.base,Math.max(1,1.6*b.scale));}
// Same raster transform used by rearFeature. Foot anchors are measured on the actual rail/box deck pixels.
function rearRailAnchor(f,t,sy){const p=rearProject(f.x,f.y,sy),q=p.scale,aw=37*q,ah=34*q,w=Math.max(2,Math.round(aw)),h=Math.max(2,Math.round(ah)),track=P.railProfile(f,t);return{x:Math.round(p.x-aw/2)+track.u*w,y:Math.round(p.y-ah)+track.v*h}}
function boardRailAnchor(r,p,sy){if(!r.feature||r.feature.type==='jump'||!['takeoff','balance','land'].includes(s.mode))return p;const im=arts['rear-'+r.feature.variant];if(!im?.complete||!im.naturalWidth)return{x:p.x,y:p.y-P.railProfile(r.feature,Math.min(1,r.stage/P.balanceDuration(r.feature))).height};if(s.mode==='takeoff'){const a=rearRailAnchor(r.feature,0,sy),k=P.clamp(r.stage/P.takeoffDuration(s),0,1),start=rearProject(r.entryX,r.y,sy);return{x:start.x+(a.x-start.x)*k,y:start.y+(a.y-start.y)*k}}if(s.mode==='balance')return rearRailAnchor(r.feature,r.stage/P.balanceDuration(r.feature),sy);if(s.mode==='land'){const a=rearRailAnchor(r.feature,1,sy),k=Math.min(1,r.stage/P.landingWindow(s).duration);return{x:a.x+(p.x-a.x)*k,y:a.y+(p.y-a.y)*k}}return p;}
// Big Air jump, shaped from the snow and drawn in slices from the far end toward the camera so the lip hides what is behind it.
function bigAirJump(f,sy){const q=COURSE.shape(f),from=Math.max(q.start-22,sy-34),to=Math.min(q.end,sy+440);if(to<=from)return;
 const at=(dx,y,h)=>{const p=rearProject(f.x+dx,y,sy);return{x:p.x,y:p.y-h*p.scale,scale:p.scale}},w=f.width;
 const flag=(y,color)=>{if(y<sy-20||y>sy+440)return;for(const side of [-1,1]){const h=COURSE.height(f,y),p=at(side*(w-1),y,h),k=p.scale;rect('#415d6b',p.x,p.y-15*k,Math.max(1,2*k),Math.max(2,15*k));rect(color,p.x,p.y-15*k,Math.max(2,8*k),Math.max(1,6*k))}};
 const cuts=[q.start,q.lip,q.lip+.01,q.table].filter(y=>y>from&&y<to),marks=new Set([from,to,...cuts]);for(let y=Math.ceil(from/4)*4;y<to;y+=4)marks.add(y);const ys=[...marks].sort((a,b)=>b-a);
 for(let i=0;i<ys.length-1;i++){const far=ys[i],near=ys[i+1],mid=(far+near)/2,hf=COURSE.height(f,far),hn=COURSE.height(f,near),kf=COURSE.skirt(hf)*Math.min(1,Math.abs(hf)/3),kn=COURSE.skirt(hn)*Math.min(1,Math.abs(hn)/3);
  const a=at(-w,near,hn),b=at(w,near,hn),c=at(w,far,hf),d=at(-w,far,hf),stripe=Math.floor(mid/8)%2;
  if(hn>.3||hf>.3){polygon('#b9d3df',[at(-w-kn,near,0),a,d,at(-w-kf,far,0)]);polygon('#8fb2c4',[at(w+kn,near,0),b,c,at(w+kf,far,0)])}
  const part=mid<q.start?'roll':mid<q.lip?'ramp':mid<q.table?'deck':'land',t=(mid-q.start)/f.run;
  polygon(part==='roll'?(stripe?'#cfe1ea':'#d6e6ee'):part==='ramp'?(t>.72?(stripe?'#a9cbdc':'#b1d1e0'):t>.38?(stripe?'#bdd8e5':'#c5dde9'):(stripe?'#cfe3ed':'#d6e8f0')):part==='deck'?(stripe?'#eef6fa':'#f8fcfe'):(stripe?'#8fbdd3':'#98c4d8'),[a,b,c,d]);
  if(part!=='roll'){rearLine('#7299ae',a,d,Math.max(1,1.3*a.scale));rearLine('#5f889e',b,c,Math.max(1,1.3*b.scale))}
  // The painted takeoff line every park jump has.
  if(far===q.lip)polygon('#2f7fb0',[at(-w,q.lip-2.5,COURSE.height(f,q.lip-2.5)),at(w,q.lip-2.5,COURSE.height(f,q.lip-2.5)),c,d]);
 }

 flag(q.table,'#e4ae5f');flag(q.end-1,'#4f8f62');
}
// Jump number, drawn after the fence behind it so it stays readable.
function bigAirSign(f,sy){const q=COURSE.shape(f),w=f.width;
 const m=rearProject(f.x-w-18,q.start,sy);if(m.d>-24&&m.scale>.3){const k=Math.round(13*m.scale);rect('#415d6b',m.x-1,m.y-k,2,k);rect('#263747',m.x-k*.6-1,m.y-k*2-1,k*1.2+2,k*1.2+2);rect('#fffdf1',m.x-k*.6,m.y-k*2,k*1.2,k*1.2);g.fillStyle='#81283f';g.font=Math.max(6,Math.round(16*m.scale))+'px Snow';g.textAlign='center';g.fillText(String(f.id+1),Math.round(m.x),Math.round(m.y-k*1.05));g.textAlign='left'}
}
function rearFeature(f,sy){if(COURSE)return bigAirJump(f,sy);const p=rearProject(f.x,f.y,sy);if(p.d< -24||p.d>440)return;const q=p.scale,aw=(f.type==='jump'?f.width*2:37)*q,ah=(f.type==='jump'?23:34)*q;polygon('#b7d1dd',[rearProject(f.x-f.width,f.y+10,sy),rearProject(f.x+f.width,f.y+10,sy),rearProject(f.x+f.width,f.y-10,sy),rearProject(f.x-f.width,f.y-10,sy)]);image(arts['rear-'+f.variant],p.x-aw/2,p.y-ah,Math.max(2,Math.round(aw)),Math.max(2,Math.round(ah)));for(const offset of [-f.width,f.width]){const flag=rearProject(f.x+offset,f.y,sy);rect('#415d6b',flag.x,flag.y-9*q,Math.max(1,2*q),Math.max(2,9*q));rect(f.type==='jump'?'#e4ae5f':'#9e5147',flag.x,flag.y-9*q,Math.max(2,5*q),Math.max(1,4*q))}}
function poseAnchor(name){return window.ParkOutfitManifest?.poses?.['rear-'+name]?.anchor||[56,110]}
function blendAnchor(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}

// Render-only Tame Dog roll. Each approved key pose already contains a heading,
// so subtract its baked-in heading before applying the shared continuous rotation.
// Both rider AND equipped board rotate about the same body center.
function tameDogSpin(progress,ready){
 const t=Math.max(0,Math.min(1,progress/Math.max(.001,ready)));
 const roll=360*(t*t*(3-2*t)); // smooth acceleration and opening
 const pose=roll<25?'downhill':roll<105?'pop':roll<248?'invert':'land';
 const baked={downhill:0,pop:50,invert:180,land:360}[pose];
 return{pose,roll,angle:(roll-baked)*Math.PI/180,t};
}
function drawTameDogSpin(im,x,y,w,h,spin,rear){
 if(!im||!(im.complete&&im.naturalWidth||im.getContext&&im.width))return;
 const native=rear?[112,120]:[80,80],anchor=rear?[56,110]:[40,64],pivot=rear?[56,56]:[40,38];
 const dx=w*(pivot[0]-anchor[0])/native[0],dy=h*(pivot[1]-anchor[1])/native[1];
 g.save();g.translate(x+dx,y+dy);g.rotate(spin.angle);g.imageSmoothingEnabled=false;
 g.drawImage(im,-w*pivot[0]/native[0],-h*pivot[1]/native[1],w,h);g.restore();
}

function rearPoseState(r,mode=s.mode){
 const chosen=r.move?.id==='ski360'?'back360':r.move?.pose||r.move?.id||'downhill',isRail=r.feature&&r.feature.type!=='jump',normal=poseAnchor('downhill'),ollie=poseAnchor('ollie'),target=poseAnchor(chosen);
 if(r.flash>0)return{pose:'wipeout',anchor:poseAnchor('wipeout')};if(mode==='ride'&&r.time<r.slideUntil)return{pose:'penguinslide',anchor:poseAnchor('penguinslide')};if(r.move?.id==='penguinslide'&&(r.takeoffArmed&&!COURSE||mode==='land'))return{pose:'ollie',anchor:poseAnchor('ollie')};
 if(r.tutorialAirborne||r.tutorialPickerPending)return{pose:'ollie',anchor:ollie};if(r.hop||r.flatHop>0)return{pose:'ollie',anchor:ollie};if(COURSE&&r.takeoffArmed)return{pose:'downhill',anchor:normal};if(r.move?.id==='tripod'&&(r.takeoffArmed||mode==='land')){const p=mode==='land'?r.stage/P.landingWindow(s).duration:0,phase=typeof SundanceTrickMotion!=='undefined'?SundanceTrickMotion.tripodPhase(p):mode==='land'?'tripod':'ollie';return {pose:phase,anchor:phase==='tripod'?[40,64]:poseAnchor(phase)}}
 if(!isRail&&r.move?.id==='indy'&&(r.takeoffArmed||mode==='land')){const p=mode==='land'?r.stage/P.landingWindow(s).duration:0;return p<.18||p>.82?{pose:'ollie',anchor:ollie}:{pose:'indy',anchor:[40,72]}}
 if(!isRail&&['back360','spin2160','front180','helicopter','ski360'].includes(r.move?.id)&&(r.takeoffArmed||mode==='land')){const w=P.landingWindow(s),p=mode==='land'?r.stage/w.duration:0;if(mode!=='land'||p<P.JUMP_LIP)return{pose:'ollie',anchor:ollie};return {pose:r.move.id==='ski360'?'back360':r.move.id,anchor:[40,64],yaw:P.spinProgress(s)}}
 if(!isRail&&r.move?.id==='cattrackflap'&&(r.takeoffArmed||mode==='land'))return{pose:'ollie',anchor:ollie};
 if(globalThis.SundanceCatTrackFlap?.active(r.flapUntil,r.time,mode==='ride'&&!r.takeoffArmed&&!r.hop&&!r.flatHop,r.flash))return{pose:'cattrackflap',anchor:[44,72]};
 if(!isRail&&r.move?.id==='tamedog'&&(r.takeoffArmed||mode==='land')){const window=P.landingWindow(s),progress=mode==='land'?P.clamp(r.stage/window.duration,0,1):0,spin=tameDogSpin(progress,P.spinEnd(s)),pose=spin.pose==='downhill'?'downhill':'tamedog-'+spin.pose;return{pose,anchor:poseAnchor(pose),spin}}
 if(isRail&&mode==='takeoff'){const t=P.clamp(r.stage/P.takeoffDuration(s),0,1);if(t<.42)return{pose:'ollie',anchor:ollie};return{pose:chosen,anchor:blendAnchor(ollie,target,(t-.42)/.58)}}
 if(isRail&&mode==='balance')return{pose:chosen,anchor:target};
 if(isRail&&mode==='land'){const t=P.clamp(r.stage/.36,0,1);if(t<.22)return{pose:chosen,anchor:target};return{pose:t<1?'ollie':'downhill',anchor:blendAnchor(target,normal,(t-.22)/.78)}}
 if(r.takeoffArmed)return{pose:isRail||!r.move?'ollie':chosen,anchor:isRail||!r.move?ollie:target};
 if(mode==='land')return{pose:chosen,anchor:target};
 if(mode==='ride'&&!s.ski&&s.held.has('b')&&r.flash<=0&&!r.hop&&!r.flatHop&&!r.takeoffArmed&&r.time>=r.slideUntil)return{pose:'crouch',anchor:poseAnchor('crouch')};
 const pose=r.vx<-10?'left':r.vx>10?'right':'downhill';return{pose,anchor:poseAnchor(pose)}
}
function drawPenguinPuffs(x,y,t){for(let i=0;i<5;i++){const q=(Math.floor(t*25)+i*5)%24;rect(q>18?'#dceff8':'#fff',x+12+q*.65,y-6-q*.3+(i%3)*2,2+q/12,2)}}
const crewRiderPaths={ollie:'assets/characters/finale/ollie-ride.png',rj:'assets/characters/finale/rj-ride.png',aubin:'assets/characters/finale/aubin-ride.png',cam:'assets/characters/finale/cam-ride.png',brett:'assets/characters/finale/brett-ride.png',rob:'assets/characters/finale/rob-ride.png',caleb:'assets/characters/finale/caleb-ride.png',kelsie:'assets/characters/finale/kelsie-ride.png',tom:'assets/characters/finale/tom-ride.png',kasey:'assets/characters/finale/kasey-ride.png',kenzie:'assets/characters/finale/kenzie-ride.png'};
const crewRiderArt={},crewRiderLod={};let crewRiders=[];
function initCrewRiders(ids){crewRiders=[...new Set((Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&Object.hasOwn(crewRiderPaths,id)))];for(const id of crewRiders)if(!crewRiderArt[id]){const im=new Image();im.src='../'+crewRiderPaths[id];crewRiderArt[id]=im;const lod=new Image();lod.src='../assets/characters/park-followers/'+id+'-lod.png';crewRiderLod[id]=lod}}
function crewSpriteGeometry(id,h,rear=false){if(id==='ollie')h=Math.max(4,Math.round(h*.7));else if(id==='rj')h=Math.max(5,Math.round(h*.85));const im=crewRiderArt[id];if(!im?.complete||!im.naturalWidth)return null;const w=Math.max(2,Math.round(h*im.naturalWidth/im.naturalHeight*2)/2);return {im,h,w}}
function drawCrewSprite(id,x,y,h,rear=false){const q=crewSpriteGeometry(id,h,rear);if(!q)return;const {im,w}=q;h=q.h;g.fillStyle='#bbd6e4';g.fillRect(Math.round(x-w*.45),Math.round(y+1),Math.max(1,Math.round(w*.9)),1);g.imageSmoothingEnabled=false;const dx=Math.round((x-w/2)*2)/2,dy=Math.round((y-h)*2)/2,lod=crewRiderLod[id];if(lod?.complete&&lod.naturalWidth&&h>=4&&h<=20)g.drawImage(lod,0,h*42,w*2,h*2,dx,dy,w,h);else g.drawImage(im,dx,dy,w,h)}
// The rear projection compresses the horizon. Use four intentionally
// separated depth bands, shrinking distant sprites (instead of a 12px floor).
// First two riders choose a separated pair outside the player's near silhouette.
function parkCrewFormation(r,sy){
 const lead=rearProject(r.x,r.y,sy),result=[];
 const near=[20,28,35,45,55,65,80,95,105,115,125,132,140].map(x=>({x,p:rearProject(x,r.y+38,sy)}));
 let pair=null,score=-Infinity;
 for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){
  const a=near[i],b=near[j],sep=b.p.x-a.p.x,da=Math.abs(a.p.x-lead.x),db=Math.abs(b.p.x-lead.x);if(sep<18||da<23||db<23)continue;
  const weight=Math.min(da,db)*4+sep;
  if(weight>score){score=weight;pair=[a.x,b.x]}
 }
 const bands=[{d:38,lanes:pair||[20,140]},{d:88,lanes:[26,80,134]},{d:155,lanes:[28,80,132]},{d:265,lanes:[24,80,136]}];
 let i=0;
 for(const band of bands){for(const x of band.lanes){if(i>=crewRiders.length)return result;const p=rearProject(x,r.y+band.d,sy);result.push({id:crewRiders[i++],x:Math.round(Math.max(5,Math.min(155,p.x))),y:Math.round(p.y),h:Math.max(5,Math.round((band.d===38?31:28)*p.scale)),d:band.d})}}
 return result;
}
function drawCrewPark(r,sy){if(!r||!['ride','takeoff','balance','land','trick'].includes(s.mode))return;for(const a of parkCrewFormation(r,sy).reverse())drawCrewSprite(a.id,a.x,a.y,a.h,true)}
function drawCrewTop(r,sy){if(!r||!['ride','takeoff','balance','land','trick'].includes(s.mode))return;for(let i=0;i<crewRiders.length;i++){const row=Math.floor(i/4),q=project([23,61,99,137][i%4],r.y+31+row*26,sy);drawCrewSprite(crewRiders[i],q.x,q.y,18)}}
function drawRear(){const r=s.run,l=P.LINES[s.line],sy=r?.y||0;const airLift=COURSE&&r&&s.mode!=='rescue'?P.courseLift(s):0;cameraRise=airLift*.5;rect('#c7e0ed',0,0,160,144);polygon('#94aec0',[{x:0,y:25},{x:25,y:7},{x:44,y:18},{x:72,y:3},{x:102,y:18},{x:131,y:8},{x:160,y:25},{x:160,y:32},{x:0,y:32}]);polygon('#eef5f8',[{x:0,y:33},{x:160,y:33},{x:160,y:144},{x:0,y:144}]);
 // Shaded forest floor and a wall of far pines, so the trail feels tucked into the trees.
 if(COURSE){polygon('#c3d6de',[{x:0,y:32},{x:160,y:32},{x:160,y:144},{x:0,y:144}]);for(let i=0;i<34;i++){const h=(i*7)%5;image(arts.pine,i*5-6-h%2,18+h,11,15)}for(let i=0;i<30;i++){const h=(i*3)%4;image(arts.pine,i*6-8,21+h,12,16)}}
 for(let y=Math.ceil((sy+440)/10)*10;y>=sy-45;y-=10){rearStrip(sy,y,73,'#c8dfe8');rearStrip(sy,y,67,Math.floor(y/10)%2?'#e8f1f5':'#edf5f8')}
 const objects=[];if(!COURSE)for(let y=Math.ceil((sy+420)/56)*56;y>=sy-30;y-=56)for(const x of [3,157])objects.push({type:'pine',x,y});if(COURSE)for(const t of COURSE.forest(sy-30,sy+430))objects.push({type:'pine',...t});for(let y=Math.ceil((sy+400)/30)*30;y>=sy-30;y-=30)for(const x of [15,145])objects.push({type:'fence',x,y});if(COURSE)for(const f of l.features)objects.push({type:'sign',y:f.y-f.run-24,feature:f});for(const f of l.features)if(f.y-sy<440&&f.y-sy>(COURSE?-f.fly-60:-24))objects.push({...f,type:'feature',feature:f});for(const c of l.coins)if(!r?.coinPassed.has(c.id)&&c.y-sy<440&&c.y-sy>-18)objects.push({...c,type:'coin'});
 if(ipodOut){const y=IPOD_Y[l.id];if(y-sy<440&&y-sy>-18)objects.push({type:'ipod',x:80,y})}
 objects.sort((a,b)=>b.y-a.y);for(const o of objects){if(o.type==='feature'){rearFeature(o.feature,sy);continue}if(o.type==='sign'){bigAirSign(o.feature,sy);continue}if(o.type==='fence'){rearFence(o.x,o.y,sy);continue}const p=rearProject(o.x,o.y,sy),q=p.scale;if(o.type==='ipod')image(ipodArt,p.x-9*q,p.y-18*q,Math.max(3,Math.round(18*q)),Math.max(3,Math.round(18*q)));else if(o.type==='pine'&&COURSE){const k=q*o.size,w=Math.max(3,Math.round(30*k)),h=Math.max(4,Math.round(37*k));if(p.x>-w&&p.x<160+w)image(arts.pine,p.x-w/2,p.y-h,w,h)}else if(o.type==='pine')image(arts.pine,p.x-15*q,p.y-37*q,Math.max(2,Math.round(30*q)),Math.max(3,Math.round(37*q)));else image(arts.coin,p.x-5*q,p.y-10*q,Math.max(2,Math.round(10*q)),Math.max(2,Math.round(10*q)))}
 drawCrewPark(r,sy);if(r&&s.mode==='rescue'){drawPatrolRescue(rearProject(r.x,r.y,sy),true);return}if(r){const p=rearProject(r.x,r.y,sy),m=s.mode==='trick'?P.choices(s)[s.index]:r.move;const state=rearPoseState(r),pose=state.pose;/* Ski renderer owns the skier; do not resolve an unused board pose. */let im=s.ski?null:rearPose(pose);let lift=r.hop?Math.sin(Math.min(1,r.hop.elapsed/r.hop.duration)*Math.PI)*7:r.flatHop>0?Math.sin(Math.PI*(1-r.flatHop/.38))*10:r.takeoffArmed?P.approachLift(r,s.line):s.mode==='land'?(r.feature?.type==='jump'?(s.line===2?6:8)*Math.cos(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1)/2)+(s.line===2?3:5)*Math.sin(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1)):6*Math.sin(Math.PI*P.clamp(r.stage/P.landingWindow(s).duration,0,1))):0;const w=pose==='tripod'?44:['back360','spin2160','front180','helicopter','cattrackflap'].includes(pose)?48:54,h=im?.naturalWidth?Math.round(w*(im.naturalHeight||im.naturalWidth)/im.naturalWidth):im?.width?Math.round(w*im.height/im.width):58;const foot=boardRailAnchor(r,p,sy);if(COURSE){const gap=airLift-P.courseGround(s);lift=(r.hop||r.flatHop>0?lift:0)+airLift;if(gap>1.5){const k=Math.max(8,22-gap*.25),y=foot.y-(airLift-gap);rect('#6f93a5',foot.x-k/2,y-1,k,2);rect('#6f93a5',foot.x-k/2+2,y-2,k-4,4)}}if(r.feature&&r.feature.type!=='jump'&&(['takeoff','balance','land'].includes(s.mode)))lift=s.mode==='takeoff'?(s.line===2?6:8)*Math.cos(Math.PI*P.clamp(r.stage/P.takeoffDuration(s),0,1)/2):s.mode==='land'?Math.sin(Math.min(1,r.stage/P.landingWindow(s).duration)*Math.PI)*6:0;if(pose==='tripod')lift=0;if(pose==='penguinslide'){lift=0;drawPenguinPuffs(foot.x,foot.y,r.time)}const geometry=window.ParkOutfitManifest?.poses?.['rear-'+pose],anchor=state.anchor,native=['tripod','indy'].includes(pose)?[80,80]:geometry?.size||[112,120];if(s.ski){drawParkSkier(r,foot.x,foot.y-lift)}else if(s.mode==='land'&&r.move?.id==='fullmoon'){const who=s.demoActor||'blake';if(!BabyTrickArt.drawFrame(g,who,'fullmoon',P.moonAirProgress(s),foot.x,foot.y-lift-21,60,currentParkGear(),'rear',!s.lesson&&!s.moonLesson&&!s.demoActor&&BabyTrickArt.moonEquipped?.(s.available,s.slots)))image(arts['rear-downhill'],foot.x-27,foot.y-lift-53,54,58)}else if(s.mode==='land'&&r.move?.id!=='fullmoon'&&BabyTrickArt.moveIds.includes(r.move?.id)&&P.spinProgress(s)>(r.move.id==='quadcork1800grab' ? .04 : .08)&&P.spinProgress(s)<(r.move.id==='quadcork1800grab' ? .94 : .88)){const who=s.demoActor||'blake',quad=r.move.id==='quadcork1800grab',t=(P.spinProgress(s)-(quad ? .04 : .08))/(quad ? .90 : .80);if(!BabyTrickArt.drawFrame(g,who,r.move.id,t,foot.x,foot.y-lift-21,60,currentParkGear()))image(arts['rear-downhill'],foot.x-27,foot.y-lift-53,54,58)}else if(s.demoActor==='aubin'){BabyTrickArt.drawNeutral(g,foot.x,foot.y-lift,54)}else if(pose==='cattrackflap'){if(!globalThis.SundanceCatTrackFlap?.draw?.(g,'rear',foot.x,foot.y,.5,SundanceCatTrackFlap.elapsed(r.flapUntil,r.time),currentParkGear()))image(arts['rear-downhill'],foot.x-27,foot.y-53,54,58)}else if(pose==='front180'&&state.yaw!==undefined&&typeof SundanceFrontside180!=='undefined'&&SundanceFrontside180.draw?.(g,{view:'rear',equipment:currentParkGear(),x:foot.x,y:foot.y-lift,w,progress:state.yaw})){/* exact registered frontside art */}else if(state.yaw!==undefined&&typeof SundanceTrickMotion!=='undefined'){SundanceTrickMotion.draw(g,im,foot.x,foot.y-lift,pose==='back360'?60:w,pose,state.yaw)}else if(state.spin){const extraLift=14*Math.sin(Math.PI*state.spin.t);drawTameDogSpin(im,foot.x,foot.y-lift-extraLift,w,h,state.spin,true)}else image(im,foot.x-w*anchor[0]/native[0],foot.y-h*anchor[1]/native[1]-lift,w,h);if(r.flash>0){rect('#fffdf1',p.x-12,p.y-56-airLift,24,8);g.fillStyle='#81283f';g.font='8px Snow';g.textAlign='center';g.fillText('OOF!',p.x,p.y-50-airLift);g.textAlign='left'}}
}
// Tom's iPod sits in a clear stretch about halfway down every line.
const IPOD_Y={green:268,blue:386,black:372},ipodArt=load('../../assets/items/lost-found/ipod-classic');let ipodOut=false;
function takeIpod(before){const r=s.run;if(!ipodOut||!r||s.mode!=='ride'&&s.mode!=='trick'||r.flash>0)return;const at=IPOD_Y[P.LINES[s.line].id];if(before>=at||r.y<at||Math.abs(r.x-80)>16)return;ipodOut=false;r.message='Found: iPod Classic';r.messageTime=2.5;parkPost('sundance-baby-ipod')}
const rescueArt=Object.fromEntries(['patrol-ski-left','patrol-ski-right','patrol-sled-empty','patrol-sled-loaded'].map(n=>[n,load(n)]));
function patrol(n,x,y,h,mirror=false){const im=rescueArt[n];if(!im?.complete||!im.naturalWidth)return;const w=Math.round(h*im.naturalWidth/(im.naturalHeight||im.naturalWidth));if(mirror){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(im,-w/2,Math.round(y-h),w,h);g.restore()}else image(im,x-w/2,y-h,w,h)}
function drawPatrolRescue(p,rear){const e=s.run.rescueElapsed,loaded=e>=3.2;let x,y,sx,sy,a=1;if(e<2.4){const f=e/2.4;a=Math.cos(f*Math.PI*4);y=p.y-110+f*122;x=p.x+15*f+Math.sin(f*Math.PI*4)*(1-f)*28;sx=x-18*a;sy=y-15}else if(e<3.2){x=p.x+15;y=p.y+12;sx=p.x;sy=p.y}else{const f=Math.min(1,(e-3.2)/3);a=Math.cos(f*Math.PI*5);x=p.x+15*Math.cos(f*Math.PI)+Math.sin(f*Math.PI*5)*24;y=p.y+12+f*115;sx=x-18*a;sy=y-15}x=P.clamp(x,10,150);sx=P.clamp(sx,14,146);const right=a>=0;if(!loaded){const im=rear?rearPose('wipeout'):arts.wipeout;image(im,p.x-24,p.y-44,48,48)}g.strokeStyle='#52697b';g.lineWidth=1;g.beginPath();g.moveTo(x,y-10);g.lineTo(sx,sy-6);g.stroke();patrol(loaded?'patrol-sled-loaded':'patrol-sled-empty',sx,sy,22,right);patrol(right?'patrol-ski-right':'patrol-ski-left',x,y,31)}
function heartHUD(h){return '<span class="run-hearts" role="img" aria-label="Health '+h+' of 5">'+Array.from({length:5},(_,i)=>'<i class="run-heart '+(i<h?'filled':'empty')+'"></i>').join('')+'</span>'}
let babyDemo=null,lessonAttempt=0,moonWaiting=false,moonPage=0,moonChoiceIndex=0;
const CORE_DEMOS=[
 {actor:'blake',move:'ollie',feature:0,label:'Bunny Hop',interactive:true,intro:['Okay, babe, here’s how you do a bunny hop.','Watch closely. It’s super easy.','I’ll go first.'],outro:['Okay, now your turn.','You try it, you got this.']},
 {actor:'aubin',move:'quadcork1800grab',feature:2,label:'Quadruple Cork!',intro:['Um, okay, here I go. How’s this?'],outro:['What?!','How did you do that?'],coach:true},
 {actor:'blake',move:'quadcork1800grab',feature:2,label:'Quadruple Cork',interactive:true,learn:true,intro:['You try it.'],outro:['Quadruple Cork learned!']},
 {actor:'aubin',move:'laidoutwildcat',feature:3,label:'Laid-out Wildcat!',intro:['And this one!'],outro:['What?!','How did you do that?'],coach:true},
 {actor:'blake',move:'laidoutwildcat',feature:3,label:'Laid-out Wildcat',interactive:true,learn:true,intro:['You try it.'],outro:['Laid-out Wildcat learned!']}
];
const MOON_DEMOS=[
 {actor:'aubin',move:'fullmoon',feature:4,label:'Full Moon!',intro:['Watch this!'],outro:['Let me try.'],coach:true},
 {actor:'blake',move:'fullmoon',feature:4,label:'Full Moon',interactive:true,learn:true,intro:['You try it.'],outro:['Full Moon learned!']}
];
const demoHeld=new Map();
function demoList(){return s.moonLesson?MOON_DEMOS:CORE_DEMOS.filter(d=>d.move==='ollie'?!s.lessonInitialClean?.length:!s.lessonInitialClean?.includes(d.move))}
function demoDialogue(d,pages,speaker,phase){d.pages=pages;d.page=0;d.speaker=speaker;d.phase=phase;d.q.held.clear()}
function startDemoJump(index,retry=false){
 const step=demoList()[index],q=P.create(123,['ollie',step.move]);q.story=true;q.storySport='snowboard';q.allowed=[step.move];q.preferredSlots=[step.move,null,null,null];q.bunnyHopLesson=!!step.interactive;q.easyBunnyHop=step.move==='ollie';P.configureScoring(q,{equipment:currentParkGear()});P.chooseLine(q,0);P.prepare(q);P.start(q);const f=P.LINES[0].features[step.feature];q.run.y=f.y-45;q.run.x=f.x;q.run.speed=0;
 const d={q,f,index,step,phase:'intro',pages:[],page:0,speaker:step.actor,after:0};demoDialogue(d,retry?['Let me try that again.']:step.intro,!retry&&step.learn?'aubin':step.actor,'intro');return d
}
function resetDemoInput(){for(const {q} of demoHeld.values())q.held.clear();demoHeld.clear()}
function advanceDemo(){
 const d=babyDemo;if(!d)return false;
 if(s.mode==='demo-done'||['intro','outro','retry'].includes(d.phase)){
  parkAudio('dialogue-confirm');
  if(d.page+1<d.pages.length){d.page++;renderUI();return true}
  resetDemoInput();
  if(d.phase==='intro'){d.phase='ride';d.q.held.clear();startLessonAttempt(d)}
  else if(d.phase==='retry'){babyDemo=startDemoJump(d.index,true);babyDemo.phase='ride';startLessonAttempt(babyDemo)}
  else if(d.index+1<demoList().length){babyDemo=startDemoJump(d.index+1)}
  else {s.mode=s.pendingMoonOffer?'moon-offer':'select';s.pendingMoonOffer=false;moonPage=0;moonChoiceIndex=0;s.run=null;s.held.clear()}
  renderUI();return true
 }return false
}
function startLessonAttempt(d){if(!d.step.learn)return;d.attempt=++lessonAttempt;if(embeddedPark)parkPost('sundance-baby-lesson-attempt',{move:d.step.move,feature:d.step.feature,attempt:d.attempt})}
function tickBabyDemo(dt){
 if(s.mode==='demo-done')return;if(s.mode!=='demo'){babyDemo=null;return}
 if(!babyDemo)babyDemo=startDemoJump(0);const d=babyDemo,{q,f,index,step}=d;if(!BabyTrickArt.preload(currentParkGear()))return;
 if(['intro','outro','retry','menu','exit-confirm','await-save'].includes(d.phase))return;dt=Math.min(.05,dt);
 if(d.phase==='ride'){
  if(!step.interactive){const tap=k=>{P.input(q,k,true);P.input(q,k,false)};if(q.mode==='ride'&&q.run.feature&&!q.run.courseJumpArmed)tap('a');if(q.mode==='trick')tap('up');if(q.mode==='land'){const w=P.landingWindow(q);if(q.run.stage>=w.duration*(w.from+w.to)/2)tap('b')}if(q.run.passes===0)q.run.x=f.x}
  const before=q.mode,oldMove=q.run.move?.id;P.tick(q,dt);
  if(before!=='land'&&q.mode==='land'&&!d.jumpSound){d.jumpSound=true;parkAudio('jump')}
  if(!d.trickSound&&q.run.move&&q.mode==='land'&&q.run.stage/P.landingWindow(q).duration>=P.JUMP_LIP){d.trickSound=true;parkAudio('trick-select');if(q.run.move.id!=='ollie')parkAudio('ski-swoosh')}
  if(q.run.passes>0){parkAudio('land');resetDemoInput();q.held.clear();q.held.add('up');q.lessonGlide=true;parkAudio('brake');for(const feature of P.LINES[0].features)q.run.used.add(feature.id);d.phase='settle';
   if(step.learn){if(q.run.cleanMoves.some(v=>v.id===step.move&&v.featureId===step.feature)){d.waiting=true;if(embeddedPark)parkPost('sundance-baby-lesson-step',{move:step.move,feature:step.feature,attempt:d.attempt,clean:true});else lessonAck(step.move,true)}else {d.phase='retry-settle';d.retryReason='Nice! Let’s try for a clean landing.'}}
  }
  else if(step.interactive&&(q.run.falls>0||q.run.missedFeatures.has(f.id)||q.run.y>f.y+f.fly+45)){parkAudio('crash');resetDemoInput();q.held.clear();q.held.add('up');q.lessonGlide=true;d.phase='retry-settle'}
 }
 else if(d.phase==='settle'||d.phase==='retry-settle'){
  q.held.add('up');P.tick(q,dt);if(q.run.speed<=.01){q.run.speed=0;q.held.clear();
   if(d.phase==='retry-settle')demoDialogue(d,[d.retryReason||'Let me try that again.'],'blake','retry');
   else if(d.waiting)d.phase='await-save';
   else finishDemoStep(d)
  }
 }
}
function finishDemoStep(d){demoDialogue(d,d.step.outro,'blake','outro');if(d.index+1===demoList().length)s.mode='demo-done'}
function lessonAck(move,ok,offer=false){const d=babyDemo;if(!d?.step.learn||d.step.move!==move||!d.waiting)return;d.waiting=false;if(!ok){d.retryReason='Could not save. Let’s try again.';if(d.phase==='await-save')demoDialogue(d,[d.retryReason],'blake','retry');else d.phase='retry-settle';return}s.allowed??=['ollie'];s.preferredSlots??=['ollie',null,null,null];if(!s.allowed.includes(move))s.allowed.push(move);if(!s.preferredSlots.includes(move)){const slot=s.preferredSlots.findIndex(x=>!x);if(slot>=0)s.preferredSlots[slot]=move}s.available=[...P.TRICKS,...P.SKI].filter(t=>s.allowed.includes(t.id));if(offer)s.pendingMoonOffer=true;parkAudio('game-success');if(d.phase==='await-save')finishDemoStep(d)}
function draw(){if(s.mode==='demo'||s.mode==='demo-done'){if(!babyDemo)babyDemo=startDemoJump(0);const old={mode:s.mode,run:s.run,line:s.line,ski:s.ski,demoActor:s.demoActor,gear:s.gear,held:s.held,slots:s.slots,available:s.available,index:s.index},crew=crewRiders;try{const {q,step}=babyDemo;Object.assign(s,{mode:q.mode,run:q.run,line:q.line,ski:false,demoActor:step.actor,gear:q.gear,held:q.held,slots:q.slots,available:q.available,index:q.index});crewRiders=[];drawRear()}finally{Object.assign(s,old);crewRiders=crew}return}if(topView)drawTop();else drawRear()}
function demoYourTurn(){return advanceDemo()}
function demoSelect(i){const d=babyDemo;if(s.mode!=='demo'||d?.phase!=='ride'||!d.step.interactive||d.q.mode!=='trick')return false;const ok=P.select(d.q,i);renderUI();return ok}
function demoAnimationLocked(d,phase=d?.phase){return !!d&&((phase==='ride'&&!d.step.interactive)||['settle','retry-settle','await-save'].includes(phase))}
function demoLeave(){if(demoAnimationLocked(babyDemo,babyDemo?.phase==='menu'?babyDemo?.resumePhase:babyDemo?.phase))return;resetDemoInput();s.mode='exited';s.exitReason='leave';renderUI()}
function askDemoExit(){const d=babyDemo;if(!d||demoAnimationLocked(d))return;resetDemoInput();d.q.held.clear();d.exitFrom=d.phase;d.exitChoice=0;d.phase='exit-confirm';renderUI()}
function resolveDemoExit(leave){const d=babyDemo;if(d?.phase!=='exit-confirm')return;d.phase=d.exitFrom;delete d.exitFrom;delete d.exitChoice;if(leave)demoLeave();else renderUI()}
function demoMenu(){const d=babyDemo;if(!d)return false;if(d.phase==='exit-confirm'){resolveDemoExit(false);return true}resetDemoInput();d.q.held.clear();if(d.phase==='menu')d.phase=d.resumePhase;else{d.resumePhase=d.phase;d.phase='menu'}renderUI();return true}
function demoMenuChoice(k){if(k==='resume')demoMenu();else if(demoAnimationLocked(babyDemo,babyDemo?.resumePhase))return;else if(k==='retry'){s.mode='demo';babyDemo=startDemoJump(babyDemo.index,true)}else if(k==='leave')demoLeave();renderUI()}
function demoPress(source,k){
 const d=babyDemo;if(!d)return;
 if(d.phase==='exit-confirm'){if(k==='b')resolveDemoExit(false);else if(k==='a')resolveDemoExit(d.exitChoice===1);else if(['up','down','left','right'].includes(k)){d.exitChoice=1-d.exitChoice;renderUI()}return}
 if(d.phase==='menu'){if(k==='b'&&!demoAnimationLocked(d,d.resumePhase))demoMenu();return}
 if(demoAnimationLocked(d))return;
 if(d.phase==='ride'&&d.step.interactive){
  if(demoHeld.has(source))return;
  if(d.q.mode==='trick'&&k==='a')return;
  const logical=d.q.mode==='ride'?(k==='up'?'down':k==='down'?'up':k):k,already=[...demoHeld.values()].some(a=>a.q===d.q&&a.k===logical);
  demoHeld.set(source,{q:d.q,k:logical});if(!already)P.input(d.q,logical,true);renderUI();return
 }
 if(k==='a')advanceDemo();else if(k==='b'){parkAudio('dialogue-back');askDemoExit()}
}
function nextMoonPage(){if(s.mode==='moon-offer'&&moonPage<2){parkAudio('dialogue-confirm');moonPage++;renderUI();return true}return false}
function moonChoice(accept,back=false){if(s.mode!=='moon-offer'||moonWaiting)return;parkAudio(back?'dialogue-back':'dialogue-confirm');moonWaiting=true;parkPost('sundance-baby-moon-choice',{accept});renderUI()}
function beginMoonDemo(){moonWaiting=false;s.moonLesson=true;s.lesson=true;s.allowed=[...new Set([...s.allowed,'ollie'])];s.available=[...P.TRICKS,...P.SKI].filter(t=>s.allowed.includes(t.id));s.slots=[];s.sportReady=false;s.mode='demo';s.run=null;s.held.clear();babyDemo=null}
function demoBox(d){const who=d.speaker==='aubin'?'Aubin':'Blake';return '<div role="button" aria-label="Continue dialogue" tabindex="0" data-demo class="panel baby-story-dialogue"><span class="speaker">'+who+'</span><p>'+d.pages[d.page]+'</p><span class="more" aria-label="More">▼</span></div>'}
const babyPickerName=name=>name;
function demoMarkup(d){
 if(!d)return {html:'',h:''};if(d.phase==='exit-confirm')return{html:'<div class="panel full"><h1>Are you sure?</h1><p>Leave this lesson?</p>'+['Keep playing','Leave Baby Park'].map((label,i)=>'<button class="choice '+(d.exitChoice===i?'current':'')+'" data-demo-exit="'+i+'">'+(d.exitChoice===i?'▶ ':'　')+label+'</button>').join('')+'</div>',h:'↑ ↓ Choose · A Confirm · B Stay'};if(d.phase==='intro'||d.phase==='outro'||d.phase==='retry')return{html:demoBox(d),h:'A · Continue'};
 if(d.phase==='menu'&&demoAnimationLocked(d,d.resumePhase))return{html:'<div class="panel full"><h1>PAUSED</h1><button class="choice current" data-demo-menu="resume">Resume</button></div>',h:'MENU · Resume'};
 if(d.phase==='menu')return{html:'<div class="panel full"><h1>PAUSED</h1><button class="choice current" data-demo-menu="resume">Resume</button><button class="choice" data-demo-menu="retry">Restart this jump</button><button class="choice" data-demo-menu="leave">Leave Baby Park</button></div>',h:'B · Resume'};
 if(d.step.interactive&&d.q.mode==='trick')return{html:'<div class="compact-picker"><div class="picker-heading"><span>TRICK</span></div><div class="moves"><button type="button" class="move demo-bunny-pick" data-demo-trick="0"><span>↑</span><span'+(d.step.move==='quadcork1800grab'?' class="cork-name"':'')+'>'+babyPickerName(d.step.label)+'</span></button></div></div>',h:'↑ · '+babyPickerName(d.step.label)};
 if(d.step.interactive&&d.q.mode==='land'&&!d.q.run.tutorialPickerPending&&!d.q.run.tutorialAirborne){const w=P.landingWindow(d.q);return{html:'<div class="panel upper-meter"><h1>TIME YOUR LANDING</h1>'+meter(d.q.run.stage/w.duration,w.from,w.to,true)+'</div>',h:'B · Land'}}
 if(d.step.interactive&&d.q.mode==='ride'&&d.q.run.feature&&!d.q.run.courseJumpArmed)return{html:'<div class="coach-cue coach-left"><strong>JUMP</strong><small>A</small></div>',h:'A · Jump'};
 return{html:(d.step.actor==='aubin'&&d.q.mode==='land'&&d.q.run.stage/P.landingWindow(d.q).duration>P.JUMP_LIP?'<div class="baby-demo-pop '+(d.step.move==='fullmoon'?'baby-demo-pop-side':'')+'">'+d.step.label+'</div>':''),h:''};
}
function meter(value,lo,hi,perfect=false){return '<div class="meter"><div class="zone" style="left:'+(lo*100)+'%;width:'+((hi-lo)*100)+'%"></div>'+(perfect?'<div class="perfect-zone" style="left:'+((lo+(hi-lo)/3)*100)+'%;width:'+((hi-lo)/3*100)+'%"></div>':'')+'<div class="needle" style="left:50%"></div></div>'}
function row(text,sub,pts){return '<div class="result-row"><span>'+text+'</span><span>'+sub+(pts?' pts':'')+'</span></div>'}
const parkTrickArrows=['↑','←','→','↓'];
const parkDirections=['up','left','right','down'];
function airRows(){return P.arrows(s,s.run?.feature).map((a,i)=>'<div class="move priced '+(a.ok?'':'dir-unavailable')+'"'+(a.ok?' data-trick="'+i+'"':'')+'><span>'+parkTrickArrows[i]+'</span><span'+(a.move?.id==='quadcork1800grab'?' class="cork-name"':'')+'>'+(babyPickerName(a.move?.name)||(COURSE?'Empty':'Locked slot'))+'</span><span class="move-points">'+(a.ok?Math.round(P.baseValue(s,a.move)*(COURSE?s.run.feature.mult:1)):'–')+'</span></div>').join('')}
function coachCue(){const r=s.run;if(COURSE||s.line!==0||!r)return '';let label='',key='';
 if(s.mode==='ride'&&r.feature&&!(COURSE?r.courseJumpArmed:r.takeoffArmed)){label='JUMP';key='A'}
 else if(s.mode==='trick'){label='PICK';key='D-pad'}
 else if(s.mode==='balance'){label='BALANCE';key='← →'}
 else if(s.mode==='land'){const w=P.landingWindow(s),t=r.stage/w.duration;if(t>=w.from&&t<=w.to){label='LAND';key='B'}else if(t<w.from){label=COURSE?'READY':'WAIT'}}
 return label?'<div class="coach-cue '+(r.x>=80||COURSE&&s.mode==='trick'?'coach-left':'coach-right')+(label==='WAIT'?' wait':label==='BALANCE'?' balance':'')+'"><strong>'+label+'</strong>'+(key?'<small>'+key+'</small>':'')+'</div>':'';
}
let parkAudioLast=null;
function parkAudioChanges(){
 const r=s.run,old=parkAudioLast;
 const next={run:r,mode:s.mode,passes:r?.passes||0,falls:r?.falls||0,coins:r?.coins?.size||0,armed:!!r?.takeoffArmed,hop:!!r?.hop,flatHop:!!r?.flatHop,slots:s.slots.length};
 parkAudioLast=next;if(!old)return;
 if(old.run===r&&r){if((COURSE?old.mode==='ride'&&next.mode==='land':!old.armed&&next.armed)||!old.hop&&next.hop||!old.flatHop&&next.flatHop)parkAudio('jump');if(COURSE&&old.mode==='trick'&&next.mode==='land'){parkAudio('trick-select');if(r.move?.id!=='ollie')parkAudio('ski-swoosh')}if(next.passes>old.passes)parkAudio('land');if(next.falls>old.falls)parkAudio('crash');if(next.coins>old.coins)parkAudio('coin');if(old.mode!=='results'&&next.mode==='results'){parkAudio('run-complete');if(r.result?.record)parkAudio('record')}if(old.mode!=='rescue'&&next.mode==='rescue')parkAudio('rescue')}
 if(next.mode==='ride'&&old.mode==='prepare'||old.mode==='select'&&next.mode==='prepare'||old.mode==='trick'&&next.mode==='ride'||old.mode==='prepare'&&next.slots>old.slots)parkAudio('menu-confirm');
 if(next.mode==='select'&&old.mode!=='select'||old.mode==='prepare'&&next.slots<old.slots)parkAudio('menu-back');
}
// Match the world dialogue's existing three murmurs, once on each newly displayed beat.
// Choice cursor movement, frame redraws and pausing/resuming do not replay speech.
let spokenDemo=null,spokenBeat='',spokenPaused=false;
const parkStopMurmur=()=>{try{window.SundanceAudio?.stopMurmur?.()}catch{}};
function parkDialogueMurmur(){
 let actor=null,beat='',line='';
 if(s.mode==='demo'||s.mode==='demo-done'){
  const d=babyDemo;if(!d)return;if(d.phase==='menu'||d.phase==='exit-confirm'){if(!spokenPaused&&spokenBeat)parkStopMurmur();spokenPaused=true;return;}
  if(['intro','outro','retry'].includes(d.phase)){actor=d;line=d.pages[d.page]||'';beat=d.phase+'\n'+d.page+'\n'+line;}
 }else if(s.mode==='moon-offer'){actor=s;line=['Okay, I’m impressed.','I have one more.','Do you want me to show you?'][moonPage]||'';beat='moon\n'+moonPage+'\n'+line;}
 spokenPaused=false;if(!line){if(spokenBeat)parkStopMurmur();spokenDemo=null;spokenBeat='';return;}
 if(actor===spokenDemo&&beat===spokenBeat)return;
 spokenDemo=actor;spokenBeat=beat;parkAudio(line.length<32?'murmur-a':line.length<66?'murmur-b':'murmur-c');
}
function renderUI(){if(embeddedPark&&!parkRunId){ui.innerHTML='<div class="panel full">Loading park...</div>';return}if(s.story&&s.mode==='select'){P.chooseLine(s,s.storySport==='ski'?1:0);P.prepare(s)}parkBridgeSync();parkAudioChanges();const r=s.run,l=P.LINES[s.line];if(s.mode==='results'&&lastPhase!=='results')persistParkResult();let html='',h='';const hud=r?'<div class="hud"><span>'+l.name+'</span><span>'+r.score+' PTS</span><span>x'+r.combo+'</span><span>'+Math.floor(r.speed)+' SPD</span>'+(COURSE?'<span>'+r.completed.size+'/5</span>':'<span>'+r.coins.size+'/3</span>')+heartHUD(r.health)+'</div>':'';
 if(s.mode==='demo'||s.mode==='demo-done'){if(!babyDemo)babyDemo=startDemoJump(0);const d=demoMarkup(babyDemo);html=d.html;h=d.h}
 else if(s.mode==='moon-offer'){if(moonPage<2){html='<div role="button" data-moon-next class="panel baby-story-dialogue"><span class="speaker">'+(moonPage?'Aubin':'Blake')+'</span><p>'+(moonPage?'I have one more.':'Okay, I’m impressed.')+'</p><span class="more">▼</span></div>';h='A · Continue'}else{html='<div class="panel baby-story-dialogue"><span class="speaker">Aubin</span><p>Do you want me to show you?</p></div><div class="panel baby-story-options"><button class="choice '+(!moonChoiceIndex?'current':'')+'" data-moon="yes">Yes!</button><button class="choice '+(moonChoiceIndex?'current':'')+'" data-moon="no">Maybe later.</button></div>';h=moonWaiting?'One second…':'↑ ↓ Select · A Confirm'}}
 else if(s.mode==='select'){html='<div class="panel full"><h1>'+(COURSE?COURSE.title:'TERRAIN PARK')+'</h1><p>'+(COURSE?('Beginner terrain for new snowboarders practicing their bunny hops.'):'Choose your line.')+'</p>'+P.LINES.map((x,i)=>'<button class="choice '+(i===s.line?'current':'')+'" data-line="'+i+'"><img src="'+(COURSE?COURSE.icons[i]:'assets/difficulty-'+x.id+'.png')+'" alt=""><span>'+x.name+'<span class="sub">'+x.desc+'</span></span></button>').join('')+(s.ollieNote?'<p class="subtle ollie-note" role="status"></p>':'<p class="subtle">'+(COURSE?'':'Steer onto features. A jumps, B lands.')+'</p>')+'</div>';h='↑ ↓ Select · A Prepare'}
 else if(s.mode==='prepare'){html='<section class="panel full crystal-prep direction-setup"><div class="topline"><span class="title">TRICK PICKER</span><span class="mini">'+s.slots.filter(Boolean).length+'/'+(COURSE?P.slotCount(s):4)+' SET</span></div><div class="mini setup-sub">'+'Pick a direction to assign a trick.'+'</div><div class="dir-cross">'+s.slots.map((id,i)=>'<button type="button" data-slot="'+i+'" class="dir-tile dir-'+parkDirections[i]+'"><b>'+parkTrickArrows[i]+'</b><span'+(id==='quadcork1800grab'?' class="cork-name"':'')+'>'+(babyPickerName(P.find(id)?.name)||(COURSE?'Empty':'Locked slot'))+'</span></button>').join('')+'<div class="dir-center"><img src="'+posePreview(null)+'" alt="Blake"><span>D-PAD</span></div></div><div class="textbar mini"><span>'+(s.ski&&!COURSE?l.name:'Arrows: Change')+'</span><button class="action ride-now" data-ride type="button">B · RIDE</button></div></section>';h=s.ski&&!COURSE?'B Ride':'D-pad Change a trick · B Ride'}
 else if(s.mode==='library'){const t=P.library(s)[s.index],allowed=s.available.some(m=>m.id===t.id),src=posePreview(allowed?t:null);html='<section class="panel full crystal-prep"><div class="topline"><span class="title">LEARNED TRICKS</span><span class="mini">'+parkTrickArrows[s.editingSlot]+' '+parkDirections[s.editingSlot].toUpperCase()+'</span></div><div class="library-preview"><span>'+t.name+'</span><img src="'+src+'" alt="Blake"></div><div class="library-list">'+P.library(s).map((m,i)=>'<div data-library="'+i+'" class="move '+(i===s.index?'current':'')+(!s.available.some(a=>a.id===m.id)?' locked':'')+'"><span>▶</span><span>'+m.name+(!s.available.some(a=>a.id===m.id)?' · LOCKED':s.slots.includes(m.id)?' '+parkTrickArrows[s.slots.indexOf(m.id)]:'')+'</span></div>').join('')+'</div><div class="textbar mini">'+(allowed?(t.id==='spin2160'?(COURSE?'Jumps 3 to 5 only · A Set':'Expert big jumps only · A Set'):'A Set · B Back'):'Explore to unlock tricks · B Back')+'</div></section>';h='↑ ↓ Select · A Set · B Back'}
 else if(s.mode==='menu'){html='<div class="panel full"><h1>PAUSED</h1>'+(COURSE?['Resume','Instructions','Restart run',s.story?'Leave Park':'Board or skis']:['Resume','Instructions','Back to lines','Leave Park']).map((label,i)=>'<button class="choice '+(s.menuIndex===i?'current':'')+'" data-pause="'+i+'"><span>'+(s.menuIndex===i?'▶ ':'　')+label+'</span></button>').join('')+'<p class="subtle">Unfinished score is not saved.</p></div>';h='↑ ↓ Select · A Confirm'}
 else if(s.mode==='instructions'){const pages=[['APPROACH','← → Line up with the feature.',topView?'B Faster · ↑ Hold to brake':'B Faster · ↓ Hold to brake','When A JUMP appears, tap A.','In the air: D-pad picks a trick.'],['TRICKS','Slide: basic box or rail.','Nose Press: lift the tail.','Tail Press: lift the nose.','Ollie: jump off a ramp.'],['BALANCE & LAND','← → Keep the needle centered.','Tap B in green; gold center = perfect Tame Dog.','MENU pauses. Five falls call Ski Patrol.','Tip: tap '+(topView?'↑':'↓')+' uphill to retry missed features.']];if(COURSE)pages.splice(0,3,['APPROACH','← → Line up with the jump.','B Faster · ↓ Hold to brake','Press A as you approach the ramp.','D-pad picks a trick once airborne.'],['LANDING','Yellow flags: landing starts.','Tap B in green.','Gold center = clean landing.','Bigger jumps pay more.'],['TRY AGAIN','Missed one? Tap ↓ to hike back up.','MENU has Restart run.','Five falls call Ski Patrol.',s.moonLesson?'Lesson: land the Full Moon cleanly.':s.lesson?'Lesson: land both of Aubin’s moves cleanly.':'Practice only. No story reward.']);const page=pages[s.instructionIndex];html='<div class="panel full park-instructions"><h1>'+page[0]+' · '+(s.instructionIndex+1)+'/3</h1>'+page.slice(1).map(t=>'<p>'+t+'</p>').join('')+'<div>▶ '+(s.instructionIndex===2?'Done':'Next')+'</div></div>';h='← → Page · A Next · B Back'}
 else if(s.mode==='ride'){html=hud+((!COURSE&&s.line===0)&&r.feature&&!r.takeoffArmed?'<div class="takeoff-prompt '+(r.takeoffArmed?'armed':'')+'"><span>'+r.feature.type.toUpperCase()+'</span> · '+'A JUMP <span class="takeoff-time"></span>'+'</div>':'')+(r.messageTime>0&&(r.message.startsWith('Nice!')||r.message.startsWith('Clean!')||r.message.startsWith('Perfect'))?'<div class="park-success">'+r.message+'</div>':'');h=r.feature?(r.takeoffArmed?'Trick set · steer onto feature':COURSE?'Steer · B Boost':'A Jump onto '+(r.feature.type==='jump'?'ramp':r.feature.type)):r.messageTime>0?r.message:(topView?'Steer · B Boost · ↑ Brake/Hop':'Steer · B Boost · ↓ Brake/Hop')}
 else if(s.mode==='trick'){html=hud+'<div class="compact-picker"><div class="picker-heading"><span>TRICK</span><span class="clock">'+(s.run?.feature?.type!=='jump'?'<span data-trick="-1" role="button">A · Slide</span>':'')+'</span></div><div class="moves">'+airRows()+'</div></div>';h=s.run?.feature?.type!=='jump'?'D-pad · assigned trick · A Slide':COURSE?'In air · D-pad picks':'In air · D-pad picks' }
 else if(s.mode==='takeoff'){html=hud;h='Jumping onto '+r.feature.type+'…'}
 else if(s.mode==='rescue'){html='<div class="hud"><span>SKI PATROL RESCUE</span>'+heartHUD(0)+'</div>';h=r.rescueElapsed<2.4?'Ski patrol is on the way…':r.rescueElapsed<3.2?'Easy, Blake. Getting you loaded.':'Taking you safely down…'}
 else if(s.mode==='rescued'){html='<div class="panel full"><h1>SKI PATROL</h1><p>All better, Blake.</p>'+heartHUD(5)+'<p>'+(COURSE?'Back to the top.':'Back to the line selector.')+'</p><p>A / B Leave</p></div>';h='A / B Leave'}
 else if(s.mode==='balance'){html=hud+'<div class="panel upper-meter balance-meter"><h1>BALANCE · '+r.feature.variant.replace(/-/g,' ').toUpperCase()+'</h1>'+meter((r.balance+1)/2,P.balanceWindow(s).from,P.balanceWindow(s).to)+'</div>';h='← → Balance'}
 else if(s.mode==='land'&&COURSE&&(r.tutorialPickerPending||r.pickerExpired)){html=hud;h=r.pickerExpired?'Missed trick':'Jumping…'}
 else if(s.mode==='land'){html=hud+'<div class="panel upper-meter"><h1>TIME YOUR LANDING</h1>'+meter(r.stage/P.landingWindow(s).duration,P.landingWindow(s).from,P.landingWindow(s).to,!!COURSE||r.move?.id==='tamedog')+'</div>';h=COURSE?'B Land · gold is clean':r.move?.id==='tamedog'?'B Gold center = perfect':'B Land in green'}
 else if(s.mode==='results'){const q=r.result;html='<div class="panel full park-results"><h1>'+(COURSE?'BABY PARK!':'LINE COMPLETE!')+'</h1>'+row(COURSE?'Jumps':'Features',q.featureScore,true)+row('Speed bonus',q.speedBonus,true)+row('Landed / missed',q.passes+' / '+q.missed)+(COURSE?row('Clean / falls',q.clean+' / '+q.falls):row('Falls',q.falls))+row('Variety / combo',q.variety+' / '+q.combo)+row('Time / top speed',q.time.toFixed(1)+'s / '+q.top)+(COURSE?'':row(embeddedPark?'Coins collected':'Practice coins',q.coins+'/3'))+'<div class="result-total">'+row('SCORE / BEST',q.total+' / '+q.best)+(s.legacyBest?.[q.difficulty]?row('Legacy best',s.legacyBest[q.difficulty]):'')+'</div>'+(q.record?'<div class="record-reward"><strong>NEW HIGH SCORE!</strong>'+(COURSE?'':'<span><img src="assets/coin.png" alt="Coin"> +1</span>')+'</div>':'')+(q.perfectTamedog?'<div class="record-reward">PERFECT TAME DOG!</div>':'')+(embeddedPark||COURSE?'':'<div class="record-wallet">Demo record coins: '+s.recordCoins+'</div>')+'<div class="result-actions">'+(COURSE?[s.story?'Leave Baby Park':'Ride again',s.story?'Choose tricks / retry':'Board, skis or tricks']:['Continue riding','Choose line / retry']).map((label,i)=>'<button class="choice '+(s.resultIndex===i?'current':'')+'" data-result="'+i+'"><span>'+(s.resultIndex===i?'▶ ':'　')+label+'</span></button>').join('')+'</div></div>';h='↑ ↓ Select · A Confirm'}
 else if(s.mode==='exited'){html='<div class="panel full"><h1>PARK EXIT</h1><p>'+(s.exitReason==='continue'?'Continue downhill.':'You left the park.')+'</p><p class="subtle">Practice prototype ends here.</p><div>▶ Choose another line</div></div>';h='A Back to lines'}
 parkDialogueMurmur();
 html+=coachCue();if(s.mode==='select'&&s.ollieNote)html=html.replace('role="status"></p>','role="status">'+s.ollieNote.replace(/[<>&]/g,'')+'</p>');if(html!==markup){ui.innerHTML=html;markup=html;for(const b of ui.querySelectorAll('[data-line]'))b.onclick=()=>{P.chooseLine(s,+b.dataset.line);P.prepare(s);renderUI()};for(const b of ui.querySelectorAll('[data-slot]'))b.onclick=()=>{P.openLibrary(s,+b.dataset.slot);renderUI()};const demo=ui.querySelector?.('[data-demo]');if(demo)demo.onclick=demoYourTurn;for(const b of ui.querySelectorAll('[data-demo-trick]'))b.onclick=()=>demoSelect(+b.dataset.demoTrick);for(const b of ui.querySelectorAll('[data-demo-menu]'))b.onclick=()=>demoMenuChoice(b.dataset.demoMenu);for(const b of ui.querySelectorAll('[data-demo-exit]'))b.onclick=()=>resolveDemoExit(b.dataset.demoExit==='1');const moonNext=ui.querySelector?.('[data-moon-next]');if(moonNext)moonNext.onclick=nextMoonPage;for(const b of ui.querySelectorAll('[data-moon]'))b.onclick=()=>moonChoice(b.dataset.moon==='yes');const go=ui.querySelector?.('[data-ride]');if(go)go.onclick=()=>{if(tryStart())P.start(s);renderUI()};for(const b of ui.querySelectorAll('[data-library]'))b.onclick=()=>{const n=+b.dataset.library;if(n===s.index)P.equip(s);else s.index=n;renderUI()};ui.querySelector?.('.library-list .current')?.scrollIntoView?.({block:'nearest'});for(const b of ui.querySelectorAll('[data-trick]'))b.onclick=()=>{P.select(s,+b.dataset.trick);renderUI()};for(const b of ui.querySelectorAll('[data-pause]'))b.onclick=()=>{s.menuIndex=+b.dataset.pause;P.press(s,'a');renderUI()};for(const b of ui.querySelectorAll('[data-result]'))b.onclick=()=>{s.resultIndex=+b.dataset.result;P.press(s,'a');renderUI()};const retry=ui.querySelector('[data-retry]'),menu=ui.querySelector('[data-menu]');if(retry)retry.onclick=()=>{if(tryStart())P.start(s)};if(menu)menu.onclick=()=>{s.mode='select';s.held.clear()}}
 const clock=ui.querySelector('.clock'),needle=ui.querySelector('.needle'),takeoffTime=ui.querySelector('.takeoff-time');if(takeoffTime&&r?.feature)takeoffTime.textContent=Math.max(0,(r.feature.y-4-r.y)/Math.max(1,r.speed)).toFixed(1)+'s';
 if(clock){clock.textContent=COURSE&&r?.tutorialAirborne&&r.pickerRemaining==null?'':P.approachSeconds(s).toFixed(1)+'s';clock.classList.toggle('urgent',COURSE&&r?.pickerRemaining!=null&&r.pickerRemaining<.5);}
 if(needle){const state=s.mode==='demo'&&babyDemo?babyDemo.q:s,run=state.run;if(run)needle.style.left=(P.clamp(state.mode==='balance'?(run.balance+1)/2:run.stage/P.landingWindow(state).duration,0,1)*100)+'%'}
 if(h!==previousHint){hint.textContent=h;previousHint=h;if(embeddedPark&&parkRunId)parkPost('sundance-baby-hint',{text:h})}

 lastPhase=s.mode;
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
const physicalHeld=new Map(),dialogueHeld=new Set();
function mapRideKey(k){return !topView&&s.mode==='ride'?(k==='up'?'down':k==='down'?'up':k):k}
function physicalPress(source,k){if(embeddedPark&&(!parkRunId||parkExitSent))return;if(dialogueHeld.has(source))return;if(s.mode==='moon-offer'){dialogueHeld.add(source);if(k==='b')moonChoice(false,true);else if(k==='a'){if(!nextMoonPage())moonChoice(!moonChoiceIndex)}else if(moonPage===2&&['up','down','left','right'].includes(k)){parkAudio('menu-move');moonChoiceIndex=1-moonChoiceIndex;renderUI()}return}if(s.mode==='demo'||s.mode==='demo-done'){if(babyDemo&&(['intro','outro','retry','menu','exit-confirm'].includes(babyDemo.phase)||demoAnimationLocked(babyDemo)))dialogueHeld.add(source);demoPress(source,k);return}if(physicalHeld.has(source))return;const logical=mapRideKey(k),already=[...physicalHeld.values()].includes(logical);physicalHeld.set(source,logical);if(!already){if(logical==='b'&&s.mode==='prepare'&&!tryStart())return;P.input(s,logical,true);if(s.mode==='exited')leaveReplayGame()}}
function physicalRelease(source,cancel=false){if(dialogueHeld.delete(source))return;const d=demoHeld.get(source);if(d){demoHeld.delete(source);if(![...demoHeld.values()].some(a=>a.q===d.q&&a.k===d.k)){if(cancel){d.q.held.delete(d.k);if(d.k==='up')d.q.run.upHeldAt=null}else P.input(d.q,d.k,false)}return}const logical=physicalHeld.get(source);if(logical===undefined)return;physicalHeld.delete(source);if([...physicalHeld.values()].includes(logical))return;if(cancel){s.held.delete(logical);if(logical==='up'&&s.run)s.run.upHeldAt=null}else P.input(s,logical,false)}
function clearPhysical(){resetDemoInput();dialogueHeld.clear();physicalHeld.clear();s.held.clear();if(s.run)s.run.upHeldAt=null;document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))}
const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>physicalPress('slide:'+id,k),(id,b,k,cancel)=>physicalRelease('slide:'+id,cancel));
for(const b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');physicalPress('pointer:'+k+':'+e.pointerId,k)});const release=e=>{b.classList.remove('on');physicalRelease('pointer:'+k+':'+e.pointerId)};const cancel=e=>{b.classList.remove('on');physicalRelease('pointer:'+k+':'+e.pointerId,true)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',cancel);b.addEventListener('lostpointercapture',cancel)}
window.addEventListener('keydown',e=>{const k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)physicalPress('key:'+e.key,k)}});window.addEventListener('keyup',e=>{const k=keys[e.key];if(k){e.preventDefault();physicalRelease('key:'+e.key)}});window.addEventListener('blur',clearPhysical);globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden&&s.run&&['ride','trick','takeoff','balance','land','prepare'].includes(s.mode)){clearPhysical();P.openMenu(s);renderUI()}});
function parkBridgeSync(){if(!embeddedPark||!parkRunId||parkExitSent)return;const r=s.run;if(r&&r!==parkLastRun){parkLastRun=r;parkLineRunId++;parkLastHealth=r.health;parkPost('sundance-baby-line-start',{lineRunId:parkLineRunId})}if(r&&s.mode!=='rescued'&&r.health!==parkLastHealth){parkLastHealth=r.health;s.initialHealth=r.health;parkPost('sundance-baby-health',{lineRunId:parkLineRunId,health:r.health})}if(s.packUsed&&!parkPackSent){parkPackSent=true;parkPost('sundance-baby-pack')}if(s.mode==='results'&&r?.result&&parkSentLine!==parkLineRunId){parkSentLine=parkLineRunId;parkPost('sundance-baby-complete',{lineRunId:parkLineRunId,result:{...r.result}})}if(s.mode==='exited'||s.mode==='rescued'){parkExitSent=true;parkPost('sundance-baby-exit',{reason:s.mode==='rescued'?'rescue':s.exitReason,health:s.mode==='rescued'?5:s.initialHealth})}}
if(embeddedPark){window.addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin)return;const m=e.data;if(!m||typeof m!=='object')return;if(m.type==='sundance-baby-init'&&!parkRunId&&typeof m.runId==='string'&&m.runId.length>0){parkRunId=m.runId;s.story=true;s.storySport=m.sport;s.allowed=Array.isArray(m.learned)?m.learned:[];s.lesson=!!m.lesson;s.lessonInitialClean=Array.isArray(m.lessonClean)?m.lessonClean:[];s.moonLesson=!!m.moonLesson;if(m.sport==='ski')s.line=s.index=1;initCrewRiders(m.crew);ipodOut=m.ipod===true;s.ollieLines=Array.isArray(m.ollieLines)&&m.ollieLines.length>1?m.ollieLines.map(x=>String(x).slice(0,90)):null;s.ski=m.sport==='ski';if(s.ski)Object.assign(skiArt,SundanceSkiTricks.load(m.skiFrames));s.available=[...P.TRICKS,...P.SKI].filter(t=>Array.isArray(m.learned)&&m.learned.includes(t.id));s.preferredSlots=Array.isArray(m.slots)?m.slots:[];if(s.lesson){s.mode='demo';s.demoAt=performance.now()}s.initialHealth=Number.isInteger(m.health)?P.clamp(m.health,1,5):5;s.best=m.best&&typeof m.best==='object'?{...m.best}:{};s.legacyBest=m.legacyBest&&typeof m.legacyBest==='object'?{...m.legacyBest}:{};parkEquipment=m.equipment&&typeof m.equipment==='object'?m.equipment:null;P.configureScoring(s,{pack:m.pack,landings:m.landings,equipment:parkEquipment});readParkEquipment();renderUI();parkAudioScene();return}if(!parkRunId||parkExitSent||m.runId!==parkRunId)return;if(m.type==='sundance-baby-lesson-saved'){lessonAck(m.move,m.ok,m.offer);renderUI();return}if(m.type==='sundance-baby-moon-offer'&&s.mode==='results'){s.mode='moon-offer';moonWaiting=false;moonPage=0;moonChoiceIndex=0;renderUI();return}if(m.type==='sundance-baby-moon-start'&&s.mode==='moon-offer'){beginMoonDemo();renderUI();return}if(m.type==='sundance-baby-moon-declined'&&s.mode==='moon-offer'){moonWaiting=false;s.mode=s.run?'results':'select';renderUI();return}if(m.type==='sundance-baby-moon-error'&&s.mode==='moon-offer'){moonWaiting=false;renderUI();return}if(m.type==='sundance-baby-moon-learned'){s.moonLearned=true;return}if(m.type==='sundance-baby-key'&&typeof m.down==='boolean'){if(m.key==='menu'){if(m.down){clearPhysical();if(s.mode==='demo'||s.mode==='demo-done')demoMenu();else if(s.mode==='select'){s.mode='exited';s.exitReason='leave'}else P.openMenu(s)}}else if(['up','down','left','right','a','b'].includes(m.key)){if(m.key==='b'&&m.down&&s.mode==='select'){s.mode='exited';s.exitReason='leave'}else if(m.down)physicalPress('parent:'+m.key,m.key);else physicalRelease('parent:'+m.key,!!m.cancel)}renderUI()}if(m.type==='sundance-baby-exit-request'&&s.mode!=='rescue'&&s.mode!=='rescued'){clearPhysical();s.mode='exited';s.exitReason='leave';renderUI()}});parkPost('sundance-baby-ready')}
$('menu').onclick=()=>{clearPhysical();if(s.mode==='demo'||s.mode==='demo-done')demoMenu();else P.openMenu(s);renderUI()};
function loop(t){globalThis.SundanceAudio?.state?.(s.mode);if(deferredEquipment&&['select','prepare','results'].includes(s.mode)){deferredEquipment=false;readParkEquipment()}const before=s.run?.y;tickBabyDemo((t-last)/1000);P.tick(s,(t-last)/1000);takeIpod(before);last=t;draw();renderUI();requestAnimationFrame(loop)}draw();renderUI();parkAudioScene();requestAnimationFrame(loop);
