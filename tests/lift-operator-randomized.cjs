const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const R=require('../dist/lift-operator/js/roster.js');
test('quad chair: paired chickens use one seat, heavy rider tilts loaded chair toward their side',()=>{
 assert.equal(R.RIDERS['chicken-white'],undefined);assert.equal(R.RIDERS['chicken-brown'],undefined);assert.equal(R.RIDERS.chickens.count,2);assert.equal(R.RIDERS['student-4'],undefined);assert.equal(R.RIDERS.skier,undefined);
 assert.equal(R.QUAD_HALF,46);assert.equal(R.chairSpeed(0),34);assert.equal(R.chairSpeed(23),42);for(let n=1;n<24;n++)assert.ok(R.chairSpeed(n)>R.chairSpeed(n-1));assert.ok(R.seatLayout(['bear','yeti','shrek','santa']).total<=88);assert.ok(R.canLoad(['blake','kelly','chickens','tom']));assert.ok(!R.canLoad(['blake','kelly','chickens','tom','rob']));
 const l=R.chairSlope([{id:'bear',slot:54},{id:'blake',slot:114}]),r=R.chairSlope([{id:'blake',slot:54},{id:'bear',slot:114}]);assert.ok(l<-.05&&r>.05);assert.ok(Math.abs(l+r)<1e-9);assert.equal(R.chairSlope([{id:'tom',slot:64},{id:'tom',slot:104}]),0);
});

test('1000 varied 24-chair shifts: first two fixed, all riders present, tiers ascend, every combo feasible',()=>{
 let mixedDottie=0,dottieNun=0;const uniques=new Set();for(let seed=1;seed<=1000;seed++){
 const s=R.makeShift(seed);assert.equal(s.length,24);assert.deepEqual(s[0][1],['blake','tom']);assert.deepEqual(s[1][1],['kelly','kenz']);assert.equal(new Set(s.flatMap(c=>c[1])).size,Object.keys(R.RIDERS).length);
 for(let n=0;n<s.length;n++){assert.ok(R.canLoad(s[n][1],s[n][2]));if(s[n][1].includes('aubin-moon')){assert.ok(n>=12);assert.ok(!s[n][1].some(id=>['ollie','rj','dottie','student-1','student-2','student-3','aubin','aubin-bowl'].includes(id)))}if(n)assert.ok(s[n][2]>=s[n-1][2]);assert.ok(s[n][1].every(id=>R.RIDERS[id].tier<=s[n][2]));if(s[n][1].includes('dottie')&&!s[n][1].some(id=>['blake','aubin','aubin-bowl','jt','rj'].includes(id)))mixedDottie++;if(s[n][1].includes('dottie')&&s[n][1].includes('nun'))dottieNun++}
 assert.equal(new Set(s.map(c=>c[1].length)).size,3);uniques.add(s.slice(2).map(c=>c[1].join(',')).join('|'))}assert.equal(uniques.size,1000);assert.ok(mixedDottie>0);assert.ok(dottieNun>0);assert.ok(R.RIDERS.shrek);assert.ok(R.RIDERS['aubin-moon']);assert.ok(!R.canLoad(['aubin-moon','dottie'],3));assert.ok(!R.canLoad(['aubin-moon','rj'],4));assert.ok(!R.canLoad(['aubin-moon','aubin'],4));assert.ok(R.canLoad(['aubin-moon','blake'],3));assert.ok(R.TIER_SPEEDS.every((v,i)=>!i||v>R.TIER_SPEEDS[i-1]));assert.ok(R.TIER_GRAB.every((v,i)=>!i||v<R.TIER_GRAB[i-1]));
});
test('native render and play actual full randomized shift, heart retries, ordinary title and hidden roster',async()=>{
 const base=path.resolve(__dirname,'../dist/lift-operator');GlobalFonts.registerFromPath(path.join(base,'assets/monogram-extended.ttf'),'Mono');
 const images={};for(const id of Object.keys(R.RIDERS)){const file='assets/riders/'+id+'.png';images[file]=await loadImage(path.join(base,file));const crop=R.RIDERS[id].crop;if(crop){assert.ok(crop[0]+crop[2]<=images[file].width&&crop[1]+crop[3]<=images[file].height);assert.ok(crop[2]/crop[3]*R.RIDERS[id].height<=R.RIDERS[id].seat)}else{assert.ok(images[file].height<=R.RIDERS[id].height*2+1);assert.ok(images[file].width<=R.RIDERS[id].seat*2)}}
 images['assets/pine.png']=await loadImage(path.join(base,'assets/pine.png'));
 const canvas=createCanvas(320,288),g=canvas.getContext('2d'),node={textContent:'',addEventListener(){},classList:{add(){},remove(){}}},events=[];
 const gg=new Proxy(g,{get(o,k){if(k==='drawImage')return(im,...a)=>o.drawImage(im.actual||im,...a);const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}});
 class Img{constructor(){return new Proxy({}, {set(o,k,v){if(k==='src'){o.actual=images[v];o.src=v}return true},get(o,k){if(k==='complete')return !!o.actual;if(k==='width'||k==='naturalWidth')return o.actual?.width;if(k==='height'||k==='naturalHeight')return o.actual?.height;return o[k]}})}}
 const receipts=[],cues=[],w={parent:{postMessage:m=>receipts.push(m)},LiftRoster:R,SundanceAudio:{scene:id=>cues.push('scene:'+id),effect:id=>cues.push(id),state:id=>cues.push('state:'+id)},dispatchEvent:e=>events.push(e.detail)},doc={getElementById:id=>id==='screen'?{width:320,height:288,getContext:()=>gg}:node,querySelectorAll:()=>[],addEventListener(){},fonts:{load:()=>Promise.resolve()}};
 const c=vm.createContext({window:w,location:{search:'?liftSession=qa',origin:'https://game.local'},URLSearchParams,document:doc,Image:Img,performance:{now:()=>0},requestAnimationFrame(){},addEventListener(){},CustomEvent:class{constructor(n,o){this.detail=o.detail}},localStorage:{getItem:()=>null,setItem(){}},console});vm.runInContext(fs.readFileSync(path.join(base,'js/game.js'),'utf8'),c);const run=s=>vm.runInContext(s,c);
 // No cast gallery: the title stays ordinary and arrows cannot reveal riders.
 run('mode="title";draw()');fs.writeFileSync('/tmp/lift-title233.png',canvas.toBuffer('image/png'));
 for(const key of ['up','down','left','right','b']){run('press('+JSON.stringify(key)+')');assert.equal(run('mode'),'title');}
 const source=fs.readFileSync(path.join(base,'js/game.js'),'utf8');assert.ok(!source.includes('MEET THE LINE')&&!source.includes('START SHIFT'));assert.ok(source.includes('B: SLOW CHAIR')&&source.includes('A: BUMP CHAIR'));
 run('newShift();shift=makeShift(27);begin();press("a");grab();for(let j=0;j<500;j++)step(1/60)');assert.equal(run('hearts'),2,'first tier retry cannot refill hearts');
 run('newShift();shift=makeShift(42);begin()');
 for(let i=0;i<24;i++){
 assert.equal(run('n'),i);assert.equal(run('run.speed'),run('operatingSpeed(n)'));assert.ok(run('run.total')<=88.00001);assert.ok(run('run.riders.every(r=>Math.abs(r.slot-LINE)+r.w/2<=QUAD_HALF)'));if(run('mode')==='checkpoint'){assert.equal(run('hearts'),3);run('draw();press("a")');}run('press("a");keys.b=true');
 for(let j=0;j<1000&&run('run.state==="load"');j++){run('if(ready())keys.b=false;step(1/60);if(run.chair>=LINE-1&&ready())grab()')}
 assert.equal(run('run.state'),'ride','chair '+i+' '+run('shift[n][0]'));
 if(i===12){run('draw()');fs.writeFileSync('/tmp/lift-bonus-first.png',canvas.toBuffer('image/png'))}if(i===22){run('draw()');fs.writeFileSync('/tmp/lift-actual-chair.png',canvas.toBuffer('image/png'))}if(run('run.riders.some(r=>r.id==="aubin-moon")')){run('draw()');fs.writeFileSync('/tmp/lift-mooning-qa.png',canvas.toBuffer('image/png'))}
 run('keys.b=false;for(let j=0;j<130;j++)step(1/60)');
 if(i===11){assert.equal(run('mode'),'done');assert.equal(events.length,0);assert.equal(receipts.at(-1).status,'complete');assert.equal(receipts.at(-1).chairs,12);run('draw()');fs.writeFileSync('/tmp/lift-shift-complete.png',canvas.toBuffer('image/png'));run('press("down");press("a")');assert.equal(run('n'),12);}
 }
 assert.equal(run('n'),24);assert.equal(events.length,0);run("if(mode==='card')press('a');press('start');press('b');press('down');press('a')");assert.equal(events[0].status,'win');assert.equal(events[0].chairs,24);assert.equal(events.length,1);assert.equal(receipts.filter(r=>r.status==='complete').length,1);assert.ok(cues.includes('scene:lift-operator'));assert.ok(cues.includes('lift-operator-bonk'));assert.ok(cues.includes('game-correct'));assert.ok(cues.includes('game-success'));assert.equal(cues.filter(v=>v==='state:checkpoint').length,4);
 for(let seed=1;seed<=30;seed++){const result=run('newShift();shift=makeShift('+seed+');begin();(()=>{for(let i=0;i<64;i++){if(mode===\'done\'){press(\'down\');press(\'a\')}if(mode===\'checkpoint\')press(\'a\');press(\'a\');keys.b=true;for(let j=0;j<1000&&run.state===\'load\';j++){if(ready())keys.b=false;step(1/60);if(run.chair>=LINE-1&&ready())grab()}if(run.state!==\'ride\')return [i,shift[i][0],run.why];keys.b=false;while(mode===\'play\'&&run?.state===\'ride\')step(1/60)}return n})()');assert.equal(result,64,'seed '+seed+' '+JSON.stringify(result));}
 // End immediately at exactly 12, not an earned replay exit or duplicate win.
 run("newShift();shift=makeShift(88);begin();for(let i=0;i<12;i++){if(mode==='checkpoint')press('a');press('a');keys.b=true;while(run.state==='load'){if(ready())keys.b=false;step(1/60);if(run.chair>=LINE-1&&ready())grab()}keys.b=false;while(mode==='play'&&run?.state==='ride')step(1/60)}");
 assert.equal(run('mode'),'done');assert.equal(receipts.at(-1).status,'complete');const beforeEnd=events.length;run("press('a')");assert.equal(events.length,beforeEnd+1);assert.equal(events.at(-1).chairs,12);assert.equal(events.at(-1).status,'win');assert.equal(run('mode'),'title');
 assert.ok(run('operatingSpeed(12)>operatingSpeed(11)&&operatingSpeed(40)>operatingSpeed(24)&&operatingSpeed(80)>operatingSpeed(40)'));
 // B remains the slow-chair input live, but cannot abandon a shift accidentally.
 run("newShift();press('a');down('b');step(.2);keys.b=false");assert.equal(run('mode'),'play');assert.ok(run('run.power<3'));
 run("press('start')");const pausedState=run('JSON.stringify([n,hearts,score,stars,run])'),existingEvents=events.length;
 run("press('b');draw()");assert.equal(run('mode'),'exit-confirm');assert.equal(events.length,existingEvents);
 run("for(let i=0;i<120;i++)step(1/60);press('b')");assert.equal(run('mode'),'pause');assert.equal(run('JSON.stringify([n,hearts,score,stars,run])'),pausedState);
 run("press('b');press('a')");assert.equal(run('mode'),'pause','default A stays');
 run("press('b');press('down');press('a');press('a')");assert.equal(events.length,existingEvents+1);assert.equal(events.at(-1).status,'quit');
 run("newShift();mode='over';press('b');press('b')");assert.equal(run('mode'),'over');assert.equal(events.length,existingEvents+1);
 run("newShift();press('a');run.riders.forEach(r=>r.x=r.slot);run.chair=LINE;grab();press('start');press('b');press('down');press('a')");
 assert.equal(events.at(-1).status,'quit');assert.equal(events.at(-1).chairs,0);assert.equal(events.at(-1).stars,0,'loaded but not completed chair cannot invalidate quit receipt');assert.equal(events.length,existingEvents+2);
 console.log('PASS paused Lift Operator B confirm, exact live timer/state, retryable loss cancel, B slow unchanged, one quit report');
 for(const [left,right,sign] of [['bear','chickens',-1],['chickens','bear',1]]){
  run("newShift();shift[0]=['PAIR',["+JSON.stringify(left)+","+JSON.stringify(right)+"],0];begin();press('a');run.riders.forEach(r=>r.x=r.slot);run.chair=LINE;grab();for(let j=0;j<15;j++)step(1/60);draw()");
  assert.equal(run('run.riders.length'),2);assert.ok(run('run.tilt')*sign>.04);fs.writeFileSync('/tmp/lift-tilt-'+sign+'.png',canvas.toBuffer('image/png'));
 }

});
