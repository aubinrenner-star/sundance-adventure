(()=>{
'use strict';
const E=AvalancheGame,s=E.create(),canvas=document.getElementById('screen'),g=canvas.getContext('2d'),ui=document.getElementById('ui'),hint=document.getElementById('hint');
g.imageSmoothingEnabled=false;
const assets={};for(let n of ['blake','pine-small','snow-boulder','approved-log','approved-rock','approved-drift','approved-stump']){let im=new Image();im.src='assets/'+n+'.png';assets[n]=im}
let markup='',last=performance.now(),menuChoice=0,prevPhase='',held=new Map();
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function pixelLine(c,x1,y1,x2,y2){g.fillStyle=c;let x=Math.round(x1),y=Math.round(y1),dx=Math.abs(Math.round(x2)-x),dy=-Math.abs(Math.round(y2)-y),sx=x<x2?1:-1,sy=y<y2?1:-1,e=dx+dy;while(true){g.fillRect(x,y,1,1);if(x===Math.round(x2)&&y===Math.round(y2))break;let t=2*e;if(t>=dy){e+=dy;x+=sx}if(t<=dx){e+=dx;y+=sy}}}
function label(c,str,x,y,size=9,align='left'){g.fillStyle=c;g.font=size+'px MonogramExtended,monospace';g.textAlign=align;g.textBaseline='top';g.fillText(str,Math.round(x),Math.round(y))}
function sprite(n,x,y,w,h){const im=assets[n];if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function powder(front,t){
 // Giant advancing bank, crenellated like rolling pixel clouds, not a plain screen mask.
 const y=Math.round(front);
 R('#dbeaf0',-5,-6,170,y+3);
 // Snow clouds sweep over one another inside the advancing bank.
 for(let i=0;i<14;i++){let x=E.wrap(i*29+t*13,176)-8,py=y-12-E.wrap(i*19+t*15,Math.max(9,y+8));R('#c3dbe4',x,py+3,21+i%3*3,8);R('#eef7f8',x+3,py,16+i%3*3,8);R('#fcffff',x+6,py-3,8+i%2*4,5);R('#d2e5eb',x+1,py+7,26,2)}
 for(let x=-8;x<168;x+=12){
  let v=Math.round(Math.sin(x*.28+t*7)*3),yy=y+v;
  R('#9cbccc',x,yy-9,12,10);
  R('#eaf5f7',x+1,yy-12,11,10);R('#fefefe',x+3,yy-15,7,8);
  R('#e9f4f5',x-1,yy-7,15,4);R('#bdd6e1',x+3,yy-1,8,2);
 }
 for(let i=0;i<36;i++){
  const x=E.wrap(i*41+t*(13+i%3),168)-4,dy=E.wrap(i*17-t*(10+i%4),Math.max(4,y+16)),py=y-dy+4;
  if(py<0)continue;R(i%3===0?'#ffffff':'#b4cdd8',x,py,i%4+1,1+(i%3===0));
 }
 for(let i=0;i<15;i++){
  const x=E.wrap(i*37+t*(8+i%4)*-3,166)-3,py=y+E.wrap(i*11-t*21,11);
  R(i%2?'#f8ffff':'#c2dce6',x,py,1+i%3,2);
 }
}
function debris(o,cam){
 let x=Math.round(o.x),y=Math.round(o.y-cam);
 if(o.kind==='rock'){if(assets['approved-rock']?.naturalWidth)sprite('approved-rock',x-9,y-7,18,12);else sprite('snow-boulder',x-8,y-7,16,12)}
 if(o.kind==='branch'){
  R('#d4dfe1',x-9,y+3,18,2);
  pixelLine('#5e4938',x-8,y+2,x+8,y-2);pixelLine('#91775c',x-7,y+1,x+7,y-3);
  pixelLine('#715a45',x-2,y,x+1,y-5);pixelLine('#715a45',x+2,y,x+6,y+4);
 }
 if(o.kind==='dirt'){R('#baa68a',x-7,y-3,14,7);R('#a4937b',x-8,y-1,16,4);R('#d5c8b4',x-4,y-2,8,3);R('#99846a',x-3,y+1,3,2);R('#a8987b',x+4,y-1,3,1)}
 if(o.kind==='grass'){R('#d8d0b2',x-6,y-2,12,5);for(let i=0;i<5;i++){let dx=i*2-5;pixelLine(i%2?'#75835d':'#a4a47f',x+dx,y+2,x+dx-2,y-4+(i%3));}R('#bbc0a0',x-3,y+2,6,1)}
 if(o.kind==='log'&&assets['approved-log']?.naturalWidth)sprite('approved-log',x-13,y-9,26,14);
 else if(o.kind==='log'){
  R('#c8d6d9',x-14,y+3,28,3);R('#6e513c',x-13,y-4,26,8);
  R('#917054',x-11,y-4,22,2);R('#75533d',x-10,y-1,21,3);R('#573e30',x-13,y+3,26,1);
  R('#b28d67',x-13,y-3,4,6);R('#d0ac7d',x-12,y-2,2,4);R('#8e6a4f',x+10,y-3,3,5);
  R('#f4faf9',x-7,y-5,9,1);R('#8b6748',x-1,y+1,9,1);
 }
 if(o.kind==='stump')sprite('approved-stump',x-9,y-9,18,14);
 if(o.kind==='drift')sprite('approved-drift',x-13,y-8,26,14);
 if(o.kind==='ice'){
  R('#b7dce9',x-10,y-5,20,10);R('#b7dce9',x-12,y-2,24,5);R('#d1edf1',x-9,y-4,18,8);
  R('#a8cddc',x-10,y+3,19,1);pixelLine('#ffffff',x-7,y+1,x-2,y-3);pixelLine('#ffffff',x+2,y+2,x+7,y-2);
  R('#effafa',x-4,y-4,4,1);R('#accbd6',x+7,y+2,3,1);
 }

}
function terrain(active){
 R('#e9f1f3',-10,-10,180,164);
 if(!active){
  for(let y=0;y<144;y+=5)for(let i=0;i<11;i++){let x=((y*9+i*43)%161);R(i%3===0?'#fafeff':'#d7e6eb',x,y,3+i%3,1)}
  sprite('pine-small',6,39,10,17);sprite('pine-small',141,81,14,19);sprite('pine-small',3,89,12,17);
  sprite('snow-boulder',137,41,12,7);sprite('snow-boulder',18,110,12,7);
  if(s.phase==='intro'&&s.intro>.5){for(let r=0;r<5;r++){let y=25+r*15,x=17+((r*53)%120);pixelLine('#8da8b5',x,y,x+14,y+3);pixelLine('#8da8b5',x+14,y+3,x+24,y-1);pixelLine('#8da8b5',x+24,y-1,x+36,y+4)}}
  return
 }
 const cam=Math.round(E.camera(s));
 // A continuous snow-covered slope scrolls beneath the rider. The speckles and small trees
 // are anchored to world coordinates, so the movement reads as downhill snowboarding.
 for(let world=Math.floor(cam/7)*7;world<cam+150;world+=7){
  let y=world-cam;
  for(let i=0;i<8;i++){let x=E.wrap(world*19+i*41,160);R(i%3?'#f4faf9':'#d7e7ec',x,y,3+i%3,1)}
  if(world%35===0){sprite('pine-small',-4,y-10,13,19);sprite('pine-small',151,y-9,13,19)}
  if(world%49===0){R('#d8e5e8',9,y,13,2);R('#f6fbfb',136,y+3,14,3)}
 }
 for(const d of s.course.debris){const o=E.obstacleAt(d,s.time);if(o.y>cam-12&&o.y<cam+156)debris(o,cam)}
 let finish=E.END-cam;if(finish>-20&&finish<154){
  R('#e6f1e8',0,finish-3,160,17);
  for(let i=0;i<20;i++)R(i%2?'#54765d':'#fef8e4',i*8,finish,8,2);
  R('#29495b',4,finish-13,1,17);R('#edaf61',5,finish-13,6,4);R('#29495b',154,finish-13,1,17);R('#edaf61',147,finish-13,7,4);
  label('#315348',s.section===E.SECTIONS?'SAFE ZONE':'NEXT SLOPE',80,finish+5,9,'center');
 }
}
function player(){
 const p=E.position(s),x=p.x,y=p.y;
 R('#a9c3ce',x-5,y+6,10,2);if(!s.hop){R('#fbfefe',x-8,y-1,3,2);R('#fbfefe',x+6,y-4,3,2)}if(s.flash>0&&Math.floor(s.flash*20)%2)return;
 if(assets.blake?.naturalWidth)sprite('blake',x-12,y-10-p.z,24,24);
 else{R('#443447',x-5,y-9-p.z,10,10);R('#efbf94',x-3,y-14-p.z,6,6);R('#ab9db8',x-7,y-p.z,13,2)}
 if(s.hop){R('#fffefd',x-8,y-2,3,1);R('#fffefd',x+7,y-3,3,1)}
}
function heart(x,y,full){let c=full?'#a93e59':'#8294a0';R(c,x+1,y,2,2);R(c,x+5,y,2,2);R(c,x,y+2,8,2);R(c,x+1,y+4,6,1);R(c,x+2,y+5,4,1);R(c,x+3,y+6,2,1)}
function hud(){
 R('#263747',0,0,160,11);for(let i=0;i<3;i++)heart(4+i*10,2,i<s.hearts);
 label('#fff3d7','SLOPE '+s.section+'/3',74,2,9,'center');label('#fff3d7',s.total.toFixed(1)+'s',154,2,9,'right');
 R('#92aab4',36,10,88,2);R('#f0ca88',36,10,Math.max(0,Math.min(88,s.y/E.END*88)),2)
}
function draw(){
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 let entered=s.phase==='play'||s.phase==='between'||s.phase==='result'||(s.phase==='paused'&&s.previous!=='intro');
 let intro=s.phase==='intro'||s.phase==='paused'&&s.previous==='intro';
 let shake=intro?Math.sin(s.intro*52)*Math.min(3,s.intro*3):0;
 g.save();g.translate(Math.round(shake),Math.round(shake*.45));terrain(entered);
 if(entered){const front=s.wall-E.camera(s);if(front>-8)powder(front,s.time);player()}
 else if(intro){
   // Start behind Blake and rush into view before the descent begins.
   if(s.intro>.25)powder(Math.min(76,-32+(s.intro-.25)*52),s.intro);
   // Zoomed establishing shot: Blake looks back at a wide wall rolling downhill.
   R('#48677c',73,103,14,2);sprite('blake',63,78,34,34);
   if(s.intro<1.05){R('#263747',30,110,100,17);label('#fff3d7','RUMBLE...',80,113,14,'center')}
   else{R('#263747',22,108,116,28);label('#fff3d7','AVALANCHE!',80,111,16,'center');label('#fee4a1','RIDE! DODGE! JUMP!',80,126,8,'center')}
 }
 else {player();powder(7,0)}
 g.restore();if(entered)hud();
 if(s.phase==='between'){R('#263747',17,56,126,31);label('#fff3d7','KEEP MOVING!',80,60,15,'center');label('#fee4a1','SLOPE '+(s.section+1)+' AHEAD',80,76,9,'center')}
}
const but=(id,str,sel=false)=>'<button data-action="'+id+'" class="'+(sel?'selected':'')+'">'+(sel?'▶ ':'　')+str+'</button>';
function render(){
 const phase=s.phase;if(phase!==prevPhase){menuChoice=0;prevPhase=phase}
 let out='',msg='';
 if(phase==='title'){out='<div class="panel"><h1>AVALANCHE!</h1><p>Snowboard away from the avalanche.</p><p>Dodge or jump over sticks, logs, rocks and icy debris.</p><p class="muted">D-pad: steer · ↑ brake · ↓ faster<br>A: jump · B: pause</p>'+but('start','Start',true)+'</div>';msg='Downhill escape · Three slopes'}
 else if(phase==='intro')msg='The slope begins to shake…';
 else if(phase==='between')msg='Safe bench! One more stretch.';
 else if(phase==='play')msg=s.flash>0?'Wipeout! Keep moving!':'Steer · A: jump · B: pause';
 else if(phase==='paused'){out='<div class="panel"><h1>PAUSED</h1>'+but('resume','Resume',menuChoice===0)+but('restart','Restart',menuChoice===1)+'</div>';msg='↑ ↓ Select · A confirm'}
 else if(phase==='result'){
  const w=s.result.won;
  out='<div class="panel"><h1>'+(w?'ESCAPED!':'WIPEOUT!')+'</h1><p>'+s.result.reason+'</p><p>Slopes: '+Math.min(3,Math.floor(s.result.progress/E.END))+'/3 · '+s.result.time.toFixed(1)+'s</p>'+but('restart','Try again',menuChoice===0)+but('title','Back to title',menuChoice===1)+'</div>';
  msg=w?'Blake made it!':'A: retry · D-pad: select';
 }
 if(out!==markup){markup=out;ui.innerHTML=out;for(const b of ui.querySelectorAll('[data-action]'))b.onclick=()=>select(b.dataset.action)}
 if(hint.textContent!==msg)hint.textContent=msg
}
function select(action){if(action==='title'){s.phase='title';s.y=0;s.section=1;s.x=80;s.hop=null;s.flash=0;s.held.clear()}else if(action==='start'||action==='restart')E.start(s);else if(action==='resume')E.pause(s);render()}
function act(k,on){
 if(on&&(s.phase==='paused'||s.phase==='result')){
  if(['up','down','left','right'].includes(k)){menuChoice=1-menuChoice;render();return}
  if(k==='a'){select(s.phase==='paused'?(menuChoice?'restart':'resume'):(menuChoice?'title':'restart'));return}
  if(k==='b'&&s.phase==='result'){select('title');return}
 }
 E.input(s,k,on);render();
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',x:'b',a:'a',b:'b',Enter:'a',Escape:'menu',m:'menu'};
window.addEventListener('keydown',e=>{let k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)act(k,true)}});
window.addEventListener('keyup',e=>{let k=keys[e.key];if(k){e.preventDefault();act(k,false)}});
function clear(){for(let k of new Set(held.values()))act(k,false);held.clear();s.held.clear();document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))}
window.addEventListener('blur',()=>{clear();if(['play','intro','between'].includes(s.phase))E.pause(s)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(['play','intro','between'].includes(s.phase))E.pause(s)}});
function press(id,k){if(held.has(id))return;let already=[...held.values()].includes(k);held.set(id,k);if(!already)act(k,true)}
function release(id){let k=held.get(id);held.delete(id);if(k&&![...held.values()].includes(k))act(k,false)}
const pad=document.querySelector('nav'),dirs=['up','down','left','right'],padKeys=[...pad.querySelectorAll('[data-key]')];
function slide(e,k){const id='p'+e.pointerId,old=held.get(id);if(old===k)return;if(old){padKeys.find(b=>b.dataset.key===old)?.classList.remove('on');release(id)}if(k){padKeys.find(b=>b.dataset.key===k)?.classList.add('on');press(id,k)}}
function direction(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);slide(e,direction(e))};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))slide(e,direction(e))};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>slide(e,null);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;if(dirs.includes(k))return;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');press('p'+e.pointerId,k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('on');release('p'+e.pointerId)}});
document.getElementById('menu').onclick=()=>{if(s.phase==='result')select('title');else{E.pause(s);render()}};
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;E.tick(s,dt);draw();render();requestAnimationFrame(frame)}
draw();render();requestAnimationFrame(frame);
})();
