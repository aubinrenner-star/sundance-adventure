(()=>{'use strict';const $=id=>document.getElementById(id),g=$('race').getContext('2d'),ui=$('ui'),hint=$('hint');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
const stages=[-1,1,1,-1,1,-1,-1,1,-1,1,1,-1].map((side,i)=>({side,y:66+i*47,hit:false,passed:false}));const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const images={};for(const n of ['blake','kelsie','pine-small']){const im=new Image();im.src='assets/'+n+'.png';images[n]=im}
const held=new Set(),active=new Map();let phase='intro',choice=0,s,last=performance.now(),markup='';
function reset(){s={x:80,y:0,v:28,edge:0,score:0,kelsie:0,combo:0,best:0,hits:0,t:0,targets:stages.map(x=>({...x})),flakes:[],trace:[],notice:'',noticeUntil:0,won:false};phase='play';choice=0;held.clear()}
function tick(dt){if(phase!=='play')return;dt=Math.min(.06,dt);s.t+=dt;let side=(held.has('right')?1:0)-(held.has('left')?1:0);s.edge+=clamp(side-s.edge,-4*dt,4*dt);s.v=clamp(s.v+(held.has('b')?-22:held.has('up')?15:3)*dt,14,41);s.y+=s.v*dt;
 // Carve the board angle while keeping the loose-foot rider within the practice lane.
 s.x=clamp(s.x+(s.edge*25-(s.x-80)*.48)*dt,35,125);
 let power=Math.abs(s.edge)*(held.has('a')?1:.76);if(power>.38&&Math.random()<dt*100){for(let i=0;i<3;i++){s.flakes.push({x:s.x,y:s.y,dx:Math.sign(s.edge)*(30+Math.random()*45)*power,dy:-12+Math.random()*24,age:0,limit:.5})}}
 for(let f of s.flakes){f.x+=f.dx*dt;f.y+=f.dy*dt;f.age+=dt} s.flakes=s.flakes.filter(f=>f.age<f.limit);
 if(!s.trace.length||s.y-s.trace.at(-1).y>1)s.trace.push({x:s.x,y:s.y});if(s.trace.length>180)s.trace.shift();
 for(let i=0;i<s.targets.length;i++){let q=s.targets[i],dist=q.y-s.y;if(!q.passed&&dist<12&&dist>-12&&!q.hit&&side===q.side&&power>.48){q.hit=true;s.hits++;s.combo++;s.best=Math.max(s.best,s.combo);s.score+=100+Math.min(4,s.combo-1)*25;notice('SPRAY! x'+s.combo)}if(!q.passed&&dist<-12){q.passed=true;if(!q.hit){s.combo=0;notice('Missed spray')}s.kelsie+=i%4===2?65:110}}
 if(s.y>stages.at(-1).y+55){s.won=s.score>s.kelsie;phase='result';choice=0;held.clear()}
}
function notice(t){s.notice=t;s.noticeUntil=s.t+.85}
function rect(col,x,y,w,h){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function text(t,x,y,col='#233749'){g.fillStyle=col;g.font='11px MonogramExtended,monospace';g.fillText(t,Math.round(x),Math.round(y))}
function arrow(dir,x,y,col='#315d71'){rect(col,x-5,y-1,10,2);for(let i=0;i<4;i++)rect(col,x+dir*(5-i),y-i,1,i*2+1)}
function sprite(n,x,y,size,a=0){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);let im=images[n];if(im?.complete&&im.naturalWidth)g.drawImage(im,-size/2,-size/2,size,size);else rect('#b34c46',-3,-5,6,10);g.restore()}
function draw(){rect('#edf5f7',0,0,160,144);let cam=s?Math.max(0,s.y-75):0;
 for(let j=Math.floor(cam/18)*18;j<cam+155;j+=18){rect('#dce9ed',15+(j*7)%130,j-cam,3,1);sprite('pine-small',7,j-cam,12);sprite('pine-small',153,j-cam+6,12)}
 if(!s){sprite('kelsie',121,112,30);sprite('blake',39,115,30);return}
 rect('#d5e5eb',10,20,2,124);rect('#d5e5eb',148,20,2,124);
 for(let q of s.targets){let y=q.y-cam;if(y<18||y>151)continue;let x=q.side<0?12:125;rect(q.hit?'#afcfb1':q.passed?'#c5d0d4':'#a0c9dc',x,y-10,23,20);rect(q.hit?'#46805c':'#527b91',x,y-10,23,2);if(!q.passed&&!q.hit){arrow(q.side,x+11,y);text('SPRAY',x+1,y+8)}else if(q.hit){text('OK!',x+5,y+4,'#315f49')}}
 for(let i=1;i<s.trace.length;i++){let p=s.trace[i-1],q=s.trace[i];g.strokeStyle='#8cabbc';g.lineWidth=1;g.beginPath();g.moveTo(p.x,p.y-cam);g.lineTo(q.x,q.y-cam);g.stroke()}
 for(let f of s.flakes){rect(f.age>.25?'#c2dbe6':'#a8cbdc',f.x,f.y-cam,3,2);rect('#ffffff',f.x+1,f.y-cam-1,2,2)}
 // Coach/rival stays visible in her own lane without colliding with Blake.
 let kx=80+Math.sin(s.t*1.5)*29;sprite('kelsie',kx,clamp(s.y-cam-29,26,104),23,Math.cos(s.t*1.5)*.45);text('K',kx+10,clamp(s.y-cam-34,23,100),'#437187');
 sprite('blake',s.x,s.y-cam,28,s.edge*.57);
 let next=s.targets.find(q=>!q.hit&&!q.passed);if(next){let d=next.y-s.y;if(d<48){rect('#fff9e3',48,105,64,18);text(next.side<0?'CARVE LEFT':'CARVE RIGHT',52,112);arrow(next.side,80,118);if(d<15&&d>-12)rect('#7db6a1',49,121,62,2)}}
 rect('#24394c',0,0,160,20);text('BLAKE '+s.score,5,8,'#fff8df');text('KELSIE '+s.kelsie,96,8,'#fff8df');text('Sprays '+s.hits+'/12  Combo x'+s.combo,5,17,'#fff8df');
 if(s.noticeUntil>s.t){rect('#fff7da',50,23,60,11);text(s.notice,54,31)}
}
const btn=(n,i)=>'<button class="'+(choice===i?'selected':'')+'" data-choice="'+i+'">'+(choice===i?'▶ ':'　')+n+'</button>';
function render(){let m='',h='';if(phase==='intro'){m='<div class="race-panel"><h1>SNOW SPRAY SHOWDOWN</h1><p>Beat Kelsie on Maverick! Carve toward the marked snow banks. Link sprays for combos.</p><p>Left/right carve. A adds front-foot pressure. B brakes.</p>'+btn('Start',0)+'</div>';h='D-pad · A choose'}else if(phase==='pause'){m='<div class="race-panel"><h1>PAUSED</h1>'+['Resume','Retry','Leave'].map(btn).join('')+'</div>';h='D-pad select · A confirm'}else if(phase==='result'){m='<div class="race-panel"><h1>'+(s.won?'YOU BEAT KELSIE!':'KELSIE WINS')+'</h1><p>Blake '+s.score+' · Kelsie '+s.kelsie+'</p><p>Sprays '+s.hits+'/12 · Best combo '+s.best+'</p>'+btn('Retry',0)+btn('Leave',1)+'</div>';h='D-pad select · A confirm'}else h='Carve to arrow · A left foot · B brake';if(m!==markup){ui.innerHTML=m;markup=m;ui.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{choice=+b.dataset.choice;press('a');release('a')})}hint.textContent=h}
function press(k){if(held.has(k))return;held.add(k);if(phase==='play'){if(k==='menu'){phase='pause';choice=0;held.clear()}render();return}if(k==='up'||k==='down'){let n=phase==='intro'?1:phase==='pause'?3:2;choice=(choice+(k==='up'?-1:1)+n)%n}if(k==='a'){if(phase==='intro')reset();else if(phase==='pause'){if(choice===0){phase='play';held.clear()}else if(choice===1)reset();else{phase='intro';s=undefined;choice=0}}else if(phase==='result'){if(choice===0)reset();else{phase='intro';s=undefined;choice=0}}}if(k==='b'){if(phase==='pause'){phase='play';held.clear()}else if(phase==='result'){phase='intro';s=undefined;choice=0}}render()}
function release(k){held.delete(k)}
const pad=document.querySelector('nav'),buttons=[...pad.querySelectorAll('[data-key]')];
function change(id,k){let old=active.get(id);if(old===k)return;if(old){active.delete(id);if(![...active.values()].includes(old))release(old);buttons.find(b=>b.dataset.key===old)?.classList.remove('on')}if(k){active.set(id,k);buttons.find(b=>b.dataset.key===k)?.classList.add('on');press(k)}}
function pick(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);change('p'+e.pointerId,pick(e))};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))change('p'+e.pointerId,pick(e))};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>change('p'+e.pointerId,null);
for(const b of document.querySelectorAll('article [data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');change('p'+e.pointerId,b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('on');change('p'+e.pointerId,null)}}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',z:'a',x:'b',Escape:'menu',m:'menu'};window.addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)change('k'+e.key,keys[e.key])}});window.addEventListener('keyup',e=>change('k'+e.key,null));window.addEventListener('blur',()=>{active.clear();held.clear();if(phase==='play'){phase='pause';choice=0;render()}});$('menu').onclick=()=>{press('menu');release('menu')};
if(typeof globalThis.__SPRAY_TEST__!=='undefined')globalThis.__SPRAY_TEST__={tick,press,release,reset,get:()=>({phase,choice,s,held})};
function loop(t){tick((t-last)/1000);last=t;draw();render();requestAnimationFrame(loop)}draw();render();requestAnimationFrame(loop);
})();
