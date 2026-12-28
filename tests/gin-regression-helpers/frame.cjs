// Run from the project root. This is a Node VM simulation, not a browser.
// Model the actual HTML button order. Drive game.js through its message and
// keyboard entry points, with a manually stepped timer for Aubin's turn.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('dist/gin-rummy/game.js','utf8');
const engine=fs.readFileSync('dist/gin-rummy/engine.js','utf8');
const html=fs.readFileSync('dist/gin-rummy/index.html','utf8');
const layout=['leave','opponent','stock','discard','hand','actions'];
const offsets=layout.map(id=>html.indexOf('id="'+id+'"'));
assert.ok(offsets.every((p,i)=>p>=0&&(!i||p>offsets[i-1])),'Update fixture to match changed Gin layout');
function start(initial=170){
 const nodes=new Map(),timers=new Map(),messages=[],results=[],effects=[],listeners={},origin='https://game.local';
 let serial=0,seed=initial;
 const math=Object.create(Math);math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 function node(id=''){
  const classes=new Set();
  return {id,children:[],classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
    setAttribute(k,v){this[k]=v},replaceChildren(...children){this.children=children},append(child){this.children.push(child)},
    click(){if(!this.disabled)this.onclick?.()}};
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id)};
 const buttons=()=>layout.flatMap(id=>['hand','opponent','actions'].includes(id)?get(id).children:[get(id)]);
 const document={getElementById:get,createElement:()=>node(),addEventListener:(k,f)=>listeners[k]=f,
  querySelectorAll(selector){if(selector==='button:not(:disabled)')return buttons().filter(b=>!b.disabled);
   if(selector==='.focus')return buttons().filter(b=>b.classList.contains('focus'));
   throw Error('Unexpected selector '+selector)}};
 const parent={postMessage(m,o){assert.equal(o,origin);m.type==='sundance-gin-result'?results.push(JSON.parse(JSON.stringify(m))):messages.push(m.type)}};
 const ctx=vm.createContext({SundanceAudio:{effect:id=>effects.push(id),scene(){},state(){}},Math:math,document,window:{addEventListener:(k,f)=>listeners[k]=f},location:{origin},parent,
  clearTimeout:id=>timers.delete(id),setTimeout(fn,ms){assert.equal(ms,450);timers.set(++serial,fn);return serial}});
 const run=s=>vm.runInContext(s,ctx);
 run(engine);run(source);
 const key=(key,src=parent,o=origin)=>listeners.message({source:src,origin:o,data:{type:'sundance-gin-key',key}});
 const current=()=>document.querySelectorAll('.focus')[0];
 const advance=()=>{assert.equal(timers.size,1);const [id,fn]=timers.entries().next().value;timers.delete(id);fn()};
 const input=(k,repeat=false)=>listeners.keydown({key:k,repeat,preventDefault(){}});
 function seek(label){for(let i=0;i<20;i++){const b=current();if(b&&(b.textContent===label||b.id===label))return;key('r')}assert.fail('Cannot reach '+label)}
 function stage(hand,stockTop){
  timers.clear();
  const rest=Array.from({length:52},(_,i)=>i).filter(c=>!hand.includes(c)&&stockTop!==c);
  const data={hands:[hand,rest.splice(0,10)],discard:[rest.pop()],stock:[...rest,stockTop]};
  run("state="+JSON.stringify(data)+";score=[9,26];focus=0;phase='draw';forbid=-1;selected=null;render()");
 }
 return {run,key,input,get,advance,stage,seek,current,messages,results,effects,timers,ack:saved=>listeners.message({source:parent,origin,data:{type:'sundance-gin-result-ack',saved}})};
}

module.exports=start;
