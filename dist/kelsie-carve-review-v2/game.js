(()=>{'use strict';
const $=id=>document.getElementById(id),c=$('race'),g=c.getContext('2d'),ui=$('ui'),hint=$('hint');
const modes=[
 {name:'Carve Art',intro:'Link 6 smooth S-turns. Hold left/right to rotate your board. A = left front foot, B = brake. Stop in the green zone.',hint:'Turn board · A left foot · B brake'},
 {name:'Edge Balance',intro:'Regular stance: left foot strapped in, right foot loose. Follow LEFT for heel, RIGHT for toe. Hold A to press your front (left) foot.',hint:'Follow arrows · A = left foot'},
 {name:'Precision Stops',intro:'Kelsie wants 3 controlled stops. Up to accelerate, B to brake. Steer to the green bays and stop inside each.',hint:'Up accelerate · B brake · L/R steer'}
];
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));let s,choice=0,mode=0,phase='select',last=performance.now(),markup='';
const held=new Set(),images={};for(const n of ['blake','kelsie','pine-small']){let im=new Image();im.src='assets/'+n+'.png';images[n]=im}
g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
function reset(){s={x:80,y:0,v:mode===2?14:21,angle:0,edge:0,turns:0,lastEdge:0,lastTurn:-100,drag:0,trace:[],score:0,t:0,bay:0,started:true,good:0,possible:0,chain:0,best:0,lastSection:-1,notice:'',noticeUntil:0,miss:0,won:false};held.clear();phase='play';choice=0}
function result(won,msg){s.won=won;s.result=msg;phase='result';choice=0;held.clear()}
const down=k=>held.has(k);
function tick(dt){if(phase!=='play')return;dt=Math.min(dt,.06);s.t+=dt;const steer=(down('right')?1:0)-(down('left')?1:0);
 if(mode===0){s.angle=clamp(s.angle+steer*dt*2.5,-1.03,1.03);if(!steer)s.angle*=Math.pow(.87,dt*8);
  let front=down('a');s.v=clamp(s.v+((down('b')?-31:down('up')?17:9)-(front?0:Math.abs(s.angle)*7))*dt,0,45);
  s.x+=Math.sin(s.angle)*s.v*dt*.72;s.y+=Math.cos(s.angle)*s.v*dt;
  if(!front&&Math.abs(s.angle)>.42)s.drag+=dt;
  let edge=s.angle>.54?1:s.angle<-.54?-1:0;
  if(edge&&edge!==s.lastEdge&&s.y-s.lastTurn>19&&front){s.turns++;s.lastEdge=edge;s.lastTurn=s.y;s.score+=100;notice('Clean carve!')}
  if(s.x<15||s.x>145){s.x=clamp(s.x,15,145);s.v*=.7;s.drag+=dt*3}
  if(s.v<1&&s.y>=215&&s.y<=267){result(s.turns>=6,'Linked '+s.turns+'/6 turns · drag '+Math.round(s.drag*10)/10+'s');return}
  if(s.y>275||s.t>55){result(false,'Missed stopping zone · '+s.turns+'/6 turns');return}
 }else if(mode===1){
  const section=Math.floor(s.y/37), target=(section%2===0?-1:1);
  if(section!==s.lastSection){if(s.lastSection>=0){if(s.good/Math.max(.01,s.possible)>.58){s.chain++;s.best=Math.max(s.chain,s.best);s.score+=100;notice('Clean transition')}else{s.chain=0;s.miss++;notice('Missed turn')}}s.good=0;s.possible=0;s.lastSection=section}
  s.edge+=clamp(steer-s.edge,-dt*2.4,dt*2.4);
  let timing=Math.min(1,(s.y%37)/7);
  let correct=target*s.edge>.55&&down('a');
  if(timing===1){s.possible+=dt;if(correct)s.good+=dt;else s.drag+=dt}
  s.v=clamp(s.v+(correct?4:-5)*dt,12,35);s.y+=s.v*dt;s.x=80+s.edge*28;
  if(s.y>=37*8){if(s.good/Math.max(.01,s.possible)>.58){s.chain++;s.best=Math.max(s.chain,s.best);s.score+=100}else{s.chain=0;s.miss++}result(s.score>=600&&s.best>=3,'Clean edges '+Math.round(s.score/100)+'/8 · best chain '+s.best);return}
 }else{
  let bays=[{x:46,y:98},{x:112,y:214},{x:54,y:330}],b=bays[s.bay];
  s.v=clamp(s.v+(down('b')?-42:down('up')?24:0)*dt,0,42);
  s.angle+=(steer-s.angle)*Math.min(1,dt*5);s.x=clamp(s.x+s.angle*s.v*.85*dt,13,147);
  s.y+=s.v*dt;
  if(s.v<=.8&&Math.abs(s.x-b.x)<18&&Math.abs(s.y-b.y)<13){s.bay++;s.score+=100;notice('Nice stop!');if(s.bay===3){result(true,'3 controlled stops · '+Math.round(s.t)+'s');return}}
  else if(s.y>b.y+17){result(false,'Missed bay '+(s.bay+1)+' · '+s.bay+'/3 stopped');return}
  if(s.t>65){result(false,'Time up · '+s.bay+'/3 stopped');return}
 }
 if(!s.trace.length||Math.abs(s.trace.at(-1).y-s.y)>.8)s.trace.push({x:s.x,y:s.y,front:down('a')});if(s.trace.length>500)s.trace.shift()
}
function notice(t){s.notice=t;s.noticeUntil=s.t+1.1}
function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function arrow(dir,x,y,col='#223647'){rect(col,x-4,y-1,8,2);for(let i=0;i<4;i++)rect(col,x+dir*(4-i),y-i,1,2*i+1)}
function text(t,x,y,col='#223647'){g.font='11px MonogramExtended,monospace';g.fillStyle=col;g.fillText(t,Math.round(x),Math.round(y))}
function sprite(n,x,y,size=23,a=0){let im=images[n];g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);if(im?.complete&&im.naturalWidth)g.drawImage(im,-size/2,-size/2,size,size);else rect('#a53d35',-4,-6,8,12);g.restore()}
function draw(){rect('#edf5f7',0,0,160,144);let cam=s?Math.max(0,s.y-63):0;for(let j=Math.floor(cam/14)*14;j<cam+150;j+=14){rect('#dce9ed',15+(j*7)%130,j-cam,3,1);sprite('pine-small',7,j-cam,12);sprite('pine-small',153,j-cam+6,12)}
 if(phase==='select'||phase==='intro'){sprite('kelsie',125,111,31);sprite('blake',39,111,31);return}
 if(mode===0){rect('#a8d4a9',12,215-cam,136,52);rect('#608f7b',12,215-cam,136,2);text('STOP ZONE',51,226-cam);for(let i=1;i<6;i++)rect('#d7e7df',15,215+i*8-cam,130,1)}
 if(mode===1){for(let j=Math.floor(cam/37);j<Math.floor((cam+145)/37)+1;j++){let l=j%2===0;rect('#cadfe8',l?16:82,j*37-cam,62,37);rect('#81a8b9',l?16:82,j*37-cam,62,2);text(l?'HEEL: LEFT':'TOE: RIGHT',l?20:87,j*37+10-cam);arrow(l?-1:1,l?45:111,j*37+19-cam)}rect('#738c98',79,20,1,122)}
 if(mode===2){for(const [i,b] of [{x:46,y:98},{x:112,y:214},{x:54,y:330}].entries()){rect(i<s.bay?'#94b7ab':'#a8d4a9',b.x-19,b.y-13-cam,38,26);rect('#517c6d',b.x-19,b.y-13-cam,38,2);text('STOP '+(i+1),b.x-15,b.y+4-cam);sprite('kelsie',b.x>80?b.x-25:b.x+25,b.y-cam,23)}}
 for(let i=1;i<s.trace.length;i++){let p=s.trace[i-1],q=s.trace[i];g.strokeStyle=q.front||mode===2?'#7399ab':'#aebfc6';g.lineWidth=q.front?1:2;g.beginPath();g.moveTo(p.x,p.y-cam);g.lineTo(q.x,q.y-cam);g.stroke()}
 sprite('blake',s.x,s.y-cam,28,mode===1?s.edge*.48:s.angle*.65);
 rect('#24394c',0,0,160,19);text(mode===0?'CARVES '+s.turns+'/6':mode===1?'CLEAN '+Math.round(s.score/100)+'/8':'STOPS '+s.bay+'/3',5,8,'#fff8df');text('SPD '+Math.round(s.v),116,8,'#fff8df');text(mode===0?'Drag '+s.drag.toFixed(1)+'s':mode===1?'Chain '+s.chain+' · '+(Math.floor(s.y/37)%2===0?'HEEL ←':'TOE →'):'Target: bay '+Math.min(3,s.bay+1),5,16,'#fff8df');
 if(mode===1){rect('#24394c',41,114,78,10);text(down('a')?'LEFT FOOT: ON':'LEFT FOOT: OFF',44,122,'#fff8df');rect('#24394c',22,133,116,9);rect('#e2e8d9',25,136,110,3);rect('#d7ae64',79+s.edge*50,134,3,7);text('← HEEL',23,131);text('TOE →',112,131)}
 if(s.noticeUntil>s.t){rect('#fff7db',38,22,84,11);text(s.notice,42,30)}
}
function select(n){choice=n;press('a');release('a')}
const btn=(n,i)=>'<button class="'+(choice===i?'selected':'')+'" data-choice="'+i+'">'+(choice===i?'▶ ':'　')+n+'</button>';
function render(){let m='',h='';if(phase==='select'){m='<div class="race-panel"><h1>KELSIE: CARVE LAB</h1><p>Loose boot challenge. Pick a prototype.</p>'+modes.map((d,i)=>btn(d.name,i)).join('')+'</div>';h='D-pad select · A choose'}else if(phase==='intro'){m='<div class="race-panel"><h1>'+modes[mode].name+'</h1><p>'+modes[mode].intro+'</p>'+btn('Start',0)+'</div>';h='A confirm · B back'}else if(phase==='pause'){m='<div class="race-panel"><h1>PAUSED</h1>'+['Resume','Retry','Leave'].map(btn).join('')+'</div>';h='D-pad select · A confirm'}else if(phase==='result'){m='<div class="race-panel"><h1>'+(s.won?'NICE WORK!':'TRY AGAIN')+'</h1><p>'+s.result+'</p><p>Score '+s.score+'</p>'+btn('Retry',0)+btn('Leave',1)+'</div>';h='D-pad select · A confirm'}else h=modes[mode].hint;
 if(m!==markup){ui.innerHTML=m;markup=m;ui.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>select(+b.dataset.choice))}hint.textContent=h}
function press(k){if(held.has(k))return;held.add(k);if(phase==='play'){if(k==='menu'){phase='pause';choice=0;held.clear()}render();return}
 if(k==='up'||k==='down'){let n=phase==='select'||phase==='pause'?3:phase==='intro'?1:2;choice=(choice+(k==='up'?-1:1)+n)%n}
 if(k==='a'){if(phase==='select'){mode=choice;phase='intro';choice=0}else if(phase==='intro'){if(choice===0)reset();else{phase='select';choice=mode}}else if(phase==='pause'){if(choice===0){phase='play';held.clear()}else if(choice===1)reset();else{phase='select';choice=mode}}else if(phase==='result'){if(choice===0)reset();else{phase='select';choice=mode}}}
 if(k==='b'){if(phase==='intro'||phase==='result'){phase='select';choice=mode}else if(phase==='pause'){phase='play';held.clear()}}render()}
function release(k){held.delete(k)}
const active=new Map(),dirs=['up','down','left','right'],pad=document.querySelector('nav'),buttons=[...pad.querySelectorAll('[data-key]')];
function change(id,k){let old=active.get(id);if(old===k)return;if(old){active.delete(id);if(![...active.values()].includes(old))release(old);buttons.find(b=>b.dataset.key===old)?.classList.remove('on')}if(k){active.set(id,k);buttons.find(b=>b.dataset.key===k)?.classList.add('on');press(k)}}
function pick(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.abs(x)<r.width/7&&Math.abs(y)<r.height/7)return null;return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);change('p'+e.pointerId,pick(e))};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))change('p'+e.pointerId,pick(e))};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>change('p'+e.pointerId,null);
for(const b of document.querySelectorAll('article [data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');change('p'+e.pointerId,b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('on');change('p'+e.pointerId,null)}}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',z:'a',x:'b',Escape:'menu',m:'menu'};window.addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)change('k'+e.key,keys[e.key])}});window.addEventListener('keyup',e=>change('k'+e.key,null));window.addEventListener('blur',()=>{active.clear();held.clear();if(phase==='play'){phase='pause';choice=0;render()}});$('menu').onclick=()=>{press('menu');release('menu')};
if(typeof globalThis.__CARVE_TEST__!=='undefined')globalThis.__CARVE_TEST__={tick,press,release,reset,get:()=>({phase,choice,mode,s,held}),choose:n=>{mode=n;reset()}};
function loop(t){tick((t-last)/1000);last=t;draw();render();requestAnimationFrame(loop)}draw();render();requestAnimationFrame(loop);
})();
