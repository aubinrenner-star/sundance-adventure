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
for(let i=0;i<4;i++){r('state.coin={x:state.snake[0].x+1,y:5}');for(let j=1;j<=5&&r('state.catches')===i;j++)raf(i*500+j*100)}
assert.equal(r('state.catches'),4);assert.equal(r('state.snake.length'),5);assert.equal(r('state.phase'),'finish');assert.match(el('overlay').innerHTML,/GROUP FOUND/);
assert.equal(store.has('ski-utah-demo-record-v1'),false);msg({type:'sundance-rj-key',session:'actual',key:'a',down:true});msg({type:'sundance-rj-key',session:'actual',key:'a',down:true});assert.equal(posts.filter(p=>p.m.type==='sundance-rj-complete').length,1);assert.equal(posts.at(-1).m.catches,4);assert.equal(posts.at(-1).m.outcome,'rescued');
console.log('PASS embedded Snake authentic four catches, four rescued students, automatic win, validated host key & single result, no standalone record mutation');
