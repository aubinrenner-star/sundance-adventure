const vm=require('vm'),fs=require('fs'),assert=require('assert'),path=require('path');
let listeners={},bl={};const g=new Proxy({}, {get:()=>()=>{},set:()=>true});
const cv={getContext:()=>g,addEventListener:(k,v)=>listeners[k]=v,setPointerCapture(){}};
const buttons=['left','right','down','a','b'].map(k=>({dataset:{k},addEventListener:(v,f)=>bl[k+v]=f,setPointerCapture(){}}));
const cx=vm.createContext({document:{querySelector:()=>cv,querySelectorAll:()=>buttons},Image:class{complete=true;naturalWidth=112},window:{addEventListener(){}},performance:{now:()=>0},requestAnimationFrame(){},localStorage:{getItem:()=>null,setItem(){}},console});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/carve-runner/index.html'),'utf8').split('<script>')[1].split('</script>')[0],cx);
const r=s=>vm.runInContext('{'+s+'}',cx),e=(x=0,y=0)=>({clientX:x,clientY:y,pointerId:1,preventDefault(){}});
bl.apointerdown(e());bl.apointerup(e());assert.equal(r('mode'),'play');
bl.leftpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('lane')<-.05);bl.leftpointerup(e());let prev=r('lane');r('update(.05)');assert.ok(r('lane')<prev);assert.ok(r('vLane')<0);
bl.downpointerdown(e());r('update(.05)');assert.equal(r('skid'),true);bl.apointerdown(e());r('update(.05)');assert.equal(r('skid'),false);assert.ok(r('air')>0);bl.rightpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('vLane')>0);bl.rightpointerup(e());bl.downpointerup(e());r('air=0;update(.05)');assert.equal(r('skid'),false);
for(const type of ['rock','log','gap','drift','turkey']){
 r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);air=.43;resolveHazard(h)");assert.equal(r('lives'),3,type+' hop');
 r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2,type+' hit')
}
for(const type of ['branch','net','banner']){r("start();skid=true;resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),3);r("start();resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),2,type)}
for(const type of ['pole','deer','skier']){r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=-Math.sign(movingLane(h))*.9;resolveHazard(h)");assert.equal(r('lives'),3);r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2)}
r("start();lane=.9;resolveHazard(hazards.find(h=>h.type==='ledge'))");assert.equal(r('lives'),2);r("start();lane=-.9;resolveHazard(hazards.find(h=>h.type==='ledge'))");assert.equal(r('lives'),3);
r("start();distance=stars[0].at-1;lane=stars[0].lane;update(.02)");assert.equal(r('starCount'),1);
r("start();distance=length-35");listeners.pointerdown(e(90,100));listeners.pointermove(e(30,100));listeners.pointerup(e(30,100));assert.equal(r('queued'),-1);
r("distance=length-1;update(.04)");assert.equal(r('clean'),1);assert.equal(r('lives'),3);r("for(let i=0;i<10;i++)update(.05)");assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001);assert.equal(r('segmentAt(distance).yaw'),-Math.PI/2);
r("start();distance=length-1;swipe(1);update(.05)");assert.equal(r('lives'),2);assert.equal(r('clean'),0);r("start();distance=length-1;update(.05)");assert.equal(r('lives'),2);
r("start();for(let i=0;i<turnDirs.length;i++){distance=(i+1)*length-45;swipe(turnDirs[i]);distance=(i+1)*length-1;update(.05)}distance=finishAt-1;update(.05)");assert.equal(r('mode'),'done');assert.equal(r('clean'),5);assert.equal(r('lives'),3);r("action('a');draw()");assert.equal(r('mode'),'play');assert.equal(r('score'),0);assert.equal(r('lives'),3);
// Moving board: independent fast world speed and swept intersection. A prompt is
// visible before the run-away board launches. Jumping elsewhere receives no credit.
r("start();distance=1086;var board=hazards.find(h=>h.type==='snowboard');speed=90");
assert.match(r('boardCue(board)'),/LOOSE BOARD/);assert.equal(r('board.board'),undefined);
r('distance=board.at-44;updateBoard(board,distance-1,.01)');
assert.equal(r('board.board.speed'),245);let b0=r('board.board.d'),l0=r('board.board.lane');
r('var oldB=distance;distance+=90*.1;updateBoard(board,oldB,.1)');
assert.ok(r('board.board.d')-b0>=24.4);assert.ok(r('board.board.lane')>l0);assert.ok(r('board.board.speed')>2*r('speed'));
function runBoard(kind){r("start();distance=board.at-44;speed=90;lane="+(kind==='miss'?.88:0));for(let i=0;i<80&&!r('board.done')&&!r('board.board?.crossed');i++){r("if("+JSON.stringify(kind)+"==='jump'&&board.board&&boardCue(board).includes('HOP')&&!air)hop();air=Math.max(0,air-.02);let prev=distance;distance+=90*.02;updateBoard(board,prev,.02)");}assert.equal(r('board.board.crossed'),true)}
runBoard('hit');assert.equal(r('lives'),2);assert.equal(r('score'),0);
runBoard('jump');assert.equal(r('lives'),3);assert.equal(r('score'),70);
runBoard('miss');assert.equal(r('lives'),3);assert.equal(r('score'),0);
// Branches on alternating attached aspen sides still require a grounded duck.
for(const side of [-1,1]){r("start();let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");skid=true;resolveHazard(branch)");assert.equal(r('lives'),3);assert.equal(r('score'),40);r("start();let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");air=.43;resolveHazard(branch)");assert.equal(r('lives'),2)}
r("start();distance=380;draw()");r("start();distance=board.at-44;updateBoard(board,distance-1,.4);draw()");
console.log('PASS original controls, all hazard classes, true turns, stars/restart; runaway snowboard fast moving diagonal warning, sweep hit/jump/miss; left/right attached aspen contact and draw.');
