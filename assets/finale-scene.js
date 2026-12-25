/* One More Run: arrival at Ray's Base, the group photo, credits and epilogue.
   Uses only the approved character art; the page supplies Blake through SundanceSprites. */
(function(){
const ART={"aubin":"assets/characters/finale/aubin-front.png","rj":"assets/characters/finale/rj-front.png","ollie":"assets/characters/standing/Ollie-Standing-No-Skis.png","dottie":"lift-operator/assets/riders/dottie.png","cam":"lift-operator/assets/riders/cam.png","brett":"lift-operator/assets/riders/brett.png","rob":"lift-operator/assets/riders/rob.png","caleb":"lift-operator/assets/riders/caleb.png","kelsie":"lift-operator/assets/riders/kelsie.png","tom":"lift-operator/assets/riders/tom.png","kasey":"lift-operator/assets/riders/kasey.png","kenzie":"lift-operator/assets/riders/kenz.png"};
const NAMES={blake:'Blake',aubin:'Aubin',rj:'RJ',ollie:'Ollie',dottie:'Dottie',cam:'Cam',brett:'Brett',rob:'Rob',caleb:'Caleb',kelsie:'Kelsie',tom:'Tom',kasey:'Kasey',kenzie:'Kenzie',all:'Everyone'};
// Where each person stands: [centre x, feet y] in a 200-wide picture. Feet stay above the text box.
const SPOT={cam:[17,61],brett:[50,58],rob:[82,61],caleb:[118,61],kelsie:[150,58],kasey:[183,61],tom:[19,103],ollie:[51,104],aubin:[80,105],blake:[113,105],rj:[146,104],kenzie:[180,103],dottie:[97,112]};
// Finer drawings take a smaller whole step, so nobody is stretched and the kids stay kid-sized.
const FINE={rj:.6,ollie:.6,dottie:.6};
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
 card('THE CREW',[['cam','Cam','Always found the untouched snow.'],['brett','Brett','Slayed the slopes.'],['rob','Rob','Never skipped second breakfast.'],['caleb','Caleb','Never split the party.']]),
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
function preload(){for(const [id,src] of Object.entries(ART))if(!images[id]){const im=new Image();im.onload=()=>{cache={};people={};refresh()};im.src=src;images[id]=im}}
function refresh(){if(typeof screen==='string'&&screen==='finale-credits'){previousKey='';render()}}
function blake(){
 const look=JSON.stringify(gearLook(equipped));if(look!==blakeLook){blakeLook=look;blakeArt=null;cache={};people={};FinaleArt.forget('blake@')}
 if(blakeArt)return blakeArt;
 const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext&&c.getContext('2d');if(!x)return null;x.imageSmoothingEnabled=false;
 try{if(!SundanceSprites.blake(x,'s-idle',gearLook(equipped),60,100,64))return null}catch{return null}
 // trim the empty margin so Blake can be sized by height like everyone else
 let box;try{const d=x.getImageData(0,0,120,120).data;let l=120,t=120,r=0,b=0;for(let j=0;j<120;j++)for(let i=0;i<120;i++)if(d[(j*120+i)*4+3]>20){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)}if(r<=l||b<=t)return null;box=[l,t,r-l+1,b-t+1]}catch{return null}
 const out=document.createElement('canvas');out.width=box[2];out.height=box[3];const o=out.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,...box,0,0,box[2],box[3]);
 return blakeArt=out;
}
// The picture is painted at the phone's own pixel size; an art pixel is always a whole number of them.
function size(){
 const el=document.querySelector?.('.screen'),dpr=(typeof devicePixelRatio==='number'&&devicePixelRatio)||1;let w=Math.round((el?.clientWidth||302)*dpr),h=Math.round((el?.clientHeight||273)*dpr),css=dpr;
 while(w<500){w*=2;h*=2;css*=2}
 return {w,h,css,unit:w/200,art:Math.max(1,Math.round(w/300))};
}
function figure(id,art){
 const im=id==='blake'?blake():images[id];if(!im||im.complete===false||!(im.width||im.naturalWidth))return null;
 return FinaleArt.crisp(im,Math.ceil(art*(FINE[id]||1)),id==='blake'?'blake':undefined);
}
function backdrop(x){
 const sky=x.createLinearGradient(0,0,0,84);sky.addColorStop(0,'#372c60');sky.addColorStop(.5,'#b75e7a');sky.addColorStop(1,'#f4b477');x.fillStyle=sky;x.fillRect(0,0,200,200);
 x.fillStyle='#ffdea0';x.beginPath();x.arc(100,20,17,0,7);x.fill();
 const ridge=(pts,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,200);pts.forEach(p=>x.lineTo(p[0],p[1]-20));x.lineTo(200,200);x.fill()};
 ridge([[0,58],[28,30],[52,50],[80,24],[106,52],[140,20],[170,48],[200,32]],'#786e9c');
 ridge([[0,70],[42,52],[88,70],[132,50],[176,66],[200,58]],'#4f4a78');
 ridge([[0,82],[50,74],[108,79],[158,72],[200,80]],'#c3bbdc');
}
// The scooch starts on Kasey's line and carries on under the talking: a shuffle closer with every line,
// all the way in by the last one. The photo page is then just one squeeze, the shutter and the Polaroid.
// Times are measured from the page turn, so a redraw picks up where everyone was.
const HUDDLE=700,STEP=900,HUDDLE_SOUNDS=[[60,'split-stride'],[320,'outfit-cloth'],[HUDDLE,'camera-shutter'],[HUDDLE+220,'polaroid-print']],STEP_SOUNDS=[[80,'split-stride'],[480,'split-stride']];
const SNAP=PAGES.findIndex(p=>p.snap),CLOSER=PAGES.findIndex(p=>p.who==='kasey'&&/Closer/.test(p.line));
const closeness=i=>i<CLOSER?0:i>=SNAP?1:(i-CLOSER+1)/(SNAP-CLOSER);
const moving=i=>i>=CLOSER&&i<SNAP;
let enteredAt=null,enteredPage=-1,forward=false,timers=[];
function turn(page,dir,sound){
 timers.forEach(id=>clearTimeout(id));timers=[];enteredAt=performance.now();enteredPage=page;forward=dir>0;
 const snap=!!PAGES[page]?.snap;if(!forward||!snap&&!moving(page))return 0;
 if(typeof setTimeout==='function')timers=(snap?HUDDLE_SOUNDS:STEP_SOUNDS).map(([ms,id])=>setTimeout(()=>sound?.(id),ms));
 return snap?HUDDLE+700:0;
}
// One person as their own picture, shadow included, so they can walk. Whoever is talking hops up a little.
let people={};
function person(id,z,hop){
 const key=[id,z.w,hop].join();if(people[key])return people[key];
 const a=figure(id,z.art);if(!a)return null;const up=4*z.art,c=document.createElement('canvas');c.width=a.width;c.height=a.height+up+2*z.art;const x=c.getContext&&c.getContext('2d');if(!x)return null;
 const wide=Math.round(a.width*.4);x.imageSmoothingEnabled=false;x.fillStyle='rgba(60,50,100,.35)';x.fillRect(Math.round(a.width/2)-wide,a.height+up-z.art,wide*2,3*z.art);x.drawImage(a,0,hop?0:up);
 return people[key]={url:c.toDataURL(),w:c.width,h:a.height+up};
}
function crowd(who,from,to,gone,ms,squeeze){
 blake();const z=size(),c=document.createElement('canvas');c.width=z.w;c.height=z.h;const x=c.getContext&&c.getContext('2d');if(!x)return '';
 x.scale(z.unit,z.unit);backdrop(x);let bg='';try{bg=c.toDataURL()}catch{}
 return '<img decoding="sync" class="fs-scene" alt="Everyone scooches in around Blake" src="'+bg+'">'+Object.keys(SPOT).sort((a,b)=>SPOT[a][1]-SPOT[b][1]).map((id,k)=>{
  const a=person(id,z,who==='all'||who===id);if(!a)return '';
  const [cx,feet]=SPOT[id],dx=(SPOT.blake[0]-10-cx)*.34,dy=feet<80?13:0,at=v=>[(dx*v/2).toFixed(2)+'cqw',(dy*v/2).toFixed(2)+'cqw'],[x0,y0]=at(from),[x1,y1]=at(to),lean=squeeze&&id!=='blake'?Math.sign(dx)*Math.min(7,Math.abs(dx)*.3):0;
  return '<img decoding="sync" class="fs-person" alt="" src="'+a.url+'" style="left:'+Math.round(cx*z.unit-a.w/2)/z.css+'px;top:'+Math.round(feet*z.unit-a.h)/z.css+'px;width:'+a.w/z.css+'px;--x0:'+x0+';--y0:'+y0+';--x1:'+x1+';--y1:'+y1+';--lean:'+lean.toFixed(1)+'deg;transform:translate('+x1+','+y1+') rotate('+lean.toFixed(1)+'deg);'+(gone<ms+90?'animation:fs-scooch '+ms+'ms ease-in-out '+(k%3*40-gone)+'ms both':'')+'">';
 }).join('');
}
const huddle=gone=>'<div class="fs-huddle" style="animation-delay:'+(HUDDLE-gone)+'ms">'+crowd('',1,1.12,gone,HUDDLE-120,true)+'</div>';
function picture(who){
 blake();const z=size(),key=[who,z.w,z.h].join();if(cache[key])return cache[key];
 const c=document.createElement('canvas');c.width=z.w;c.height=z.h;const x=c.getContext&&c.getContext('2d');if(!x)return '';
 x.save();x.scale(z.unit,z.unit);backdrop(x);x.restore();x.imageSmoothingEnabled=false;
 // Whoever is talking hops up a little; the name is on the box.
 for(const id of Object.keys(SPOT).sort((a,b)=>SPOT[a][1]-SPOT[b][1])){
  const a=figure(id,z.art);if(!a)continue;const cx=Math.round(SPOT[id][0]*z.unit),feet=Math.round(SPOT[id][1]*z.unit),jump=who==='all'||who===id?4*z.art:0,wide=Math.round(a.width*.4);
  x.fillStyle='rgba(60,50,100,.35)';x.fillRect(cx-wide,feet-z.art,wide*2,3*z.art);x.drawImage(a,Math.round(cx-a.width/2),feet-a.height-jump);
 }
 let url='';try{url=c.toDataURL()}catch{}
 const ready=Object.values(images).every(im=>im.complete)&&blake();if(ready&&url)cache[key]=url;return url;
}
function face(id,full){
 const z=size(),a=figure(id,full?z.art:Math.max(1,z.art-1));if(!a)return '<span class="fs-face"></span>';
 return '<span class="fs-face"><img alt="" src="'+a.toDataURL()+'" style="width:'+a.width/z.css+'px"></span>';
}
const snow='<div class="fs-snow">'+Array.from({length:26},(_,i)=>'<i style="left:'+(i*37%100)+'%;animation-delay:-'+(i*.53%7).toFixed(2)+'s;animation-duration:'+(5+i%5)+'s"></i>').join('')+'</div>';
const CSS='<style>.fs{position:absolute;inset:0;overflow:hidden;background:#231d40;color:#fff4df;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:MonogramExtended,monospace;font-weight:400;line-height:1}'+
'.fs .panel.dialogue{text-align:left;color:#243752}.fs img.fs-scene{image-rendering:pixelated;width:100%;height:100%;object-fit:cover;object-position:top;position:absolute;inset:0}'+
'.fs-polaroid{width:86%;background:#fbf7ec;padding:3.5% 3.5% 0;box-shadow:0 6px 18px #0008;transform:rotate(-3deg);animation:fs-drop .9s ease-out;z-index:1}.fs-polaroid>img{display:block;width:100%}.fs-polaroid.fs-group>img{background:linear-gradient(#665787,#f4b477 62%,#b9b6d4 62%);image-rendering:pixelated;min-height:0;aspect-ratio:200/146;object-fit:contain}.fs-polaroid p{margin:0;padding:6px 0 9px;color:#33405a;font-size:clamp(17px,6.8cqw,28px)}.fs-polaroid .fs-caption{display:block;height:clamp(19px,8cqw,34px);width:auto;max-width:96%;object-fit:contain;margin:0 auto}'+
'.fs-huddle{position:absolute;inset:0;overflow:hidden;z-index:2;animation:fs-hide 1ms linear forwards}.fs img.fs-person{position:absolute;height:auto;transform-origin:50% 100%;image-rendering:pixelated}'+
'.fs-polaroid.fs-small{width:76%}.fs-flash{position:absolute;inset:0;background:#fff;pointer-events:none;animation:fs-flash .9s ease-out forwards;z-index:3}'+
'.fs h3{margin:0 0 6px;font-weight:400;color:#ffc48f;letter-spacing:.06em;font-size:clamp(19px,8cqw,32px)}'+
'.fs-rows{width:94%;display:grid;gap:3px}.fs-row{display:grid;grid-template-columns:14cqw 1fr;align-items:center;gap:7px;text-align:left;font-size:clamp(14px,5.3cqw,22px);animation:fs-rise .7s ease-out backwards}.fs-row b{display:block;font-weight:400;color:#ffe2a8}.fs-face{display:flex;align-items:center;justify-content:center;min-height:16cqw}.fs-face img{image-rendering:pixelated;flex:none}.fs-family{gap:2px}.fs-family .fs-row{font-size:clamp(13px,4.85cqw,20px);line-height:1.04}.fs-family .fs-face{min-height:14cqw}'+
'.fs p.fs-big{margin:5px 8px;font-size:clamp(18px,7.4cqw,30px)}.fs-epi p{margin:8px 10px;font-size:clamp(17px,6.6cqw,27px);animation:fs-rise 1.6s ease-out backwards}.fs-epi p+p{animation-delay:1.1s}'+
'.fs-snow{position:absolute;inset:0;pointer-events:none;z-index:0}.fs>h3,.fs>p,.fs-rows,.fs-epi{position:relative;z-index:1}.fs-snow i{position:absolute;top:-4px;width:3px;height:3px;background:#fff9;animation:fs-fall linear infinite}'+
'@keyframes fs-hide{from,to{opacity:0}}@keyframes fs-scooch{0%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0))*0),calc(var(--y0) + (var(--y1) - var(--y0))*0)) rotate(calc(var(--lean)*0))}25%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0))*.25),calc(var(--y0) + (var(--y1) - var(--y0))*.25 - .9cqw)) rotate(calc(var(--lean)*.2))}48%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0))*.5),calc(var(--y0) + (var(--y1) - var(--y0))*.5)) rotate(calc(var(--lean)*.5))}73%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0))*.75),calc(var(--y0) + (var(--y1) - var(--y0))*.75 - .9cqw)) rotate(calc(var(--lean)*.8))}100%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0))*1),calc(var(--y0) + (var(--y1) - var(--y0))*1)) rotate(calc(var(--lean)*1))}}'+
'@keyframes fs-fall{to{transform:translate(14px,105cqw)}}@keyframes fs-rise{from{opacity:0;transform:translateY(8px)}}@keyframes fs-drop{from{opacity:0;transform:translateY(-30px) rotate(6deg)}}@keyframes fs-flash{from{opacity:1}to{opacity:0}}'+
'@media(prefers-reduced-motion:reduce){.fs *{animation:none!important}.fs-flash,.fs-snow,.fs-huddle{display:none}}</style>';
function html(i){
 preload();const p=PAGES[Math.max(0,Math.min(PAGES.length-1,i))];
 let body='';const gone=enteredAt===null||enteredPage!==i||!forward?Infinity:Math.max(0,performance.now()-enteredAt),delay=p.snap?HUDDLE:0,flash=gone<delay+900&&!p.last,drop=gone<delay+900,offset=Math.round(delay-gone);
 const photoStyle=drop?' style="animation-delay:'+offset+'ms;animation-fill-mode:both"':' style="animation:none"';
 if(p.kind==='talk'&&moving(i))body=crowd(p.who,closeness(i-1),closeness(i),Math.round(Math.min(gone,1e6)),STEP,false)+dialogueBox(NAMES[p.who],p.line);
 else if(p.kind==='talk')body='<img class="fs-scene" alt="The whole crew at Ray’s Base" src="'+picture(p.who)+'">'+dialogueBox(NAMES[p.who],p.line);
 else if(p.kind==='photo')body=(p.snap&&gone<HUDDLE?huddle(Math.round(gone)):'')+(flash?'<div class="fs-flash" style="opacity:0;animation-delay:'+offset+'ms"></div>':'')+'<div class="fs-polaroid'+(p.last?' fs-small':'')+((p.group||p.snap||p.crew||p.family||p.overlook)?' fs-group':'')+'"'+photoStyle+'><img alt="'+(p.crew?'Blake and the Sundance staff in red pants':p.family?'Blake, Aubin and the kids playing in the snow':p.overlook?'Blake looking out from Bearclaw at sunset':'Everyone at Sundance')+'" src="'+(p.crew?CREW_PHOTO:p.family?FAMILY_PHOTO:p.overlook?OVERLOOK_PHOTO:GROUP_ART)+'"><p>'+(p.captionArt?'<img class="fs-caption" src="'+CAPTION_ROOT+p.captionArt+'.png" alt="'+p.caption+'">':p.caption)+'</p></div>'+(p.last?'<p class="fs-big">THE END?</p><p style="margin:0;font-size:clamp(16px,5.8cqw,23px)">The mountain is still yours.</p>':'');
 else if(p.kind==='epilogue')body='<div class="fs-epi">'+p.lines.map(l=>'<p>'+l+'</p>').join('')+'</div>';
 else body='<h3>'+p.title+'</h3>'+(p.sub?p.sub.split('|').map(s=>'<p class="fs-big">'+s+'</p>').join(''):'')+(p.rows.length?'<div class="fs-rows'+(p.title==='FAMILY'?' fs-family':'')+'">'+p.rows.map(([id,name,line],k)=>'<div class="fs-row" style="animation-delay:'+(k*.35)+'s">'+face(id,p.title==='FAMILY')+'<span><b>'+name+'</b>'+line+'</span></div>').join('')+'</div>':'');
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
