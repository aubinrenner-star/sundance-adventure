'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),E=require('../dist/ollie-simon/engine.js'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'../dist/ollie-simon');
function advance(s,p){for(let i=0;i<p;i+=.025)E.tick(s,.025)}
function wait(s,phase){for(let n=0;s.phase!==phase&&n<2000;n++)E.tick(s,.025);assert.equal(s.phase,phase)}
function tap(s,k){let x=E.input(s,k,true);E.input(s,k,false);return x}
for(let seed=1;seed<=30;seed++){let s=E.create(seed);assert.deepEqual(s.rounds.map(x=>x.length),[3,4,5,6]);assert.ok(s.rounds.every(p=>p.includes('a')&&p.includes('b')));E.start(s);
 for(let r=0;r<4;r++){wait(s,'answer');assert.equal(s.round,r);for(let k of s.rounds[r])assert.equal(tap(s,k),true);assert.equal(s.phase,'feedback')}
 wait(s,'finish');assert.equal(s.score,180);assert.equal(s.done,true);assert.equal(s.results.length,4)}
let s=E.create(1);E.start(s);wait(s,'answer');let k=s.rounds[0][0];assert.equal(E.input(s,k,true),true);assert.equal(E.input(s,k,true),false);assert.equal(s.score,10);E.input(s,k,false);tap(s,s.rounds[0][1]==='a'?'b':'a');assert.equal(s.phase,'feedback');assert.equal(s.results[0].correct,1);wait(s,'answer');advance(s,E.ANSWER[1]+.1);assert.equal(s.results[1].reason,'timeout');wait(s,'answer');for(let k of s.rounds[2])tap(s,k);wait(s,'answer');for(let k of s.rounds[3])tap(s,k);wait(s,'finish');assert.equal(s.score,120);assert.ok(s.score<E.GOAL);
s=E.create(2);E.start(s);wait(s,'answer');for(let k of s.rounds[0])tap(s,k==='a'?'b':'a');for(let r=1;r<4;r++){wait(s,'answer');for(let k of s.rounds[r])tap(s,k)}wait(s,'finish');assert.equal(s.score,150);assert.ok(s.score>=E.GOAL);
console.log('PASS all 30 seeded patterns, escalating rounds, 180 cap, accurate wrong/timeout, 150 exact goal, duplicate held input');
(async()=>{
const images=new Map();for(const name of ['Ollie-Ski-Glide.png','Ollie-Ski-Wedge.png','Blake-Snowboard-Pose.png'])images.set('../assets/characters/'+name,await loadImage(path.join(dir,'../assets/characters/',name)));
function harness(embedded){
 const canvas=createCanvas(320,288),events={},messages=[],nodes=new Map(),parent={postMessage:m=>messages.push(m)},win={addEventListener:(k,h)=>events[k]=h};win.parent=embedded?parent:win;let raf,t=0;
 function el(id){if(!nodes.has(id))nodes.set(id,{getContext:()=>canvas.getContext('2d'),classList:{add(){},remove(){}},addEventListener(k,h){this[k]=h},setPointerCapture(){}});return nodes.get(id)}
 let buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
 const C=vm.createContext({OllieSimon:E,document:{getElementById:el,querySelectorAll:()=>buttons,documentElement:{classList:{add(){}}}},window:win,location:{search:embedded?'?embedded=1':'',origin:'https://game.test'},URLSearchParams,Image:class{constructor(){let im;return {get complete(){return !!im},get naturalWidth(){return im?.width||0},get naturalHeight(){return im?.height||0},set src(p){im=images.get(p)},get image(){return im}}}},performance:{now:()=>t},requestAnimationFrame:f=>raf=f});
 const ctx=canvas.getContext('2d'),original=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>original(im.image||im,...args);el('screen').getContext=()=>ctx;
 vm.runInContext(fs.readFileSync(path.join(dir,'game.js'),'utf8'),C);
 const run=expr=>vm.runInContext(expr,C),advance=ms=>{for(let n=0;n<ms;n+=25){t+=25;raf(t)}},ev={pointerId:1,preventDefault(){}},press=k=>{el(k).pointerdown(ev);el(k).pointerup(ev)},send=(data,src=parent,origin='https://game.test')=>events.message({data,source:src,origin});
 const until=phase=>{for(let n=0;run('state.phase')!==phase&&n<2000;n++)advance(25);assert.equal(run('state.phase'),phase)};
 return {run,advance,el,press,send,messages,canvas,until,events}
}
let h=harness(false);assert.match(h.el('overlay').innerHTML,/PIZZA \/ FRENCH FRIES/);h.press('a');h.until('show');h.el('menu').onclick();let t=h.run('state.time');h.advance(600);assert.equal(h.run('state.time'),t);h.press('down');h.press('a');assert.match(h.el('overlay').innerHTML,/HOW TO PLAY/);h.press('b');h.press('b');h.until('answer');
if(process.env.OLLIE_PREVIEW){for(const pose of ['a','b']){h.run("state.pose='"+pose+"';render()");fs.writeFileSync('/tmp/pizza-'+pose+'-preview.png',h.canvas.toBuffer('image/png'));}}
for(let r=0;r<4;r++){h.until('answer');for(let k of h.run('state.rounds[state.round]'))h.press(k)}
h.until('finish');assert.match(h.el('overlay').innerHTML,/CONGRATULATIONS/);assert.match(h.el('overlay').innerHTML,/Ollie’s ready to ski the mountain!/);assert.match(h.el('overlay').innerHTML,/180 points/);assert.equal(h.run('state.score'),180);h.press('a');assert.equal(h.run('state.phase'),'intro');h.press('b');assert.match(h.el('overlay').innerHTML,/Practice ended/);console.log('PASS standalone canvas, touch, pause, instructions, perfect score, restart and quit');
h=harness(false);h.press('a');for(let r=0;r<4;r++){h.until('answer');const p=h.run('state.rounds[state.round]');if(r===0)h.press(p[0]==='a'?'b':'a');else for(let k of p)h.press(k)}
h.until('finish');assert.equal(h.run('state.score'),150);assert.match(h.el('overlay').innerHTML,/CONGRATULATIONS!/);assert.match(h.el('overlay').innerHTML,/Score: 150 points/);assert.match(h.el('overlay').innerHTML,/Ollie’s ready to ski the mountain!/);
let blocked=false;h.events.touchmove({cancelable:true,preventDefault(){blocked=true}});assert.equal(blocked,true);h.press('a');assert.equal(h.run('state.score'),0);
h=harness(false);assert.equal(h.run('state.score'),0);h.press('a');h.until('answer');for(let r=0;r<4;r++){h.until('answer');let p=h.run('state.rounds[state.round]');h.press(p[0]==='a'?'b':'a')}h.until('finish');assert.match(h.el('overlay').innerHTML,/GOOD PRACTICE!/);assert.match(h.el('overlay').innerHTML,/Get Ollie to 150 points/);assert.equal(h.run('state.score'),0);
console.log('PASS exact 150-point result, below-goal messaging, fresh reload, touchmove prevention');
h=harness(true);assert.equal(h.messages[0].type,'sundance-ollie-ready');h.send({type:'sundance-ollie-init',session:'s'},{});assert.equal(h.run('session'),'');h.send({type:'sundance-ollie-init',session:'s'},undefined,'https://other.test');assert.equal(h.run('session'),'');h.send({type:'sundance-ollie-init',session:'s'});const key=(k,session='s')=>{h.send({type:'sundance-ollie-key',session,key:k,down:true});h.send({type:'sundance-ollie-key',session,key:k,down:false})};key('a','bad');assert.equal(h.run('state.phase'),'intro');key('a');h.until('answer');h.send({type:'sundance-ollie-pause',session:'s',paused:true});t=h.run('state.time');h.advance(500);assert.equal(h.run('state.time'),t);h.send({type:'sundance-ollie-pause',session:'s',paused:false});for(let r=0;r<4;r++){h.until('answer');const p=h.run('state.rounds[state.round]');for(let k of p)key(k)}h.until('finish');assert.equal(h.messages.length,1);key('a');key('a');assert.equal(h.messages.filter(m=>m.type==='sundance-ollie-complete').length,1);assert.equal(h.messages.at(-1).score,180);assert.equal(h.messages.at(-1).outcome,'complete');
h=harness(true);h.send({type:'sundance-ollie-init',session:'s'});key('a');key('menu');key('arrowup');key('a');assert.equal(h.messages.at(-1).outcome,'quit');assert.equal(h.messages.at(-1).score,0);
console.log('PASS authenticated embedded protocol, pause, quit, complete only after full four rounds and Continue, no duplicate result');

})().catch(e=>{console.error(e);process.exitCode=1})
