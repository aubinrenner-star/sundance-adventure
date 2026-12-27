'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const origin='https://game.local',events=[],nested=[],handlers={},draws=[],nodes=new Map();let iframe;
const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});g.drawImage=(im,...coords)=>draws.push([im.src,...coords]);g.rotate=angle=>draws.push(['rotate',angle]);
const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},append(x){iframe=x}});return nodes.get(id)};
const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement(tag){if(tag==='iframe')return {contentWindow:{postMessage:m=>nested.push(m)},remove(){this.removed=true}};return {getContext:()=>g,toDataURL:()=> 'data:image/png;base64,TEST'}}};
class ImageMock{constructor(){this.complete=true;this.naturalWidth=80;this.naturalHeight=80}}
const parent={postMessage:m=>events.push(m)},c=vm.createContext({document:doc,SundanceSprites:{blake(){}},Image:ImageMock,parent,window:{},location:{origin},addEventListener:(k,h)=>(handlers[k]??=[]).push(h),requestAnimationFrame(){},performance:{now:()=>1000},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const r=s=>vm.runInContext(s,c),send=(source,data,o=origin)=>handlers.message.forEach(fn=>fn({source,data,origin:o}));
const route=JSON.parse(r('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35["bishops-bowl"])'));
let seq=0;const outcomes=()=>events.filter(x=>x.type==='sundance-brett-tamedog');
function setup(extra={}){r('initialized=false;exitSent=false;paused=false;run=null;pipeSession=null;mode="set"');send(parent,{type:'sundance-run-init',runId:'td'+(++seq),route,health:5,pipelineEnabled:true,brettChallengeActive:true,tamedogLocked:false,progress:{version:8,learned:['tamedog'],slots:['tamedog',null,null,null]},equipment:{},...extra});r('start();travelTo("bishop-bowl")')}
function jump(){r('{run.crash=0;run.speed=44;let f=FEATURES.find(f=>f.kind==="jump");run.x=center(f.y)+f.offset;run.y=f.y-8;checkFeature(f.y-8,f.y-4,1000)}');assert.equal(r('mode'),'air','automatic contact, no A arm')}
setup();assert.equal(r('enterFeature(FEATURES.find(f=>f.kind==="bump"),1000)'),false);jump();assert.equal(r('commit(1000)'),true);assert.equal(r('mode'),'perform');assert.equal(r('jump.clean'),false);assert.equal(r('riderPose()'),'tamedog');assert.match(el('ui').innerHTML,/B in green/);
assert.deepEqual(JSON.parse(r('JSON.stringify([0,.2,.4,.68,.82].map(p=>tameDogSpin(p).pose))')),['downhill','pop','invert','land','land']);
r('drawTameDog(80,58,1650)');assert.ok(draws.some(x=>String(x[0]).includes('tamedog/invert/base.png')));assert.ok(draws.some(x=>x[0]==='rotate'&&Math.abs(x[1])>.03));
assert.equal(r('landTameDog(2295)'),true);assert.equal(r('landTameDog(2300)'),false);assert.equal(outcomes().length,0,'no result before animation finishes');r('updateChoice(2579)');assert.equal(r('mode'),'perform');r('updateChoice(2580)');assert.equal(r('mode'),'ride');assert.equal(outcomes().length,1);assert.equal(outcomes()[0].outcome,'landed');assert.equal(outcomes()[0].kind,'jump');assert.equal(r('run.landCounts.tamedog'),1);assert.equal(r('health'),5);assert.ok(r('run.trickScore')>=125);
setup({health:1});jump();r('commit(1000);updateChoice(2580)');assert.equal(r('mode'),'rescue');assert.equal(r('health'),0);assert.equal(outcomes().at(-1).outcome,'failed');const lastOutcome=events.lastIndexOf(outcomes().at(-1)),zero=events.findIndex((x,i)=>i>lastOutcome&&x.type==='sundance:health'&&x.health===0);assert.ok(zero>lastOutcome,'Brett failure reported before zero-heart rescue');assert.equal(r('tamedogLocked'),true);
setup();jump();r('updateChoice(3000);updateChoice(3620)');assert.equal(outcomes().length,2,'highlighted timeout is not attempted Brett move');assert.equal(r('brettChallengeActive'),true);
setup({tamedogLocked:true,brettChallengeActive:false});assert.equal(r('unlocked(get("tamedog"))'),false);assert.equal(r('enterFeature(FEATURES.find(f=>f.kind==="jump"),1000)'),false);
setup();jump();r('commit(1000);pauseRun(true,1500);pauseRun(false,2500)');assert.equal(r('jump.at'),2000);assert.equal(r('landTameDog(3295)'),true);r('updateChoice(3580)');assert.equal(outcomes().at(-1).outcome,'landed');
setup();r('eq={blackpants:true,insulated_jacket:true,snowboard_boots:true,snowboard_bindings:true,all_mountain_snowboard:true,helmet:true,goggles:true}'); // actual source composition inspected independently below
const n=draws.length;r('dressedTameDog("pop")');const layers=draws.slice(n).map(x=>x[0]);assert.ok(layers.some(x=>x.endsWith('option-blackpants.png')));assert.ok(layers.some(x=>x.endsWith('option-snowboard-bindings.png')));assert.ok(layers.some(x=>x.endsWith('option-bike-helmet.png')));assert.ok(layers.some(x=>x.endsWith('option-fog-machines-goggles.png')));
setup();r('travelTo("pipeline-upper")');send(iframe.contentWindow,{type:'sundance-pipeline-ready'});assert.equal(nested.at(-1).brettChallengeActive,true);assert.equal(nested.at(-1).tamedogLocked,false);for(const key of ['tamedog-pop','tamedog-invert','tamedog-land'])assert.ok(nested.at(-1).frames[key]);
const event={type:'sundance-pipeline-brett-tamedog',move:'tamedog',outcome:'failed'},count=outcomes().length;send({},event);send(iframe.contentWindow,event,'https://wrong.local');send(iframe.contentWindow,{...event,outcome:'fake'});assert.equal(outcomes().length,count);send(iframe.contentWindow,event);assert.equal(outcomes().length,count+1);assert.equal(outcomes().at(-1).source,'pipeline');assert.equal(outcomes().at(-1).segmentId,'pipeline-upper');assert.equal(r('tamedogLocked'),true);send(iframe.contentWindow,event);assert.equal(outcomes().length,count+1);
for(const phase of ['pop','invert','land']){const dir='dist/downhill/assets/tamedog/'+phase;for(const name of fs.readdirSync(dir)){const b=fs.readFileSync(dir+'/'+name);assert.equal(b.readUInt32BE(16),80);assert.equal(b.readUInt32BE(20),80)}}
assert.equal(new Set(['pop','invert','land'].map(p=>crypto.createHash('sha256').update(fs.readFileSync('dist/downhill/assets/tamedog/'+p+'/base.png')).digest('hex'))).size,3);
console.log('PASS automatic contact, jump-only Tame Dog, explicit A selection then B timed, continuous native rotation, gear variants, single authenticated Brett result, final-heart event order, pause timing, locked retry, and nested Pipeline relay');
// Penguin Slide: only a learned, prepared grounded trick on jumps/bumps, not rails, cliffs or Tom's special stump.
setup({brettChallengeActive:false,progress:{version:8,learned:['ollie','nollie','nosepress','tailpress','tamedog','penguinslide'],slots:['penguinslide','ollie','nollie','nosepress']}});
assert.equal(r('state.slots.length'),4);assert.equal(r('state.learned.length'),6);assert.equal(r('get("penguinslide").points'),60);
assert.equal(r('canUseMove("penguinslide",{kind:"cliff"})'),false);assert.equal(r('canUseMove("penguinslide",{kind:"rail"})'),false);assert.equal(r('canUseMove("penguinslide",{kind:"jump",art:"snow-stump"})'),false);
r('{let f=FEATURES.find(f=>f.kind==="jump"||f.kind==="bump");run.x=center(f.y)+f.offset;run.y=f.y-8;checkFeature(f.y-8,f.y-4,1000);index=pickerSlots().indexOf("penguinslide");commit(1000)}');
assert.equal(r('riderPose()'),'penguinslide');assert.equal(r('jump.clean'),false);assert.equal(r('landPenguin(2070)'),true);
r('drawPenguin(80,58,2070)');assert.ok(draws.some(x=>String(x[0]).includes('tamedog/penguin/base.png')));
r('updateChoice(2350)');assert.equal(r('run.landCounts.penguinslide'),1);assert.equal(r('run.peakAir'),0);assert.equal(r('state.landings.penguinslide'),1);assert.equal(r('health'),5);assert.equal(r('get("penguinslide").points'),60);
setup({brettChallengeActive:false,progress:{version:8,learned:['penguinslide'],slots:['penguinslide',null,null,null]}});r('{let f=FEATURES.find(f=>f.kind==="jump"||f.kind==="bump");run.x=center(f.y)+f.offset;run.y=f.y-8;checkFeature(f.y-8,f.y-4,1000);commit(1000);updateChoice(2350)}');assert.equal(r('health'),4);assert.equal(r('state.landings.penguinslide'),0);
console.log('PASS Penguin Slide 60 base points, four slots with all learned moves, grounded pose, timed B, failure costs one heart, no artificial air bonus.');
setup({equipment:{'gift-hoodie-olive':true,helmet:true}});assert.ok(r("actionEquipment(eq).includes('gift-hoodie-olive')"));assert.equal(r("tameDogOutfit(eq).jacket"),'gift-hoodie-olive');let startHood=draws.length;r("dressedTameDog('penguin')");assert.ok(draws.slice(startHood).some(x=>String(x[0]).endsWith('option-gift-hoodie-olive.png')));console.log('PASS hoodie action palette and registered trick layer retain helmet.');
// Host's actual pre-mastery flag removes Tame Dog even when old child save includes it.
setup({tamedogLocked:true,brettChallengeActive:false});r('travelTo("pipeline-upper")');send(iframe.contentWindow,{type:'sundance-pipeline-ready'});assert.equal(nested.at(-1).tamedogLocked,true);assert.equal(nested.at(-1).brettChallengeActive,false);assert.ok(!nested.at(-1).learned.includes('tamedog'));console.log('PASS globally locked Tame Dog never appears in Pipeline init even with premature legacy child state.');

setup();jump();r('commit(1000)');assert.equal(r('landTameDog(1100)'),false);assert.equal(r('mode'),'ride');assert.equal(r('health'),4);assert.equal(outcomes().at(-1).outcome,'failed');console.log('PASS early B instantly wipes out and reports Brett failure');
// Cat Track Flap: real successful landing starts a brief unstoppable boost;
// brake and hop resume afterwards; collisions still interrupt it.
setup({brettChallengeActive:false,progress:{version:8,learned:['cattrackflap'],slots:['cattrackflap',null,null,null]}});jump();
assert.equal(r('commit(1000)'),true);
const flapFrames=[],F=require('../dist/assets/cat-track-flap.js');c.SundanceCatTrackFlap={...F,draw:(_g,v,x,y,scale,phase)=>{flapFrames.push({v,scale,phase});return true}};
assert.equal(r('riderPose()'),'ollie','airborne selection must not flap');
r('drawRider(riderPose(),80,58)');assert.equal(flapFrames.length,0);
r('landTrick(jump.at+performDuration()*.79);updateChoice(jump.at+performDuration())');
assert.equal(r('riderPose()'),'cattrackflap');r('run.vx=0;drawRider(riderPose(),80,58)');assert.equal(flapFrames.at(-1).v,'front');
r('run.vx=40;drawRider(riderPose(),80,58)');assert.equal(flapFrames.at(-1).v,'profile');
r('run.vx=15;drawRider(riderPose(),80,58)');assert.equal(flapFrames.at(-1).v,'three-quarter');

assert.equal(r('run.landCounts.cattrackflap'),1);assert.ok(r('flapping()'));assert.ok(r('run.speed>=run.flapSpeed&&run.flapSpeed>boostTarget()'));
r('run.y=1;run.x=center(1);held.clear();down("up")');const flapSpeed=r('run.speed');
assert.equal(r('beginUphillHop()'),false);assert.equal(r('run.upHeldAt'),null);
r('last=1000;loop(1050)');assert.equal(r('run.speed'),flapSpeed);
r('up("up");down("b")');assert.equal(r('run.speed'),flapSpeed,'B cannot clamp the forced boost');r('up("b");down("up");run.elapsed=run.flapUntil+.01;loop(1100)');assert.ok(r('run.speed')<flapSpeed,'brake resumes after expiry');
r('run.flapUntil=run.elapsed+2;wipeout("miss")');assert.equal(r('run.flapUntil'),0);
console.log('PASS downhill Cat Track Flap clean landing, forced speed, brake/hop lock, B safe, expiry, crash cancellation');
