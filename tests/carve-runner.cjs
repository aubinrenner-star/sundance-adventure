const vm=require('vm'),fs=require('fs'),assert=require('assert'),path=require('path');
let listeners={},bl={},navl={},docl={},options={};let now=0,keys={};const g=new Proxy({}, {get:()=>()=>{},set:()=>true});
const cv={getContext:()=>g,addEventListener:(k,v)=>listeners[k]=v,setPointerCapture(){}};
const buttons=['left','right','down','a','b'].map(k=>({dataset:{k},addEventListener:(v,f)=>bl[k+v]=f,setPointerCapture(){}}));
const nav={addEventListener:(k,v,o)=>{navl[k]=v;options[k]=o},setPointerCapture(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})};
const cx=vm.createContext({document:{addEventListener:(k,v,o)=>{docl[k]=v;options[k]=o},querySelector:(s)=>s==='nav'?nav:cv,querySelectorAll:()=>buttons.filter(b=>['a','b'].includes(b.dataset.k))},Image:class{complete=true;naturalWidth=112},window:{addEventListener:(k,v)=>keys[k]=v},performance:{now:()=>now},requestAnimationFrame(){},localStorage:{getItem:()=>null,setItem(){}},console});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/carve-runner/index.html'),'utf8').split('<script>')[1].split('</script>')[0],cx);
const r=s=>vm.runInContext('{'+s+'}',cx),e=(x=0,y=0,type='pointermove')=>({clientX:x,clientY:y,pointerId:1,type,preventDefault(){}});
for(const [k,x,y] of [['left',10,60],['right',110,60],['down',60,110]]){bl[k+'pointerdown']=()=>navl.pointerdown(e(x,y,'pointerdown'));bl[k+'pointerup']=()=>navl.pointerup(e(x,y,'pointerup'))}
bl.apointerdown(e());bl.apointerup(e());assert.equal(r('mode'),'play');
bl.leftpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('lane')<-.05);bl.leftpointerup(e());let prev=r('lane');r('update(.05)');assert.ok(r('lane')<prev);assert.ok(r('vLane')<0);
bl.downpointerdown(e());r('update(.05)');assert.equal(r('skid'),true);bl.apointerdown(e());r('update(.05)');assert.equal(r('skid'),false);assert.ok(r('air')>0);bl.downpointerup(e());bl.rightpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('vLane')>0);bl.rightpointerup(e());bl.downpointerup(e());r('air=0;update(.05)');assert.equal(r('skid'),false);
for(const type of ['rock','log','ice','drift','turkey']){
 r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);air=.43;resolveHazard(h)");assert.equal(r('lives'),3,type+' hop');
 r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2,type+' hit')
}
for(const type of ['branch','net']){r("start();skid=true;resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),3);r("start();resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),2,type)}
for(const type of ['pole','deer']){r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h)>0?-.9:.9;resolveHazard(h)");assert.equal(r('lives'),3);r("start();let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2)}
r("start();lane=.9;resolveHazard(hazards.find(h=>h.type==='iceSide'))");assert.equal(r('lives'),2);r("start();lane=-.9;resolveHazard(hazards.find(h=>h.type==='iceSide'))");assert.equal(r('lives'),3);
r("start();distance=stars[0].at-1;lane=stars[0].lane;update(.02)");assert.equal(r('starCount'),1);
r("start();distance=length-35");listeners.pointerdown(e(90,100));listeners.pointermove(e(30,100));listeners.pointerup(e(30,100));assert.equal(r('queued'),-1);
r("distance=length-1;update(.04)");assert.equal(r('clean'),1);assert.equal(r('lives'),3);r("for(let i=0;i<10;i++)update(.05)");assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001);assert.equal(r('segmentAt(distance).yaw'),-Math.PI/2);
r("start();distance=length-1;swipe(1);update(.05)");assert.equal(r('lives'),2);assert.equal(r('clean'),0);r("start();distance=length-1;update(.05)");assert.equal(r('lives'),2);
r("start();for(let i=0;i<turnDirs.length;i++){distance=(i+1)*length-45;swipe(turnDirs[i]);distance=(i+1)*length-1;update(.05)}distance=finishAt-1;update(.05)");assert.equal(r('mode'),'done');assert.equal(r('clean'),5);assert.equal(r('lives'),3);r("action('a');draw()");assert.equal(r('mode'),'play');assert.equal(r('score'),0);assert.equal(r('lives'),3);
// Loose board is visible and stationary on the trail axis, while crossing horizontally.
r("start();var board=hazards.find(h=>h.type==='snowboard');distance=board.at-169;speed=90");
assert.match(r('boardCue(board)'),/LOOSE BOARD/);assert.equal(r('board.board'),undefined);
r('distance=board.at-154;updateBoard(board,distance-1,.01)');assert.equal(r('board.board.d'),r('board.at'));let l0=r('board.board.lane');
r('var oldB=distance;distance+=90*.4;updateBoard(board,oldB,.4)');
assert.equal(r('board.board.d'),r('board.at'));assert.ok(r('board.board.lane')>l0);assert.ok(r('board.board.d>distance'));
function runBoard(kind){r("start();distance=board.at-154;speed=90;lane="+(kind==='miss'?.88:0));for(let i=0;i<180&&!r('board.done');i++){r("if("+JSON.stringify(kind)+"==='jump'&&board.board&&boardCue(board).includes('HOP')&&!air)hop();air=Math.max(0,air-.02);let prev=distance;distance+=90*.02;updateBoard(board,prev,.02)")}assert.equal(r('board.board.crossed'),true)}
runBoard('hit');assert.equal(r('lives'),2);assert.equal(r('score'),0);
runBoard('jump');assert.equal(r('lives'),3);assert.equal(r('score'),70);
runBoard('miss');assert.equal(r('lives'),3);assert.equal(r('score'),0);
r('start();distance=board.at-154;updateBoard(board,distance,.1);var oldLane=board.board.lane;updateBoard(board,distance,1);');assert.ok(r('board.board.lane>oldLane'));assert.equal(r('board.board.d'),r('board.at'));
// Branches on alternating attached aspen sides still require a grounded duck.
for(const side of [-1,1]){r("start();let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");skid=true;resolveHazard(branch)");assert.equal(r('lives'),3);assert.equal(r('score'),40);r("start();let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");air=.43;resolveHazard(branch)");assert.equal(r('lives'),2)}
r("start();distance=380;draw()");r("start();distance=board.at-44;updateBoard(board,distance-1,.4);draw()");
console.log('PASS original controls, all hazard classes, true turns, stars/restart; runaway snowboard lateral board ahead, timed hit/jump/miss; left/right attached aspen contact and draw.');

// Real nav pointer surface: begin in center or blank corner, quick sweep either
// direction, continuous thumb reversal, no double-tap requirement.
function thumb(x,y,t,event='pointermove'){now=t;navl[event](e(x,y,event))}
r('start();distance=length-160');thumb(85,24,1000,'pointerdown');thumb(26,25,1130);assert.equal(r('queued'),-1);thumb(26,25,1150,'pointerup');assert.equal(r('held.size'),0);r('distance=length-1;update(.05)');assert.equal(r('clean'),1);r('for(let i=0;i<10;i++)update(.05)');assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001);
r('next=1;distance=2*length-160');thumb(22,70,2000,'pointerdown');thumb(99,72,2130);assert.equal(r('queued'),1);thumb(99,72,2140,'pointerup');r('distance=2*length-1;update(.05)');assert.equal(r('clean'),2);
r('start();distance=100');thumb(60,60,3000,'pointerdown');thumb(12,60,3120);r('for(let i=0;i<5;i++)update(.04)');assert.ok(r('lane<-.24'));assert.ok(r('lean<-.65'));thumb(112,60,3230);r('for(let i=0;i<7;i++)update(.04)');assert.ok(r('vLane>1.8'));assert.ok(r('lean>.65'));assert.equal(r('queued'),0);thumb(112,60,3400,'pointerup');assert.equal(r('held.size'),0);
r('start();distance=length-140');thumb(60,60,4000,'pointerdown');thumb(48,60,4070);thumb(48,60,4090,'pointerup');assert.equal(r('queued'),0,'small drag is ordinary carving');bl.leftpointerdown();bl.leftpointerup();bl.leftpointerdown();bl.leftpointerup();assert.equal(r('queued'),0,'double taps no longer queue turn');
let key=(n,repeat=false,shiftKey=false)=>({key:n,repeat,shiftKey,preventDefault(){}});r('start();distance=length-150');keys.keydown(key('ArrowLeft'));keys.keydown(key('ArrowLeft',true));keys.keyup(key('ArrowLeft'));keys.keydown(key('ArrowLeft'));keys.keyup(key('ArrowLeft'));assert.equal(r('queued'),0);keys.keydown(key('ArrowLeft',false,true));assert.equal(r('queued'),-1);
r('start();var deer=hazards.find(h=>h.type==="deer");distance=deer.at-100;var deerLane=movingLane(deer);distance=deer.at-10');assert.equal(r('movingLane(deer)'),r('deerLane'));
for(const lane of [-.85,.85]) {r('start();lane='+lane+';resolveHazard(hazards.find(h=>h.type==="pole"))');assert.equal(r('lives'),3,'center lift pole has both side clearances');r('start();lane='+lane+';resolveHazard(hazards.find(h=>h.type==="log"))');assert.equal(r('lives'),3,'log visual side clearance matches collision')}
r('start();lane=0;resolveHazard(hazards.find(h=>h.type==="pole"))');assert.equal(r('lives'),2);
r('start();lane=.85;resolveHazard(hazards.find(h=>h.type==="branch"&&h.side<0))');assert.equal(r('lives'),3);r('start();lane=-.85;resolveHazard(hazards.find(h=>h.type==="branch"&&h.side>0))');assert.equal(r('lives'),3);
assert.equal(r('projected({x:0,z:0}).y'),260);assert.ok(r('projected({x:0,z:5000}).y')>87);
console.log('PASS D-pad full swipe HEEL/TOE turns, thumb carve reversal and lean, small drag and double taps not turns, stationary deer, centered pole/log clearances, mirrored aspen');

r('start();lane=0;air=.43;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),3);assert.equal(r('score'),40);
r('start();lane=.80;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),3);assert.equal(r('score'),0);
r('start();lane=0;skid=true;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),2,'low banner cannot be ducked');
assert.ok(r('hazards.some(h=>h.type==="rock"&&h.at>length-100&&h.at<length-45)'));
r('start();distance=length-120;draw()');r('next=1;distance=2*length-120;camYaw=-Math.PI/2;draw()');
console.log('PASS jumpable partial-width SLOW banner, right bypass, visible corner approach spacing & both renderer paths');

r('start();speed=100;distance=500');bl.bpointerdown(e());assert.equal(r('mode'),'play');assert.ok(r('held.has("b")'));r('for(let i=0;i<20;i++)update(.05)');assert.ok(r('speed')<15,'held B substantially slows');assert.ok(r('distance')<540,'braking advances much less than normal');bl.bpointerup(e());assert.equal(r('held.has("b")'),false);r('for(let i=0;i<20;i++)update(.05)');assert.ok(r('speed')>65);
r('action("menu")');assert.equal(r('mode'),'pause');assert.equal(r('held.size'),0);bl.bpointerdown(e());assert.equal(r('mode'),'play');assert.equal(r('held.has("b")'),false,'menu resume B does not brake');bl.bpointerup(e());
r('start();speed=100;distance=500');keys.keydown(key('b'));assert.equal(r('held.has("b")'),true);keys.keyup(key('b'));assert.equal(r('held.has("b")'),false);keys.keydown(key('Escape'));assert.equal(r('mode'),'pause');r('action("menu")');assert.equal(r('mode'),'play');
r('start();var ski=hazards.find(h=>h.type==="skier");distance=ski.at-155;speed=100');assert.match(r('skierCue(ski)'),/HOLD B/);
// Time progresses at identical Blake distance: crossing cannot freeze when the rider brakes.
r('distance=ski.at-149;updateSkier(ski,distance,.05,true);var x0=ski.crossing.lane;updateSkier(ski,distance,.8,true)');assert.ok(r('ski.crossing.lane>x0'));assert.ok(r('!ski.crossing.cleared'));
// Normal unbraked center approach intersects actual crossing; braking holds Blake back.
r('start();next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=0;for(let i=0;i<90&&!ski.done;i++)update(.025)');assert.equal(r('ski.done'),true);assert.equal(r('lives'),2,'unbraked center intersects moving skier');
r('start();next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=0');bl.bpointerdown(e());r('for(let i=0;i<125;i++)update(.025)');assert.equal(r('ski.crossing.cleared'),true);assert.ok(r('distance<ski.at'));assert.equal(r('lives'),3);bl.bpointerup(e());r('for(let i=0;i<300&&!ski.done;i++)update(.025)');assert.equal(r('ski.done'),true);assert.equal(r('lives'),3);assert.equal(r('score'),40);r('for(let i=0;i<10;i++)updateSkier(ski,distance,.1,true)');assert.equal(r('score'),40,'one-time yield score');
r('start();next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=.9;for(let i=0;i<90&&!ski.done;i++)update(.025)');assert.equal(r('lives'),3,'nonintersecting lanes do not hit');
console.log('PASS actual B touch/key hold, smooth slowing/release, Menu pause/B resume, time-based skier crossing, unbraked collision vs brake yield, one-time points and safe nonintersecting lane');

// Safari touch listeners are explicit and non-passive. Each captured touch must
// cancel native swiping and steer even out of the original control bounds.
let prevented=0;function touch(x,y,id=7){return {identifier:id,clientX:x,clientY:y}}function te(type,t,touches=[t]){return {type,cancelable:true,changedTouches:[t],touches,preventDefault(){prevented++}}}
assert.equal(options.touchstart.passive,false);assert.equal(options.touchmove.passive,false);assert.equal(options.touchmove.capture,true);
r('start();distance=length-140');now=20000;navl.pointerdown({...e(104,60,'pointerdown'),pointerType:'touch'});assert.equal(r('padGesture'),null);
navl.touchstart(te('touchstart',touch(105,60)));now=20120;docl.touchmove(te('touchmove',touch(30,60)));assert.equal(r('queued'),-1);assert.ok(r('held.has("left")'));assert.ok(prevented>=2);docl.touchend(te('touchend',touch(30,60),[]));assert.equal(r('held.size'),0);assert.equal(r('activePadTouch'),null);
r('start()');navl.touchstart(te('touchstart',touch(60,60)));now+=100;docl.touchmove(te('touchmove',touch(165,60)));assert.ok(r('held.has("right")'));docl.touchcancel(te('touchcancel',touch(165,60),[]));assert.equal(r('held.size'),0);
r('start();lane=.85;air=.43;resolveHazard(hazards.find(h=>h.type==="iceSide"))');assert.equal(r('lives'),3);r('start();distance=775;draw()');r('distance=1460;next=2;camYaw=0;draw()');
console.log('PASS non-passive native-touch cancel/capture, iOS double input suppression, swipe outside nav, touchcancel cleanup, full-width and side ice collision/draw');
r('start();distance=length-100');now=30000;listeners.touchstart(te('touchstart',touch(220,110,42)));listeners.touchmove(te('touchmove',touch(120,110,42)));assert.equal(r('queued'),-1);listeners.touchend(te('touchend',touch(120,110,42),[]));assert.equal(r('gesture'),null);
console.log('PASS screen swipe also suppresses native touch and preserves gameplay');
