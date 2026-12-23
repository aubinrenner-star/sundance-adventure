(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
const paths={tom:'../assets/characters/standing/tom-standing.png',blake:'../assets/characters/Blake-Snowboard-Pose.png',pine:'../carve-runner/assets/pine-medium.png',log:'../carve-runner/assets/log.png',rock:'../carve-runner/assets/rock.png',stump:'../carve-runner/assets/snow-stump.png',drift:'../carve-runner/assets/drift.png'};
const assets=Object.fromEntries(Object.entries(paths).map(([k,p])=>{const i=new Image();i.src=p;return[k,i]}));
const choices=[{id:'first',title:'Who Picked This Run?!',desc:'Watch Tom, choose his gap. ← ↑ →'},{id:'tumble',title:'Tree Tumble',desc:'Side-scroll. A/↑ jump. Follow Tom.'},{id:'snowed',title:'Snowed In',desc:'Hold ← / → through moving tree gaps.'}];
let cursor=0,game=null,selected=null,phase='menu',paused=false,last=performance.now(),markup='',held=new Set(),keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'a',b:'b',Escape:'menu'};
function panel(html){if(markup===html)return;markup=html;$('ui').innerHTML=html;$('ui').hidden=!html;for(const b of $('ui').querySelectorAll('button'))b.onclick=()=>{const cmd=b.dataset.cmd;if(cmd==='pick')choose(Number(b.dataset.i));else if(cmd==='retry')start(selected);else if(cmd==='menu')menu();else if(cmd==='resume'){paused=false;held.clear();show()}}}
function menu(){game=null;selected=null;phase='menu';paused=false;held.clear();show()}
function choose(i){cursor=i;start(choices[i].id)}
function start(id){selected=id;game=TomTreeGames[id]({assets});phase='play';paused=false;held.clear();show()}
function show(){if(phase==='menu'){panel('<div class="panel"><h1>Tom Goes First</h1><p class="sub">Three quick tree-run ideas. Pick one.</p>'+choices.map((c,i)=>'<button data-cmd="pick" data-i="'+i+'" class="'+(cursor===i?'selected':'')+'">'+c.title+'<small>'+c.desc+'</small></button>').join('')+'</div>');$('hint').textContent='↑ ↓ Choose · A Try it';return}
 const s=game?.getState();if(paused){panel('<div class="panel"><h1>PAUSED</h1><button data-cmd="resume">Resume</button><button data-cmd="retry">Retry</button><button data-cmd="menu">Other prototypes</button></div>');$('hint').textContent='MENU or A: resume';return}
 if(s?.phase==='play'){panel('');$('hint').textContent=s.caption;return}
 if(s){panel('<div class="panel"><h1>'+(s.phase==='win'?'YOU MADE IT!':'TRY AGAIN')+'</h1><p>'+ (s.phase==='win'?'Tom: Told you it was fine.':'Tom: You good back there?')+'</p><p>Score: '+s.score+'</p><button data-cmd="retry">Ride again</button><button data-cmd="menu">Other prototypes</button></div>');$('hint').textContent='A Retry · B Other prototypes'}}
function input(k){if(held.has(k))return;held.add(k);
 if(k==='menu'){if(game?.getState().phase==='play'){paused=!paused;held.clear();show()}else menu();return}
 if(phase==='menu'){if(k==='up'||k==='down'){cursor=(cursor+(k==='up'?2:1))%3;show()}else if(k==='a')choose(cursor);return}
 if(paused){if(k==='a'){paused=false;held.clear();show()}else if(k==='b')menu();return}
 if(game.getState().phase!=='play'){if(k==='a')start(selected);if(k==='b')menu();return}
 game.press(k)}
function release(k){held.delete(k)}
SundanceSlidePad.install((id,b,key)=>input(key),(id,b,key)=>release(key));
for(const b of document.querySelectorAll('article [data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');input(k)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{b.classList.remove('on');release(k)})}
$('menu').onclick=()=>{input('menu');release('menu')};
window.addEventListener('keydown',e=>{let k=keys[e.key];if(k){e.preventDefault();if(!e.repeat)input(k)}});window.addEventListener('keyup',e=>{let k=keys[e.key];if(k){e.preventDefault();release(k)}});for(const k of ['blur','pagehide'])window.addEventListener(k,()=>held.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();if(game?.getState().phase==='play'){paused=true;show()}}});
function frame(t){let dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(game){if(!paused&&game.getState().phase==='play')game.update(dt,held);g.save();g.textAlign='left';g.textBaseline='alphabetic';g.imageSmoothingEnabled=false;game.draw(g);g.restore()}else{g.fillStyle='#dbe8ec';g.fillRect(0,0,160,144);for(let i=0;i<8;i++)if(assets.pine.complete&&assets.pine.naturalWidth)g.drawImage(assets.pine,i*23-5,65,22,30)}
 show();requestAnimationFrame(frame)}
show();requestAnimationFrame(frame);
})();
