'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),S=require('../dist/ski-utah/engine.js'),{install}=require('../dist/assets/slide-pad.js');
const origin='https://game.local',no=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||no,set:(o,k,v)=>(o[k]=v,true)});
assert.equal(S.GOAL,8);let seed=2; // deterministic random seeds, not artificial coins.
function harness({embedded=true,best=0,startSeed=seed}={}){
 let now=0,raf,localSeed=startSeed,events={},navEvents={},nodes=new Map(),posts=[],store=new Map(),captured=[];
 const el=id=>nodes.get(id)||nodes.set(id,{style:{},getContext:()=>g,classList:{add:no,remove:no,toggle:no},addEventListener(k,h){this[k]=h},setPointerCapture:no}).get(id);
 const buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
 const nav={querySelectorAll:()=>buttons.slice(0,4),getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),addEventListener:(k,h)=>navEvents[k]=h,setPointerCapture:id=>captured.push(id)};
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(JSON.parse(JSON.stringify(m)))}};
 const win={parent:embedded?parent:null,addEventListener:(k,h)=>{const prev=events[k];events[k]=prev?e=>{prev(e);h(e)}:h}};
 if(!embedded)win.parent=win;
 const doc={documentElement:el('html'),getElementById:el,querySelector:q=>q==='nav'?nav:null,querySelectorAll:()=>buttons,hidden:false,addEventListener:win.addEventListener};
 class TestDate extends Date{static now(){return localSeed++}}
 const c=vm.createContext({SkiUtah:S,document:doc,window:win,SundanceSlidePad:{install},Date:TestDate,location:{search:embedded?'?embedded=1':'',origin},Image:class{constructor(){this.complete=true;this.naturalWidth=18;this.naturalHeight=20}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},performance:{now:()=>now},requestAnimationFrame:h=>raf=h,console});
 vm.runInContext(fs.readFileSync('dist/ski-utah/game.js','utf8'),c);
 const r=s=>vm.runInContext(s,c),msg=(m,source=parent,o=origin)=>events.message({source,origin:o,data:m});
 const press=k=>{if(embedded)msg({type:'sundance-rj-key',session:'qa',key:k,down:true});else events.keydown({key:{up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',a:'Enter',b:'Escape'}[k],preventDefault:no})};
 const advance=ms=>{const end=now+ms;while(now<end){now=Math.min(end,now+16);raf(now)}};
 const pe=(x,y,id=1)=>({clientX:x,clientY:y,pointerId:id,preventDefault:no});
 if(embedded){assert.equal(posts[0].type,'sundance-rj-ready');msg({type:'sundance-rj-init',session:'qa',best})}
 return {r,msg,press,advance,posts,el,doc,events,navEvents,pe,captured}
}
const opp={up:'down',down:'up',left:'right',right:'left'};
function naturalDirection(src){
 // Actual engine steps on independent copies for path planning; the real game
 // is changed only by the chosen ordinary D-pad input and animation frames.
 const target=src.coin,dist=s=>Math.abs(s.snake[0].x-target.x)+Math.abs(s.snake[0].y-target.y);
 const todo=[{s:src,first:null,n:0}],seen=new Set();let visits=0;
 while(todo.length&&visits++<120000){
  todo.sort((a,b)=>(a.n+dist(a.s))-(b.n+dist(b.s)));
  const {s,first,n}=todo.shift(),signature=s.heading+'|'+s.snake.map(p=>p.x+','+p.y).join(';');
  if(seen.has(signature))continue;seen.add(signature);
  for(const d of Object.keys(S.DIR)){
   if(d===opp[s.heading])continue;const copy=JSON.parse(JSON.stringify(s));if(d!==copy.heading)S.turn(copy,d);if(!S.step(copy))continue;
   if(copy.catches>src.catches)return first||d;
   if(copy.phase==='play')todo.push({s:copy,first:first||d,n:n+1})
  }
 }
 return null
}
function playTo(h,n){
 let turns=0;while(h.r("state.phase==='play'")&&h.r('state.catches')<n&&turns++<700){
  const s=JSON.parse(h.r('JSON.stringify(state)')),d=naturalDirection(s);assert.ok(d,'natural legal path to actual random coin');
  h.press(d);for(let i=0;i<25&&h.r("state.phase==='play'")&&h.r('state.steps')===s.steps;i++)h.advance(16);
 }
 assert.equal(h.r('state.catches'),n);assert.equal(h.r('state.phase'),'play');return turns
}
function hitWall(h){for(let i=0;i<300&&h.r("state.phase==='play'");i++)h.advance(16);assert.equal(h.r('state.phase'),'finish')}
let h=harness({best:80,startSeed:123});h.press('a');hitWall(h);assert.equal(h.r('state.catches'),0);assert.match(h.el('overlay').innerHTML,/OOF! GAME OVER/);
assert.equal(h.r('sessionGoal()'),false,'an existing high score does not qualify the new quest session');
h.press('a');assert.equal(h.posts.filter(m=>m.type==='sundance-rj-complete').length,1);assert.equal(h.posts.at(-1).outcome,'quit');assert.equal(h.posts.at(-1).catches,0);
console.log('PASS actual zero-child wall loss returns without win even with prior high score');
h=harness({startSeed:29});h.press('a');const turns=playTo(h,8);assert.equal(h.r('state.phase'),'play');assert.equal(h.r('sessionGoal()'),true);assert.equal(h.posts.filter(m=>m.type==='sundance-rj-complete').length,0);h.advance(16);assert.match(h.el('hud').innerHTML,/CLASS 8/);assert.match(h.el('hud').innerHTML,/GOAL ✓/);
const further=playTo(h,9);assert.equal(h.r('state.phase'),'play','goal does not end the game');hitWall(h);const qualifiedScore=h.r('state.catches');assert.ok(qualifiedScore>=9);assert.match(h.el('overlay').innerHTML,/CLASS GOAL MET/);assert.equal(h.r('sessionBest'),qualifiedScore);
h.press('b');assert.equal(h.r('state.phase'),'play');assert.equal(h.r('state.catches'),0);assert.equal(h.r('sessionGoal()'),true);
hitWall(h);assert.ok(h.r('state.catches')<S.GOAL);assert.match(h.el('overlay').innerHTML,/CLASS GOAL MET/);h.press('a');h.press('a');assert.equal(h.posts.filter(p=>p.type==='sundance-rj-complete').length,1);assert.equal(h.posts.at(-1).outcome,'rescued');assert.equal(h.posts.at(-1).catches,qualifiedScore);
assert.ok(h.posts.some(p=>p.type==='sundance-ski-utah-score'&&p.catches===qualifiedScore));
console.log('PASS '+(turns+further)+' actual legal steps to 9 kids; 8 goal remains endless, later collision and B replay do not erase the earned session goal, exactly one completion');
h=harness({startSeed:31});h.press('a');playTo(h,8);h.msg({type:'sundance-rj-key',session:'qa',key:'menu',down:true});assert.equal(h.r('menuOpen'),true);assert.match(h.el('overlay').innerHTML,/Escort ready/);
const pauseSnapshot=h.r('JSON.stringify([state.snake,state.catches,state.time,state.steps])');h.advance(4000);assert.equal(h.r('JSON.stringify([state.snake,state.catches,state.time,state.steps])'),pauseSnapshot);
h.press('down');h.press('down');h.press('a');assert.match(h.el('overlay').innerHTML,/HOW TO PLAY/);assert.equal(h.r('JSON.stringify([state.snake,state.catches,state.time,state.steps])'),pauseSnapshot);h.press('b');assert.equal(h.r('menuOpen'),true);h.press('down');h.press('a');assert.equal(h.posts.at(-1).outcome,'rescued');assert.equal(h.posts.at(-1).catches,8);
console.log('PASS at goal during live play: MENU pause/instructions preserve state, Leave legitimately qualifies without a collision');

// Actual standalone child pad config: edge taps and swipes work beyond the art;
// too far outside remains neutral and adjacent A/B are separate physical controls.
h=harness({embedded:false,startSeed:40});h.press('a');assert.equal(h.r('slideInstalled'),true);assert.equal(h.r('state.queued.length'),0);
h.navEvents.pointerdown(h.pe(60,-8));assert.equal(h.r('state.queued[0]'),'up');assert.equal(h.captured.at(-1),1);
h.navEvents.pointermove(h.pe(129,60));assert.equal(h.r('state.queued[1]'),'right');h.navEvents.pointermove(h.pe(132,60));assert.equal(h.r('state.queued.length'),2);h.navEvents.pointerup(h.pe(132,60));
h.advance(520);assert.equal(h.r('state.heading'),'right');h.navEvents.pointerdown(h.pe(60,60));h.navEvents.pointerup(h.pe(60,60));assert.equal(h.r('state.queued.length'),0);
h.navEvents.pointerdown(h.pe(128,128));h.navEvents.pointerup(h.pe(128,128));assert.equal(h.r('state.queued.length'),0,'lower-right corner stays clear of MENU');
h.navEvents.pointerdown(h.pe(60,134));h.navEvents.pointerup(h.pe(60,134));assert.equal(h.r('state.queued.length'),0);
h.navEvents.pointerdown(h.pe(60,74));h.navEvents.pointerup(h.pe(60,74));assert.equal(h.r('state.queued[0]'),'down');
assert.match(fs.readFileSync('dist/ski-utah/index.html','utf8'),/nav::before\{content:"";position:absolute;inset:-2.5cqw/);
console.log('PASS actual standalone D-pad widened edge/swipe, near-center tap, neutral center, strict outer cutoff; art size unchanged');
