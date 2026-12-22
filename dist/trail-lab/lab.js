'use strict';
globalThis.SundanceAudio?.scene('trail-lab');
const $=id=>document.getElementById(id),{profiles,make}=TrailLab,all=SUNDANCE_TRAIL_ROUTES_V35;
let selected='upper',frame=null,session=null,variant=null,ready=false,paused=false,seq=0,results={},held=new Set();
const moves=['ollie','nollie','nosepress','tailpress'];
function plot(){
 let cv=$('plot'),g=cv.getContext('2d');g.fillStyle='#f7fbfc';g.fillRect(0,0,160,76);g.strokeStyle='#d9e6ee';g.beginPath();g.moveTo(80,0);g.lineTo(80,76);g.stroke();
 for(const [v,ox,col] of [[false,0,'#73899e'],[true,80,'#3a8a62']]){
  const s=make(all,selected,v).segments[0];g.fillStyle=col;g.globalAlpha=.23;
  for(let y=0;y<75;y++){const world=y/74*s.length,c=TrailLab.interpolate(s.centerline,world),w=v?TrailLab.widthAt(profiles[selected],world,s.length):s.trailHalfWidth||39;g.fillRect(ox+c*.5-w*.45,y,w*.9,1)}
  g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=1.5;g.beginPath();s.centerline.forEach((p,i)=>{let x=ox+p.x*.5,y=p.y/s.length*74+1;if(i)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke();
 }
}
function select(k){if(!profiles[k])return;selected=k;for(const b of $('routes').children)b.setAttribute('aria-pressed',String(b.dataset.route===k));$('description').textContent=profiles[k].desc;plot();let r=results[k]||{};$('result').textContent=[r.current&&'Current: '+r.current,r.shaped&&'Revised: '+r.shaped].filter(Boolean).join(' · ')||(selected==='bishop'?'Comparison ends at bowl outlet, before Pipeline.':'Stand-alone practice. No save or wallet changes.')}
Object.keys(profiles).forEach(k=>{const b=document.createElement('button');b.dataset.route=k;b.textContent=profiles[k].label;b.onclick=()=>select(k);$('routes').appendChild(b)});
function post(m){if(frame&&ready)frame.contentWindow.postMessage({...m,runId:session},location.origin)}
function clearHeld(){held.clear();document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));post({type:'sundance-run-release'})}
function closeFrame(){clearHeld();frame?.remove();frame=null;ready=false;paused=false;$('pause').hidden=true}
function chooser(){closeFrame();$('choice').hidden=false;$('hint').textContent='Arrow pad to steer · A confirm · B land';select(selected)}
function launch(v){if(!['current','shaped'].includes(v))return;closeFrame();variant=v;session='trail-lab-'+(++seq)+'-'+Date.now();$('choice').hidden=true;frame=document.createElement('iframe');frame.title=v==='current'?'Current route comparison':'Revised route comparison';frame.src=v==='current'?'../downhill/index.html?v=99':'rider.html?v=106';$('screen').prepend(frame);$('hint').textContent='Loading '+profiles[selected].label+'…'}
function onMessage(e){if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||!e.data)return;const m=e.data;if(m.type==='sundance-run-ready'&&!ready){ready=true;post({type:'sundance-run-init',route:make(all,selected,variant==='shaped'),progress:{version:8,learned:moves,slots:moves,landings:{}},equipment:{helmet:true,goggles:true,jacket:true,blackpants:true,boots:true,bindings:true,board:true,gloves:true},health:5,sport:'snowboard',pipelineEnabled:false,rjEncounterEnabled:false});return}if(!ready||m.runId!==session)return;
 if(m.type==='sundance-run-hint')$('hint').textContent=m.text;
 if(m.type==='sundance-run-complete'){const r=m.result||{};results[selected]??={};results[selected][variant]=Math.round(r.score||0)+' pts';$('hint').textContent='A / B to exit · MENU to compare';}
 if(m.type==='sundance-run-exit'||m.type==='sundance:patrol-rescue')chooser();
}
window.addEventListener('message',onMessage);
function pause(){if(!frame)return;clearHeld();paused=!paused;$('pause').hidden=!paused;post({type:'sundance-run-pause',paused});if(paused)$('hint').textContent='Resume or compare another version'}
$('menu').onclick=pause;$('resume').onclick=pause;$('restart').onclick=()=>launch(variant);$('back').onclick=chooser;
document.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>launch(b.dataset.variant));
function key(k,down){if(!frame||paused){if(down&&paused&&k==='b')pause();else if(down&&!frame&&k==='a')launch('shaped');else if(down&&!frame&&['up','down','left','right'].includes(k)){let ks=Object.keys(profiles),n=ks.indexOf(selected);select(ks[(n+(['right','down'].includes(k)?1:-1)+ks.length)%ks.length])}return}if(down){if(held.has(k))return;held.add(k)}else held.delete(k);post({type:'sundance-run-key',key:k,down})}
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');key(k,true)};const end=e=>{b.classList.remove('on');key(k,false)};b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end});
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',Z:'a',x:'b',X:'b',Enter:'a', ' ':'a'};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(!e.repeat)pause();return}if(keys[e.key]){e.preventDefault();if(!e.repeat)key(keys[e.key],true)}});window.addEventListener('keyup',e=>{if(keys[e.key])key(keys[e.key],false)});window.addEventListener('blur',clearHeld);select(selected);
