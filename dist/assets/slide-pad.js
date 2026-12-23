/* Shared standalone console mouse/touch D-pad. Real release and cancellation
   are distinct so an Up-to-Right swipe doesn't trigger an accidental hop. */
(function(root){'use strict';
function installSlidePad(press,release,doc=root.document,win=root){
 const pad=doc.querySelector?.('nav');
 if(!pad||!pad.addEventListener||!pad.querySelectorAll||!pad.getBoundingClientRect||!pad.setPointerCapture)return false;
 const dirs=['up','down','left','right'],buttons=Array.from(pad.querySelectorAll('[data-key]')).filter(b=>dirs.includes(b.dataset.key));if(buttons.length!==4)return false;
 let owner=null,key=null,button=null;
 function direction(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)>r.width/2||Math.abs(y)>r.height/2||Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x/r.width)>Math.abs(y/r.height)?x<0?'left':'right':y<0?'up':'down'}
 function switchKey(next,cancel=true){if(next===key)return;if(key){button.classList.remove('on');release(owner,button,key,cancel)}key=next;button=next?buttons.find(b=>b.dataset.key===next):null;if(button){button.classList.add('on');press(owner,button,key)}}
 function done(e,cancel){if(owner===null||e.pointerId!==owner)return;switchKey(null,cancel);owner=null}
 pad.addEventListener('pointerdown',e=>{e.preventDefault();if(owner!==null)return;owner=e.pointerId;pad.setPointerCapture(owner);switchKey(direction(e))});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===owner)switchKey(direction(e))});
 pad.addEventListener('pointerup',e=>done(e,false));for(const event of ['pointercancel','lostpointercapture'])pad.addEventListener(event,e=>done(e,true));
 for(const event of ['blur','pagehide'])win.addEventListener(event,()=>{if(owner!==null)done({pointerId:owner},true)});
 return true;
}
const api={install:installSlidePad};if(typeof module!=='undefined')module.exports=api;else root.SundanceSlidePad=api;
})(typeof window!=='undefined'?window:globalThis);
