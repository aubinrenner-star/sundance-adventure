const assert=require('node:assert/strict'),N=require('../dist/nacho/engine.js'),fs=require('node:fs'),vm=require('node:vm');
const dt=.02,tick=(s,t)=>{for(let i=0;i<t;i+=dt)N.tick(s,dt)};
// Every ordered ingredient pair and initial chips must satisfy true alpha contact with stable layer rise.
for(let lower of [N.BASE,...N.INGREDIENTS])for(let upper of N.INGREDIENTS){let s=N.create(1);s.layers=[{id:lower,x:0,y:170}];let f={id:upper,x:s.x,y:N.contactY(s,{id:upper})};let aim=f.y;
 while(N.overlap({id:upper,x:0,y:f.y},s.layers[0])<9&&f.y<aim+15)f.y++;
 assert.ok(N.settle(s,f),lower+' → '+upper);assert.ok(N.overlap(s.layers[0],s.layers[1])>=9);assert.ok(N.topY(s.layers[1])<N.topY(s.layers[0]));assert.ok(Math.abs(s.layers[1].x)<=5);
}
let s=N.create(12);N.start(s);let old=s.x;N.input(s,'right',true);tick(s,.2);N.input(s,'right',false);assert.ok(s.x>old);old=s.x;tick(s,.1);assert.equal(s.x,old);
function catchNext(s){let i=0,target=s.caught+1;while(s.caught<target){if(s.falling){const p=N.top(s),d=s.falling.x-(s.x+p.x);let left=d<-2,right=d>2;N.input(s,'left',left);N.input(s,'right',right)}N.tick(s,dt);assert.ok(++i<500,'catch target');assert.equal(s.misses,0)}N.input(s,'left',false);N.input(s,'right',false)}
for(let i=0;i<18;i++)catchNext(s);assert.equal(s.caught,18);assert.ok(s.camera<0);assert.ok(s.bestHeight>120);assert.ok(s.speed>82);assert.ok(s.score>180);assert.ok(s.perfect>=10);
for(let i=1;i<s.layers.length;i++){assert.ok(N.overlap(s.layers[i-1],s.layers[i])>=9,'layer '+i+' overlaps');assert.ok(Math.abs(s.layers[i].x-s.layers[i-1].x)<=5)}
let miss=N.create(4);N.start(miss);let guard=0;while(miss.phase==='ride'){if(miss.falling){miss.falling.x=miss.x<160?300:20}N.tick(miss,dt);assert.ok(++guard<3000)}assert.equal(miss.caught,0);assert.equal(miss.score,0);assert.equal(miss.misses,3);assert.equal(miss.phase,'finish');
let far=N.create(1);N.start(far);far.falling.x=far.x+30;far.falling.y=N.contactY(far,far.falling);N.tick(far,.06);assert.equal(far.caught,0,'no off-center magical catch');assert.ok(far.falling);
console.log('PASS 90 true-alpha ordered stacks, physical steering/release, 18 sequential catches with tower camera and pace, no magnetic misses, three-strike finish.');
let raf,draws=0,events={},nodes=new Map(),store=new Map();let g=new Proxy({}, {get:(o,k)=>o[k]||(()=>draws++),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>g,classList:{add(){},remove(){},toggle(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)}
let buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));let c=vm.createContext({Nachos:N,document:{getElementById:el,querySelectorAll:()=>buttons},window:{addEventListener:(n,h)=>events[n]=h},Image:class{constructor(){this.complete=true;this.naturalWidth=52}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/nacho/game.js','utf8'),c);let run=s=>vm.runInContext(s,c),e={pointerId:1,preventDefault(){}};
function press(k){el(k).pointerdown(e);el(k).pointerup(e)}
assert.match(el('overlay').innerHTML,/NACHO STACK/);press('a');assert.equal(run('state.phase'),'ride');old=run('state.x');el('left').pointerdown(e);for(let i=1;i<8;i++)raf(i*30);el('left').pointerup(e);assert.ok(run('state.x')<old);assert.ok(draws>20);
el('m').onclick();assert.equal(run('menuOpen'),true);let t=run('state.time');raf(250);assert.equal(run('state.time'),t);press('b');assert.equal(run('menuOpen'),false);
run('state.score=222;state.caught=12;state.bestHeight=100;state.phase="finish"');raf(280);assert.match(el('overlay').innerHTML,/NACHOS COMPLETE/);assert.deepEqual(JSON.parse(store.get('nacho-demo-record-v2')),{best:222,height:100,coins:1});assert.match(el('overlay').innerHTML,/NEW HIGH SCORE!/);assert.match(el('overlay').innerHTML,/coin.png/);assert.match(el('overlay').innerHTML,/\+1 coin/);run("shown='';updatePanel()");assert.equal(JSON.parse(store.get('nacho-demo-record-v2')).coins,1);press('a');assert.equal(run('state.phase'),'ride');assert.equal(run('state.score'),0);for(const score of [222,111,223]){run('state.score='+score+';state.bestHeight=100;state.phase="finish"');raf(310);assert.equal(JSON.parse(store.get('nacho-demo-record-v2')).coins,score>222?2:1);press('a')}
store.set('nacho-demo-record-v2',JSON.stringify({best:400,height:120,coins:8}));run('state.score=350;state.phase="finish"');raf(340);assert.deepEqual(JSON.parse(store.get('nacho-demo-record-v2')),{best:400,height:120,coins:8});
assert.match(fs.readFileSync('dist/nacho/index.html','utf8'),/<footer><small>NACHO DEMO<\/small><button id="m">MENU<\/button><small>\/{7}<\/small><\/footer>/);
console.log('PASS original physical console, A start/retry, D-pad motion, canvas render, menu pause/resume, scorecard and isolated records.');
