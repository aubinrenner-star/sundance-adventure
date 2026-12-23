(function(){
'use strict';
const games=window.TomTreeGames=window.TomTreeGames||{};
games.first=({assets={}}={})=>{
 const lanes=[31,80,129], answers=[1,2,0,1,0,2,1,2,0,2];
 const names=['TOM: TRUST ME.','TOM: THIS LOOKS GOOD.','TOM: I KNOW A SHORTCUT.','TOM: FOLLOW MY TRACKS.','TOM: IT OPENS UP.','TOM: DEFINITELY THIS WAY.','TOM: EASY.','TOM: ALMOST THERE.','TOM: IGNORE THAT LOG.','TOM: ONE MORE.'];
 let phase,score,hearts,round,time,pick,stage,caption;
 function reset(){phase='play';score=0;hearts=3;round=0;time=0;pick=-1;stage='watch';caption='Watch Tom. Follow his gap!'}
 const duration=()=>Math.max(1.50,2.45-round*.10);
 function choose(n){if(stage!=='choose'||phase!=='play')return;pick=n;stage='result';time=0;
  if(n===answers[round]){score+=100;caption='Nice! Somehow that worked.'}else{hearts--;caption=n<0?'Tom vanished!':'Wrong gap!';}}
 function update(dt){if(phase!=='play')return;time+=Math.max(0,dt);
  if(stage==='watch'&&time>=1.05){stage='choose';time=0;caption='Which opening? ← ↑ →'}
  else if(stage==='choose'&&time>=duration())choose(-1)
  else if(stage==='result'&&time>=.9){if(!hearts){phase='lose';caption='Lost Tom. Again.';return}if(++round>=answers.length){phase='win';caption='You survived Tom’s shortcut!';return}time=0;pick=-1;stage='watch';caption='Watch Tom!'}}
 function press(k){if(k==='left')choose(0);if(k==='up'||k==='a')choose(1);if(k==='right')choose(2)}
 function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function txt(g,s,x,y,size=8,c='#263b4a',align='left'){g.fillStyle=c;g.font=size+'px MonogramExtended, monospace';g.textAlign=align;g.fillText(s,x,y)}
 function sprite(g,key,x,y,w,h){const im=assets[key];g.imageSmoothingEnabled=false;if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h);
  else if(key==='pine'){rect(g,'#2d685b',x-w/2,y-h,w,h-6);rect(g,'#714c3b',x-2,y-8,4,8)}
  else{rect(g,key==='tom'?'#507c9c':'#86517e',x-w/2,y-h,w,h);rect(g,'#d9ae91',x-3,y-h,6,5)}}
 function draw(g){
  rect(g,'#e5eff4',0,0,160,144);rect(g,'#c5dce7',0,14,160,78);
  // Three distinct snowy entrances, divided by dense pine stands.
  for(let i=0;i<3;i++){const x=lanes[i];rect(g,'#f7fbff',x-13,19,26,81);for(let j=0;j<4;j++)rect(g,'#d4e7ee',x-11+j%2*14,25+j*17,7,1)}
  for(const x of [8,55,105,151]){sprite(g,'pine',x,42,23,39);sprite(g,'pine',x+1,66,30,48);sprite(g,'pine',x-3,96,27,45)}
  // Absurd but static side obstacles (not hidden hitboxes).
  const debris=['log','rock','stump','drift'];for(let i=0;i<3;i++)sprite(g,debris[(round+i)%4],lanes[i]-9,74+i%2*4,17,12);
  const t=stage==='watch'?Math.min(1,time/1.05):1;
  if(stage==='watch'){const x=80+(lanes[answers[round]]-80)*Math.min(1,t*2);sprite(g,'tom',x,90-66*t,17,25);txt(g,'TOM',x,Math.max(21,63-40*t),8,'#263b4a','center')}
  if(stage==='result'){const x=lanes[answers[Math.min(round,answers.length-1)]];rect(g,'#8fc9ad',x-12,82,24,4);txt(g,'✓',x,65,15,'#267a4b','center');if(pick>=0&&pick!==answers[round])txt(g,'×',lanes[pick],65,16,'#b04f54','center')}
  sprite(g,'blake',stage==='result'&&pick>=0?lanes[pick]:80,113,24,29);
  rect(g,'#233849',0,0,160,15);txt(g,'GAP '+Math.min(round+1,10)+'/10',5,11,9,'#ffffff');txt(g,'♥'.repeat(hearts)+' '+score,155,11,9,'#ffd786','right');
  if(stage==='choose'){for(let i=0;i<3;i++){rect(g,'#233849',lanes[i]-9,86,18,13);txt(g,['←','↑','→'][i],lanes[i],96,12,'#fff','center')}rect(g,'#9daeb7',4,117,152,3);rect(g,'#e1b752',4,117,152*Math.max(0,1-time/duration()),3)}
  rect(g,'#233849',0,122,160,22);
  txt(g,phase==='win'?'YOU SURVIVED!':phase==='lose'?'LOST TOM!':stage==='watch'?names[Math.min(round,9)]:stage==='choose'?'FOLLOW THE SAME GAP!':pick===answers[round]?'NICE! +100':'OOPS! LOST A HEART',80,135,10,'#ffffff','center')
 }
 reset();return {update,press,draw,getState:()=>({phase,score,caption}),reset}
}
})();
