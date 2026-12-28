// The endless run: scripted rider, fairness, difficulty ramp and the cliff.
const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');
const g=new Proxy({}, {get:()=>()=>{},set:()=>true}),cv={getContext:()=>g,addEventListener(){},setPointerCapture(){}};
const nav={addEventListener(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})};
const cx=vm.createContext({document:{addEventListener(){},querySelector:s=>s==='nav'?nav:cv,querySelectorAll:()=>[]},Image:class{complete=true;naturalWidth=112;naturalHeight=120},window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},requestAnimationFrame(){},console,Math});
// Build 352 inserts a tiny console-location script before the game. Select
// the actual gameplay script; all existing physics/fairness assertions remain.
const html=fs.readFileSync(path.join(__dirname,'../dist/carve-runner/index.html'),'utf8');
const gameScripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.includes("const c=document.querySelector('canvas')"));
assert.equal(gameScripts.length,1,'exactly one actual gameplay script');vm.runInContext(gameScripts[0],cx);
const r=s=>vm.runInContext('{'+s+'}',cx);
let dist=[],falls=0,hits=0,coins=0;
for(let seed=1;seed<=60;seed++){
 r(`start(${seed});lives=999;var bot={rand:rng(${seed}+7),target:0,think:0,turnAt:null,timing:new Map()}`);
 r("for(let i=0;i<9000&&distance<14000&&mode==='play'&&!falling;i++){chase=0;kelsieThink(bot,.02);update(.02)}");
 falls+=r('falling>0?1:0');hits+=999-r('lives');coins+=r('starCount');dist.push(r('distance'));
 assert.ok(r('segments.length>next+3'));assert.ok(r('hazards.length<80'));
}
assert.equal(falls,0,'a rider who turns never falls');assert.ok(Math.min(...dist)>=14000,'endless: no finish line');
console.log('scripted rider: '+(hits/60).toFixed(1)+' wipeouts per 1400 m, '+Math.round(coins/60)+' coins');
r('start(5)');assert.ok(r('speed<80&&speedAt(14000)>160&&segments[0].end===760&&hazards.filter(h=>h.at<760).length<=3'));
r("hazards.length=0;stars.length=0;var lip=segments[0].end;distance=lip-2;update(.05)");assert.ok(r('falling>0&&mode==="play"'));
r('for(let i=0;i<40;i++)update(.05)');assert.equal(r('mode'),'over');assert.equal(r('lives'),0);r('draw()');
// Jumping at the first coin of an arc collects the whole arc.
for(const d of [500,4000,12000]){
 r(`start(9);hazards.length=0;stars.length=0;distance=${d};speed=speedAt(distance);next=0;segments[0].end=1e9;var from=distance,span=speed*HOP_DURATION;for(const u of [.12,.31,.5,.69,.88])stars.push({at:from+span*u,lane:0,h:4*u*(1-u),arc:{from,to:from+span},got:false});hop();for(let i=0;i<60;i++)update(.016)`);
 assert.equal(r('starCount'),5,'arc at '+d);assert.equal(r('air'),0);
}
console.log('PASS endless: easy start, speed-up, cliff fall ends the run, coin arcs match the jump');
// Chasers: two quick crashes or long braking get Blake caught; clean riding shakes them; Kelsie never ends anything.
r('start(2);hazards.length=0;feats.length=0;hit("x")');assert.ok(r('chase>.5&&mode==="play"'));r('for(let i=0;i<200;i++){hazards.length=0;distance=300;update(.05)}');assert.ok(r('chase===0&&chaser===1'));
r('start(2);hit("x");inv=0;hit("x")');assert.ok(r('mode==="over"&&caughtBy==="SNOWBALL"'));r('draw()');
r("start(2);hazards.length=0;hazards.push({at:430,type:'skier',side:-1,lane:0});held.add('down');for(let i=0;i<200&&mode==='play';i++){distance=300;update(.05)}");assert.ok(r('mode==="over"&&caughtBy'));
r('start(2);withKelsie(()=>{for(let i=0;i<9;i++){inv=0;hit("x")}})');assert.ok(r('mode==="play"&&kelsie.mode==="play"&&chase===0'));
console.log('PASS chasers and Kelsie never ends a run');
r("start(2);hazards.length=0;feats.length=0;shield=true;hit('x')");assert.ok(r('lives===3&&!shield&&chase===0'));
r("start(2);hazards.length=0;feats.length=0;stars.length=0;stars.push({at:20,lane:.8,h:0,got:false},{at:5,lane:0,h:0,power:'magnet',got:false});for(let i=0;i<20;i++)update(.05)");assert.ok(r('magnet>0&&starCount===1'));
r("start(2);hazards.length=0;distance=171;update(.02)");assert.strictEqual(r('toast'),'STEER WITH YOUR FRONT FOOT');
for(const t of ['gate','tunnel','chair']){r(`start(2);hazards.length=0;feats.length=0;hazards.push({at:40,type:'${t}',lane:0});for(let i=0;i<40;i++)update(.02)`);assert.equal(r('lives'),2,t);r(`start(2);hazards.length=0;feats.length=0;hazards.push({at:40,type:'${t}',lane:0});swipeDown();for(let i=0;i<60;i++){update(.02);draw()}`);assert.equal(r('lives'),3,'duck '+t)}
r('start(3);for(const d of [500,4500,8500]){distance=d;draw()}');
console.log('PASS power-ups, loose boot tip, duck obstacles, time of day');
