/* Shared standalone console mouse/touch D-pad. Real release and cancellation
   are distinct so an Up-to-Right swipe doesn't trigger an accidental hop. */
(function(root){'use strict';
function installSlidePad(press,release,doc=root.document,win=root,options={}){
 const pad=doc.querySelector?.('nav');
 if(!pad||!pad.addEventListener||!pad.querySelectorAll||!pad.getBoundingClientRect||!pad.setPointerCapture)return false;
 const dirs=['up','down','left','right'],buttons=Array.from(pad.querySelectorAll('[data-key]')).filter(b=>dirs.includes(b.dataset.key));if(buttons.length!==4)return false;
 let owner=null,key=null,button=null;
 function direction(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const padding=Math.max(0,Math.min(.12,Number(options.paddingFraction)||0)),dead=Number.isFinite(options.deadZoneFraction)?Math.max(.05,Math.min(.25,options.deadZoneFraction)):1/7;if(Math.abs(x)>r.width*(.5+padding)||Math.abs(y)>r.height*(.5+padding)||options.clipLowerRight&&x>r.width*.20&&y>r.height*.38||Math.abs(x)<r.width*dead&&Math.abs(y)<r.height*dead)return null;return Math.abs(x/r.width)>Math.abs(y/r.height)?x<0?'left':'right':y<0?'up':'down'}
 function switchKey(next,cancel=true){if(next===key)return;if(key){button.classList.remove('on');release(owner,button,key,cancel)}key=next;button=next?buttons.find(b=>b.dataset.key===next):null;if(button){button.classList.add('on');press(owner,button,key)}}
 function done(e,cancel){if(owner===null||e.pointerId!==owner)return;switchKey(null,cancel);owner=null}
 const nativeTouch=typeof doc.addEventListener==='function'&&('ontouchstart' in win||typeof win.TouchEvent==='function');
 pad.addEventListener('pointerdown',e=>{if(nativeTouch&&e.pointerType==='touch')return;e.preventDefault();if(owner!==null)return;owner=e.pointerId;pad.setPointerCapture(owner);switchKey(direction(e))});
 if(nativeTouch){
  const touchId=t=>'touch:'+t.identifier,from=(e)=>Array.from(e.changedTouches||[]).find(t=>touchId(t)===owner);
  pad.addEventListener('touchstart',e=>{e.preventDefault();if(owner!==null)return;const t=e.changedTouches?.[0];if(!t)return;owner=touchId(t);switchKey(direction(t))},{passive:false});
  doc.addEventListener('touchmove',e=>{const t=from(e);if(!t)return;e.preventDefault();switchKey(direction(t))},{passive:false});
  doc.addEventListener('touchend',e=>{const t=from(e);if(!t)return;e.preventDefault();done({pointerId:touchId(t)},false)},{passive:false});
  doc.addEventListener('touchcancel',e=>{const t=from(e);if(!t)return;e.preventDefault();done({pointerId:touchId(t)},true)},{passive:false});
 }
 pad.addEventListener('pointermove',e=>{if(e.pointerId===owner)switchKey(direction(e))});
 pad.addEventListener('pointerup',e=>done(e,false));for(const event of ['pointercancel','lostpointercapture'])pad.addEventListener(event,e=>done(e,true));
 const interrupt=()=>{if(owner!==null)done({pointerId:owner},true)};
 for(const event of ['blur','pagehide'])win.addEventListener(event,interrupt);
 win.addEventListener('pageshow',e=>{if(e.persisted)interrupt()});
 doc.addEventListener?.('visibilitychange',()=>{if(doc.hidden)interrupt()});
 return true;
}
const api={install:installSlidePad};if(typeof module!=='undefined')module.exports=api;else root.SundanceSlidePad=api;
})(typeof window!=='undefined'?window:globalThis);
