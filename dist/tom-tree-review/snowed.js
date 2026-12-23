(function(){
'use strict';
window.TomTreeGames=window.TomTreeGames||{};
window.TomTreeGames.snowed=({assets={}}={})=>{
 const W=160,H=144,ROW_COUNT=14,lanes=[30,55,80,105,130],playerY=43;
 let phase,x,rows,elapsed,score,health,cooldown,caption,gapLast,seed;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function reset(){phase='play';x=80;rows=[];elapsed=0;score=0;health=3;cooldown=0;caption='Find Tom’s opening!';gapLast=2;seed=123456789;for(let i=0;i<ROW_COUNT;i++)addRow(i)}
 function addRow(i){
  // Successive gaps stay within steering reach, but increasingly narrow.
  let n=Math.max(0,Math.min(4,gapLast+(rnd()<.5?-1:1)*(i<4?1:rnd()<.35?2:1)));gapLast=n;
  const gaps=[n];if(i<4){const other=n===4?3:n+1;if(!gaps.includes(other))gaps.push(other)}
  rows.push({y:135+i*110,gaps,index:i,hit:false,passed:false});
 }
 function update(dt,held=new Set()){
  if(phase!=='play')return;dt=Math.max(0,Math.min(.06,Number(dt)||0));elapsed+=dt;cooldown=Math.max(0,cooldown-dt);
  const steer=Number(held.has('right'))-Number(held.has('left'));x=Math.max(15,Math.min(145,x+steer*108*dt));
  // Rows move uphill together. B brake buys a brief aiming opportunity at
  // a time cost; never stops the rows or removes the need to find gaps.
  const pace=(46+Math.min(12,score*.85))*(held.has('b')?.80:held.has('down')?1.17:1);
  for(const row of rows){
   const prior=row.y;row.y-=pace*dt;
   if(!row.passed&&prior>=playerY&&row.y<playerY){
    row.passed=true;
    const safe=row.gaps.some(g=>Math.abs(x-lanes[g])<=(row.index<4?12:10));
    if(safe){score++;caption='Nice! Follow Tom.'}
    else{health--;row.hit=true;cooldown=.6;caption='Oof! '+health+' hearts left.';if(!health){phase='lose';caption='Snowed in! Try again.';return}}
   }
  }
  if(rows.every(r=>r.passed)){phase='win';caption='You made it through Tom’s trees!'}
 }
 function press(k){if(phase==='play'&&(k==='left'||k==='right'))x=Math.max(15,Math.min(145,x+(k==='left'?-1:1)*3))}
 function pixel(c,fill,x,y,w,h){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function sprite(c,img,x,y,w,h){if(img&&img.complete&&img.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(img,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true}return false}
 function tree(c,gx,y){
  if(sprite(c,assets.pine,gx-10,y-19,20,23))return;
  pixel(c,'#66513e',gx-2,y-4,4,8);for(let j=0;j<3;j++){pixel(c,'#365d57',gx-4-j*3,y-19+j*5,8+j*6,7);pixel(c,'#f4faf8',gx-3-j*3,y-19+j*5,6+j*6,3)}
 }
 function rider(c,img,gx,y,coat){
  if(sprite(c,img,gx-9,y-20,18,23))return;
  pixel(c,'#2a3940',gx-4,y-18,8,6);pixel(c,coat,gx-5,y-12,10,9);pixel(c,'#ac414c',gx-5,y-3,10,3);pixel(c,'#263d4b',gx-7,y,14,3);
 }
 function draw(c){
  pixel(c,'#dceaf1',0,0,W,H);pixel(c,'#b7d2df',7,0,146,H);pixel(c,'#e6f1f5',11,0,138,H);
  for(let y=-12+(Math.floor(elapsed*14)%14);y<H;y+=14)for(const k of [14,145])pixel(c,'#c1d8e3',k,y,3,2);
  for(const row of rows){
   if(row.y<-12||row.y>H+22)continue;
   // Horizontal banks, cut out exactly at one/two gaps. A row is a physical
   // full-width timing challenge rather than individual roaming hazards.
   pixel(c,'#aec8d6',10,row.y-5,140,9);
   for(let i=0;i<lanes.length;i++){
    if(row.gaps.includes(i)){pixel(c,'#effbf9',lanes[i]-11,row.y-5,22,9);pixel(c,'#86bdb0',lanes[i]-11,row.y+3,22,1);continue}
    tree(c,lanes[i],row.y);
   }
   if(!row.passed){
    const tx=lanes[row.gaps[0]];pixel(c,'#83b9a9',tx-2,row.y-12,5,2);pixel(c,'#83b9a9',tx-1,row.y-14,3,2)
   }
  }
  const next=rows.find(r=>!r.passed);if(next){
   const tx=lanes[next.gaps[0]],ty=Math.min(133,Math.max(playerY+16,next.y+16));
   rider(c,assets.tom,tx,ty,'#6b94ad');
   pixel(c,'#244655',tx-7,ty+4,14,8);c.fillStyle='#ffefc8';c.font='7px monospace';c.fillText('TOM',tx-6,ty+10);
  }
  if(cooldown===0||Math.floor(cooldown*12)%2===0)rider(c,assets.blake,x,playerY,'#8b5cac');
  pixel(c,'#243b47',0,0,W,13);c.fillStyle='#f6f5dd';c.font='12px MonogramExtended, monospace';c.fillText('SNOWED IN',4,9);c.fillText(score+'/'+ROW_COUNT,92,9);
  for(let i=0;i<3;i++)pixel(c,i<health?'#dc6b70':'#5f7780',137+i*6,4,4,5);
 }
 reset();
 return {update,press,draw,getState:()=>({phase,score,caption,health,x,remaining:rows.filter(r=>!r.passed).map(r=>({y:r.y,gaps:[...r.gaps]})),elapsed}),reset};
};
})();
