const assert=require('node:assert/strict');require('../dist/mandan-rhythm/rhythm.js');const {start,tap,update,rest,config,expected,chart}=MandanRhythm;
const results={};
for(const mode of ['carry','tour']){const s=start(mode);for(let i=0;i<100&&!s.done;i++){update(s,s.target-s.t);assert(tap(s,expected(s)));}assert(s.done);assert(s.score>0);assert.equal(s.miss,0);assert.equal(s.progress,100);results[mode]={time:s.t,steps:s.perfect,score:s.score};}
assert(results.tour.time<results.carry.time);
for(const mode of ['carry','tour']){const idle=start(mode);for(let i=0;i<1200;i++)update(idle,50);assert.equal(idle.progress,0);assert(!idle.done);const casual=start(mode);for(let i=0;i<500&&!casual.done;i++){update(casual,casual.target-casual.t+config[mode].perfect+10);if(i%5!==4)tap(casual,expected(casual));else update(casual,config[mode].window);};assert(casual.done);console.log(mode,'casual:',casual.t/1000,'seconds')}assert.equal(new Set(chart).size,6);
let s=start('carry');update(s,s.target+config.carry.window+1);assert.equal(s.miss,1);assert.equal(s.progress,0);assert.equal(s.streak,0);
update(s,s.target-s.t);assert(!tap(s,'left'));assert.equal(s.miss,2);let energy=s.stamina;assert(rest(s));assert(s.stamina>energy);assert(!tap(s,'left'));update(s,s.target-s.t);assert(tap(s,expected(s)));
console.log('PASS rhythm timing, gear advantage, miss recovery, combo and finish',results);
// Run the actual child script as a parent-embedded game. Authenticate messages,
// render separate gear and outfit PNGs, and require explicit result continuation.
const vm=require('node:vm'),fs=require('node:fs');const code=fs.readFileSync('dist/mandan-rhythm/rhythm.js','utf8')+'\n'+fs.readFileSync('dist/mandan-rhythm/game.js','utf8');
let msg=[],draw=[],labels=[],anim,handler,now=0;const origin='https://game.local';const par={postMessage:(m,o)=>{assert.equal(o,origin);msg.push(m)}};
const canvasCtx={setTransform(){},fillRect(){},fillText(t){labels.push(t)},drawImage(im){draw.push(im.src)}};
const els={screen:{getContext:()=>canvasCtx},overlay:{innerHTML:'',hidden:false},hint:{textContent:''},hud:{textContent:''}};
const win={parent:par,addEventListener:(k,f)=>{if(k==='message')handler=f}};class Img{constructor(){this.complete=true;this.naturalWidth=64}}
const ctx=vm.createContext({window:win,location:{origin,search:'?embedded=1'},URLSearchParams,Image:Img,document:{getElementById:k=>els[k],querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem(){throw Error('no demo record in embedded')},setItem(){throw Error('no writes')}},performance:{now:()=>now},requestAnimationFrame:f=>anim=f,console});
vm.runInContext(code,ctx);
assert(msg.some(m=>m.type==='sundance-hike-ready'));
const frame='data:image/png;base64,TEST';
const input={type:'sundance-hike-start',mode:'tour',board:'splitboard',approach:'roundup',frames:{idle:frame,'step-a':frame,'step-b':frame}};
handler({source:{},origin,data:input});assert(els.overlay.innerHTML.includes('Getting your gear'));
handler({source:par,origin,data:input});assert(els.overlay.hidden);
now=16;anim(now);assert(draw.some(s=>s.includes('tour-splitboard-idle.png')));assert(draw.includes(frame));assert(!draw.some(s=>s.includes('preview-tour')));
const expectedChart=globalThis.MandanRhythm.chart;const beat=630;
for(let i=0;i<30&&!msg.some(m=>m.type==='sundance-hike-score');i++){
 const target=16+1700+i*beat;
 while(now<target){now=Math.min(now+16,target);anim(now)}
 handler({source:par,origin,data:{type:'sundance-hike-key',key:expectedChart[i],down:true}});
}
assert(els.overlay.hidden);assert(labels.includes('ALMOST THERE!'));assert(!msg.some(m=>m.type==='sundance-hike-complete'));const scored=msg.find(m=>m.type==='sundance-hike-score');assert(scored&&scored.score>0&&scored.progress===100);
handler({source:par,origin,data:{type:'sundance-hike-record',best:scored.score,coin:1,coins:4}});assert(els.overlay.hidden);
for(let i=0;i<250;i++){now+=16;anim(now)}assert(els.overlay.hidden);assert(labels.includes('A  CONTINUE'));assert(labels.includes('YOU MADE IT!'));handler({source:par,origin,data:{type:'sundance-hike-key',key:'a',down:true}});assert(draw.some(p=>p.includes('Draft-Boot-Hill')));assert(els.overlay.innerHTML.includes('MANDAN RIDGE!'));assert(els.overlay.innerHTML.includes('Boot Hill ahead'));assert(els.overlay.innerHTML.includes('NEW HIGH SCORE!'));assert(els.overlay.innerHTML.includes('coin.png'));assert(els.overlay.innerHTML.includes('+1 coin'));assert(!els.overlay.innerHTML.includes('Gear menu'));assert(draw.some(p=>p.includes('mandan-warning-sign.png')));assert(els.overlay.innerHTML.includes('Coins 4'));
handler({source:par,origin,data:{type:'sundance-hike-key',key:'a',down:true}});assert(msg.some(m=>m.type==='sundance-hike-retry'));handler({source:par,origin,data:{type:'sundance-hike-key',key:'b',down:true}});assert(msg.some(m=>m.type==='sundance-hike-complete'));
console.log('PASS authenticated embedded child, dynamic outfit and board underlay, six-key climb, explicit ridge arrival');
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
