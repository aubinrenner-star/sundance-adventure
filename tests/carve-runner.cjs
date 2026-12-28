const vm=require('vm'),fs=require('fs'),assert=require('assert'),path=require('path');
let listeners={},bl={},navl={},docl={},options={};let now=0,keys={};const g=new Proxy({}, {get:()=>()=>{},set:()=>true});
const cv={getContext:()=>g,addEventListener:(k,v)=>listeners[k]=v,setPointerCapture(){}};
const buttons=['left','right','down','a','b'].map(k=>({dataset:{k},addEventListener:(v,f)=>bl[k+v]=f,setPointerCapture(){}}));
const nav={addEventListener:(k,v,o)=>{navl[k]=v;options[k]=o},setPointerCapture(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})};
const cx=vm.createContext({document:{addEventListener:(k,v,o)=>{docl[k]=v;options[k]=o},querySelector:(s)=>s==='nav'?nav:cv,querySelectorAll:()=>buttons.filter(b=>['a','b'].includes(b.dataset.k))},Image:class{complete=true;naturalWidth=112},window:{addEventListener:(k,v)=>keys[k]=v},performance:{now:()=>now},requestAnimationFrame(){},localStorage:{getItem:()=>null,setItem(){}},console});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/carve-runner/index.html'),'utf8').split('<script>').at(-1).split('</script>')[0],cx);
const r=s=>vm.runInContext('{'+s+'}',cx),e=(x=0,y=0,type='pointermove')=>({clientX:x,clientY:y,pointerId:1,type,preventDefault(){}});
r('ENDLESS=false');
for(const [k,x,y] of [['left',10,60],['right',110,60],['down',60,110]]){bl[k+'pointerdown']=()=>navl.pointerdown(e(x,y,'pointerdown'));bl[k+'pointerup']=()=>navl.pointerup(e(x,y,'pointerup'))}
bl.apointerdown(e());bl.apointerup(e());assert.equal(r('mode'),'play');
bl.leftpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('lane')<-.05);bl.leftpointerup(e());let prev=r('lane');r('update(.05)');assert.ok(r('lane')<prev);assert.ok(r('vLane')<0);
bl.downpointerdown(e());r('update(.05)');assert.equal(r('skid'),true);bl.apointerdown(e());r('update(.05)');assert.equal(r('skid'),false);assert.ok(r('air')>0);bl.downpointerup(e());bl.rightpointerdown(e());r('update(.05);update(.05);update(.05)');assert.ok(r('vLane')>0);bl.rightpointerup(e());bl.downpointerup(e());r('air=0;update(.05)');assert.equal(r('skid'),false);
for(const type of ['rock','log','ice','drift','turkey']){
 r("start(0);let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);air=.43;resolveHazard(h)");assert.equal(r('lives'),3,type+' hop');
 r("start(0);let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2,type+' hit')
}
for(const type of ['branch','net']){r("start(0);skid=true;resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),3);r("start(0);resolveHazard(hazards.find(h=>h.type==='"+type+"'))");assert.equal(r('lives'),2,type)}
for(const type of ['pole','deer']){r("start(0);let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h)>0?-.9:.9;resolveHazard(h)");assert.equal(r('lives'),3);r("start(0);let h=hazards.find(h=>h.type==='"+type+"');distance=h.at;lane=movingLane(h);resolveHazard(h)");assert.equal(r('lives'),2)}
r("start(0);lane=.9;resolveHazard(hazards.find(h=>h.type==='iceSide'))");assert.equal(r('lives'),2);r("start(0);lane=-.9;resolveHazard(hazards.find(h=>h.type==='iceSide'))");assert.equal(r('lives'),3);
r("start(0);distance=stars[0].at-1;lane=stars[0].lane;update(.02)");assert.equal(r('starCount'),1);
r("start(0);distance=length-35");listeners.pointerdown(e(90,100));listeners.pointermove(e(30,100));listeners.pointerup(e(30,100,"pointerup"));assert.equal(r('queued'),-1);
r("distance=length-1;update(.04)");assert.equal(r('clean'),1);assert.equal(r('lives'),3);r("for(let i=0;i<10;i++)update(.05)");assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001);assert.equal(r('segmentAt(distance).yaw'),-Math.PI/2);
r("start(0);distance=length-1;swipe(1);update(.05)");assert.ok(r('falling>0'));r("start(0);distance=length-1;update(.05)");assert.ok(r('falling>0'));assert.equal(r('next'),0);assert.equal(r('camYaw'),0);r('for(let i=0;i<6;i++)update(.05)');assert.equal(r('swipe(-1)'),false,'too late to save');r('for(let i=0;i<40;i++)update(.05)');assert.equal(r('mode'),'over');assert.equal(r('lives'),0);
r("start(0);for(let i=0;i<turnDirs.length;i++){distance=(i+1)*length-45;swipe(turnDirs[i]);distance=(i+1)*length-1;update(.05)}distance=finishAt-1;update(.05)");assert.equal(r('mode'),'done');assert.equal(r('clean'),5);assert.equal(r('lives'),3);r("action('a');draw()");assert.equal(r('mode'),'play');assert.equal(r('score'),0);assert.equal(r('lives'),3);
// Loose board is visible and stationary on the trail axis, while crossing horizontally.
r("start(0);var board=hazards.find(h=>h.type==='snowboard');distance=board.at-169;speed=90");
assert.match(r('boardCue(board)'),/LOOSE BOARD/);assert.equal(r('board.board'),undefined);
r('distance=board.at-154;updateBoard(board,distance-1,.01)');assert.equal(r('board.board.d'),r('board.at'));let l0=r('board.board.lane');
r('var oldB=distance;distance+=90*.4;updateBoard(board,oldB,.4)');
assert.equal(r('board.board.d'),r('board.at'));assert.ok(r('board.board.lane')>l0);assert.ok(r('board.board.d>distance'));
function runBoard(kind){r("start(0);distance=board.at-154;speed=90;lane="+(kind==='miss'?.88:0));for(let i=0;i<180&&!r('board.done');i++){r("if("+JSON.stringify(kind)+"==='jump'&&board.board&&boardCue(board).includes('HOP')&&!air)hop();air=Math.max(0,air-.02);let prev=distance;distance+=90*.02;updateBoard(board,prev,.02)")}assert.equal(r('board.board.crossed'),true)}
runBoard('hit');assert.equal(r('lives'),2);assert.equal(r('score'),0);
runBoard('jump');assert.equal(r('lives'),3);assert.equal(r('score'),70);
runBoard('miss');assert.equal(r('lives'),3);assert.equal(r('score'),0);
r('start(0);distance=board.at-154;updateBoard(board,distance,.1);var oldLane=board.board.lane;updateBoard(board,distance,1);');assert.ok(r('board.board.lane>oldLane'));assert.equal(r('board.board.d'),r('board.at'));
// Branches on alternating attached aspen sides still require a grounded duck.
for(const side of [-1,1]){r("start(0);let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");skid=true;resolveHazard(branch)");assert.equal(r('lives'),3);assert.equal(r('score'),40);r("start(0);let branch=hazards.find(h=>h.type==='branch'&&h.side==="+side+");air=.43;resolveHazard(branch)");assert.equal(r('lives'),2)}
r("start(0);distance=380;draw()");r("start(0);distance=board.at-44;updateBoard(board,distance-1,.4);draw()");
console.log('PASS original controls, all hazard classes, true turns, stars/restart; runaway snowboard lateral board ahead, timed hit/jump/miss; left/right attached aspen contact and draw.');

// Real nav pointer surface: begin in center or blank corner, quick sweep either
// direction, continuous thumb reversal, no double-tap requirement.
function thumb(x,y,t,event='pointermove'){now=t;navl[event](e(x,y,event))}
r('start(0);distance=length-160');thumb(85,24,1000,'pointerdown');thumb(26,25,1130);thumb(26,25,1150,'pointerup');assert.equal(r('queued'),-1);assert.equal(r('held.size'),0);r('distance=length-1;update(.05)');assert.equal(r('clean'),1);r('for(let i=0;i<10;i++)update(.05)');assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001);
r('next=1;distance=2*length-160');thumb(22,70,2000,'pointerdown');thumb(99,72,2130);thumb(99,72,2140,'pointerup');assert.equal(r('queued'),1);r('distance=2*length-1;update(.05)');assert.equal(r('clean'),2);
r('start(0);distance=100');thumb(60,60,3000,'pointerdown');thumb(48,60,3120);r('for(let i=0;i<5;i++)update(.04)');assert.ok(r('lane<-.24'));assert.ok(r('lean<-.65'));thumb(60,60,3230);r('for(let i=0;i<7;i++)update(.04)');assert.ok(r('vLane>1.8'));assert.ok(r('lean>.65'));assert.equal(r('queued'),0);assert.equal(r('lives'),3);thumb(60,60,3400,'pointerup');assert.equal(r('held.size'),0);
r('start(0);distance=length-140');thumb(60,60,4000,'pointerdown');thumb(48,60,4070);thumb(48,60,4090,'pointerup');assert.equal(r('queued'),0,'small drag is ordinary carving');bl.leftpointerdown();bl.leftpointerup();bl.leftpointerdown();bl.leftpointerup();assert.equal(r('queued'),0,'D-pad taps only carve; a turn needs a swipe');
let key=(n,repeat=false,shiftKey=false)=>({key:n,repeat,shiftKey,preventDefault(){}});r('start(0);distance=length-150');keys.keydown(key('ArrowLeft'));keys.keydown(key('ArrowLeft',true));keys.keyup(key('ArrowLeft'));keys.keydown(key('ArrowLeft'));keys.keyup(key('ArrowLeft'));assert.equal(r('queued'),0);keys.keydown(key('ArrowLeft',false,true));assert.equal(r('queued'),-1);
r('start(0);var deer=hazards.find(h=>h.type==="deer");distance=deer.at-100;var deerLane=movingLane(deer);distance=deer.at-10');assert.equal(r('movingLane(deer)'),r('deerLane'));
for(const lane of [-.85,.85]) {r('start(0);lane='+lane+';resolveHazard(hazards.find(h=>h.type==="pole"))');assert.equal(r('lives'),3,'center lift pole has both side clearances');r('start(0);lane='+lane+';resolveHazard(hazards.find(h=>h.type==="log"))');assert.equal(r('lives'),3,'log visual side clearance matches collision')}
r('start(0);lane=0;resolveHazard(hazards.find(h=>h.type==="pole"))');assert.equal(r('lives'),2);
r('start(0);lane=.85;resolveHazard(hazards.find(h=>h.type==="branch"&&h.side<0))');assert.equal(r('lives'),3);r('start(0);lane=-.85;resolveHazard(hazards.find(h=>h.type==="branch"&&h.side>0))');assert.equal(r('lives'),3);
assert.equal(r('projected({x:0,z:0}).y'),260);assert.ok(r('projected({x:0,z:5000}).y')>87);
console.log('PASS D-pad full swipe HEEL/TOE turns, thumb carve reversal and lean, small drag and double taps not turns, stationary deer, centered pole/log clearances, mirrored aspen');

r('start(0);lane=0;air=.43;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),3);assert.equal(r('score'),40);
r('start(0);lane=.80;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),3);assert.equal(r('score'),0);
r('start(0);lane=0;skid=true;resolveHazard(hazards.find(h=>h.type==="banner"))');assert.equal(r('lives'),2,'low banner cannot be ducked');
assert.ok(r('hazards.some(h=>h.type==="rock"&&h.at>length-100&&h.at<length-45)'));
r('start(0);distance=length-120;draw()');r('next=1;distance=2*length-120;camYaw=-Math.PI/2;draw()');
console.log('PASS jumpable partial-width SLOW banner, right bypass, visible corner approach spacing & both renderer paths');

r('start(0);hazards.length=0;stars.length=0;speed=84;distance=50');bl.bpointerdown(e());assert.equal(r('mode'),'play');assert.ok(r('held.has("b")'));assert.equal(r('boosting()'),true);assert.equal(r('riderPoseKind()'),'boost');r('for(let i=0;i<20;i++)update(.05)');assert.ok(r('speed')>105,'held B substantially accelerates');assert.ok(r('distance')>145,'boost advances more than normal');bl.bpointerup(e());assert.equal(r('held.has("b")'),false);assert.equal(r('boosting()'),false);assert.notEqual(r('riderPoseKind()'),'boost');r('for(let i=0;i<20;i++)update(.05)');assert.ok(r('speed')<105);
r('action("menu")');assert.equal(r('mode'),'pause');assert.equal(r('held.size'),0);bl.bpointerdown(e());assert.equal(r('mode'),'play');assert.equal(r('held.has("b")'),false,'menu resume B does not boost');bl.bpointerup(e());
r('start(0);speed=100;distance=50');keys.keydown(key('b'));assert.equal(r('held.has("b")'),true);keys.keyup(key('b'));assert.equal(r('held.has("b")'),false);keys.keydown(key('Escape'));assert.equal(r('mode'),'pause');r('action("menu")');assert.equal(r('mode'),'play');
r('start(0);var ski=hazards.find(h=>h.type==="skier");distance=ski.at-155;speed=100');assert.match(r('skierCue(ski)'),/HOLD ↓ OR HOP/);
// Time progresses at identical Blake distance: crossing cannot freeze when the rider brakes.
r('distance=ski.at-149;updateSkier(ski,distance,.05,true);var x0=ski.crossing.lane;updateSkier(ski,distance,.8,true)');assert.ok(r('ski.crossing.lane>x0'));assert.ok(r('!ski.crossing.cleared'));
// Normal unbraked center approach intersects actual crossing; braking holds Blake back.
r('start(0);next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=0;for(let i=0;i<90&&!ski.done;i++)update(.025)');assert.equal(r('ski.done'),true);assert.equal(r('lives'),2,'unbraked center intersects moving skier');
r('start(0);next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=0');bl.downpointerdown(e());r('for(let i=0;i<125;i++)update(.025)');assert.equal(r('ski.crossing.cleared'),true);assert.ok(r('distance<ski.at'));assert.equal(r('lives'),3);bl.downpointerup(e());r('for(let i=0;i<300&&!ski.done;i++)update(.025)');assert.equal(r('ski.done'),true);assert.equal(r('lives'),3);assert.equal(r('score'),40);r('for(let i=0;i<10;i++)updateSkier(ski,distance,.1,true)');assert.equal(r('score'),40,'one-time yield score');
r('start(0);next=3;hazards.forEach(h=>{if(h!==ski)h.done=true});distance=ski.at-149;speed=100;lane=.9;for(let i=0;i<90&&!ski.done;i++)update(.025)');assert.equal(r('lives'),3,'nonintersecting lanes do not hit');
console.log('PASS actual B touch/key boost/release and Down yield, Menu pause/B resume, time-based skier crossing, unbraked collision vs brake yield, one-time points and safe nonintersecting lane');

// Safari touch listeners are explicit and non-passive. Each captured touch must
// cancel native swiping and steer even out of the original control bounds.
let prevented=0;function touch(x,y,id=7){return {identifier:id,clientX:x,clientY:y}}function te(type,t,touches=[t]){return {type,cancelable:true,changedTouches:[t],touches,preventDefault(){prevented++}}}
assert.equal(options.touchstart.passive,false);assert.equal(options.touchmove.passive,false);assert.equal(options.touchmove.capture,true);
r('start(0);distance=length-140');now=20000;navl.pointerdown({...e(104,60,'pointerdown'),pointerType:'touch'});assert.equal(r('padGesture'),null);
navl.touchstart(te('touchstart',touch(105,60)));now=20120;docl.touchmove(te('touchmove',touch(30,60)));assert.equal(r('queued'),-1,'fires before lift');assert.ok(r('held.has("left")'));assert.ok(prevented>=2);docl.touchend(te('touchend',touch(30,60),[]));assert.equal(r('queued'),-1);assert.equal(r('held.size'),0);assert.equal(r('activePadTouch'),null);
r('start(0)');navl.touchstart(te('touchstart',touch(60,60)));now+=100;docl.touchmove(te('touchmove',touch(165,60)));assert.ok(r('held.has("right")'));docl.touchcancel(te('touchcancel',touch(165,60),[]));assert.equal(r('held.size'),0);
r('start(0);lane=.85;air=.43;resolveHazard(hazards.find(h=>h.type==="iceSide"))');assert.equal(r('lives'),3);r('start(0);distance=775;draw()');r('distance=1460;next=2;camYaw=0;draw()');
console.log('PASS non-passive native-touch cancel/capture, iOS double input suppression, swipe outside nav, touchcancel cleanup, full-width and side ice collision/draw');
r('start(0);distance=length-100');now=30000;listeners.touchstart(te('touchstart',touch(220,110,42)));listeners.touchmove(te('touchmove',touch(120,110,42)));assert.equal(r('queued'),-1);listeners.touchend(te('touchend',touch(120,110,42),[]));assert.equal(r('queued'),-1);assert.equal(r('gesture'),null);
console.log('PASS screen swipe also suppresses native touch and preserves gameplay');

// Up/down are playable from the actual D-pad surface without A/B buttons.
r('start(0);distance=55');now=31000;navl.pointerdown(e(60,95,'pointerdown'));now+=90;navl.pointermove(e(60,28));assert.ok(r('air')>.5);navl.pointerup(e(60,28,'pointerup'));r('update(.05)');assert.ok(r('height()')>0);assert.equal(r('mode'),'play');
r('start(0);distance=55;speed=100');now=32000;navl.pointerdown(e(60,23,'pointerdown'));now+=90;navl.pointermove(e(60,100));assert.ok(r('swipeBrake>.6'));r('for(let i=0;i<16;i++)update(.05)');assert.equal(r('skid'),true);assert.ok(r('speed>=80'));navl.pointerup(e(60,100,'pointerup'));r('for(let i=0;i<27;i++)update(.05)');assert.ok(r('speed>65'));assert.equal(r('skid'),false);
// Native touch path is not dependent on pointer event duplication; captured end releases.
r('start(0);distance=55');now=33000;navl.touchstart(te('touchstart',touch(58,95,61)));now+=85;docl.touchmove(te('touchmove',touch(58,30,61)));assert.ok(r('air')>.5);docl.touchend(te('touchend',touch(58,30,61),[]));assert.equal(r('activePadTouch'),null);
r('start(0);distance=55;speed=90');now=34000;navl.touchstart(te('touchstart',touch(57,24,62)));now+=85;docl.touchmove(te('touchmove',touch(57,97,62)));assert.ok(r('swipeBrake>.6'));docl.touchcancel(te('touchcancel',touch(57,97,62),[]));assert.equal(r('held.size'),0);
// Full swipe off-corner is NEVER silently ignored; wrong turn cannot queue or rotate.
r('start(0);distance=180');now=35000;thumb(70,60,now,'pointerdown');thumb(15,60,now+95);thumb(15,60,now+100,'pointerup');assert.equal(r('lives'),3,'an early swipe is ordinary carving');assert.equal(r('queued'),0);assert.equal(r('next'),0);assert.equal(r('camYaw'),0);
r('start(0);distance=length-120');now=36000;thumb(30,60,now,'pointerdown');thumb(100,60,now+95);thumb(100,60,now+100,'pointerup');assert.equal(r('lives'),3,'a wrong swipe warns; still time to correct before the lip');assert.equal(r('queued'),0);
r('start(0);distance=length-1;update(.05)');assert.ok(r('falling>0'));r('for(let i=0;i<60;i++)update(.05)');assert.equal(r('mode'),'over');
console.log('PASS actual pointer/touch D-pad vertical swipes, hop, down duck+brake then release, early/wrong wall collision & hard-stop until explicit correct swipe');

// Random layout safety, deterministic repeatability, and actual full-course solver.
// All seeds use existing engine runtime; no alternate game physics.
let layouts=new Set(),routes=new Set();
for(let seed=1;seed<=100;seed++){
 r('start('+seed+')');
 assert.equal(r('routeSafe(turnDirs)'),true);
 assert.equal(r('hazards.length'),BASE_COUNT());
 assert.equal(r('hazards.every((h,i)=>!i||h.at-hazards[i-1].at>=55)'),true);
 assert.equal(r('hazards.every(h=>h.at%length>=45&&h.at%length<=length-52)'),true);
 assert.equal(r('stars.every(s=>!hazards.some(h=>Math.abs(h.at-s.at)<32))'),true);
 const sig=r('JSON.stringify([turnDirs,hazards.map(h=>[h.type,h.at,h.lane,h.side]),stars.map(s=>[s.at,s.lane])])');
 layouts.add(sig);routes.add(r('turnDirs.join(",")'));r('start('+seed+')');assert.equal(r('JSON.stringify([turnDirs,hazards.map(h=>[h.type,h.at,h.lane,h.side]),stars.map(s=>[s.at,s.lane])])'),sig);
}
function BASE_COUNT(){return r('BASE_HAZARDS.length')}
assert.equal(layouts.size,100);assert.ok(routes.size>8);
for(let seed=1;seed<=12;seed++){
 r('start('+seed+')');
 // A skilled but forgiving controller uses real steer, hop, duck, brake and
 // turn controls. It anticipates the visible blocker/turn only.
 for(let i=0;i<6500&&r("mode==='play'");i++){
  r(`{
    held.clear();let rem=(next+1)*length-distance;
    if(next<turnDirs.length&&rem<130&&rem>0&&queued!==turnDirs[next])swipe(turnDirs[next]);
    let h=hazards.find(h=>!h.done&&h.at>=distance-1&&h.at-distance<158),target=0;
    if(h){let d=h.at-distance;
      if(h.type==='skier'||h.type==='snowboard'){let live=h.type==='skier'?h.crossing:h.board;if(!live?.cleared&&d<145)held.add('down');}
      else if(h.type==='branch'||h.type==='net'){if(d<60)held.add('down')}
      else if(h.type==='ice'||h.type==='drift'||h.type==='log'||h.type==='banner'){if(d/Math.max(12,speed)<.49&&air<=0)hop()}
      else if(h.type==='iceSide')target=-h.lane*.78;
      else if(['rock','deer','pole','turkey'].includes(h.type))target=(h.lane>0?-1:1)*.78;
    }
    if(lane<target-.08)held.add('right');else if(lane>target+.08)held.add('left');
    update(.02)
   }`)
 }
 assert.equal(r('mode'),'done','playable seed '+seed+' at '+r('distance')+' lives '+r('lives'));
 assert.equal(r('clean'),5,'all turns executed explicitly');
 assert.ok(r('lives>=1'),'survivable seed '+seed);
}
console.log('PASS 100 unique reproducible safe seeded layouts / '+routes.size+' true route combinations; 12 real full-course randomized runs complete with correct turns');

// User-reported regression: continuous large thumb wiggles used to cause
// wall/early turn deaths every time an anchor reset. No release => never turn.
for(const d of [180,r("length")-130]){
 r('start(0);distance='+d);let t=42000;thumb(20,60,t,'pointerdown');
 for(let i=0;i<8;i++){t+=75;thumb(i%2===0?100:20,60,t);r('update(.01)');assert.ok(r('queued===0||queued===turnDirs[next]||next>0'));assert.equal(r('lives'),3)}
 thumb(100,60,t+20,'pointerup');assert.ok(r('queued===0||queued===turnDirs[0]'));assert.equal(r('lives'),3,'wiggling costs nothing');
}
r('start(0);distance=length-130');thumb(110,60,43000,'pointerdown');thumb(20,60,43100);assert.equal(r('queued'),-1);thumb(20,60,43130,'pointerup');assert.equal(r('queued'),-1);
r('start(0);distance=length-130');thumb(110,60,44000,'pointerdown');thumb(20,60,44550);thumb(20,60,44570,'pointerup');assert.equal(r('queued'),-1,'a slow held drag still turns');
// Previously hard-coded .34 lane radius falsely collided with the moving skier
// when its rendered body and Blake's board were separated by ~39 pixels.
r('start(0);ski.crossing={age:1.465,lane:0,cleared:false,braked:false};distance=ski.at;lane=.32;updateSkier(ski,distance-.1,.001,false)');assert.equal(r('lives'),3,'clear skier-side gap');assert.equal(r('ski.done'),true);
r('start(0);ski.crossing={age:1.465,lane:0,cleared:false,braked:false};distance=ski.at;lane=0;air=.43;updateSkier(ski,distance-.1,.001,false)');assert.equal(r('lives'),3);assert.match(r('toast'),/SKIER HOP/);
r('start(0);ski.crossing={age:1.465,lane:0,cleared:false,braked:false};distance=ski.at;lane=0;updateSkier(ski,distance-.1,.001,false)');assert.equal(r('lives'),2);
r('start(0);distance=30;hazards.forEach(h=>h.done=true);held.add("down");for(let i=0;i<100;i++)update(.02)');assert.ok(r('speed>=80'));assert.ok(r('distance>100'));assert.equal(r('skid'),true);
console.log('PASS reported large continuous wiggle false turn reproduced and prevented; fresh lift/flick and hold discrimination; close visual skier gap, real hit and hop; sustained Down keeps moving.');
r('start(0);distance=length-38;hazards.forEach(h=>{if(h.at<length)h.done=true})');thumb(105,60,70000,'pointerdown');thumb(20,60,70085);thumb(20,60,70100,'pointerup');assert.ok(r('distance>length-.02'));assert.ok(r('lean<-.7'));r('update(.016)');assert.equal(r('clean'),1,'turn commits within a frame at safe lip');r('for(let i=0;i<7;i++)update(.016)');assert.ok(Math.abs(r('camYaw')+Math.PI/2)<.001,'full corner rotation within .13s');
r('start(0);distance=length-38;let obstacle=hazards.find(h=>h.at===475);obstacle.at=length-20;swipe(-1)');assert.equal(r('distance'),502,'turn does not jump over an unpassed obstacle');
for(const h of [.35,.65,.95]){r('start(0);let d=hazards.find(h=>h.type==="deer");lane=d.lane;resolveHazard(d,lane,'+h+')');assert.equal(r('lives'),3);assert.match(r('toast'),/DEER HOP/)}
r('start(0);let d=hazards.find(h=>h.type==="deer");lane=d.lane;resolveHazard(d,lane,0)');assert.equal(r('lives'),2);
r('start(0);ski.crossing={age:1.465,lane:0,cleared:false,braked:false};distance=ski.at;lane=0;air=.11;updateSkier(ski,distance-.1,.001,false)');assert.equal(r('lives'),3);assert.match(r('toast'),/SKIER HOP/);
console.log('PASS flick immediate safe-corner entry, 0.11s animation, no hazard skip, deer hop and broad skier hopping window');
// One continuous touch can take two corners.
r('start(0);distance=length-200;hazards.length=0;stars.length=0');thumb(100,60,45000,'pointerdown');thumb(60,60,45050);assert.equal(r('queued'),-1);r('distance=length-1;update(.02);distance=2*length-200');thumb(100,60,46000);assert.equal(r('queued'),1);thumb(100,60,46010,'pointerup');
// After crossing the edge, no late rescue; air + down drops straight into a duck.
r('start(0);hazards.length=0;distance=length-1;update(.05);update(.05)');assert.ok(r('falling>0'));assert.equal(r('swipe(-1)'),false);r('update(.05)');assert.equal(r('next'),0);
r('start(0);hazards.length=0;hop();update(.1);swipeDown();update(.05);update(.05)');assert.equal(r('skid'),true);assert.equal(r('air'),0);
console.log('PASS two corners in one touch, no false late rescue, air-to-duck');

// A swipe already under way when a run ends cannot silently begin a new run.
// Result explicitly advertises A/B retry; screen and D-pad gestures stay inert.
r('start(0);distance=880;end(false)');now+=100;
navl.pointerdown(e(60,60,'pointerdown'));navl.pointermove(e(15,60));navl.pointerup(e(15,60,'pointerup'));
assert.equal(r('mode'),'over','direction gesture must leave the results visible');assert.equal(r('distance'),880);
listeners.pointerdown(e(220,110,'pointerdown'));listeners.pointermove(e(120,110));listeners.pointerup(e(120,110,'pointerup'));
assert.equal(r('mode'),'over');assert.equal(r('distance'),880);
navl.touchstart(te('touchstart',touch(60,60,81)));docl.touchmove(te('touchmove',touch(120,60,81)));docl.touchend(te('touchend',touch(120,60,81),[]));
assert.equal(r('mode'),'over');assert.equal(r('activePadTouch'),null);
bl.apointerdown(e());bl.apointerup(e());assert.equal(r('mode'),'play');assert.equal(r('distance'),0);
r("mode='title';resetPad()");navl.pointerdown(e(60,60,'pointerdown'));navl.pointerup(e(60,60,'pointerup'));assert.equal(r('mode'),'play','title still starts on D-pad');
const clothing=r("JSON.stringify(riderGear({board:true,boots:true,bindings:true,blackpants:true,jacket:false,gloves:false}))");
assert.equal(JSON.parse(clothing).jacket,false);assert.equal(JSON.parse(clothing).gloves,false);
console.log('PASS explicit A/B results retry, no accidental restart from pad/screen/touch gestures, title D-pad starts, existing clothing not invented');

// Build349 cliff/turn regression: no turn before visible prompt, wrong swipe cancels
// an existing selection, and marked outside cliff edges can actually be fallen from.
r('start(0);distance=length-260');now+=100;thumb(105,60,now,'pointerdown');thumb(15,60,now+90);thumb(15,60,now+100,'pointerup');assert.equal(r('queued'),0);
r('distance=length-1;update(.05)');assert.ok(r('falling>0'));assert.equal(r('next'),0);
r('start(0);distance=length-140;swipe(-1);swipe(1)');assert.equal(r('queued'),0);r('distance=length-1;update(.05)');assert.ok(r('falling>0'));
r('start(0);distance=length-140;swipe(1);swipe(-1)');assert.equal(r('queued'),-1);r('distance=length-1;update(.05)');assert.equal(r('next'),1);
for(const dir of [-1,1]) {
 r('start(0);turnDirs[0]='+dir+';segments[0].dir='+dir+';distance=length-80;hazards.length=0;lane='+(-dir*.90)+';vLane='+(-dir*2.25)+';held.add("'+(dir<0?'right':'left')+'");for(let i=0;i<10&&!falling;i++)update(.02)');
 assert.ok(r('falling>0 && fallSide==='+(-dir)));assert.equal(r('next'),0);assert.equal(r('swipe('+dir+')'),false);r('for(let i=0;i<70;i++)update(.02)');assert.equal(r('mode'),'over');
}
r('start(0);hazards.length=0;distance=100;lane=.90;held.add("right");for(let i=0;i<20;i++)update(.02)');assert.equal(r('falling'),0);assert.ok(r('lane<=.91'));
console.log('PASS cue-window only, wrong swipe cancels turn, correct swipe recovers before lip, real marked outer side cliffs and ordinary snowbanks');

// B is grounded-only and never overrides jump, skids, falling or CPU brake.
r('start(0);hazards.length=0;stars.length=0;held.add("b");hop()');assert.equal(r('boosting()'),false);assert.notEqual(r('riderPoseKind()'),'boost');
r('air=0;swipeDown();update(.02)');assert.equal(r('boosting()'),false);assert.equal(r('skid'),true);
r('start(0);hazards.length=0;distance=length-1;held.add("b");update(.05)');assert.ok(r('falling>0'));assert.equal(r('boosting()'),false);
r('start(0);withKelsie(()=>{held.add("b");if(!yieldBraking()||boosting())throw Error("CPU brake changed")})');
r('start(0);hazards.length=0;stars.length=0;held.add("b");draw()');assert.equal(r('score'),0);assert.equal(r('lives'),3);
console.log('PASS B grounded boost selects approved crouch, normal release, no boost over hop/skid/fall, CPU intact, no reward changes');
