/* One More Run: the last ride. Loaded by downhill/index.html and only active while finaleRide is true.
   Presentation only: no rewards, hazards, health or save data are touched here. */
(function(){
// [progress 0-1, speaker id, line]. Every callback comes from that person's own quest or everyday lines.
const BEATS=[
 [.015,'aubin','I’m glad we got to ride together.'],
 [.05,'cam','Nobody rides alone. Ever.'],
 [.085,'brett','Look at us!'],
 [.12,'rob','I’ll finally perfect the Face Plant.'],
 [.155,'caleb','Rule one, dude. Never split the party.'],
 [.19,'kelsie','Who has schoochleg?'],
 [.225,'kasey','It feels right with all of us here.'],
 [.26,'rj','Dad, can we ski here forever?'],
 [.295,'blake','Yeah, bud. We can ski here forever.'],
 [.33,'ollie','Look, Dad! No Wormie!'],
 [.375,'kenzie','We’re gonna have so much fun this season!'],
 [.41,'tom','Every season after, too.'],
 [.455,'brett','We’re all gonna work here together forever, right?'],
 [.49,'cam','Deal. I’ll check the snow every morning.'],
 [.525,'ollie','Is forever a really long time?'],
 [.56,'aubin','The longest.'],
 [.595,'caleb','I’ll teach lessons till I’m 90.'],
 [.63,'rob','Wouldn’t trade this for anything, dude.'],
 [.665,'kelsie','Remember to steer with your front foot!'],
 [.70,'kasey','We picked a good day.'],
 [.735,'kenzie','I love you guys!'],
 [.78,'kasey','So who’s bunking with who tonight?'],
 [.815,'tom','Me, Kels, and Blake share a bed tonight.'],
 [.855,'aubin','Can I ride right next to you?'],
 [.89,'blake','Yes, stay right beside me.'],
 [.93,'all','BEST FRIENDS FOREVER!']
];
const NAMES={blake:'Blake',aubin:'Aubin',rj:'RJ',ollie:'Ollie',cam:'Cam',brett:'Brett',rob:'Rob',caleb:'Caleb',kelsie:'Kelsie',tom:'Tom',kasey:'Kasey',kenzie:'Kenzie',all:'Everyone'};
// Everyone rides their own line: [lane from the middle of the run, ahead or behind Blake, style, carve width, carve speed].
const LINES={
 aubin:[-19,4,'carve',7,.9],cam:[-33,-17,'carve',11,1.5],brett:[27,-17,'flip',8,.8],rob:[-7,-18,'hop',9,1.1],caleb:[36,3,'spin',6,1],
 kelsie:[9,45,'carve',24,.85],tom:[-31,27,'spin',8,1.2],kasey:[31,31,'hop',7,1.4],kenzie:[-36,49,'carve',9,1.05],
 rj:[24,54,'hop',8,1.7],ollie:[-13,36,'carve',9,.7],dottie:[13,19,'sled',7,.45]
};
// Afternoon to dusk: paper, snow edge, snow, tree shade, light laid over the whole scene.
const SKY=[
 {at:0,bg:'#f4f4ee',edge:'#c3d3df',snow:'#e4ecee',tint:[255,214,140,.05]},
 {at:.28,bg:'#f8e3bd',edge:'#d9b48f',snow:'#fbeed0',tint:[255,178,70,.12]},
 {at:.55,bg:'#f2c4ae',edge:'#c28c9e',snow:'#f8d9c4',tint:[255,118,82,.15]},
 {at:.78,bg:'#d8b0cb',edge:'#9a7fb0',snow:'#e9cadb',tint:[150,70,150,.17]},
 {at:1,bg:'#a9a0cc',edge:'#6b648f',snow:'#c3bbdc',tint:[46,38,104,.26]}
];
let shown=-1,shownAt=-1e9,box=null,done=0,seen=null;
const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
function progress(){
 if(!run||!segment||!segments.length)return 0;
 let total=0,before=0,past=true;
 for(const s of segments){total+=s.length;if(s.id===segment.id)past=false;if(past)before+=s.length}
 return Math.max(0,Math.min(1,(before+Math.max(0,Math.min(run.y,segment.length)))/Math.max(1,total)));
}
function sky(){
 const p=progress();let i=1;while(i<SKY.length-1&&p>SKY[i].at)i++;
 const a=SKY[i-1],b=SKY[i],f=Math.max(0,Math.min(1,(p-a.at)/(b.at-a.at)));
 return {bg:mix(a.bg,b.bg,f),edge:mix(a.edge,b.edge,f),snow:mix(a.snow,b.snow,f),tint:a.tint.map((v,k)=>v*(1-f)+b.tint[k]*f),p};
}
function speaker(){return shown>=0&&run&&run.elapsed-shownAt<4?BEATS[shown][1]:null}
// Signature performances are purely visual and queued once, in readable succession.
const SIGNATURES=[
 {id:'rob',name:'Backside 360',at:.075,seconds:1.15,frames:[0,1,2,3,0],air:10},
 {id:'cam',name:'Penguin Slide',at:.15,seconds:1.9,frames:[0,1,2,2,2,3,0],air:0},
 {id:'kelsie',name:'Tripod',at:.225,seconds:1.7,frames:[0,1,2,2,3,0],air:0},
 {id:'brett',name:'Tame Dog',at:.30,seconds:1.25,frames:[0,1,2,2,3,0],air:12},
 {id:'caleb',name:'Helicopter',at:.38,seconds:1.15,frames:[0,1,2,3,0],air:11},
 {id:'kenzie',name:'2160 Grab',at:.46,seconds:3.2,frames:Array.from({length:24},(_,i)=>i%4),air:18},
 {id:'kasey',name:'Cat Track Flap',at:.55,seconds:2,frames:[0,1,2,3,0,1,2,3],air:0},
 {id:'tom',name:'Suitcase Grab',at:.64,seconds:1.45,frames:[0,1,2,2,3,0],air:12},
 {id:'aubin',name:'Quadruple Cork',move:'quadcork1800grab',at:.70,seconds:2.35,view:'profile',air:12},
 {id:'aubin',name:'Laid-out Wildcat',move:'laidoutwildcat',at:.79,seconds:1.48,view:'rear',air:10}
];
const signatureArt={};let lessonCompleted=false,signatureIndex=0,signatureActive=null,signatureDone=[],signatureNextAt=0;
function advanceSignature(t,p){
 if(signatureActive&&t>=signatureActive.started+signatureActive.move.seconds){signatureDone.push(signatureActive.move.id);signatureActive=null;signatureNextAt=t+.45}
 if(!signatureActive&&signatureIndex<SIGNATURES.length&&t>=signatureNextAt){
  let move=SIGNATURES[signatureIndex];
  // Only the two optional covered lesson moves require an earned lesson.
  while(move?.move&&(!lessonCompleted||!crewRiders.includes(move.id)||!state.learned.includes(move.move))){signatureIndex++;move=SIGNATURES[signatureIndex]}
  if(move&&p>=move.at&&crewRiders.includes(move.id)){signatureActive={move,started:t};signatureIndex++}
 }
 if(!signatureActive)return null;
 const {move,started}=signatureActive,q=Math.max(0,Math.min(.999,(t-started)/move.seconds));
 return {id:move.id,move:move.move,view:move.view,q,frame:move.frames?.[Math.floor(q*move.frames.length)],lift:Math.sin(Math.PI*q)*move.air};
}
function signatureHistory(){return [...signatureDone,...(signatureActive?[signatureActive.move.id]:[])]}
let drift={},last=0,kaseyVx=0;
// Where rocks and trees are just below a rider, pick the closest clear line instead.
function clearLine(x,y){
 const solid=[];
 if(typeof HAZARDS!=='undefined')for(const h of HAZARDS)if(h.y>y-10&&h.y<y+42)solid.push([h.x,11]);
 if(typeof FEATURES!=='undefined')for(const f of FEATURES)if(f.y>y-10&&f.y<y+42)solid.push([center(f.y)+f.offset,(f.width||12)+7]);
 const free=v=>solid.every(([c,w])=>Math.abs(v-c)>=w);
 for(let k=0;k<=60;k+=3){if(free(x+k))return x+k;if(free(x-k))return x-k}
 return x;
}
function riders(sceneY){
 const t=run.elapsed,talking=speaker(),forever=talking==='all',signature=advanceSignature(t,progress()),dt=Math.max(0,Math.min(.1,t-last));last=t;
 const list=[...new Set(crewRiders)].map((id,i)=>{
  const [lane,ahead,style,wide,speed]=LINES[id]||[(i%3-1)*34,(i%4)*18-20,'carve',8,1],phase=i*2.3;
  const performing=signature?.id===id?signature:null,sway=Math.sin(t*speed+phase),y=run.y+(performing?(id==='aubin'?ahead+(44-ahead)*Math.min(1,performing.q*8,(1-performing.q)*8):8):ahead)+Math.sin(t*(.23+i%4*.06)+phase)*5,mid=center(Math.max(0,y));
  let want=mid+(performing?(id==='aubin'?-8:(lane<0?-38:38)):lane)+sway*(performing?2:wide);
  // Blake threads between them: a friend he gets close to eases aside.
  const gap=want-run.x,near=y-run.y;if(Math.abs(near)<20&&Math.abs(gap)<19)want=run.x+(gap<0?-19:19);
  want=clearLine(want,y);
  const was=drift[id]??want-mid,step=(want-mid-was)*Math.min(1,dt*5),off=was+Math.max(-48*dt,Math.min(48*dt,step));drift[id]=off;
  if(id==='kasey'&&dt>0)kaseyVx=(off-was)/dt;
  const c=project(mid+off,y,sceneY),x=Math.max(11,Math.min(149,c.x));
  let lift=0,flip=1,turn=0;
  // Each on their own clock, so tricks never happen in a row.
  const every=3.1+(i*7%5)*.45,q=((t+i*1.37)%every)/.8;
  if(q<1&&!SIGNATURES.some(m=>m.id===id)&&style!=='sled'&&style!=='carve'){const arc=Math.sin(Math.PI*q);lift=arc*(style==='hop'?7:11);if(style==='spin')flip=Math.cos(q*Math.PI*2);if(style==='flip')turn=q*Math.PI*2}
  if(style==='carve')turn=Math.cos(t*speed+phase)*.2;
  if(forever&&style!=='sled')lift=Math.max(lift,Math.abs(Math.sin(t*5.3+phase))*6);
  if(performing){lift=performing.lift;flip=1;turn=0}
  return {id,x,y:c.y,lift,flip,turn,phase,style,performing};
 }).sort((a,b)=>a.y-b.y);
 for(const r of list){
  const h=r.id==='dottie'?17:['rj','ollie'].includes(r.id)?17:r.id==='aubin'?23:21;
  g.fillStyle='rgba(255,255,255,.85)';
  for(let k=1;k<4;k++)g.fillRect(Math.round(r.x+Math.sin(t*(r.style==='sled'?3:9)+r.phase+k)*(r.style==='sled'?2:4)),Math.round(r.y+2-k*4),k<3?2:1,1);
  rider(r.id,r.x,r.y,h,r);
 }
}
function panel(){
 if(box&&box.isConnected!==false)return box;
 const host=document.querySelector?.('.screen');if(!host||!document.createElement)return null;
 box=document.createElement('div');box.className='panel finale-say';box.hidden=true;
 box.style.cssText='left:2px;right:2px;bottom:2px;padding:3cqw 3.2cqw;min-height:calc(2em + 6cqw + 4px);box-sizing:border-box;pointer-events:none;z-index:5;font-size:clamp(15px,6cqw,23px);line-height:1';
 host.appendChild(box);return box;
}
function frame(){
 const el=panel(),active=finaleRide&&run&&['ride','air','perform','fork'].includes(mode);
 if(!active){if(el)el.hidden=true;return}
 const s=sky(),[r,gg,b,a]=s.tint;
 g.fillStyle='rgba('+Math.round(r)+','+Math.round(gg)+','+Math.round(b)+','+a.toFixed(3)+')';g.fillRect(0,0,160,144);
 if(s.p>.72){const glow=Math.min(1,(s.p-.72)/.2);for(let i=0;i<22;i++){const x=(i*47+13)%160,y=(i*29+Math.floor(run.elapsed*(3+i%4)))%104+12;if(Math.sin(run.elapsed*3+i)>.2){g.fillStyle='rgba(255,236,170,'+(glow*.9).toFixed(2)+')';g.fillRect(x,y,1,1)}}}
 const next=BEATS[shown+1];
 if(next&&s.p>=next[0]&&run.elapsed-shownAt>=3.6){shown++;shownAt=run.elapsed;if(el){el.innerHTML='<span style="position:absolute;left:8px;bottom:calc(100% - 2px);background:#fffdf1;border:2px solid #243752;padding:0 6px;font-size:.8em;line-height:1.1">'+NAMES[next[1]]+'</span>'+next[2]}}
 if(el)el.hidden=!(shown>=0&&run.elapsed-shownAt<4.2);
}
// ART PLACEHOLDERS (see MILO-finale-art-notes): swap these for the on-snowboard / on-ski versions.
// Aubin needs a new on-snowboard sprite; her standing art holds the spot until it exists.
// When a swapped image already includes its board or skis, stop rider() drawing a plank under it.
// The ride uses each friend's full-size art (the small glide frames break up), drawn at four pixels per point.
const RIDE_ART={"aubin":"assets/characters/finale/aubin-ride.png","cam":"assets/characters/finale/cam-ride.png","brett":"assets/characters/finale/brett-ride.png","rob":"assets/characters/finale/rob-ride.png","tom":"assets/characters/finale/tom-ride.png","kelsie":"assets/characters/finale/kelsie-ride.png","kasey":"assets/characters/finale/kasey-ride.png","kenzie":"assets/characters/finale/kenzie-ride.png","rj":"assets/characters/finale/rj-ride.png","caleb":"assets/characters/finale/caleb-ride.png","dottie":"assets/characters/finale/dottie-sled.png","ollie":"assets/characters/finale/ollie-ride.png"};
const art={};
function preload(){for(const [id,src] of Object.entries(RIDE_ART))if(!art[id]){art[id]=new Image();art[id].src=src}for(const m of SIGNATURES)if(m.id!=='kasey'&&!m.move&&!signatureArt[m.id]){const im=new Image();im.src='assets/characters/finale/tricks/'+m.id+'.png';signatureArt[m.id]=im}}
function rider(id,x,y,h,move){
 const im=art[id];if(!im?.complete||!im.naturalWidth)return;
 // Ollie's approved 45x46 art is already pixel-perfect; preserve its source palette when enlarging.
 const c=FinaleArt.fit(im,h*4,undefined,id==='dottie');if(!c)return;
 const px=Math.round(x*4)/4,py=Math.round(y*4)/4,w=c.width/4,lift=move?.lift||0;
 if(typeof groundShadow==='function')groundShadow('rgba(60,60,110,.2)',px-h*.3,py+.5,Math.max(h*.6,id==='dottie'?16:0),2);else{g.fillStyle='rgba(60,60,110,.2)';g.fillRect(px-h*.3,py+.5,Math.max(h*.6,id==='dottie'?16:0),2);}
 const sig=move?.performing, sheet=signatureArt[id];
 if(sig?.move&&id==='aubin'&&globalThis.BabyTrickArt?.drawFrame?.(g,'aubin',sig.move,sig.q,px,py-lift-h*.45,h*1.25,{},sig.view))return;
 if(sig&&id==='kasey'){const art=globalThis.SundanceCatTrackFlap,heading=art?.downhillHeading?.(kaseyVx);if(heading&&art.draw?.(g,heading.view,px,py,Math.max(.25,Math.round(h*4/72)/4),sig.q*2,null,'kasey',heading.mirror))return}
 if(sig&&id!=='kasey'&&sheet?.complete&&sheet.naturalWidth){const scale=h/84;g.imageSmoothingEnabled=false;g.drawImage(sheet,sig.frame*144,0,144,112,px-72*scale,py-lift-104*scale,144*scale,112*scale);return}
 g.save();g.translate(px,py-lift-h/2);g.rotate(move?.turn||0);const f=move?.flip??1;g.scale(Math.sign(f||1)*Math.max(.15,Math.abs(f)),1);g.translate(-px,-(py-h/2));
 // Approved sprite art includes the actual board, skis or sled.
 g.imageSmoothingEnabled=false;g.drawImage(c,px-w/2,py-c.height/4,w,c.height/4);
 g.restore();
}
function reset(){
 preload();
 // Prime the approved demonstration atlases without drawing on the slope.
 if(lessonCompleted&&crewRiders.includes('aubin')&&globalThis.BabyTrickArt?.drawFrame){const c=document.createElement('canvas');c.width=c.height=48;const ctx=c.getContext('2d');if(ctx)for(const m of SIGNATURES)if(m.move&&state.learned.includes(m.move))BabyTrickArt.drawFrame(ctx,'aubin',m.move,0,24,24,32,{},m.view)}drift={};last=0;kaseyVx=0;signatureIndex=0;signatureActive=null;signatureDone=[];signatureNextAt=0;shown=-1;shownAt=-1e9;if(box)box.hidden=true;
 const el=g.canvas;if(el&&el.width!==640){el.width=640;el.height=576;g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=false}
}
// The host sends a boolean only if the actual optional two-trick lesson is
// complete. Keep a neutral line for declined, partial, legacy or missing data.
function setLessonCompleted(completed){lessonCompleted=completed===true;BEATS[0][2]=completed===true?'Thanks for teaching me the bunny hop.':'I’m glad we got to ride together.'}
globalThis.FinaleRide={BEATS,reset,sky,riders,frame,progress,RIDE_ART,SIGNATURES,signatureHistory,setLessonCompleted};
})();
