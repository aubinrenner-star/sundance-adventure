'use strict';
// Exercise real control entrypoints and real RAF observer with a mocked DOM/audio sink.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const games=[
 ['nacho','Nachos','engine.js','ride','menu'],['snow-cannon','SnowCannon','engine.js','play','menu'],['ski-utah','SkiUtah','engine.js','play','menu'],
 ['ollie-simon','OllieSimon','engine.js','prep','two-step'],['rj-rescue','RJRescue','engine.js','dig','menu-rj'],['boot-hill','BootMaze','maze.js','ride','menu']
];
function boot(dir,global,engine){
 const effects=[],phases=[],scenes=[],nodes=new Map(),events={};let raf,now=0,mutation;
 const g=new Proxy({},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),noop=()=>{};
 const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>g,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:noop,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})});return nodes.get(id)};
 // Minimal selector model for the arcade observer (markup comes from the real game).
 const selected=selector=>{
  const overlay=nodes.get('overlay');if(!overlay||overlay.hidden)return [];
  const html=overlay.innerHTML||'', tag=html.match(/<(div|button) class="([^"]*\b(?:selected|current)\b[^"]*)"[^>]*>([\s\S]*?)<\/\1>/);
  if(!tag)return [];
  const [,kind,classes,content]=tag,has=classes.split(/\s+/);
  const matches=selector.split(',').some(rule=>{const [type,...cls]=rule.split('.');return (!type||type===kind)&&cls.every(x=>has.includes(x))});
  if(!matches)return [];
  const txt=s=>s.replace(/<[^>]*>/g,'');
  const panel={querySelector:()=>({textContent:txt(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'')})};
  return [{textContent:txt(content),closest:s=>s==='nav'?null:panel,getClientRects:()=>[{}]}];
 };
 const audio={scene:x=>scenes.push(x),effect:x=>effects.push(x),state:x=>phases.push(x)};
 const win={SundanceAudio:audio,addEventListener:(n,h)=>events[n]=h,location:{origin:'https://qa.test',search:''}};win.parent=win;
 const c=vm.createContext({[global]:dir==='mandan-rhythm'?(require('../dist/'+dir+'/'+engine),globalThis.MandanRhythm):require('../dist/'+dir+'/'+engine),document:{hidden:false,getElementById:el,body:{},querySelectorAll:selected,querySelector:()=>null,documentElement:{classList:{add:noop}},addEventListener:(n,h)=>events[n]=h},window:win,parent:win,location:win.location,URLSearchParams,Image:class{constructor(){this.complete=true;this.naturalWidth=64;this.naturalHeight=64}},localStorage:{getItem:()=>null,setItem:noop},performance:{now:()=>now},requestAnimationFrame:f=>raf=f,MutationObserver:class{constructor(f){mutation=f}observe(){}},SundanceAudio:audio,console});
 vm.runInContext(fs.readFileSync('dist/'+dir+'/game.js','utf8'),c);
 vm.runInContext(fs.readFileSync('dist/assets/arcade-sounds.js','utf8'),c);
 return {r:s=>vm.runInContext(s,c),effects,phases,scenes,observe:()=>mutation(),frame:()=>{now+=16;raf(now)},tap:k=>{const ev={key:k,repeat:false,preventDefault:noop};events.keydown(ev);events.keyup?.(ev)},menu:()=> (nodes.get('m')||nodes.get('menu')).onclick()};
}
let failures=0;
for(const [dir,global,engine,active,retry] of games){
 try{
  const quick=boot(dir,global,engine);quick.tap('Enter');quick.frame();quick.frame();
  const firstCount=quick.effects.filter(x=>x==='game-start').length;
  const p=boot(dir,global,engine),n=()=>p.effects.filter(x=>x==='game-start').length;p.frame();
  p.tap('Enter');assert.equal(p.r('state.phase'),active,dir+' legitimate initial input');p.frame();p.frame();
  assert.equal(n(),1,dir+' normal first input must play one start cue');assert.ok(p.phases.includes(active));
  if(retry==='two-step'){p.menu();p.tap('ArrowDown');p.tap('ArrowDown');p.tap('Enter');assert.equal(p.r('state.phase'),'exited');p.frame();p.tap('Enter');p.frame();assert.equal(p.r('state.phase'),'intro');p.tap('Enter')}
  else{p.menu();assert.ok(p.r(dir==='rj-rescue'?'menu':dir==='boot-hill'?'localMenu':'menuOpen'));p.tap('ArrowDown');if(retry==='menu-rj')p.tap('ArrowDown');p.tap('Enter')}
  assert.equal(p.r('state.phase'),active,dir+' legitimate restart');p.frame();p.frame();console.log('MEASURE',dir,'early-start',firstCount,'normal-start-and-retry',n());assert.equal(n(),2,dir+' retry must play exactly one new start cue');assert.equal(firstCount,1,dir+' first input before first RAF must play one start cue');
  console.log('PASS',dir,p.effects.filter(x=>x==='game-start').length,'exact start cues, initial + restart');
 }catch(e){failures++;console.error('FAIL',dir,e.stack)}
}
for(const [dir,global,engine] of [...games.slice(0,3),['pipeline','Pipeline','engine.js'],['mandan-rhythm','MandanRhythm','rhythm.js']]){
 try{
  const p=boot(dir,global,engine),n=()=>p.effects.filter(x=>x==='button').length;
  if(dir!=='mandan-rhythm'){p.tap('Enter');p.menu()}
  p.observe();const before=n();p.tap('ArrowDown');p.observe();p.observe();
  const moved=n()-before;p.tap('ArrowUp');p.observe();p.observe();
  console.log('MENU',dir,'down',moved,'down+up',n()-before);
  assert.equal(moved,1,dir+' menu down must play one button cue');
  assert.equal(n()-before,2,dir+' menu up must play one button cue, no redraw duplicates');
 }catch(e){failures++;console.error('FAIL MENU',dir,e.stack)}
}
if(failures)process.exitCode=1;
