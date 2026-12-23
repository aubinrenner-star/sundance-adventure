(() => {
'use strict';
window.TomTreeGames=window.TomTreeGames||{};
window.TomTreeGames.tumble=({assets})=>{
 const W=160,H=144,END=1200,START=36,BASE=35,GROUND=112;
 const gaps=[[240,262],[466,490],[735,760],[1010,1038]];
 const ledges=[[110,155,104],[334,392,103],[590,650,101],[862,920,103]];
 const hazards=[{x:180,kind:'log',w:16,h:9},{x:307,kind:'stump',w:10,h:11},{x:430,kind:'log',w:16,h:9},{x:550,kind:'rock',w:12,h:8},{x:695,kind:'log',w:16,h:9},{x:819,kind:'stump',w:10,h:11},{x:963,kind:'log',w:16,h:9},{x:1100,kind:'log',w:16,h:9}];
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function floor(x){if(gaps.some(([a,b])=>x>=a&&x<b))return null;for(const [a,b,y] of ledges)if(x>=a&&x<b)return y;return GROUND}
 let s;
 function reset(){s={phase:'play',x:START,y:GROUND,vy:0,speed:BASE,jump:false,hearts:3,inv:0,t:0,tomX:START+31,tomY:GROUND,score:0,caption:'A: Jump · Follow Tom!'}}
 reset();
 function press(k){if(s.phase!=='play')return;if((k==='a'||k==='up')&&!s.jump&&floor(s.x)!==null){s.vy=-81;s.jump=true;s.caption='Hop!'}}
 function hurt(){if(s.inv>0)return;s.hearts--;s.inv=1.5;s.caption='Oof! Keep up!';if(s.hearts<=0){s.phase='lose';s.caption='Tom: You okay back there?';return}const ahead=gaps.find(([a,b])=>s.x>=a-3&&s.x<b+2);if(ahead)s.x=ahead[1]+5;const snag=hazards.find(o=>Math.abs(o.x-s.x)<o.w/2+5);if(snag)s.x=snag.x+snag.w/2+7;s.y=floor(s.x)??GROUND;s.vy=0;s.jump=false;s.speed=BASE}
 function update(dt,held=new Set()){
  if(s.phase!=='play')return;dt=clamp(dt,0,.08);s.t+=dt;s.inv=Math.max(0,s.inv-dt);
  const target=held.has('right')?43:held.has('left')||held.has('down')||held.has('b')?29:BASE;
  s.speed+=(target-s.speed)*Math.min(1,dt*7);let prevX=s.x,prevY=s.y;s.x+=s.speed*dt;
  const f=floor(s.x);
  if(!s.jump){if(f===null){s.jump=true;s.vy=0;}else if(f<=s.y+9){s.y=f;}else{s.jump=true;s.vy=0}}
  if(s.jump){s.y+=s.vy*dt;s.vy+=170*dt;if(f!==null&&s.vy>=0&&prevY<=f+1&&s.y>=f){s.y=f;s.vy=0;s.jump=false}}
  if(s.y>139){hurt();return}
  for(let o of hazards){
   const ground=floor(o.x);if(prevX<=o.x+o.w/2+2&&s.x>=o.x-o.w/2-2&&s.y>ground-o.h){hurt();break}
  }
  // Tom leads without becoming a second character the player must manage.
  // He jumps automatically across any hazard, gap or ledge near his board.
  s.tomX+=Math.min(50,Math.max(29,s.speed+(33-(s.tomX-s.x))*2.3))*dt;
  const next=[...gaps.map(([a,b])=>[(a+b)/2,(b-a)/2+10]),...hazards.map(o=>[o.x,o.w/2+10]),...ledges.map(([a,b])=>[a,7])].find(([x,w])=>Math.abs(s.tomX-x)<w);
  const tomGround=floor(s.tomX)??GROUND;
  s.tomY=next?tomGround-Math.max(4,22*(1-Math.abs(s.tomX-next[0])/next[1])):tomGround;
  if(s.phase==='lose')return;
  s.score=Math.floor((s.x-START)/10);
  if(s.x>=END){s.phase='win';s.caption='Tom: Nice! You made it!';s.score=116}
  else if(s.inv===0&&!s.jump)s.caption='A: Jump · Follow Tom!';
 }
 function rect(ctx,c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function text(ctx,t,x,y){ctx.fillStyle='#f7f0dc';ctx.font='12px MonogramExtended, monospace';ctx.fillText(t,x,y)}
 function img(ctx,n,x,y,w,h){const a=assets[n];if(a?.complete&&a.naturalWidth){ctx.drawImage(a,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true}return false}
 function rider(ctx,n,x,y){const a=assets[n],h=25,w=a?.naturalWidth?Math.min(31,Math.round(h*a.naturalWidth/a.naturalHeight)):20;if(!img(ctx,n,x-w/2,y-h,w,h)){rect(ctx,n==='tom'?'#4a8e90':'#8e537b',x-5,y-18,10,12);rect(ctx,'#ddaa77',x-3,y-24,6,6);rect(ctx,'#ad3e52',x-4,y-7,8,5)}rect(ctx,'#20313b',x-9,y,18,2);rect(ctx,n==='tom'?'#c4a977':'#7cb2b5',x-8,y,16,1)}
 function draw(ctx){
  ctx.imageSmoothingEnabled=false;const cam=Math.max(0,s.x-40);
  rect(ctx,'#dbe8ec',0,0,W,H);
  // Parallax forest and slope ridge keep the world unmistakably side-on.
  for(let i=Math.floor(cam*.28/32)-1;i<=Math.floor(cam*.28/32)+6;i++){
   let x=i*32-cam*.28;rect(ctx,'#b4cdd0',x+8,65,2,39);for(let j=0;j<5;j++)rect(ctx,'#b4cdd0',x+8-j*2,36+j*7,3+j*4,8);
  }
  for(let i=Math.floor(cam/47)-1;i<=Math.floor(cam/47)+5;i++){
   let x=i*47-cam;if(!img(ctx,'pine',x,60,25,47)){rect(ctx,'#356b65',x+10,68,3,39);for(let j=0;j<4;j++)rect(ctx,'#65948a',x+10-j*3,60+j*9,4+j*6,9)}
  }
  // Pixel snow platforms and genuinely empty crevasses; never a behind-view road.
  for(let x=0;x<W;x+=2){const y=floor(cam+x);if(y===null){rect(ctx,'#7e9fb3',x,GROUND,2,H-GROUND);rect(ctx,'#5a8299',x,132,2,12);continue}
   rect(ctx,'#fcfdf9',x,y,2,4);rect(ctx,'#bfd7dd',x,y+4,2,H-y-4);
   if(Math.floor(cam+x)%11<2)rect(ctx,'#dce8e8',x,y+8,2,2)}
  for(const o of hazards){const x=o.x-cam,y=floor(o.x);if(x<-20||x>W+20)continue;
   if(!img(ctx,o.kind,x-o.w/2,y-o.h,o.w,o.h)){rect(ctx,o.kind==='rock'?'#8698a0':'#765640',x-o.w/2,y-o.h,o.w,o.h);rect(ctx,'#f3f6f2',x-o.w/2,y-o.h,o.w,2)}
  }
  for(const [a,b] of gaps){const x=a-cam;if(x>-35&&x<W){rect(ctx,'#b86e4d',x-4,GROUND-8,2,9);rect(ctx,'#f6ce72',x-4,GROUND-8,5,3)}}
  const fx=END-cam;if(fx>0&&fx<W){rect(ctx,'#315660',fx,65,2,47);rect(ctx,'#ebc378',fx,65,13,7)}
  if(s.tomX-cam<W-2){rider(ctx,'tom',s.tomX-cam,s.tomY);rect(ctx,'#263744',s.tomX-cam-7,s.tomY-35,15,8);text(ctx,'TOM',s.tomX-cam-6,s.tomY-29)}
  if(s.inv===0||Math.floor(s.t*14)%2===0)rider(ctx,'blake',s.x-cam,s.y);
  rect(ctx,'#263744',0,0,W,12);text(ctx,'TREE TUMBLE',4,9);text(ctx,'♥'.repeat(Math.max(0,s.hearts)),130,9);
  rect(ctx,'#a4bac3',0,12,W,1);rect(ctx,'#edbe70',0,12,W*clamp((s.x-START)/(END-START),0,1),1);
 }
 return {update,press,draw,reset,getState:()=>({phase:s.phase,score:s.score,caption:s.caption,x:s.x,y:s.y,hearts:s.hearts,jump:s.jump,tomX:s.tomX,elapsed:s.t})};
};
})();
