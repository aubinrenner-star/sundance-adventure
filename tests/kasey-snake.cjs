const assert=require('node:assert/strict'),S=require('../dist/ski-utah/engine.js'),fs=require('node:fs'),vm=require('node:vm');
let raf,events={},nodes=new Map(),store=new Map(),posts=[];
const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>g,classList:{add(){},remove(){},toggle(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)}
const parent={postMessage:(m,origin)=>posts.push({m,origin})};
const window={parent,addEventListener:(n,h)=>events[n]=h};
let c=vm.createContext({SkiUtah:S,document:{documentElement:el('html'),getElementById:el,querySelectorAll:()=>[],hidden:false,addEventListener:(n,h)=>events[n]=h},window,location:{search:'?embedded=1',origin:'https://game.local'},Image:class{constructor(){this.complete=true;this.naturalWidth=18;this.naturalHeight=20}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/ski-utah/game.js','utf8'),c);const r=s=>vm.runInContext(s,c),msg=m=>events.message({source:parent,origin:'https://game.local',data:m});
assert.equal(posts[0].m.type,'sundance-rj-ready');assert.equal(r('state.snake.length'),1);
msg({type:'sundance-rj-init',session:'actual'});
msg({type:'sundance-rj-key',session:'forged',key:'a',down:true});assert.equal(r('state.phase'),'intro');
msg({type:'sundance-rj-key',session:'actual',key:'a',down:true});assert.equal(r('state.phase'),'play');
const coin=()=>{const n=r('state.catches');r('state.coin={x:state.snake[0].x+1,y:5}');let t=r('last')||0;while(r('state.catches')===n&&r('state.phase')==='play')raf(t+=50)};
for(let i=0;i<4;i++)coin();
assert.equal(r('state.catches'),4);assert.equal(r('state.snake.length'),5);assert.equal(r('state.phase'),'play','four catches no longer ends the game');
r('state.coin={x:0,y:0}');{let t=r('last');for(let i=0;i<200&&r('state.phase')==='play';i++)raf(t+=60)}
assert.equal(r('state.phase'),'finish');assert.match(el('overlay').innerHTML,/NEW HIGH SCORE/);assert.equal(store.has('ski-utah-demo-record-v1'),false);
assert.equal(posts.filter(p=>p.m.type==='sundance-ski-utah-score').length,1);assert.equal(posts.at(-1).m.catches,4);
const key=k=>msg({type:'sundance-rj-key',session:'actual',key:k,down:true});key('a');key('a');assert.equal(posts.filter(p=>p.m.type==='sundance-rj-complete').length,1);assert.equal(posts.at(-1).m.catches,4);assert.equal(posts.at(-1).m.outcome,'quit','four catches is below the eight-child goal');
console.log('PASS embedded endless Snake: keeps going past four, below-goal crash safely exits without rescue, one high score report, validated host key & single result, no standalone record mutation');
