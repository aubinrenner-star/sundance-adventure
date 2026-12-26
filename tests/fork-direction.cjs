const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const trained={version:8,learned:['ollie','front180','nosepress','tailpress'],slots:['ollie','front180','nosepress','tailpress']};
let t=1000,events=[],listener={};const ctx2=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:(m,origin)=>{assert.equal(origin,'https://example.test');events.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const run=s=>vm.runInContext(s,c);
const msg=data=>listener.message({origin:'https://example.test',source:parent,data});
// Left and right on the D-pad highlight the matching branch, and the timer takes the highlight.
msg({type:'sundance-run-init',runId:'fork',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:{version:8}});
run("var taken=null;show=()=>{};chooseFork=i=>{taken=forkChoice.options[i].target}");
let clock=5000;c.performance.now=()=>clock;
const fork=(key,wait=300,n=2)=>{const o=[{direction:'left',target:'a'},{direction:'straight',target:'m'},{direction:'right',target:'b'}];const opts=n===3?o:[o[0],o[2]];
 run('taken=null;woozyUntil=0;run={vx:0};openFork({options:'+JSON.stringify(opts)+'},'+clock+')');clock+=wait;if(key)run("press('"+key+"')");return run('taken')};
assert.equal(fork('left'),'a');assert.equal(fork('right'),'b');
for(const k of ['a','b','up','down'])assert.equal(fork(k),null,k+' picks nothing on a two-way fork');
assert.equal(fork(null,120000),null,'no countdown');
assert.equal(fork('left',100),null,'a press as the sign appears is still steering');
assert.equal(fork('left',300,3),'a');assert.equal(fork('down',300,3),'m');assert.equal(fork('right',300,3),'b');
// Steering held into the fork is dropped, and the key repeat cannot pick either.
run("held.add('right');padKey='right';padRepeatAt=0;taken=null");clock+=1000;run("mode='ride'");fork();
assert.equal(run('held.size'),0);assert.equal(run('padKey'),null);
console.log('PASS fork arrows choose their branch at once; held steering, A, B and waiting never choose');
