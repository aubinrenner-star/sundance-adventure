'use strict';
// This test runs existing host test entry points in isolated in-memory contexts, replaces
// synthetic winning messages with results from the shipped games and authentic input.
const fs=require('node:fs'),Module=require('node:module'),path=require('node:path');
const scenarios={
'kasey-host':{
anchor:`p.msg('handleRJMessage',snake,{type:'sundance-rj-complete',session,outcome:'quit',catches:0});`,
code:`{
const S=require('../dist/ski-utah/engine.js');
const nodes=new Map(), oy=new Map(), posts=[];let raf;
const childNode=id=>{if(!nodes.has(id))nodes.set(id,{getContext:()=>ctxCanvas,classList:{add(){},remove(){},toggle(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)};
const childParent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
const childWindow={parent:childParent,addEventListener:(n,h)=>oy.set(n,h)};
const child=vm.createContext({SkiUtah:S,document:{documentElement:childNode('html'),getElementById:childNode,querySelectorAll:()=>[],hidden:false,addEventListener:(n,h)=>oy.set(n,h)},window:childWindow,location:{search:'?embedded=1',origin},Image:class{constructor(){this.complete=true;this.naturalWidth=18;this.naturalHeight=20}},localStorage:{getItem:()=>null,setItem:noop},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
vm.runInContext(fs.readFileSync('dist/ski-utah/game.js','utf8'),child);
const cr=s=>vm.runInContext(s,child),msg=m=>oy.get('message')({source:childParent,origin,data:m}),press=key=>msg({type:'sundance-rj-key',session,key,down:true});
const init=events.findLast(x=>x.frame===snake&&x.m.type==='sundance-rj-init').m;r('rjSession.snakeBest=0');msg(init);press('a');
let now=0, turns=0;
const opp={up:'down',down:'up',left:'right',right:'left'};
function chooseNaturalPath(src){
 const q=[{s:src,first:null}],seen=new Set();
 for(let i=0;i<q.length;i++){
  const {s,first}=q[i],sig=s.heading+'|'+s.snake.map(p=>p.x+','+p.y).join(';');
  if(seen.has(sig))continue;seen.add(sig);
  for(const d of Object.keys(S.DIR)){
   if(d===opp[s.heading])continue;
   const n=JSON.parse(JSON.stringify(s));if(d!==n.heading)S.turn(n,d);if(!S.step(n)||n.phase!=='play')continue;
   if(n.catches>s.catches)return first||d;q.push({s:n,first:first||d});
  }
 }return null
}
while(cr('state.phase')==='play'&&cr('state.catches')<9&&turns<600){
 const s=JSON.parse(cr('JSON.stringify(state)')),dir=chooseNaturalPath(s);
 assert.ok(dir,'Natural solver found legal route to randomly spawned coin');
 press(dir);const target=s.steps+1;
 for(let f=0;f<25&&cr('state.phase')==='play'&&cr('state.steps')<target;f++){now+=16;raf(now)}
 turns++;
}
assert.equal(cr('state.catches'),9);assert.equal(cr('state.phase'),'play','continues after the eight-child goal');for(let f=0;f<600&&cr('state.phase')==='play';f++){now+=16;raf(now)}assert.equal(cr('state.phase'),'finish');assert.match(childNode('overlay').innerHTML,/CLASS GOAL MET/);press('a');press('a');
const wins=posts.filter(m=>m.type==='sundance-rj-complete');assert.equal(wins.length,1);assert.equal(wins[0].session,session);assert.equal(wins[0].outcome,'rescued');for(const score of posts.filter(m=>m.type==='sundance-ski-utah-score'))p.msg('handleRJMessage',snake,score);p.msg('handleRJMessage',snake,wins[0]);console.log('CONNECTED NATURAL SNAKE:',turns,'D-pad steps; actual child win passed to host');
}`},
'cam-trip':{
anchor:`p.msg('handleHikeMessage',child,{type:'sundance-hike-ready'});p.msg('handleHikeMessage',child,{type:'sundance-hike-reached',leg:0,progress:100});p.msg('handleHikeMessage',child,{type:'sundance-hike-score',leg:0,progress:100,score:200,exit:'ride'});assert.equal(r('coins'),5);p.msg('handleHikeMessage',child,{type:'sundance-hike-complete'});`,
code:`{
 const code=fs.readFileSync('dist/mandan-rhythm/rhythm.js','utf8')+'\\n'+fs.readFileSync('dist/mandan-rhythm/game.js','utf8');
 require('../dist/mandan-rhythm/rhythm.js');const chart=MandanRhythm.chart;
 let msg=[],now=0,anim,handler,note=0,processed=events.length;
 const par={postMessage:(m,o)=>{assert.equal(o,origin);msg.push(m)}};
 const els={screen:{getContext:()=>ctxCanvas},overlay:{innerHTML:'',hidden:false},hint:{textContent:''},hud:{textContent:''}};
 const win={parent:par,addEventListener:(k,f)=>{if(k==='message')handler=f}};
 const ctx=vm.createContext({window:win,location:{origin,search:'?embedded=1'},URLSearchParams,Image:class{constructor(){this.complete=true;this.naturalWidth=64}},document:{getElementById:k=>els[k],querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem(){throw Error('no demo record in embedded')},setItem(){throw Error('no writes')}},performance:{now:()=>now},requestAnimationFrame:f=>anim=f,console});
 vm.runInContext(code,ctx);
 let childProcessed=0;function pump(){for(let i=0;i<8;i++){while(childProcessed<msg.length)p.msg('handleHikeMessage',child,msg[childProcessed++]);while(processed<events.length){const ev=events[processed++];if(ev.frame===child)handler({source:par,origin,data:ev.m})}}}
 const advance=ms=>{const target=now+ms;while(now<target){now=Math.min(now+16,target);anim(now);pump()}};
 const press=key=>{handler({source:par,origin,data:{type:'sundance-hike-key',key,down:true}});pump()};
 pump();assert(els.overlay.hidden);advance(1700);
 while(!msg.some(m=>m.type==='sundance-hike-reached'&&m.leg===0)){press(chart[note++%chart.length]);assert.ok(note<35);if(!msg.some(m=>m.type==='sundance-hike-reached'&&m.leg===0))advance(630)}
 advance(1200);press('a');assert.match(els.overlay.innerHTML,/Ride Marmot Gulch/);press('a');assert.equal(r('coins'),5);assert.ok(msg.some(m=>m.type==='sundance-hike-score'&&m.exit==='ride'));
 console.log('CONNECTED CAM HIKE', note,'timed inputs, actual score',msg.find(m=>m.type==='sundance-hike-score').score);
 press('a');assert.ok(msg.some(m=>m.type==='sundance-hike-complete'));
}`},
'rob-quest':{
anchor:`p.msg('handleRobRaceMessage',child,{type:'sundance-rob-race-complete',outcome:'won',result:{won:true,time:30,robTime:35}});assert.equal(r('robTailgateState'),3);`,
code:`{
const P=require('../dist/rob-race-lab/engine.js');let state,raf,now=0,processed=events.length,posts=[],childProcessed=0,handlers={},nodes=new Map();
const el=()=>({innerHTML:'',textContent:'',querySelectorAll:()=>[],classList:{add(){},remove(){}},getContext:()=>ctxCanvas});const $=k=>{if(!nodes.has(k))nodes.set(k,el());return nodes.get(k)};
const childParent={postMessage:m=>posts.push(m)};
const win={parent:childParent,location:{origin},addEventListener:(k,f)=>handlers[k]=f};
const cc=vm.createContext({RobRace:{...P,create:()=>state=P.create(7)},window:win,document:{getElementById:$,querySelector:$,querySelectorAll:()=>[]},performance:{now:()=>now},Image:class{constructor(){this.naturalWidth=20;this.naturalHeight=30;this.complete=true}},requestAnimationFrame:f=>raf=f});
vm.runInContext(fs.readFileSync('dist/rob-race-lab/game.js','utf8'),cc);
function pump(){for(let i=0;i<8;i++){while(childProcessed<posts.length)p.msg('handleRobRaceMessage',child,posts[childProcessed++]);while(processed<events.length){const ev=events[processed++];if(ev.frame===child)handlers.message({source:childParent,origin,data:ev.m})}}}
const key=(key,down)=>{handlers.message({source:childParent,origin,data:{type:'sundance-rob-race-key',key,down}});pump()};
pump();key('a',true);key('a',false);key('down',true);let k,frames=0;while(state.phase==='race'&&frames++<3000){
 const r=state.rider,h=state.track.find(h=>h.y>=r.y-2&&h.y-r.y<35),mid=P.center(state,r.y+12),want=h?Math.max(mid-P.HALF+.035,Math.min(mid+P.HALF-.035,h.x+(h.x<P.center(state,h.y)?.19:-.19))):mid,err=want-r.x-r.v*.20,next=err>.06?'left':err<-.06?'right':null;
 if(next!==k){if(k)key(k,false);if(next)key(next,true);k=next}
 now+=50;raf(now);pump()
}
assert.equal(state.phase,'result');assert.equal(state.result.won,true);key('down',false);if(k)key(k,false);console.log('CONNECTED ROB RACE',state.result.time,state.result.falls,'falls');key('a',true);key('a',false);assert.equal(posts.filter(m=>m.type==='sundance-rob-race-complete'&&m.outcome==='won').length,1);
}assert.equal(r('robTailgateState'),3);`},
'tom-quest':{
anchor:`p.msg('handleRJMessage',frame,won);assert.equal(r('tomQuest.stage'),3);`,
code:`let actualTomResult,actualTomComplete;{
let posts=[],hooks={},nodes=new Map();
function uiNode(id){if(!nodes.has(id)){let html='',buttons=[];const node=elem();Object.defineProperty(node,'innerHTML',{get:()=>html,set:s=>{html=s;buttons=[...s.matchAll(/<button data-cmd="([^"]+)" class="([^"]*)">/g)].map(m=>{const b=elem();b.dataset={cmd:m[1]};if(m[2]==='selected')b.classList.add('selected');return b})}});node.querySelectorAll=selector=>selector==='button'?buttons:[];node.addEventListener=noop;nodes.set(id,node)}return nodes.get(id)}
const childParent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
const win={parent:childParent,addEventListener:(k,f)=>hooks[k]=f,dispatchEvent:noop};
const cc=vm.createContext({window:win,document:{documentElement:uiNode('root'),getElementById:uiNode,querySelectorAll:()=>[],addEventListener:noop,createElement:elem},location:{origin,search:'?embedded=1'},Image:class{constructor(){this.complete=true;this.naturalWidth=18;this.naturalHeight=20}},CustomEvent:class{},performance:{now:()=>0},requestAnimationFrame:noop,addEventListener:noop,console});
for(const f of ['levels','engine','routes','session','render','app'])vm.runInContext(fs.readFileSync('dist/tom-goes-first/js/'+f+'.js','utf8'),cc);
const msg=m=>hooks.message({source:childParent,origin,data:m});
const init=events.findLast(o=>o.frame===frame&&o.m.type==='sundance-rj-init').m;msg(init);
const key=(key,down)=>msg({type:'sundance-rj-key',session,key,down}),tap=k=>{key(k,true);key(k,false)};
const T=cc.window.TGF,dbg=cc.window.TomGoesFirst.debug;
tap('a');let counts=[];
for(let l=0;l<5;l++){
 assert.equal(dbg.state().mode,'intro');assert.equal(dbg.state().levelIndex,l);tap('a');if(l===0){assert.equal(dbg.state().mode,'swap-crash');for(let i=0;i<120;i++)dbg.tick(1/60);assert.equal(dbg.state().mode,'swap-dialog');tap('a');for(let i=0;i<206;i++)dbg.tick(1/60);assert.equal(dbg.state().mode,'play');assert.equal(dbg.state().hearts,3)}let j=0,duck=false,frames=0;
 while(dbg.state().mode==='play'&&frames++<20000){
  const s=dbg.state(),d=T.pilot(T.LEVELS[l],s.x).down;
  if(d!==duck){key('down',d);duck=d}
  if(s.hold<=0&&j<T.ROUTES[l].length&&s.x>=T.ROUTES[l][j]-.001){tap('a');j++}
  dbg.tick(1/60);
 }
 assert.equal(dbg.state().mode,l===4?'win':'clear');assert.equal(dbg.state().hearts,3);counts.push({level:l+1,jumps:j,frames});
 if(l!==4)tap('a');
}
actualTomResult=posts.find(m=>m.type==='sundance-tom-won');assert.ok(actualTomResult);assert.deepEqual(JSON.parse(JSON.stringify(actualTomResult.result.stars)),[3,3,3,3,3]);p.msg('handleRJMessage',frame,actualTomResult);
tap('a');actualTomComplete=posts.find(m=>m.type==='sundance-rj-complete');assert.equal(actualTomComplete.outcome,'rescued');
console.log('CONNECTED TOM',JSON.stringify(counts),'all five actual levels, perfect 15 stars'); 
}assert.equal(r('tomQuest.stage'),3);`,
extra:["p.msg('handleRJMessage',frame,{type:'sundance-rj-complete',session,outcome:'rescued'});assert.equal(r('area'),'schoolApproach');","p.msg('handleRJMessage',frame,actualTomComplete);assert.equal(r('area'),'schoolApproach');"]}
};
for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(scenarios)){
 const {anchor,code,extra}=scenarios[name];const filename=path.resolve('tests/'+name+'.cjs');let src=fs.readFileSync(filename,'utf8');
 if(!src.includes(anchor))throw Error('Missing host test anchor '+name);
 src=src.replace(anchor,code);
 if(extra){if(!src.includes(extra[0]))throw Error('Missing completion anchor '+name);src=src.replace(...extra)}
 const m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(path.dirname(filename));m._compile(src,filename);
}
