'use strict';
const fs=require('node:fs'),Module=require('node:module'),path=require('node:path');
let src=fs.readFileSync('tests/caleb-quest-host.cjs','utf8');
const anchor=`run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
msg(result);run('localStorage.setItem=originalWrite');assert.equal(run('calebShift'),1);assert.equal(run('screen'),'rental-sort');assert.equal(events.at(-1).m.saved,false);
msg(result);`;
const connected=`{
const E=require('../dist/rental-sort/engine.js');const seeded=n=>()=>(n=(n*16807)%2147483647)/2147483647;
let state,raf,now=0,processed=events.length,posts=[],childProcessed=0,handlers={},nodes=new Map();
const $=k=>nodes.get(k)||nodes.set(k,elem()).get(k);const par={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
const win={parent:par,addEventListener:(k,f)=>handlers[k]=f};
const cc=vm.createContext({RentalSort:{...E,create:()=>state=E.create(seeded(97))},window:win,location:{origin,search:'?embedded=1'},URLSearchParams,document:{documentElement:$('root'),getElementById:$,querySelectorAll:()=>[],createElement:elem,addEventListener:noop,hidden:false},performance:{now:()=>now},Image:class{constructor(){this.naturalWidth=20;this.naturalHeight=20;this.complete=true}},requestAnimationFrame:f=>raf=f});
vm.runInContext(fs.readFileSync('dist/rental-sort/assets/manifest.js','utf8')+'\\n'+fs.readFileSync('dist/rental-sort/game.js','utf8'),cc);
const init=events.findLast(x=>x.frame===frame&&x.m.type==='sundance-rental-init').m;const dispatch=m=>handlers.message({source:par,origin,data:m});
dispatch(init);
function pump(){for(let i=0;i<8;i++){while(childProcessed<posts.length)msg(posts[childProcessed++]);while(processed<events.length){const ev=events[processed++];if(ev.frame===frame)dispatch(ev.m)}}}
const key=(key,down)=>{dispatch({type:'sundance-rental-key',session,key,down});pump()},tap=k=>{key(k,true);key(k,false)};
tap('a');let n=0;
// Storage fails at the eighth row: the game keeps running and the shift is banked at finish.
run("var originalWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}");
while(state.phase==='play'&&state.lines<E.GOAL&&n<200){
 const p=state.piece;let best;
 for(let r=0;r<4;r++)for(let x=-1;x<E.COLS;x++){
  if(!E.fits(state,p.type,r,x,0))continue;let y=0;while(E.fits(state,p.type,r,x,y+1))y++;
  const b=state.board.map(row=>row.map(c=>!!c));for(const[cx,cy]of E.cells(p.type,r))b[y+cy][x+cx]=true;
  const kept=b.filter(row=>!row.every(Boolean)),cleared=b.length-kept.length;let holes=0,h=[];
  for(let c=0;c<E.COLS;c++){let top=kept.findIndex(row=>row[c]);h.push(top<0?0:kept.length-top);if(top>=0)for(let k=top;k<kept.length;k++)if(!kept[k][c])holes++}
  const score=cleared*8-holes*7-h.reduce((a,v)=>a+v,0)*.5-h.slice(1).reduce((a,v,i)=>a+Math.abs(v-h[i]),0)*.3;
  if(!best||score>best.score)best={score,r,x};
 }
 assert.ok(best);
 for(let i=0;i<4&&state.piece.rot!==best.r;i++)tap('a');
 for(let i=0;i<12&&state.piece.x!==best.x;i++)tap(state.piece.x<best.x?'right':'left');
 assert.equal(state.piece.rot,best.r);assert.equal(state.piece.x,best.x);
 key('down',true);for(let i=0;i<150&&state.phase==='play'&&state.piece===p;i++){now+=50;raf(now);pump()}
 key('down',false);assert.notEqual(state.piece,p);n++;
}
assert.equal(state.phase,'play');assert.ok(state.lines>=8);raf(now+=50);pump();
assert.equal(run('calebShift'),1);assert.equal(run('screen'),'rental-sort');assert.equal(events.at(-1).m.saved,false);
run('localStorage.setItem=originalWrite');
// Pause menu, last row is Finish shift.
tap('menu');assert.match($('overlay').innerHTML,/Finish shift/);tap('up');tap('a');
assert.equal(posts.filter(m=>m.type==='sundance-rental-complete').length,2);assert.equal(run('calebShift'),2);assert.equal(run('calebSession'),null);console.log('CONNECTED CALEB rental sort',n,'natural pieces, 8 lines, continued past a failed save, banked once at finish');
}`;
if(!src.includes(anchor))throw new Error('anchor not found');src=src.replace(anchor,connected);
const filename=path.resolve('tests/caleb-quest-host.cjs'),m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(path.dirname(filename));m._compile(src,filename);
