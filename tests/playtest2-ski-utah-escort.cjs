const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const origin='https://game.local',events=[],listeners={},nodes=new Map(),draws=[],no=()=>{};
let t=1000,raf,artReady=true;const g=new Proxy({}, {get:(o,k)=>o[k]||no,set:(o,k,v)=>(o[k]=v,true)});
function el(id){if(!nodes.has(id))nodes.set(id,{style:{},textContent:'',hidden:true,getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add:no,remove:no,toggle:no}});return nodes.get(id)}
const parent={postMessage:(m,o)=>{assert.equal(o,origin);events.push(JSON.parse(JSON.stringify(m)))}};
const listen=(k,fn)=>{const prev=listeners[k];listeners[k]=prev?e=>{prev(e);fn(e)}:fn};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake:(...args)=>{draws.push({type:'sprite',pose:args[1],look:{...args[2]}});return true}},BabyTrickArt:{preloadBlake:no,drawFrame:(...args)=>{draws.push({type:'frame',actor:args[1],move:args[2],progress:args[3],look:{...args[7]}});return artReady},drawAir:(...args)=>{draws.push({type:'air',move:args[1],progress:args[2]});return true}},Image:class{constructor(){this.complete=true;this.naturalWidth=64;this.naturalHeight=64}},parent,window:{},location:{origin},addEventListener:listen,requestAnimationFrame:f=>raf=f,performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);
vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const r=s=>vm.runInContext(s,c),read=s=>JSON.parse(r('JSON.stringify('+s+')'));
const fullRoute=read("SUNDANCE_TRAIL_ROUTES_V35['grizzly-bowl']");
const route={...fullRoute,startSegment:'grizzly-bowl-after-junction'}; // real authored segment geometry
const msg=(m,source=parent,o=origin)=>listeners.message({source,origin:o,data:m});
let id=0;
function tap(key){const runId=r('runId');msg({type:'sundance-run-key',runId,key,down:true});msg({type:'sundance-run-key',runId,key,down:false})}
function tick(n=1,ms=50){for(let i=0;i<n;i++){t+=ms;raf(t)}}
function boot({active=true,stage='wait',learned=true,sport='snowboard',equipment={pants:true,jacket:true,bindings:true,boots:true,board:true}}={}){
 events.length=draws.length=0;t+=2000;
 r('initialized=false;exitSent=false;paused=false;run=null;mode="set";held.clear();padKey=null;last=0');
 const progress={version:8,learned:learned?['fullmoon','ollie']:[],slots:learned?['fullmoon','ollie',null,null]:[]};
 msg({type:'sundance-run-init',runId:'escort-'+(++id),route,progress,health:5,kaseyQuestActive:active,kaseyMode:stage,sport,equipment});tap('b');assert.equal(r('mode'),'ride');
}
function meet(){
 // Coast and steer using ordinary controls; the real halfway threshold pauses
 // the run and emits the group encounter. No synthetic escort flags here.
 let dir=null;
 for(let i=0;i<700&&!r('paused');i++){
  if(r("mode==='air'")){tap('b')}
  if(r("mode==='ride'")){
   const next=r("(()=>{let desired=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<45);if(h)desired=h.x<80?110:40;let delta=desired-run.x,stop=Math.abs(run.vx)**2/700;return Math.abs(delta)>Math.max(2,stop)?delta>0?'right':'left':null})()");
   if(next!==dir){if(dir)msg({type:'sundance-run-key',runId:r('runId'),key:dir,down:false});if(next)msg({type:'sundance-run-key',runId:r('runId'),key:next,down:true});dir=next}
  }
  tick();
 }
 if(dir)msg({type:'sundance-run-key',runId:r('runId'),key:dir,down:false});
 assert.ok(r('paused'));assert.equal(r('kaseyMode'),'wait');assert.ok(events.some(x=>x.type==='sundance-kasey-kids'&&x.segmentId==='grizzly-bowl-after-junction'));
 const runId=r('runId');
 msg({type:'sundance-kasey-joined',runId:'wrong-id'});assert.equal(r('kaseyMode'),'wait');
 msg({type:'sundance-kasey-joined',runId}, {},origin);assert.equal(r('kaseyMode'),'wait');
 msg({type:'sundance-kasey-joined',runId});msg({type:'sundance-run-pause',paused:false});tick();
 assert.equal(r('kaseyMode'),'follow');assert.equal(r('kaseyKids.length'),4);
}
function reachJump(){
 // Position at the edge of the real Grizzly jump; crossing it is handled
 // by the production feature collision gate, not by manually committing a trick.
 r("var f=FEATURES.find(q=>q.kind==='jump'&&q.y>run.y+10);if(!f)f=FEATURES.find(q=>q.kind==='jump'&&!run.used.has(keyFor(q.id)));run.crash=0;run.y=f.y-6;run.x=center(f.y)+f.offset");
 const before=r('run.y');r('checkFeature(run.y,run.y+2,performance.now(),run.x)');
 assert.equal(r('run.y'),before+1);
}
boot();meet();
const beforeHop=read('[run.score,run.coins,health]');tap('a');assert.ok(r('run.forwardHop'));tick(3);assert.ok(r('forwardHopHeight()>0'));assert.equal(r('kaseyKids.length'),4);assert.deepEqual(read('[run.score,run.coins,health]'),beforeHop);
assert.equal(el('ski-utah-reaction').hidden,true,'ordinary jumping does not trigger the gag reaction');
reachJump();assert.equal(r('mode'),'air');assert.ok(r("pickable('fullmoon')"));tap('up');assert.equal(r('mode'),'perform');assert.equal(r('jump.move.id'),'fullmoon');
assert.equal(el('ski-utah-reaction').hidden,false);assert.equal(el('ski-utah-reaction').textContent,'Ski Utah kids: Ahhhhh!');
const firstCue=r('run.skiUtahReactionUntil');assert.equal(r('skiUtahTrickReaction(jump)'),false);assert.equal(r('run.skiUtahReactionUntil'),firstCue);
assert.match(el('ui').innerHTML,/FULL MOON|Full Moon/);assert.match(el('ui').innerHTML,/tameDogNeedle/,'preserve the timed landing cue');
const actualLook=read('eq');draws.length=0;r('drawRider("fullmoon",80,58)');
assert.equal(draws[0].type,'frame');assert.equal(draws[0].progress,0);assert.equal(draws[0].look.pants,true);assert.deepEqual(read('eq'),actualLook);
artReady=false;draws.length=0;r('drawRider("fullmoon",80,58)');artReady=true;
assert.ok(draws.some(d=>d.type==='sprite'&&d.look.pants&&d.look.jacket));assert.ok(draws.every(d=>d.type!=='air'));
const prior=read('[run.trickScore,state.total,run.landCounts.fullmoon||0]'),landAt=r('performDuration()*((landingBounds()[0]+landingBounds()[1])/2)');
tick(1,landAt-3);tap('b');assert.ok(r('jump.clean'));tick(1,r('performDuration()')-landAt+10);
assert.equal(r('mode'),'ride');assert.equal(r('run.landCounts.fullmoon'),prior[2]+1);assert.equal(r('state.total'),prior[1]+1);assert.ok(r('run.trickScore')>prior[0]);
assert.equal(r('kaseyKids.length'),4);assert.equal(events.filter(e=>e.type==='sundance-run-complete').length,0);assert.equal(events.filter(e=>e.type==='sundance-kasey-kids').length,1);
// Cross next actual route section and end the reaction without losing students.
tick(40);assert.equal(el('ski-utah-reaction').hidden,true);
assert.equal(r("travelTo('grizzly-bowl-lower')"),true);tick(2);assert.equal(r('kaseyKids.length'),4);assert.deepEqual(read('kaseyKids.map(k=>k.n)'),[1,2,3,4]);
msg({type:'sundance-kasey-clear',runId:r('runId')});tick();assert.equal(r('kaseyKids.length'),0);assert.equal(el('ski-utah-reaction').hidden,true);
console.log('PASS real Grizzly halfway encounter, authenticated escort join, A hop, authored Full Moon jump/landing, nonblocking reaction once, clothed frame/fallback, unchanged equipment and group continuity');

boot({active:true,stage:'follow',learned:false});tick();tap('a');assert.ok(r('run.forwardHop'));assert.equal(r('kaseyKids.length'),4);assert.equal(r("canUseMove('fullmoon',FEATURES.find(f=>f.kind==='jump'))"),false);assert.equal(el('ski-utah-reaction').hidden,true);
boot({active:true,stage:'follow',learned:true,sport:'ski',equipment:{pants:true,jacket:true,skis:true,loanerboots:true}});tick();tap('a');assert.ok(r('run.forwardHop'));assert.equal(r('kaseyKids.length'),4);assert.equal(el('ski-utah-reaction').hidden,true);
boot({active:false,stage:'follow'});tick();reachJump();tap('up');assert.equal(r('mode'),'perform');assert.equal(r('kaseyKids.length'),0);assert.equal(el('ski-utah-reaction').hidden,true);draws.length=0;r('drawRider("fullmoon",80,58)');assert.ok(draws.some(d=>d.type==='air'),'ordinary adult gameplay still uses its existing art path');
boot({active:true,stage:'follow',equipment:{'gift-panties':true,bindings:true,boots:true,board:true}});tick();reachJump();tap('up');draws.length=0;r('drawRider("fullmoon",80,58)');
assert.ok(draws.some(d=>d.type==='frame'&&d.progress===0&&d.look.blackpants&&d.look.jacket));assert.equal(r('!!eq.blackpants||!!eq.jacket'),false,'covered gag is presentation only, no gear mutation');
boot({active:true,stage:'follow'});tick();reachJump();tap('left');assert.equal(r('jump.move.id'),'ollie');assert.equal(el('ski-utah-reaction').hidden,true);
boot({active:true,stage:'follow'});tick();reachJump();t+=r('choiceLimit()')+1;tap('up');assert.equal(r('jump.selectionClean'),false);assert.equal(el('ski-utah-reaction').hidden,true);
console.log('PASS no new unlock; skis can hop; no reaction for other tricks, late selection, no escort, or stale messages');
