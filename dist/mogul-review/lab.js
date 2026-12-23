'use strict';
globalThis.SundanceAudio?.scene('downhill');
const $=id=>document.getElementById(id),{profiles,make}=MogulReview,all=SUNDANCE_TRAIL_ROUTES_V35;
let selected='jamies',frame=null,session=null,variant='moguls',ready=false,paused=false,seq=0,results={},held=new Set();
const moves=['ollie','nollie','nosepress','tailpress'];
function select(k){if(!profiles[k])return;selected=k;for(const b of $('routes').children)b.setAttribute('aria-pressed',String(b.dataset.route===k));$('description').textContent=profiles[k].desc;$('result').textContent=results[k]||'Standalone practice. No save or wallet changes.'}
Object.keys(profiles).forEach(k=>{const b=document.createElement('button');b.dataset.route=k;b.textContent=profiles[k].label;b.onclick=()=>select(k);$('routes').appendChild(b)});
function post(m){if(frame&&ready)frame.contentWindow.postMessage({...m,runId:session},location.origin)}
function clearHeld(){held.clear();document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));post({type:'sundance-run-release'})}
function closeFrame(){clearHeld();frame?.remove();frame=null;ready=false;paused=false;$('pause').hidden=true}
function chooser(){closeFrame();$('choice').hidden=false;$('hint').textContent='Carve the troughs · Up brake';select(selected)}
function launch(v='moguls'){closeFrame();variant='moguls';session='mogul-review-'+(++seq)+'-'+Date.now();$('choice').hidden=true;frame=document.createElement('iframe');frame.title='Mogul run';frame.src='rider.html?v=1';$('screen').prepend(frame);$('hint').textContent='Loading '+profiles[selected].label+'…'}
function onMessage(e){if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||!e.data)return;const m=e.data;if(m.type==='sundance-run-ready'&&!ready){ready=true;post({type:'sundance-run-init',route:make(all,selected),progress:{version:8,learned:moves,slots:moves,landings:{}},equipment:{helmet:true,goggles:true,jacket:true,blackpants:true,boots:true,bindings:true,board:true,gloves:true},health:5,sport:'snowboard',pipelineEnabled:false,rjEncounterEnabled:false});return}if(!ready||m.runId!==session)return;
 if(m.type==='sundance-run-hint')$('hint').textContent=m.text;
 if(m.type==='sundance-run-complete'){const r=m.result||{};results[selected]='Last run: '+Math.round(r.score||0)+' points';$('hint').textContent='A / B to exit · MENU to retry';}
 if(m.type==='sundance-run-exit'||m.type==='sundance:patrol-rescue')chooser();
}
window.addEventListener('message',onMessage);
function pause(){if(!frame)return;clearHeld();paused=!paused;$('pause').hidden=!paused;post({type:'sundance-run-pause',paused});if(paused)$('hint').textContent='Resume or try another trail'}
$('menu').onclick=pause;$('resume').onclick=pause;$('restart').onclick=()=>launch(variant);$('back').onclick=chooser;
$('ride').onclick=()=>launch();
function key(k,down){if(!frame||paused){if(down&&paused&&k==='b')pause();else if(down&&!frame&&k==='a')launch();else if(down&&!frame&&['up','down','left','right'].includes(k)){let ks=Object.keys(profiles),n=ks.indexOf(selected);select(ks[(n+(['right','down'].includes(k)?1:-1)+ks.length)%ks.length])}return}if(down){if(held.has(k))return;held.add(k)}else held.delete(k);post({type:'sundance-run-key',key:k,down})}
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');key(k,true)};const end=e=>{b.classList.remove('on');key(k,false)};b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end});
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',Z:'a',x:'b',X:'b',Enter:'a', ' ':'a'};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(!e.repeat)pause();return}if(keys[e.key]){e.preventDefault();if(!e.repeat)key(keys[e.key],true)}});window.addEventListener('keyup',e=>{if(keys[e.key])key(keys[e.key],false)});window.addEventListener('blur',clearHeld);select(selected);
