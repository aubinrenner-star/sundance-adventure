const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('../dist/avalanche-lab/engine.js');
const origin='https://game.local',events=[],handlers={},nested=[],nodes=new Map(),ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
let iframe;const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>ctx,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},append(x){iframe=x}});return nodes.get(id)};
const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement(tag){if(tag==='iframe')return {style:{},contentWindow:{postMessage:m=>nested.push(m)},remove(){this.removed=true}};return {getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,TEST'}}};
const parent={postMessage:(m,o)=>{assert.equal(o,origin);events.push(m)}};
const c=vm.createContext({document:doc,SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>(handlers[k]??=[]).push(h),requestAnimationFrame(){},performance:{now:()=>1000},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const run=s=>vm.runInContext(s,c),send=(source,data,o=origin)=>handlers.message.forEach(fn=>fn({source,data,origin:o}));
function start(routeId,seg,enable=true){
 run('initialized=false;exitSent=false;paused=false;run=null;pipeSession=null;avalancheSession=null;mode="set";held.clear()');
 const route=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35['+JSON.stringify(routeId)+'])'));route.startSegment=seg;
 send(parent,{type:'sundance-run-init',runId:'ava-'+seg,route,pipelineEnabled:true,avalancheEnabled:enable,health:4,equipment:{snow_pants:true},progress:{learned:['ollie','nollie'],slots:['ollie','nollie']}});
 run('start();run.coins=1;run.y=END-21;run.speed=36;run.x=center(run.y);last=1000;loop(1040)');
}
for(const [route,seg] of [['bishops-bowl','wonderboy'],['bishops-bowl','shaunas'],['bear-claw','freddies']]){
 start(route,seg);assert.equal(run('mode'),'avalanche',seg);assert.match(iframe.src,/avalanche-lab\/\?embedded=1/);assert.equal(iframe.style.visibility,'hidden');
 const source=iframe.contentWindow,frame=iframe;send({}, {type:'sundance-avalanche-ready'});assert.equal(run('avalancheSession.ready'),false);
 send(source,{type:'sundance-avalanche-ready'});assert.equal(run('avalancheSession.ready'),true);assert.equal(frame.style.visibility,'visible');const id=nested.at(-1).session;assert.equal(nested.at(-1).equipment.snow_pants,true);
 send(parent,{type:'sundance-run-key',key:'a',down:true});assert.equal(nested.at(-1).type,'sundance-avalanche-key');send(parent,{type:'sundance-run-pause',paused:true});assert.equal(nested.at(-1).paused,true);
 send(parent,{type:'sundance-run-pause',paused:false});send(parent,{type:'sundance-run-key',key:'a',down:false});assert.equal(nested.at(-1).down,false);
 const m={type:'sundance-avalanche-complete',session:id,won:true,progress:1080,time:28,hearts:2};
 send(source,{...m,session:'wrong'});send(source,{...m,won:false});send(source,{...m,progress:1});send({},m);assert.equal(run('mode'),'avalanche');assert.equal(run('run.coins'),1);
 send(source,m);assert.equal(run('mode'),'ride');assert.ok(frame.removed);assert.equal(run('run.coins'),1);assert.equal(run('health'),4);assert.ok(run('run.elapsed>28'));assert.equal(run('maybeAvalanche()'),false);send(source,m);assert.equal(run('mode'),'ride');
 // The existing route continuation remains intact (either Pipeline or next
 // signed junction), and a new ride encounters the avalanche again.
 run('run.y=END-0.01;run.speed=32;last=1000;loop(1040)');assert.notEqual(run('mode'),'avalanche');assert.ok(run('mode==="pipeline"||mode==="fork"||mode==="ride"'));
 start(route,seg);assert.equal(run('mode'),'avalanche');send(parent,{type:'sundance-run-exit-request'});assert.equal(run('mode'),'exit');assert.equal(events.at(-1).type,'sundance-run-exit');
}
start('bishops-bowl','vertigo');assert.notEqual(run('mode'),'avalanche');start('bishops-bowl','wonderboy',false);assert.notEqual(run('mode'),'avalanche');
console.log('PASS actual route trigger for Wonderboy, Shauna’s and Freddie’s every fresh run; no trigger on Vertigo; authenticated frame, keys, pause, exit, one-shot no extra coins/health mutation, continuation.');
// Actual embedded child module, auto-start on real handshake. Drive engine
// through loss, auto-retry, win, verify single successful completion.
let s,raf;const msgs=[],listeners={},anc={postMessage:(m)=>msgs.push(m)},w={addEventListener(k,fn){listeners[k]=fn}};const element=k=>({dataset:{key:k},classList:{add(){},remove(){}},addEventListener(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})});const els=['up','down','left','right','a','b'].map(element),nav=element('nav'),ui=element('ui'),hint={},menu=element('menu');nav.querySelectorAll=()=>els.slice(0,4);
const d={documentElement:{classList:{add(){}}},getElementById:id=>({screen:{getContext:()=>ctx},ui,hint,menu}[id]),querySelector:()=>nav,querySelectorAll:()=>els,addEventListener(){}};
const cc=vm.createContext({AvalancheGame:{...E,create(){return s=E.create(19)}},document:d,window:w,parent:anc,location:{origin,search:'?embedded=1'},URLSearchParams,Image:class{},performance:{now:()=>0},requestAnimationFrame:f=>raf=f});
vm.runInContext(fs.readFileSync('dist/avalanche-lab/game.js','utf8'),cc);assert.equal(msgs[0].type,'sundance-avalanche-ready');assert.equal(ui.innerHTML,undefined,'no title / Start popup');
function cs(m,source=anc){listeners.message({source,origin,data:m})}
cs({type:'sundance-avalanche-init',session:'real'},{});assert.equal(s.phase,'title');cs({type:'sundance-avalanche-init',session:'real'});assert.equal(s.phase,'intro');assert.doesNotMatch(String(ui.innerHTML),/data-action="start"/);
let time=0;function ticks(ms){for(let i=0;i<Math.floor(ms/20);i++){time+=20;raf(time)}}
ticks(2900);assert.equal(s.phase,'play');cs({type:'sundance-avalanche-key',session:'wrong',key:'a',down:true});assert.equal(s.hop,null);cs({type:'sundance-avalanche-key',session:'real',key:'a',down:true});assert.ok(s.hop);
cs({type:'sundance-avalanche-pause',session:'real',paused:true});let y=s.y;ticks(600);assert.equal(s.y,y);cs({type:'sundance-avalanche-pause',session:'real',paused:false});
// Provoke exact avalanche loss and finish rescue; child auto retries.
s.wall=s.y+1;ticks(50);assert.equal(s.phase,'rescue');ticks(4500);assert.equal(s.phase,'intro');assert.equal(s.hearts,3);assert.equal(msgs.filter(m=>m.type==='sundance-avalanche-complete').length,0);
// Advance normal engine to final endpoint without hazards for the success handshake.
E.play(s);s.section=3;s.y=359;s.course.debris=[];s.wall=0;s.speed=60;s.total=28;ticks(50);assert.equal(s.phase,'result');ticks(1500);assert.equal(msgs.filter(m=>m.type==='sundance-avalanche-complete').length,1);ticks(1000);assert.equal(msgs.filter(m=>m.type==='sundance-avalanche-complete').length,1);assert.equal(msgs.find(m=>m.type==='sundance-avalanche-complete').progress,1080);
console.log('PASS embedded auto intro, controls, pause, Ski Patrol failure auto retry (no false success), success auto handoff exactly once; no Start popup.');
