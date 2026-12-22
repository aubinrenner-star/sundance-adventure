'use strict';
const P=Pipeline,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
let state=P.create(),last=performance.now(),shown='',best=0,lastMeter='',lastHint='',menuOpen=false,menuCursor=0,setupCursor=0,records={time:null,height:0,coins:0,combo:0};try{best=Math.max(0,Number(localStorage.getItem('pipeline-demo-best'))||0);Object.assign(records,JSON.parse(localStorage.getItem('pipeline-demo-records')||'{}'))}catch{}
const art=Object.fromEntries(['downhill','ollie','nollie','nosepress','tailpress','wipeout','pipeline-left','pipeline-right','pine-small','pine-medium','snow-boulder','coin'].map(n=>{const im=new Image();im.src='assets/'+n+'.png';return[n,im]}));
function reset(){menuOpen=false;state=P.create();setupCursor=0;shown='';lastMeter='';updatePanel()}
function prepare(){state.phase='prepare';shown='';updatePanel()}
function rememberBest(){best=Math.max(best,state.score);records.time=state.time>0?(records.time?Math.min(records.time,state.time):state.time):records.time;records.height=Math.max(records.height,state.peak);records.coins=Math.max(records.coins,state.coins.size);records.combo=Math.max(records.combo,state.bestCombo);try{localStorage.setItem('pipeline-demo-best',String(best));localStorage.setItem('pipeline-demo-records',JSON.stringify(records))}catch{}}
function updatePanel(){
 if(menuOpen)return;
 let o=$('overlay'),sig=state.phase+'|'+(state.phase==='prepare'?setupCursor+'|'+state.slots.join(','):state.air?.pick?state.air.cursor:'');
 if(shown===sig)return;shown=sig;o.hidden=state.phase==='ride'&&!state.air?.pick;o.classList.toggle?.('air-pick',state.phase==='ride'&&!!state.air?.pick);
 if(state.phase==='intro')o.innerHTML='<div class="panel"><h1>PIPELINE</h1><p>Natural halfpipe challenge</p><p class="secondary">Build momentum, carve up either wall, pick a trick and tap B to land it. Alternate walls for combos.</p><div>▶ Prepare tricks (A)</div><p class="secondary">← → carve · ↓ gain speed · A select · B brake / land</p></div>';
 if(state.phase==='prepare'){let choices=P.TRICKS.map((t,i)=>'<div class="pick-row '+(setupCursor===i?'current':'')+'"><span>'+(setupCursor===i?'▶ ':'　')+t.name+'</span><span>'+(state.slots.includes(t.id)?'✓ '+(state.slots.indexOf(t.id)+1):t.points+' pts')+'</span></div>').join('');
 o.innerHTML='<div class="panel"><h1>TRICK LOADOUT '+state.slots.length+'/4</h1><p class="secondary">Choose four moves in picker order.</p>'+choices+'<div>'+ (state.slots.length===4?'A · Drop in':'A · Add trick')+'　 B · Undo</div></div>'}
 if(state.phase==='ride'&&state.air?.pick)o.innerHTML='<div class="air-picker"><div class="air-title">PICK TRICK · A</div>'+state.slots.map((id,i)=>{let t=P.TRICKS.find(t=>t.id===id);return '<div class="pick-row '+(state.air.cursor===i?'current':'')+'"><span>'+(state.air.cursor===i?'▶ ':'　')+t.name+'</span><span>'+t.points+'</span></div>'}).join('')+'</div>';
 if(state.phase==='finish'){rememberBest();o.innerHTML='<div class="panel"><h1>PIPELINE COMPLETE</h1><p>Score '+state.score+' · Best '+best+'</p><p>Time '+state.time.toFixed(1)+'s · Height '+state.peak.toFixed(1)+'m</p><p>Tricks '+state.landed+' · Variety '+state.variety.size+'/4</p><p>Combo ×'+state.bestCombo+' · Falls '+state.falls+'</p><p>Coins '+state.coins.size+'/'+P.COINS.length+'</p><div>▶ Ride again (A)</div><p class="secondary">Records: '+(records.time?.toFixed(1)||'–')+'s / '+records.height.toFixed(1)+'m / '+records.coins+' coins. Demo only.</p></div>'}
}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function image(n,x,y,w,h){let im=art[n];if(im.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),w,h)}
function poly(c,pts){g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(let p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()}
function render(){
 rect('#d8e8ef',0,0,320,288);
 // A gentle meander plus continuous high snow banks. Gully remains centered under rider.
 for(let y=-8;y<296;y+=8){let bend=Math.round(9*Math.sin((state.distance+y)/160)),l=52+bend,r=268+bend;rect('#f8fbfe',l,y,r-l,8);rect('#a8c9d9',l-31,y,31,8);rect('#c2dce6',l-22,y,22,8);rect('#e7f3f7',l-9,y,9,8);rect('#a8c9d9',r,y,31,8);rect('#c2dce6',r,y,22,8);rect('#e7f3f7',r,y,9,8);rect('#e1edf3',l+14,y+1,3,5);rect('#e1edf3',r-16,y+1,3,5)}
 let shift=state.distance%68;
 for(let row=-1;row<6;row++){let y=row*68-shift,bend=Math.round(9*Math.sin((state.distance+y)/160));image('pipeline-left',26+bend,y,42,58);image('pipeline-right',252+bend,y,42,58);image(row%2?'pine-small':'pine-medium',3,y-8,28,36);if(row%2===0)image('pine-small',290,y+20,28,34);rect('#dce8ed',143,y+17,15,2)}
 let bend=Math.round(9*Math.sin((state.distance+142)/160));let x=160+bend+state.x*100,y=142;
 for(let c of P.COINS){if(state.coins.has(c.id))continue;let cy=142+c.d-state.distance-c.h*30;if(cy<-16||cy>304)continue;let cx=160+bend+c.x*100;image('coin',cx-7,cy-7,14,14)}
 if(state.air){let q=state.air,f=q.t/q.duration;heightShadow(x,y);y-=P.currentHeight(state)*30;image(q.trick||'downhill',x-39,y-39,78,78)}
 else if(state.crash>0)image('wipeout',x-40,y-40,80,80);
 else{heightShadow(x,y);image('downhill',x-40,y-40,80,80);}
 if(!menuOpen&&state.phase==='ride'&&!state.air&&!state.crash&&Math.abs(state.x)>.68&&state.speed>30){let sx=state.x<0?43:260;rect('#fffdf1',sx,91,25,16);rect('#365e67',sx,91,25,2);g.fillStyle='#263746';g.font='16px MonogramExtended, monospace';g.fillText('↑',sx+8,103)}
 if(state.distance> P.LENGTH-180){let y=142-(P.LENGTH-state.distance);rect('#445e68',80,y,160,8);for(let i=0;i<10;i++)rect(i%2?'#fff9e1':'#46565b',80+i*16,y,16,8)}
 $('hud').textContent=state.score+' PTS · '+state.coins.size+' COINS · ×'+state.combo+' · '+Math.max(0,Math.ceil((1-state.distance/P.LENGTH)*100))+'% LEFT';
 let hint=state.messageTime>0?state.message:state.phase==='ride'?'Momentum '+Math.round(state.speed)+' · '+(state.air?'Air time!':'Carve up either wall'):'Pipeline • natural halfpipe';if(hint!==lastHint){lastHint=hint;$('hint').textContent=hint}
 const meter=$('meter');meter.hidden=menuOpen||state.phase!=='ride'||!state.air;
 if(state.air){const q=state.air,p=Math.min(1,q.t/q.duration),landing=!q.pick,from=landing?.66:0,to=landing?.99:.57,label=q.land==='perfect'?'SET ✓':q.trick&&landing?'B • LAND':q.pick?'A • CHOOSE':'SAFE HOP';
 let markup='<b>'+label+'</b><div class="bar"><span class="zone" style="left:'+from*100+'%;width:'+(to-from)*100+'%"></span><span class="needle" style="left:'+p*100+'%"></span></div>';if(markup!==lastMeter){lastMeter=markup;meter.innerHTML=markup}}
}
function heightShadow(x,y){rect('#aec7d4',x-12,y+19,24,3)}
function drawMenu(){
 const options=['Resume','Start over','Instructions'];const o=$('overlay');o.hidden=false;
 o.innerHTML='<div class="panel"><h1>MENU</h1>'+options.map((label,i)=>'<div class="pick-row '+(menuCursor===i?'current':'')+'">'+(menuCursor===i?'▶ ':'　')+label+'</div>').join('')+'<p class="secondary">A select · B back</p></div>';

}
function menuAction(i){if(i===0){closeMenu();return}reset();if(i===1)prepare()}
function closeMenu(){menuOpen=false;shown='';state.held.clear();last=performance.now();updatePanel()}
function toggleMenu(){if(menuOpen){closeMenu();return}if(state.phase==='intro'){updatePanel();return}menuOpen=true;menuCursor=0;state.held.clear();drawMenu()}
function control(k,down){
 if(menuOpen){if(!down)return;if(k==='b')closeMenu();else if(k==='a')menuAction(menuCursor);else if(k==='up'||k==='down'){menuCursor=(menuCursor+(k==='up'?2:1))%3;drawMenu()}return}
 if(!down){P.input(state,k,false);return}
 if(state.phase==='intro'){if(k==='a')prepare();return}
 if(state.phase==='prepare'){
  if(['up','down','left','right'].includes(k))setupCursor=(setupCursor+(['up','left'].includes(k)?3:1))%4;
  else if(k==='b'){if(state.slots.length)state.slots.pop();else reset()}
  else if(k==='a'){if(state.slots.length===4){P.start(state)}else{let id=P.TRICKS[setupCursor].id;if(!state.slots.includes(id)){state.slots.push(id);for(let i=0;i<4&&state.slots.includes(P.TRICKS[setupCursor].id);i++)setupCursor=(setupCursor+1)%4}}}
  updatePanel();return
 }
 if(state.phase==='finish'&&k==='a'){reset();prepare();return}
 P.input(state,k,true);updatePanel()
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'b'};
const held=new Map();
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,{b,k});b.classList.add('on');control(k,true)});const release=e=>{if(!held.has(e.pointerId))return;held.delete(e.pointerId);b.classList.remove('on');if(![...held.values()].some(q=>q.k===k))control(k,false)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)}
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)control(k,true)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();control(k,false)}});window.addEventListener('blur',()=>{state.held.clear();for(let {b} of held.values())b.classList.remove('on');held.clear()});
$('m').onclick=toggleMenu;
function frame(t){if(!menuOpen)P.tick(state,Math.min(.06,Math.max(0,(t-last)/1000)));last=t;updatePanel();render();requestAnimationFrame(frame)}updatePanel();requestAnimationFrame(frame);
