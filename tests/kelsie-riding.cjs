'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),P=require('../dist/pipeline/engine.js');
const origin='https://game.local',events=[],nested=[],handlers={},draws=[],nodes=new Map();let iframe;
const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});g.drawImage=(im,...coords)=>draws.push([im.src,...coords]);
const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},append(x){iframe=x}});return nodes.get(id)};
const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement(tag){if(tag==='iframe')return {contentWindow:{postMessage:m=>nested.push(m)},remove(){this.removed=true}};return {getContext:()=>g,toDataURL:()=> 'data:image/png;base64,TEST'}}};
class ImageMock{constructor(){this.complete=true;this.naturalWidth=56;this.naturalHeight=84}}
const parent={postMessage:m=>events.push(m)},c=vm.createContext({document:doc,SundanceSprites:{blake(){}},Image:ImageMock,parent,window:{},location:{origin},addEventListener:(k,h)=>(handlers[k]??=[]).push(h),requestAnimationFrame(){},performance:{now:()=>1000},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);
const r=s=>vm.runInContext(s,c),send=(source,data,o=origin)=>handlers.message.forEach(fn=>fn({source,data,origin:o}));
const route=JSON.parse(r('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35["bishops-bowl"])'));

function setup(companionKelsie,extra={}){r('initialized=false;exitSent=false;paused=false;run=null;pipeSession=null;mode="set"');send(parent,{type:'sundance-run-init',runId:'kelsie-run',route,health:5,pipelineEnabled:true,companionKelsie,progress:{},...extra});r('start()')}
setup(false);assert.equal(r('camCompanion'),null);
setup(true);assert.ok(r('camCompanion'));assert.equal(r('kelsieRiding'),true);r('travelTo("bishop-bowl");run.y=110;run.x=80;run.speed=32;updateCamCompanion(5);drawCam(run.y)');assert.ok(draws.at(-1)[0].includes('kelsie-glide.png'));
// Crossing into the next section keeps Blake's line and the companion's place beside Blake.
{const [blake,mate]=JSON.parse(r(`(()=>{const next=segment.next||segment.fork?.options?.[0]?.target||segments.find(q=>!run.visited.has(q.id)).id;run.y=segment.length;run.x=center(run.y)+15;updateCamCompanion(5);const side=()=>project(camCompanion.x,camCompanion.y,run.y).x-project(run.x,run.y,run.y).x,off=run.x-center(run.y),was=side();travelTo(next);return JSON.stringify([Math.abs(run.x-center(0)-off),Math.abs(side()-was)])})()`));assert.ok(blake<.01,'Blake is not pulled to the middle: '+blake);assert.ok(mate<=1.5,'companion does not jump: '+mate)}
r('travelTo("pipeline-upper")');send(iframe.contentWindow,{type:'sundance-pipeline-ready'});assert.equal(nested.at(-1).companionKelsie,true);assert.equal(nested.at(-1).companionCam,false);assert.equal(nested.at(-1).companionBrett,false);
send(iframe.contentWindow,{type:'sundance-pipeline-complete',health:5,score:100,coins:1,time:15,landCounts:{},falls:0});assert.equal(r('mode'),'ride');assert.equal(r('segment.id'),'long-hollow-junction');r('run.y=20;updateCamCompanion(.05)');assert.equal(r('camCompanion.segment'),'long-hollow-junction');
setup(true,{clinicMove:'ollie'});assert.equal(r('camCompanion'),null);setup(true,{companionBrett:true});assert.equal(r('kelsieRiding'),false);
const pc={},pn=new Map(),pm=[],cp={postMessage:m=>pm.push(m)},w={parent:cp,addEventListener:(k,h)=>pc[k]=h};const pe=id=>{if(!pn.has(id))pn.set(id,{getContext:()=>g,classList:{add(){},remove(){},toggle(){}}});return pn.get(id)};
const ctx=vm.createContext({Pipeline:P,window:w,location:{origin,search:'?embedded=1'},URLSearchParams,document:{getElementById:pe,querySelectorAll:()=>[]},Image:ImageMock,localStorage:{getItem(){throw Error('forbidden')},setItem(){throw Error('forbidden')}},performance:{now:()=>0},requestAnimationFrame(){}});
vm.runInContext(fs.readFileSync('dist/pipeline/game.js','utf8'),ctx);const q=s=>vm.runInContext(s,ctx),ps=(data,source=cp,o=origin)=>pc.message({data,source,origin:o});
ps({type:'sundance-pipeline-init',companionKelsie:true,health:5,learned:[]});q('state.phase="ride";state.time=3');assert.equal(q('drawCamPipeline()'),true);assert.ok(draws.at(-1)[0].endsWith('kelsie-glide.png'));q('state.phase="finish"');assert.equal(q('drawCamPipeline()'),false);
console.log('PASS Kelsie downhill art, Pipeline identity and render, post-Pipeline continuity, no clinic participation or duplicate Brett');

const taskRoute=JSON.parse(r('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35["amys-ridge"])'));
r('initialized=false;exitSent=false;paused=false;run=null;pipeSession=null;mode="set"');send(parent,{type:'sundance-run-init',runId:'k-task',route:taskRoute,health:5,pipelineEnabled:true,kelsieTasks:['no-excuse','snow-stake'],progress:{}});r('start();travelTo("no-excuse");run.y=END-34');
assert.equal(r('maybeKelsieTask(1000)'),true);assert.equal(events.at(-1).segmentId,'no-excuse');assert.equal(r('paused'),true);r('pauseRun(false,1100);travelTo("bear-claw-snow-junction");travelTo("snow-stake");run.y=END-5;run.crash=900');
assert.equal(r('maybeKelsieTask(1200)'),true);assert.equal(events.at(-1).segmentId,'snow-stake');assert.equal(r('paused'),true);assert.equal(r('maybeKelsieTask(1300)'),false);console.log('PASS both actual named route encounters and late nonfatal crash cannot bypass Snow Stake task');
