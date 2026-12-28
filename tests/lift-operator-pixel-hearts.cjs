const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const {createCanvas}=require('@napi-rs/canvas');
const R=require('../dist/lift-operator/js/roster.js');
test('pixel hearts represent the actual live count and do not affect shift or retry state',()=>{
 const cv=createCanvas(320,288),g=cv.getContext('2d'),node={textContent:''};
 class Image{constructor(){this.width=0}}
 const w={LiftRoster:R,parent:null,dispatchEvent(){}};
 const c=vm.createContext({window:w,document:{getElementById:id=>id==='screen'?cv:node,querySelectorAll:()=>[],addEventListener(){},fonts:{load:()=>Promise.resolve()}},Image,requestAnimationFrame(){},addEventListener(){},CustomEvent:class{},localStorage:{getItem:()=>null,setItem(){}}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/lift-operator/js/game.js'),'utf8'),c);const run=s=>vm.runInContext(s,c);
 run('newShift();shift=makeShift(42);begin();press("a")');
 const pixel=(x,y)=>Array.from(g.getImageData(2*x,2*y,1,1).data.slice(0,3));
 const inspect=expected=>{const before=run('JSON.stringify([mode,hearts,n,score,run])');run('draw()');assert.equal(run('JSON.stringify([mode,hearts,n,score,run])'),before);assert.equal(run('hearts'),expected);for(let i=0;i<3;i++){assert.deepEqual(pixel(6+i*8,5),i<expected?[189,61,83]:[216,228,231]);assert.deepEqual(pixel(4+i*8,3),[120,59,72]);}};
 inspect(3);run('fail("MISSED");for(let j=0;j<150;j++)step(1/60);press("a")');inspect(2);
 run('fail("MISSED");for(let j=0;j<150;j++)step(1/60);press("a")');inspect(1);
 run('fail("MISSED");for(let j=0;j<150;j++)step(1/60)');assert.equal(run('mode'),'over');run('press("a");press("a")');inspect(3);
 for(let i=0;i<12;i++){if(run('mode')==='checkpoint')run('press("a")');run('if(mode==="card")press("a");keys.b=true');for(let j=0;j<1000&&run('run.state==="load"');j++)run('if(ready())keys.b=false;step(1/60);if(run.chair>=LINE-1&&ready())grab()');assert.equal(run('run.state'),'ride');run('keys.b=false;while(mode==="play"&&run?.state==="ride")step(1/60)')}
 assert.equal(run('mode'),'done');assert.equal(run('n'),12);run('press("down");press("a")');assert.equal(run('n'),12);assert.ok(run('run'));run('if(mode==="checkpoint")press("a");if(mode==="card")press("a")');inspect(3);
});
