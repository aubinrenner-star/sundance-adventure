const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const g=new Proxy({},{get:()=>()=>{},set:()=>true}),cv={getContext:()=>g,addEventListener(){},setPointerCapture(){}},nav={addEventListener(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})},events=[],parent={postMessage:m=>events.push(m)};let t=100;const c=vm.createContext({document:{addEventListener(){},querySelector:s=>s==='nav'?nav:cv,querySelectorAll:()=>[]},Image:class{complete=true;naturalWidth=112;naturalHeight=120},window:{parent,addEventListener(){}},location:{search:'?race=1&raceSession=test',origin:'https://game.local'},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>t},requestAnimationFrame(){},console,Math});vm.runInContext(fs.readFileSync('dist/carve-runner/index.html','utf8').split('<script>').at(-1).split('</script>')[0],c);const r=s=>vm.runInContext(s,c);
r('start(5);var bot={rand:rng(133),target:0,think:0,turnAt:null,timing:new Map()};lives=100');for(let i=0;i<8000&&r('distance')<6000;i++){t+=20;r("chase=0;kelsieThink(bot,.02);step(.02)")};assert.ok(r('distance')>=6000);assert.equal(r('mode'),'play');assert.ok(r('starCount')>0);assert.ok(r('kelsie.starCount')>0);assert.equal(events.filter(e=>e.type==='sundance-looseboot-result').length,0);
for(const [a,b,mode] of [[15,10,'done'],[12,12,'over'],[8,10,'over']]){r(`start(5);starCount=${a};kelsie.starCount=${b};lives=1;inv=0;hit('test')`);assert.equal(r('mode'),mode);assert.equal(events.at(-1).type,'sundance-looseboot-result');assert.equal(events.at(-1).session,'test');assert.equal(events.at(-1).pickups,a);assert.equal(events.at(-1).kelsiePickups,b);r('draw()')};console.log('PASS endless actual rider exceeds 600m, independent coin scores, failure reports correct win/tie/loss and renders');

// The final frame must not keep moving the opponent after sending the authoritative result.
r("start(5);starCount=1;falling=FALL_SECONDS-.001;kelsie.starCount=0;kelsie.distance=0;kelsie.lane=0;kelsie.vLane=0;kelsie.stars=[{at:1,lane:0,got:false}];kelsie.hazards=[];kelsie.brain.think=100;kelsie.brain.target=0;step(.02)");
assert.equal(events.at(-1).type,'sundance-looseboot-result');
assert.equal(r('kelsie.starCount'),events.at(-1).kelsiePickups,'displayed opponent total must match the host result');

// True B exit while paused now needs confirmation, preserving both riders.
r("start(5);pressControl('b');step(.02);held.delete('b');action('menu')");
const raceSnapshot=r('JSON.stringify([distance,score,starCount,lives,kelsie.distance,kelsie.starCount])'),replayLeaves=events.filter(e=>e.type==='sundance-replay-leave').length;
r("pressControl('b');draw()");assert.equal(r('mode'),'exit-confirm');assert.equal(events.filter(e=>e.type==='sundance-replay-leave').length,replayLeaves);
r("for(let i=0;i<60;i++)loop(performance.now()+i*16);pressControl('b')");assert.equal(r('mode'),'pause');assert.equal(r('JSON.stringify([distance,score,starCount,lives,kelsie.distance,kelsie.starCount])'),raceSnapshot);
r("pressControl('b');pressControl('a')");assert.equal(r('mode'),'pause','default A stays');
r("pressControl('b');onPadDown({clientX:60,clientY:110,touch:true,preventDefault(){}})");assert.equal(r('exitChoice'),1,'touch D-pad selects exit');r("pressControl('a');pressControl('b')");assert.equal(events.filter(e=>e.type==='sundance-replay-leave').length,replayLeaves+1);
console.log('PASS Loose Boot race: actual B/boost, pause exit confirmation, exact two-rider state, D-pad touch choice and one exit.');
