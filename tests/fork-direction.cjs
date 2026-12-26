const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','nollie','nosepress','tailpress'],slots:['ollie','nollie','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
const msg=data=>listener.message({origin:'https://example.test',source:parent,data});
// Left and right on the D-pad highlight the matching branch, and the timer takes the highlight.
msg({type:'sundance-run-init',runId:'fork',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:{version:8}});
run("var taken=null;show=()=>{};chooseFork=i=>{taken=forkChoice.options[i].target}");
const fork=(key)=>{run("taken=null;mode='fork';index=0;woozyUntil=0;forkChoice={limit:1800,opened:0,defaultTarget:'a',options:[{direction:'left',target:'a'},{direction:'right',target:'b'}]}");if(key)run("press('"+key+"')");run('updateFork(5000)');return run('taken')};
assert.equal(fork('right'),'b');assert.equal(fork('left'),'a');assert.equal(fork(),'a');assert.equal(fork('down'),'b');
console.log('PASS fork arrows choose their branch and survive the timer');
