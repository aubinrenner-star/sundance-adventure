const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const E=require('../dist/avalanche-lab/engine.js'),actualCreate=E.create;
let s,frame;const engine={...E,create(){return s=actualCreate(17)}};
function element(key){return {dataset:{key},listeners:{},classList:{add(){},remove(){}},style:{},getBoundingClientRect:()=>({left:40,top:500,width:140,height:140}),addEventListener(k,fn,opts){this.listeners[k]={fn,opts}},querySelectorAll:()=>[],setPointerCapture(id){this.capture=id},hasPointerCapture(id){return this.capture===id}}}
const els=['up','down','left','right','a','b'].map(element),nav=element(),ui=element(),hint=element(),menu=element();
nav.querySelectorAll=()=>els.slice(0,4);
const doc={listeners:{},getElementById(id){return {screen:{getContext:()=>new Proxy({},{get:(_,k)=>()=>{}})},ui,hint,menu}[id]},querySelector(){return nav},querySelectorAll(q){return q==='[data-key]'?els:[]},addEventListener:nav.addEventListener};
const win={addEventListener(){}};
const context={AvalancheGame:engine,document:doc,window:win,Image:class{},performance:{now:()=>0},requestAnimationFrame(fn){frame=fn}};
vm.runInNewContext(readFileSync(path.resolve(__dirname,'../dist/avalanche-lab/game.js'),'utf8'),context);
E.start(s);E.play(s);
function event(x,y,id=1){return {changedTouches:[{clientX:x,clientY:y,identifier:id}],preventDefault(){this.prevented=true}}}
const l=event(54,570),r=event(168,570);assert.equal(nav.listeners.touchstart.opts.passive,false);
nav.listeners.touchstart.fn(l);assert.ok(l.prevented&&s.held.has('left'));
doc.listeners.touchmove.fn(r);assert.ok(r.prevented&&s.held.has('right')&&!s.held.has('left'));
doc.listeners.touchend.fn(r);assert.ok(!s.held.has('right')&&r.prevented);
const d=event(110,620,3);nav.listeners.touchstart.fn(d);assert.ok(d.prevented&&s.held.has('down'));const speed=s.speed;for(let i=0;i<18;i++)E.tick(s,1/60);assert.ok(s.speed<speed+5);doc.listeners.touchend.fn(d);assert.ok(!s.held.has('down'));const b=event(350,570,4);const coast=s.speed;els[5].listeners.touchstart.fn(b);assert.ok(b.prevented&&s.held.has('b'));for(let i=0;i<18;i++)E.tick(s,1/60);assert.ok(s.speed>coast+5);doc.listeners.touchend.fn(b);assert.ok(!s.held.has('b'));
const a=event(300,570,2);els[4].listeners.touchstart.fn(a);assert.ok(a.prevented&&s.hop);
doc.listeners.touchcancel.fn(a);assert.ok(!s.held.has('a'));
const p={pointerType:'mouse',pointerId:2,clientX:54,clientY:570,preventDefault(){this.prevented=true}};nav.onpointerdown(p);assert.ok(p.prevented&&s.held.has('left'));nav.onpointerup(p);assert.ok(!s.held.has('left'));
s.wall=s.y;E.tick(s,.02);assert.equal(s.phase,'rescue');frame(16);assert.match(hint.textContent,/Ski Patrol/);
for(let i=0;i<170;i++)E.tick(s,.02);frame(32);assert.equal(s.phase,'result');assert.match(ui.innerHTML,/Back at the top/);
const html=readFileSync(path.resolve(__dirname,'../dist/avalanche-lab/index.html'),'utf8');assert.match(html,/overscroll-behavior:none/);assert.match(html,/max\(9cqw,32px\)/);assert.match(html,/touch-action:none/);
assert.equal(doc.listeners.touchmove.opts.passive,false);
console.log('PASS game controller with simulated DOM: non-passive touch, left/right drag, release, A hop, cancellation, pointer capture, rescue and retry panel, CSS edge inset.');
