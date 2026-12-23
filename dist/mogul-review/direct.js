'use strict';
// Top-level review: no iframe or parent-message handshake.
{
 const chosen=new URLSearchParams(location.search).get('trail')==='juniors'?'juniors':'jamies';
 const goBack=()=>location.replace('mogul-review/?v=195');
 const panel=document.getElementById('exitPanel');
 const oldSend=send;send=(type,payload)=>{if(type==='sundance-run-exit'||type==='sundance:patrol-rescue')goBack();else oldSend(type,payload)};
 const controls=new Map();
 const release=(id)=>{const p=controls.get(id);if(!p)return;controls.delete(id);p.button.classList.remove('on');if(![...controls.values()].some(x=>x.key===p.key))up(p.key)};
 const clearAll=()=>{for(const id of [...controls.keys()])release(id);held.clear();padKey=null};
 const slideInstalled=globalThis.SundanceSlidePad?.install((id,b,k)=>{controls.set(id,{button:b,key:k});down(k)},(id,b,k,cancel)=>{if(cancel&&k==='up'&&run)run.upHeldAt=null;release(id)});
 for(const button of document.querySelectorAll('[data-key]')){const key=button.dataset.key;if(slideInstalled&&['up','down','left','right'].includes(key))continue;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);controls.set(e.pointerId,{button,key});button.classList.add('on');down(key)});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>release(e.pointerId))}
 const toggle=()=>{clearAll();if(panel.hidden){pauseRun(true);panel.hidden=false}else{panel.hidden=true;pauseRun(false)}};
 document.getElementById('menu').onclick=toggle;document.getElementById('resume').onclick=toggle;document.getElementById('retry').onclick=()=>location.reload();document.getElementById('choose').onclick=goBack;
 window.addEventListener('blur',clearAll);
 window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();toggle()}});
 try{
 const moves=['ollie','nollie','nosepress','tailpress'];
 const ok=initialize({runId:'mogul-direct-'+chosen,route:MogulReview.make(SUNDANCE_TRAIL_ROUTES_V35,chosen),progress:{version:8,learned:moves,slots:moves,landings:{}},equipment:{helmet:true,goggles:true,jacket:true,blackpants:true,boots:true,bindings:true,board:true,gloves:true},health:5,sport:'snowboard',pipelineEnabled:false,rjEncounterEnabled:false});
 if(!ok)throw Error('Mogul initialization failed');
 }catch(error){console.error(error);panel.hidden=false;panel.querySelector('b').textContent='Could not open trail. Choose trail to retry.'}
}
