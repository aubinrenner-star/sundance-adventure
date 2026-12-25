'use strict';
globalThis.SundanceAudio?.scene('deli');
const E=DeliLab,$=id=>document.getElementById(id),g=$('screen').getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const art={};for(const [id,path] of Object.entries({room:'assets/deli-interior.png',staff:'../assets/world/cafeStaff.png',blake:'../assets/characters/Blake-Standing.png'})){let i=new Image();i.src=path;art[id]=i}
const gear=globalThis.ArcadeOutfit?.get()||{jacket:true,pants:true,gloves:true,boots:true};
let state=E.create(),dirty=true,held=new Map(),pointers=new Map(),last=performance.now(),walkedAt=last;
const iconFile={cookie:'../assets/items/cookie.png',sucker:'../assets/items/deli_sucker.png',sandwich:'../assets/items/deli_sandwich.png',coffee:'../assets/items/deli_coffee.png',pastry:'../assets/items/deli_pastry.png'};
const coin='<img class="coin" src="../assets/items/coin.png" alt="">';
function row(name,i,price='',img=''){return '<div class="row '+(state.cursor===i?'current':'')+'"><span class="which"><span class="cursor">'+(state.cursor===i?'▶':'')+'</span>'+(img?'<img src="'+img+'" alt="">':'')+name+'</span><span class="price">'+price+'</span></div>'}
function panel(){if(!dirty)return;dirty=false;const o=$('overlay'),p=state.phase;o.hidden=p==='room';if(o.hidden){$('hint').textContent=E.DIR[state.facing]&&state.y<111?'A · Counter  •  D-pad Walk':'D-pad Walk · MENU';return}
 let h='';
 if(p==='browse')h='<h1>DELI MENU <span>'+coin+state.coins+'</span></h1>'+E.ITEMS.map((it,i)=>row(it.name,i,it.price+' c',iconFile[it.id])).join('')+row('Leave',E.ITEMS.length)+'<p class="secondary">A Select · B Back</p>';
 else if(p==='detail'){const it=E.ITEMS[state.selected];h='<h1>'+it.name+' <span>'+coin+state.coins+'</span></h1><p>'+it.desc+'</p>'+row('Buy',0,it.price+' c',iconFile[it.id])+row('Cancel',1)+'<p class="secondary">A Confirm · B Back</p>'}
 else if(p==='result')h='<h1>DELI <span>'+coin+state.coins+'</span></h1><p>'+state.message+'</p><p class="secondary">A Continue</p>';
 else if(p==='pause')h='<h1>PREVIEW MENU</h1>'+['Resume','Bag','Restart preview','Leave Deli'].map((x,i)=>row(x,i)).join('')+'<p class="secondary">A Confirm · B Back</p>';
 else if(p==='bag')h='<h1>PREVIEW BAG</h1>'+(Object.keys(state.bag).length?E.ITEMS.filter(it=>state.bag[it.id]).map(it=>'<div class="row"><span class="which"><img src="'+iconFile[it.id]+'" alt="">'+it.name+'</span><span>x'+state.bag[it.id]+'</span></div>').join(''):'<p>Nothing in the Bag.</p>')+'<p class="secondary">B Back</p>';
 else if(p==='lobby')h='<h1>DELI PREVIEW</h1><p>Prototype only. Main game and save untouched.</p>'+row('Enter Deli',0)+row('Restart preview',1)+'<p class="secondary">A Confirm</p>';
 o.innerHTML='<div class="panel">'+h+'</div>';$('hint').textContent='Preview wallet · No main-game purchases';
}
function draw(){g.fillStyle='#b28c64';g.fillRect(0,0,256,192);
 let im=art.room;if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,256,192);
 // Approved room plate remains immutable: staff is drawn separately, then
 // the original case/register area is drawn over their lower torso.
 const staff=art.staff;if(staff.complete&&staff.naturalWidth){g.drawImage(staff,0,0,347,470,101,25,19,26);if(im.complete&&im.naturalWidth)g.drawImage(im,84,46,48,15,84,46,48,15)}
 if(state.phase!=='lobby'){
  const d={up:'n',down:'s',left:'w',right:'e'}[state.facing]||'s';const gait=performance.now()-walkedAt<160?(Math.floor(state.walk/3)%2?'step-b':'step-a'):'idle';
  let blake=false;if(typeof SundanceSprites!=='undefined')blake=SundanceSprites.blake(g,d+'-'+gait,gear,state.x,state.y,32);
  if(!blake&&art.blake.complete&&art.blake.naturalWidth){let b=art.blake;g.drawImage(b,19,3,26,54,state.x-7,state.y-27,14,27)}
 }
 panel()
}
function act(k){const before=state.phase;const prev=state.walk;E.control(state,k);if(state.walk!==prev)walkedAt=performance.now();if(before!==state.phase)held.clear();dirty=true;panel()}
function down(k){if(held.has(k))return;if(E.DIR[k])for(const other of [...held.keys()])if(E.DIR[other]&&other!==k)held.delete(other);const room=state.phase==='room';act(k);if(room&&state.phase==='room'&&E.DIR[k])held.set(k,performance.now()+140)}
function up(k){held.delete(k)}
function releasePointer(id){const p=pointers.get(id);if(!p)return;pointers.delete(id);p.b.classList.remove('on');if(![...pointers.values()].some(q=>q.k===p.k))up(p.k)}
const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{for(const [other,p] of [...pointers])if(E.DIR[p.k]&&p.k!==k)releasePointer(other);pointers.set(id,{b,k});down(k)},id=>releasePointer(id));
for(const b of document.querySelectorAll('[data-key]')){if(slideInstalled&&['up','down','left','right'].includes(b.dataset.key))continue;const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();releasePointer(e.pointerId);if(E.DIR[k])for(const [id,p] of [...pointers])if(E.DIR[p.k]&&p.k!==k)releasePointer(id);b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{b,k});b.classList.add('on');down(k)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>releasePointer(e.pointerId))}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',b:'b',x:'b',Enter:'a',Escape:'b',m:'menu'};
window.addEventListener('keydown',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)down(k)}});window.addEventListener('keyup',e=>{let k=keys[e.key]||keys[e.key.toLowerCase()];if(k)up(k)});
window.addEventListener('pointerup',e=>releasePointer(e.pointerId));window.addEventListener('pointercancel',e=>releasePointer(e.pointerId));window.addEventListener('blur',()=>{for(let id of [...pointers.keys()])releasePointer(id);held.clear()});
$('menu').onclick=()=>act('menu');
function frame(t){last=t;for(const [k,n] of [...held])if(t>=n){act(k);if(state.phase==='room'&&held.has(k))held.set(k,t+65)}draw();requestAnimationFrame(frame)}
draw();requestAnimationFrame(frame);
