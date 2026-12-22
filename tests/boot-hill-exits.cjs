const assert=require('node:assert/strict'),M=require('../dist/boot-hill/maze.js'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('dist/boot-hill/game.js','utf8');
function mock(embedded=false){let events={},nodes=new Map(),raf, messages=[];const ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const el=id=>{if(!nodes.has(id))nodes.set(id,{getContext:()=>ctx,classList:{add(){},remove(){},toggle(){}},setPointerCapture(){},addEventListener(k,h){this[k]=h}});return nodes.get(id)};
 const buttons=['up','down','left','right','a','b'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
 const win={location:{origin:'https://game.local'},addEventListener:(n,h)=>events[n]=h};win.parent=embedded?{postMessage:(m)=>messages.push(m)}:win;
 const c=vm.createContext({BootMaze:M,window:win,document:{getElementById:el,querySelectorAll:()=>buttons},Image:class{constructor(){this.complete=true;this.naturalWidth=20;this.naturalHeight=30}},performance:{now:()=>0},requestAnimationFrame:h=>raf=h});
 vm.runInContext(source,c);let run=s=>vm.runInContext(s,c),e={pointerId:1,preventDefault(){}};const press=k=>{el(k).pointerdown(e);el(k).pointerup(e)};
 return {run,el,press,events,win,messages,frame:t=>raf(t)}
}
let solo=mock();solo.press('a');assert.equal(solo.run('state.phase'),'ride');solo.el('m').onclick();assert.match(solo.el('overlay').innerHTML,/Leave/);solo.press('up');solo.press('a');assert.equal(solo.run('state.phase'),'intro');assert.equal(solo.run('paused'),false);
let em=mock(true);const send=data=>em.events.message({source:em.win.parent,origin:em.win.location.origin,data});send({type:'sundance-chase-key',key:'a',down:true});assert.equal(em.run('state.phase'),'ride');send({type:'sundance-chase-pause',paused:true});assert.equal(em.run('paused'),true);send({type:'sundance-chase-quit'});assert.equal(em.messages.at(-1).outcome,'quit');console.log('PASS Boot Hill standalone MENU leave & authenticated embedded pause/quit');
