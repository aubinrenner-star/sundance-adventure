'use strict';
const activeSources=new Map();
function sendKey(key,down,cancel=false){if(babySession?.ready)babySend({type:'sundance-baby-key',key,down,cancel})}
function down(src,k){if(activeSources.has(src))return;const already=[...activeSources.values()].includes(k);activeSources.set(src,k);if(!already)sendKey(k,true);document.querySelector('[data-key="'+k+'"]')?.classList.add('on')}
function up(src,cancel=false){const k=activeSources.get(src);if(k===undefined)return;activeSources.delete(src);if([...activeSources.values()].includes(k))return;sendKey(k,false,cancel);document.querySelector('[data-key="'+k+'"]')?.classList.remove('on')}
const controlTouches=new Map(),useNativeTouch='ontouchstart' in window||typeof window.TouchEvent==='function',nav=document.querySelector('nav'),menu=document.getElementById('menuBtn');
function releaseAll(){for(const src of [...activeSources.keys()])up(src,true);controlTouches.clear();mouseControls.clear()}
function cancelControlEvent(e){if(e.cancelable!==false)e.preventDefault?.()}
function navKey(t){const b=nav.getBoundingClientRect(),dx=t.clientX-b.left-b.width/2,dy=t.clientY-b.top-b.height/2;if(Math.abs(dx)<b.width/7&&Math.abs(dy)<b.height/7)return null;return Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'}
function controlFor(target){if(!target)return null;if(target===nav||nav?.contains?.(target)||target.closest?.('nav')===nav)return{nav:true};const b=target.closest?.('[data-key]');if(b)return{key:b.dataset.key};if(target===menu||menu?.contains?.(target))return{menu:true};return null}
function change(src,t,c){const k=c.nav?navKey(t):c.key;if(k===activeSources.get(src))return;up(src,true);if(k)down(src,k)}
const mouseControls=new Map();
for(const b of document.querySelectorAll('[data-key]')){
 b.addEventListener('pointerdown',e=>{if(!babySession||useNativeTouch&&e.pointerType==='touch')return;cancelControlEvent(e);b.setPointerCapture?.(e.pointerId);const c=controlFor(b)||{key:b.dataset.key};mouseControls.set(e.pointerId,c);change('pointer:'+e.pointerId,e,c)});
 b.addEventListener('pointermove',e=>{const c=mouseControls.get(e.pointerId);if(!c)return;cancelControlEvent(e);change('pointer:'+e.pointerId,e,c)});
 const end=(e,cancel)=>{if(!mouseControls.has(e.pointerId))return;mouseControls.delete(e.pointerId);cancelControlEvent(e);up('pointer:'+e.pointerId,cancel)};
 b.addEventListener('pointerup',e=>end(e,false));b.addEventListener('pointercancel',e=>end(e,true));b.addEventListener('lostpointercapture',e=>end(e,true));
}
if(useNativeTouch){
 const opts={passive:false,capture:true};
 document.addEventListener('touchstart',e=>{if(!babySession)return;let owned=controlTouches.size>0;for(const t of Array.from(e.changedTouches||[])){const c=controlFor(t.target||e.target);if(!c)continue;owned=true;if(c.menu){releaseAll();sendKey('menu',true);sendKey('menu',false);controlTouches.set(t.identifier,c);continue}controlTouches.set(t.identifier,c);change('touch:'+t.identifier,t,c)}if(owned)cancelControlEvent(e)},opts);
 document.addEventListener('touchmove',e=>{if(!controlTouches.size)return;cancelControlEvent(e);for(const t of Array.from(e.changedTouches||[])){const c=controlTouches.get(t.identifier);if(c&&!c.menu)change('touch:'+t.identifier,t,c)}},opts);
 const end=(e,cancel)=>{if(!controlTouches.size)return;cancelControlEvent(e);for(const t of Array.from(e.changedTouches||[])){if(!controlTouches.has(t.identifier))continue;controlTouches.delete(t.identifier);up('touch:'+t.identifier,cancel)}};
 document.addEventListener('touchend',e=>end(e,false),opts);document.addEventListener('touchcancel',e=>end(e,true),opts);
 for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>{if(babySession&&(controlTouches.size||controlFor(e.target)))cancelControlEvent(e)},opts)
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',z:'a',Enter:'a',b:'b',x:'b',Escape:'b',m:'menu'};
window.addEventListener('keydown',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k&&babySession){e.preventDefault();if(!e.repeat)down('key:'+e.code,k)}});
window.addEventListener('keyup',e=>{if(activeSources.has('key:'+e.code)){e.preventDefault();up('key:'+e.code)}});
window.addEventListener('blur',releaseAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
document.getElementById('menuBtn').onclick=()=>{releaseAll();sendKey('menu',true);sendKey('menu',false)};
document.getElementById('restartBtn').onclick=()=>{releaseAll();if(babySession){finishBabyPark('leave')}else reviewHome()};
window.addEventListener('message',e=>{if(babySession&&e.source===babySession.frame.contentWindow&&e.origin===location.origin)render()});
function reviewHome(){
 releaseAll();window.SundanceAudio?.stopAll();clear();screen='review';overlay.hidden=false;hint.textContent='Choose your review.';
 const title=document.createElement('h1');title.textContent='BABY PARK';overlay.append(title);
 const intro=document.createElement('p');intro.textContent='Beginner terrain for new snowboarders practicing their bunny hops.';overlay.append(intro);
 const b=babyProgress();
 function button(label,action){const bt=document.createElement('button');bt.textContent=label;bt.onclick=action;overlay.append(bt)}
 button('Start whole lesson →',()=>{resetFixture(false);startBabyPark(null,true,reviewHome)});
 if(b.accepted&&!b.done&&b.clean.length)button('Continue '+b.clean.length+'/2 lesson →',()=>startBabyPark(null,true,reviewHome));
 if(b.done&&!b.moonDone)button('Try optional Full Moon →',()=>{const p=babyProgress();babySave({...p,moonAccepted:true});startBabyPark(null,'moon',reviewHome)});
 if(b.done)button('Practice learned tricks →',()=>startBabyPark(null,false,reviewHome));
 button('Review checkpoint: Full Moon only →',()=>{resetFixture(true);startBabyPark(null,'moon',reviewHome)});
 const note=document.createElement('p');note.className='sub';note.textContent='The checkpoint is a review fixture that starts after the two previous tricks; normal play teaches you in order. Both paths use the real trick picker, timing, health and landing rules. Existing park music and sound effects are included.';overlay.append(note);render()
}
reviewHome()
