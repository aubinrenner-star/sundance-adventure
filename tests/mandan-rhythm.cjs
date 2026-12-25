const assert=require('node:assert/strict');require('../dist/mandan-rhythm/rhythm.js');const {start,tap,update,rest,config,expected,chart}=MandanRhythm;
const results={};
for(const mode of ['carry','tour']){const s=start(mode);for(let i=0;i<100&&!s.done;i++){update(s,s.target-s.t);assert(tap(s,expected(s)));}assert(s.done);assert(s.score>0);assert.equal(s.miss,0);assert.equal(s.progress,100);results[mode]={time:s.t,steps:s.perfect,score:s.score};}
assert(results.tour.time<results.carry.time);
for(const mode of ['carry','tour']){const idle=start(mode);for(let i=0;i<1200;i++)update(idle,50);assert.equal(idle.progress,0);assert(!idle.done);const casual=start(mode);for(let i=0;i<500&&!casual.done;i++){update(casual,casual.target-casual.t+config[mode].perfect+10);if(i%5!==4)tap(casual,expected(casual));else update(casual,config[mode].window);};assert(casual.done);console.log(mode,'casual:',casual.t/1000,'seconds')}assert.equal(new Set(chart).size,6);
let s=start('carry');update(s,s.target+config.carry.window+1);assert.equal(s.miss,1);assert.equal(s.progress,0);assert.equal(s.streak,0);
update(s,s.target-s.t);assert(!tap(s,'left'));assert.equal(s.miss,2);let energy=s.stamina;assert(rest(s));assert(s.stamina>energy);assert(!tap(s,'left'));update(s,s.target-s.t);assert(tap(s,expected(s)));
console.log('PASS rhythm timing, gear advantage, miss recovery, combo and finish',results);
// Exercise real child script, both historical directions and two junction-decision flows.
const vm=require('node:vm'),fs=require('node:fs');const code=fs.readFileSync('dist/mandan-rhythm/rhythm.js','utf8')+'\n'+fs.readFileSync('dist/mandan-rhythm/game.js','utf8');
let draw=[],labels=[];const origin='https://game.local';
const canvasCtx={setTransform(){},fillRect(){},fillText(t){labels.push(t)},drawImage(im){draw.push(im.src)}};
class Img{constructor(){this.complete=true;this.naturalWidth=64}}
function session(approach,mode='tour',board='splitboard'){
 let msg=[],now=0,anim,handler,note=0;
 const par={postMessage:(m,o)=>{assert.equal(o,origin);msg.push(m)}};
 const els={screen:{getContext:()=>canvasCtx},overlay:{innerHTML:'',hidden:false},hint:{textContent:''},hud:{textContent:''}};
 const win={parent:par,addEventListener:(k,f)=>{if(k==='message')handler=f}};
 const ctx=vm.createContext({window:win,location:{origin,search:'?embedded=1'},URLSearchParams,Image:Img,document:{getElementById:k=>els[k],querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem(){throw Error('no demo record in embedded')},setItem(){throw Error('no writes')}},performance:{now:()=>now},requestAnimationFrame:f=>anim=f,console});
 vm.runInContext(code,ctx);
 const frame='data:image/png;base64,TEST',input={type:'sundance-hike-start',mode,board,approach,frames:{idle:frame,'step-a':frame,'step-b':frame}};
 handler({source:{},origin,data:input});assert(els.overlay.innerHTML.includes('Getting your gear'));
 handler({source:par,origin,data:input});assert(els.overlay.hidden);
 const advance=ms=>{const target=now+ms;while(now<target){now=Math.min(now+16,target);anim(now)}};
 const send=(data)=>handler({source:par,origin,data}),press=key=>send({type:'sundance-hike-key',key,down:true});
 function leg(i){let count=0;advance(i===0?1700:1200);while(!msg.some(m=>m.type==='sundance-hike-reached'&&m.leg===i)){
  press(chart[note++%chart.length]);assert.ok(++count<35);if(!msg.some(m=>m.type==='sundance-hike-reached'&&m.leg===i))advance(630)
 }assert(els.overlay.hidden);advance(1200);press('a')}
 return {msg,els,press,send,leg,advance}
}
for(const approach of ['roundup','summit']){
 let q=session(approach);q.leg(0);assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Ride Boot Hill/:/Ride Marmot Gulch/);assert(!q.msg.some(m=>m.type==='sundance-hike-score'),'no per-leg payout');assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Keep hiking toward Marmot Gulch/:/Keep hiking toward Boot Hill/);assert.match(q.els.overlay.innerHTML,/difficulty-black.png/);assert.doesNotMatch(q.els.overlay.innerHTML,/Stop here|Black Diamond · Junction/);q.press('b');assert(!q.msg.some(m=>m.type==='sundance-hike-score'));q.press('down');q.press('a');
 q.leg(1);assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Ride Marmot Gulch/:/Ride Boot Hill/);assert(!q.msg.some(m=>m.type==='sundance-hike-score'));assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Keep hiking toward Ray’s Summit/:/Keep hiking toward Roundup/);q.press('down');q.press('a');
 q.leg(2);assert.match(q.els.overlay.innerHTML,/HIKE COMPLETE/);assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Exit at Ray’s Summit/:/Continue Roundup/);assert.match(q.els.overlay.innerHTML,approach==='roundup'?/Turn back toward Marmot Gulch/:/Turn back toward Boot Hill/);assert.doesNotMatch(q.els.overlay.innerHTML,/Coins [0-9]/);
 const scores=q.msg.filter(m=>m.type==='sundance-hike-score');assert.equal(scores.length,1);assert.equal(scores[0].leg,2);assert.equal(scores[0].exit,'terminal');assert.ok(scores[0].score>0);
 q.send({type:'sundance-hike-record',best:scores[0].score,coin:1,coins:4});assert.match(q.els.overlay.innerHTML,/NEW HIGH SCORE/);q.press('a');assert(q.msg.some(m=>m.type==='sundance-hike-complete'&&!m.stop));
}
let rev=session('roundup');for(let i=0;i<3;i++){rev.leg(i);if(i<2){rev.press('down');rev.press('a')}}rev.send({type:'sundance-hike-record',best:100,coin:1,coins:5});assert.match(rev.els.overlay.innerHTML,/alt="Coin"> \+1/);assert.doesNotMatch(rev.els.overlay.innerHTML,/Coins 5/);rev.press('down');rev.press('a');assert(rev.msg.some(m=>m.type==='sundance-hike-complete'&&m.turnback&&!m.stop));
let ride=session('summit');ride.leg(0);ride.press('a');assert.equal(ride.msg.find(m=>m.type==='sundance-hike-score').exit,'ride');assert.match(ride.els.overlay.innerHTML,/Ride Marmot Gulch/);ride.press('a');assert(ride.msg.some(m=>m.type==='sundance-hike-complete'));
let stop=session('roundup');stop.leg(0);stop.press('menu');assert.match(stop.els.overlay.innerHTML,/Leave hike/);stop.press('up');stop.press('a');assert(stop.msg.some(m=>m.type==='sundance-hike-quit'));assert(!stop.msg.some(m=>m.type==='sundance-hike-score'));assert.equal(stop.msg.filter(m=>m.type==='sundance-hike-reached').length,1);
let partial=session('roundup');partial.leg(0);partial.press('down');partial.press('a');partial.press('menu');partial.press('up');partial.press('a');assert(partial.msg.some(m=>m.type==='sundance-hike-quit'));assert(!partial.msg.some(m=>m.type==='sundance-hike-score'));
assert(draw.some(p=>p.includes('tour-splitboard-idle.png')));assert(draw.some(p=>p==='data:image/png;base64,TEST'));assert(draw.some(p=>p.includes('Draft-Boot-Hill')));assert(draw.some(p=>p.includes('Draft-Marmot-Gulch')));assert(draw.some(p=>p.includes('mandan-warning-sign.png')));assert(labels.includes('YOU MADE IT!'));
console.log('PASS authenticated embedded child, composited gear, both three-leg direction orders, no-auto-award, named ride/keep choices and explicit pause exit, terminal results and confetti.');
for(const owned of [true,false]){
 const el={screen:{getContext:()=>canvasCtx},overlay:{innerHTML:'',hidden:false},hint:{},hud:{}};const buttonHandlers={};
 const win={};win.parent=win;
 const buttons=['up','down','a','b','menu'].map(key=>({dataset:{key},addEventListener:(e,f)=>{buttonHandlers[key]=f}}));
 const c=vm.createContext({window:win,location:{origin,search:owned?'':'?splitboard=0'},URLSearchParams,Image:Img,document:{getElementById:k=>el[k],querySelectorAll:()=>buttons,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},requestAnimationFrame(){},console});
 vm.runInContext(code,c);assert(el.overlay.innerHTML.includes('Carry board'));assert(el.overlay.innerHTML.includes('Equip splitboard'));assert(!el.overlay.innerHTML.includes('Start hike'));
 buttonHandlers.down({preventDefault(){}});buttonHandlers.a({preventDefault(){}});
 if(owned)assert.equal(el.overlay.hidden,true);
 else {assert(el.overlay.innerHTML.includes("You don't have a splitboard."));buttonHandlers.up({preventDefault(){}});buttonHandlers.a({preventDefault(){}});assert.equal(el.overlay.hidden,true)}
}
console.log('PASS prototype two-option menu, one-press launch, ownership lock');

const skiCarry=session('roundup','carry','skis');skiCarry.advance(100);assert(draw.some(p=>p.includes('carry-skis-idle.png')));skiCarry.press('menu');skiCarry.press('up');skiCarry.press('a');assert(skiCarry.msg.some(m=>m.type==='sundance-hike-quit'));console.log('PASS actual embedded ski carry artwork and safe quit');
