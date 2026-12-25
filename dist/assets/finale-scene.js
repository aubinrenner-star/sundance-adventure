/* One More Run: arrival at Ray's Base, the group photo, credits and epilogue.
   Uses only the approved character art; the page supplies Blake through SundanceSprites. */
(function(){
const ART={"aubin":"lift-operator/assets/riders/aubin.png","rj":"lift-operator/assets/riders/rj.png","ollie":"lift-operator/assets/riders/ollie.png","dottie":"lift-operator/assets/riders/dottie.png","cam":"lift-operator/assets/riders/cam.png","brett":"lift-operator/assets/riders/brett.png","rob":"lift-operator/assets/riders/rob.png","caleb":"lift-operator/assets/riders/caleb.png","kelsie":"lift-operator/assets/riders/kelsie.png","tom":"lift-operator/assets/riders/tom.png","kasey":"lift-operator/assets/riders/kasey.png","kenzie":"lift-operator/assets/riders/kenz.png"};
const NAMES={blake:'Blake',aubin:'Aubin',rj:'RJ',ollie:'Ollie',dottie:'Dottie',cam:'Cam',brett:'Brett',rob:'Rob',caleb:'Caleb',kelsie:'Kelsie',tom:'Tom',kasey:'Kasey',kenzie:'Kenzie',all:'Everyone'};
// Where each person stands: [centre x, feet y, height] in a 200-wide picture. Feet stay above the text box.
const SPOT={cam:[17,82,38],brett:[50,78,40],rob:[82,81,40],caleb:[118,81,40],kelsie:[150,78,38],kasey:[183,82,38],tom:[19,122,44],ollie:[52,123,32],aubin:[84,125,46],blake:[113,125,48],rj:[145,123,32],kenzie:[181,122,44],dottie:[99,130,17]};
const talk=(who,line)=>({kind:'talk',who,line});
const card=(title,rows,sub)=>({kind:'card',title,rows:rows||[],sub});
const PAGES=[
 talk('aubin','That was a good first day.'),
 talk('blake','You actually rode with me.'),
 talk('aubin','For you? Of course I did.'),
 talk('kelsie','Nobody take your boots off yet.'),
 talk('kasey','Get in, everybody. Closer!'),
 talk('kenzie','Same time tomorrow?'),
 talk('all','And the day after that!'),
 talk('ollie','And after that?'),
 talk('blake','Forever, bud.'),
 talk('rj','So we come here every year?'),
 talk('all','Yeah. We’re coming here every year.'),
 talk('tom','Dude. Booyah.'),
 {kind:'photo',caption:'Best friends forever',captionArt:'best-friends',snap:true},
 card('SUNDANCE',[],'ONE MORE RUN|For Blake'),
 card('THE CREW',[['cam','Cam','Tested his beacon. Then yours.'],['brett','Brett','Slayed the slopes.'],['rob','Rob','Never skipped second breakfast.'],['caleb','Caleb','Never split the party.']]),
 card('THE CREW',[['kelsie','Kelsie','Mad about the snow, happy about the friends.'],['tom','Tom','Always first down. Waited for us.'],['kasey','Kasey','Lightens up the whole mountain.'],['kenzie','Kenzie','The glue that keeps everyone together.']]),
 card('FAMILY',[['aubin','Aubin','Finally finished 1984, had too many tequila sunrises, and was ready to take a crack at snowboarding.'],['rj','RJ','Quickly outpaced Blake on skis. A total speed demon.'],['ollie','Ollie','No pizza, only French fries.'],['dottie','Dottie','Too little to remember. We’ll tell her.']]),
 card('MADE FOR BLAKE',[],'By Aubin'),
 {kind:'epilogue',lines:['The next winter,','not everybody came back.']},
 {kind:'epilogue',lines:['Sundance got sold,','and everything changed.']},
 {kind:'epilogue',lines:['The mountain was still there,','of course.','It just wasn’t the same.']},
 {kind:'epilogue',lines:['You’d still look for people','in the lift line,','even the ones who’d moved away.']},
 {kind:'epilogue',lines:['We never had another','winter like that one.','I think about it all the time.']},
 {kind:'photo',caption:'Together forever',captionArt:'together',family:true},
 {kind:'photo',caption:'Red pants crew forever',captionArt:'red-pants',crew:true},
 {kind:'photo',caption:'Sundance forever',captionArt:'sundance',overlook:true,last:true},
 card('MERRY CHRISTMAS BLAKE',[],'2026')
];
// Scripted finale keepsakes; player camera album is independent.
const GROUP_ART='assets/characters/finale/group-photo.png';
const FAMILY_PHOTO='assets/characters/finale/together-forever.png';
const CAPTION_ROOT='assets/characters/finale/captions/';
const CREW_PHOTO='assets/characters/finale/sundance-crew-forever.png';
const OVERLOOK_PHOTO='assets/characters/finale/sundance-forever.png';
const images={};let cache={},blakeArt=null,blakeLook='';
function preload(){for(const [id,src] of Object.entries(ART))if(!images[id]){const im=new Image();im.onload=()=>{cache={};refresh()};im.src=src;images[id]=im}}
function refresh(){if(typeof screen==='string'&&screen==='finale-credits'){previousKey='';render()}}
function blake(){
 const look=JSON.stringify(gearLook(equipped));if(look!==blakeLook){blakeLook=look;blakeArt=null;cache={};FinaleArt.forget('blake@')}
 if(blakeArt)return blakeArt;
 const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext&&c.getContext('2d');if(!x)return null;x.imageSmoothingEnabled=false;
 try{if(!SundanceSprites.blake(x,'snowboard-glide',gearLook(equipped),60,100,80))return null}catch{return null}
 // trim the empty margin so Blake can be sized by height like everyone else
 let box;try{const d=x.getImageData(0,0,120,120).data;let l=120,t=120,r=0,b=0;for(let j=0;j<120;j++)for(let i=0;i<120;i++)if(d[(j*120+i)*4+3]>20){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)}if(r<=l||b<=t)return null;box=[l,t,r-l+1,b-t+1]}catch{return null}
 const out=document.createElement('canvas');out.width=box[2];out.height=box[3];const o=out.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,...box,0,0,box[2],box[3]);
 return blakeArt=out;
}
const S=4;
function person(x,id,cx,feet,h){
 const im=id==='blake'?blake():images[id];if(!im||!(im.width||im.naturalWidth))return;
 const c=FinaleArt.fit(im,h*S,id==='blake'?'blake':undefined);if(c)x.drawImage(c,Math.round(cx*S-c.width/2),Math.round(feet*S-c.height));
}
function backdrop(x){
 const sky=x.createLinearGradient(0,0,0,100);sky.addColorStop(0,'#372c60');sky.addColorStop(.5,'#b75e7a');sky.addColorStop(1,'#f4b477');x.fillStyle=sky;x.fillRect(0,0,200,180);
 x.fillStyle='#ffdea0';x.beginPath();x.arc(100,34,19,0,7);x.fill();
 const ridge=(pts,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,180);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(200,180);x.fill()};
 ridge([[0,58],[28,30],[52,50],[80,24],[106,52],[140,20],[170,48],[200,32]],'#786e9c');
 ridge([[0,70],[42,52],[88,70],[132,50],[176,66],[200,58]],'#4f4a78');
 ridge([[0,82],[50,74],[108,79],[158,72],[200,80]],'#c3bbdc');
}
// The scooch: everyone shuffles in toward Blake, then the shutter fires and the Polaroid drops.
// Times are measured from the page turn, so a redraw picks up where the huddle was.
const HUDDLE=1500,HUDDLE_SOUNDS=[[80,'split-stride'],[480,'split-stride'],[880,'split-stride'],[960,'outfit-cloth'],[HUDDLE,'camera-shutter'],[HUDDLE+220,'polaroid-print']];
let enteredAt=null,enteredPage=-1,forward=false,timers=[];
function turn(page,dir,sound){
 timers.forEach(id=>clearTimeout(id));timers=[];enteredAt=performance.now();enteredPage=page;forward=dir>0;
 if(!PAGES[page]?.snap||!forward)return 0;
 if(typeof setTimeout==='function')timers=HUDDLE_SOUNDS.map(([ms,id])=>setTimeout(()=>sound?.(id),ms));
 return HUDDLE+700;
}
function huddle(gone){
 blake();const c=document.createElement('canvas');c.width=200*S;c.height=180*S;const x=c.getContext&&c.getContext('2d');if(!x)return '';
 x.scale(S,S);backdrop(x);let bg='';try{bg=c.toDataURL()}catch{}
 const people=Object.keys(SPOT).sort((a,b)=>SPOT[a][1]-SPOT[b][1]).map((id,k)=>{
  const im=id==='blake'?blake():images[id];if(!im||!(im.width||im.naturalWidth))return '';
  const [cx,feet,h]=SPOT[id],a=FinaleArt.fit(im,h*S,id==='blake'?'blake':undefined);if(!a)return '';
  const w=a.width/S,dx=(SPOT.blake[0]-cx)*.32,lean=id==='blake'?0:Math.sign(dx)*Math.min(9,Math.abs(dx)*.35);
  return '<img decoding="sync" alt="" src="'+a.toDataURL()+'" style="left:'+((cx-w/2)/2).toFixed(2)+'%;top:'+((feet-h)/1.8).toFixed(2)+'%;width:'+(w/2).toFixed(2)+'%;--dx:'+(dx/2).toFixed(2)+'cqw;--lean:'+lean.toFixed(1)+'deg;animation-delay:'+(k%3*40-gone)+'ms">';
 }).join('');
 return '<div class="fs-huddle" style="animation-delay:'+(HUDDLE-gone)+'ms"><img decoding="sync" class="fs-scene" alt="Everyone scooches in around Blake" src="'+bg+'">'+people+'</div>';
}
function picture(who){
 // Talking scenes fill the whole screen; the photo trims the empty foreground.
 blake();const high=who?180:146,key=who||'-';if(cache[key])return cache[key];
 const c=document.createElement('canvas');c.width=200*S;c.height=high*S;const x=c.getContext&&c.getContext('2d');if(!x)return '';
 x.scale(S,S);
 backdrop(x);
 const order=Object.keys(SPOT).sort((a,b)=>SPOT[a][1]-SPOT[b][1]);
 for(const id of order){const [cx,feet,h]=SPOT[id],jump=who==='all'?4:who===id?3:0;x.fillStyle='rgba(60,50,100,.35)';x.fillRect(cx-h*.22,feet-1,h*.44,3);x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;person(x,id,cx,feet-jump,h);x.restore()}
 let url='';try{url=c.toDataURL()}catch{}
 const ready=Object.values(images).every(im=>im.complete)&&blake();if(ready&&url)cache[key]=url;return url;
}
const faces={};
function face(id){
 const im=images[id];if(!im||!im.complete||!im.naturalWidth)return '<span class="fs-face"></span>';
 // the baby is wider than tall, so she is sized a little shorter
 if(!faces[id])faces[id]=FinaleArt.fit(im,id==='dottie'?110:192).toDataURL();
 return '<img class="fs-face" alt="" src="'+faces[id]+'">';
}
const snow='<div class="fs-snow">'+Array.from({length:26},(_,i)=>'<i style="left:'+(i*37%100)+'%;animation-delay:-'+(i*.53%7).toFixed(2)+'s;animation-duration:'+(5+i%5)+'s"></i>').join('')+'</div>';
const CSS='<style>.fs{position:absolute;inset:0;overflow:hidden;background:#231d40;color:#fff4df;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:MonogramExtended,monospace;font-weight:400;line-height:1}'+
'.fs img.fs-scene{width:100%;height:100%;object-fit:cover;object-position:top;position:absolute;inset:0}'+
'.fs-say{position:absolute;left:3px;right:3px;bottom:3px;background:#fffdf1;color:#243752;border:2px solid #243752;box-shadow:inset 0 0 0 2px #fffdf1,inset 0 0 0 4px #243752;padding:9px 11px;text-align:left;font-size:clamp(17px,6.4cqw,26px)}.fs-say b{display:block;font-weight:400;color:#79273e}'+
'.fs-polaroid{width:86%;background:#fbf7ec;padding:3.5% 3.5% 0;box-shadow:0 6px 18px #0008;transform:rotate(-3deg);animation:fs-drop .9s ease-out;z-index:1}.fs-polaroid>img{display:block;width:100%}.fs-polaroid.fs-group>img{background:linear-gradient(#665787,#f4b477 62%,#b9b6d4 62%);image-rendering:pixelated;min-height:0;aspect-ratio:200/146;object-fit:contain}.fs-polaroid p{margin:0;padding:6px 0 9px;color:#33405a;font-size:clamp(17px,6.8cqw,28px)}.fs-polaroid .fs-caption{display:block;height:clamp(19px,8cqw,34px);width:auto;max-width:96%;object-fit:contain;margin:0 auto}'+
'.fs-huddle{position:absolute;inset:0;overflow:hidden;z-index:2;animation:fs-hide 1ms linear forwards}.fs-huddle img:not(.fs-scene){position:absolute;height:auto;transform-origin:50% 100%;image-rendering:pixelated;animation:fs-scooch 1.3s ease-in-out both}'+
'.fs-polaroid.fs-small{width:76%}.fs-flash{position:absolute;inset:0;background:#fff;pointer-events:none;animation:fs-flash .9s ease-out forwards;z-index:3}'+
'.fs h3{margin:0 0 6px;font-weight:400;color:#ffc48f;letter-spacing:.06em;font-size:clamp(19px,8cqw,32px)}'+
'.fs-rows{width:94%;display:grid;gap:3px}.fs-row{display:grid;grid-template-columns:14cqw 1fr;align-items:center;gap:7px;text-align:left;font-size:clamp(14px,5.3cqw,22px);animation:fs-rise .7s ease-out backwards}.fs-row b{display:block;font-weight:400;color:#ffe2a8}.fs-face{width:100%;height:16cqw;object-fit:contain}.fs-family{gap:2px}.fs-family .fs-row{font-size:clamp(13px,4.85cqw,20px);line-height:1.04}.fs-family .fs-face{height:14cqw}'+
'.fs p.fs-big{margin:5px 8px;font-size:clamp(18px,7.4cqw,30px)}.fs-epi p{margin:8px 10px;font-size:clamp(17px,6.6cqw,27px);animation:fs-rise 1.6s ease-out backwards}.fs-epi p+p{animation-delay:1.1s}'+
'.fs-snow{position:absolute;inset:0;pointer-events:none;z-index:0}.fs>h3,.fs>p,.fs-rows,.fs-epi{position:relative;z-index:1}.fs-snow i{position:absolute;top:-4px;width:3px;height:3px;background:#fff9;animation:fs-fall linear infinite}'+
'@keyframes fs-hide{from,to{opacity:0}}@keyframes fs-scooch{0%{transform:none}14%{transform:translate(calc(var(--dx)*.17),-.9cqw)}28%,34%{transform:translate(calc(var(--dx)*.34),0)}46%{transform:translate(calc(var(--dx)*.5),-.9cqw) rotate(calc(var(--lean)*.4))}60%,66%{transform:translate(calc(var(--dx)*.67),0) rotate(calc(var(--lean)*.5))}80%{transform:translate(calc(var(--dx)*.85),-.9cqw) rotate(var(--lean))}100%{transform:translate(var(--dx),0) rotate(var(--lean))}}'+
'@keyframes fs-fall{to{transform:translate(14px,105cqw)}}@keyframes fs-rise{from{opacity:0;transform:translateY(8px)}}@keyframes fs-drop{from{opacity:0;transform:translateY(-30px) rotate(6deg)}}@keyframes fs-flash{from{opacity:1}to{opacity:0}}'+
'@media(prefers-reduced-motion:reduce){.fs *{animation:none!important}.fs-flash,.fs-snow,.fs-huddle{display:none}}</style>';
function html(i){
 preload();const p=PAGES[Math.max(0,Math.min(PAGES.length-1,i))];
 let body='';const gone=enteredAt===null||enteredPage!==i||!forward?Infinity:Math.max(0,performance.now()-enteredAt),delay=p.snap?HUDDLE:0,flash=gone<delay+900&&!p.last,drop=gone<delay+900,offset=Math.round(delay-gone);
 const photoStyle=drop?' style="animation-delay:'+offset+'ms;animation-fill-mode:both"':' style="animation:none"';
 if(p.kind==='talk')body='<img class="fs-scene" alt="The whole crew at Ray’s Base" src="'+picture(p.who)+'"><div class="fs-say"><b>'+NAMES[p.who]+'</b>'+p.line+'</div>';
 else if(p.kind==='photo')body=(p.snap&&gone<HUDDLE?huddle(Math.round(gone)):'')+(flash?'<div class="fs-flash" style="opacity:0;animation-delay:'+offset+'ms"></div>':'')+'<div class="fs-polaroid'+(p.last?' fs-small':'')+((p.group||p.snap||p.crew||p.family||p.overlook)?' fs-group':'')+'"'+photoStyle+'><img alt="'+(p.crew?'Blake and the Sundance staff in red pants':p.family?'Blake, Aubin and the kids playing in the snow':p.overlook?'Blake looking out from Bearclaw at sunset':'Everyone at Sundance')+'" src="'+(p.crew?CREW_PHOTO:p.family?FAMILY_PHOTO:p.overlook?OVERLOOK_PHOTO:(p.group||p.snap)?GROUP_ART:picture())+'"><p>'+(p.captionArt?'<img class="fs-caption" src="'+CAPTION_ROOT+p.captionArt+'.png" alt="'+p.caption+'">':p.caption)+'</p></div>'+(p.last?'<p class="fs-big">THE END?</p><p style="margin:0;font-size:clamp(16px,5.8cqw,23px)">The mountain is still yours.</p>':'');
 else if(p.kind==='epilogue')body='<div class="fs-epi">'+p.lines.map(l=>'<p>'+l+'</p>').join('')+'</div>';
 else body='<h3>'+p.title+'</h3>'+(p.sub?p.sub.split('|').map(s=>'<p class="fs-big">'+s+'</p>').join(''):'')+(p.rows.length?'<div class="fs-rows'+(p.title==='FAMILY'?' fs-family':'')+'">'+p.rows.map(([id,name,line],k)=>'<div class="fs-row" style="animation-delay:'+(k*.35)+'s">'+face(id)+'<span><b>'+name+'</b>'+line+'</span></div>').join('')+'</div>':'');
 return CSS+'<div class="fs">'+(p.kind==='talk'?'':snow)+body+'</div>';
}
// The ride's song carries through the photo; the credits theme takes over after it.
const audio=i=>PAGES[i]?.kind==='talk'||PAGES[i]?.snap?'finale':'credits';
const hint=i=>i===PAGES.length-1?'A Keep riding':'A Next';
const SUMMIT=['Aubin: I hardly ever ride with you.','Aubin: Today I am. Just for you.','Blake: For real? Best gift ever.','Kenzie: Everybody’s here. Same day.','Brett: Frame it. Immediately.','Kasey: Go on, Tom. You go first.','Tom: Nah. Not today. We go together.'];
// The same approved standing art is used for the summit gathering on the world tile map.
function drawWorldGuest(ctx,id,x,y,h){
 const im=images[id];if(!im||!im.complete||!(im.naturalWidth||im.width))return false;
 const c=FinaleArt.fit(im,h,'summit-'+id);if(!c)return false;
 ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height));return true
}
globalThis.FinaleScene={PAGES,html,turn,audio,hint,preload,SUMMIT,drawWorldGuest};
})();
