'use strict';
const $=id=>document.getElementById(id),profiles=MogulReview.profiles;
let selected='jamies';
function select(k){if(!profiles[k])return;selected=k;for(const b of $('routes').children)b.setAttribute('aria-pressed',String(b.dataset.route===k));$('description').textContent=profiles[k].desc}
Object.keys(profiles).forEach(k=>{const b=document.createElement('button');b.dataset.route=k;b.textContent=profiles[k].label;b.onclick=()=>select(k);$('routes').appendChild(b)});
function launch(){location.href='play.html?trail='+encodeURIComponent(selected)+'&v=195'}
$('ride').onclick=launch;
function key(k){if(k==='a')launch();else if(['left','right','up','down'].includes(k))select(selected==='jamies'?'juniors':'jamies')}
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('click',()=>key(b.dataset.key))});
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',z:'a',Z:'a',Enter:'a',' ':'a'};
window.addEventListener('keydown',e=>{if(keys[e.key]&&!e.repeat){e.preventDefault();key(keys[e.key])}});select('jamies');
