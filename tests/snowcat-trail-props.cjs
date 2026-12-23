const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let t=1000,events=[],listener={},draws=[];const ctx2=new Proxy({drawImage:(im,...a)=>draws.push({image:im.src,rect:a})}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{complete=true;naturalWidth=40;naturalHeight=40},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
const run=s=>vm.runInContext(s,c);
for(const p of ['dist/downhill/game.js','dist/assets/trail-routes-v35.js'])vm.runInContext(fs.readFileSync(p,'utf8'),c);
const D=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)'));
const segments=Object.values(D).flatMap(r=>r.segments),find=id=>segments.find(s=>s.id===id);

function setup(id,tasks=[],groomProps=[],replay=[]){const route={id:'groom-test',name:'Groom',startSegment:id,difficulty:'black',segments:['no-excuse','snow-stake'].map(v=>({...find(v),next:v==='no-excuse'?'snow-stake':null,fork:null}))};
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:'groom-test',route,kelsieTasks:tasks,kelsieGroomProps:groomProps,kelsieGroomReplayTasks:replay,progress:{},health:5,equipment:{}}});
 run('start()');
}
const both=['no-excuse','snow-stake'];
const props=()=>JSON.parse(run('JSON.stringify(kelsieGroomingProps())'));
const tasks=()=>events.filter(e=>e.type==='sundance-kelsie-task');
function atThreshold(){run('run.y=segment.id==="snow-stake"?218:END-35');run('maybeKelsieTask(1000)')}
for(const id of both){
 setup(id);assert.equal(props().length,0);
 setup(id,[],both);const p=props()[0];assert.ok(p);assert.ok(run('Math.abs('+p.x+'-center('+p.y+'))-16>segment.trailHalfWidth'));assert.equal(run('kelsieCannonProps().length'),0);
 assert.equal(p.y,id==='snow-stake'?218:295);draws=[];run('snow('+p.y+')');assert.equal(draws.filter(d=>d.image.endsWith('snowcat-right-final.png')).length,1);
 run('checkTerrain('+[p.x,p.y-5,p.x,p.y+5].join(',')+')');assert.equal(run('health'),5);events=[];atThreshold();assert.equal(tasks().length,0,'groom prop alone is not a task');
}
setup('no-excuse',['no-excuse'],both);events=[];atThreshold();assert.equal(tasks().length,1);assert.equal(tasks()[0].replay,undefined);assert.equal(props().length,1);
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-kelsie-tasks',runId:'wrong',kelsieTasks:['snow-stake']}});
assert.deepEqual(JSON.parse(run('JSON.stringify(kelsieTasks)')),[]);
listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-kelsie-tasks',runId:'groom-test',kelsieTasks:both}});
assert.deepEqual(JSON.parse(run('JSON.stringify(kelsieTasks)')),['snow-stake'],'offered No Excuse cannot be re-added');
run('pauseRun(false,1001);maybeKelsieTask(1002);travelTo("snow-stake")');assert.equal(tasks().length,1);
run('run.y=207;maybeKelsieTask(1003)');assert.equal(tasks().length,1,'no Snow Stake task before stump landing');
atThreshold();assert.equal(tasks().length,2);assert.equal(tasks()[1].segmentId,'snow-stake');
assert.equal(props().length,1);run('maybeKelsieTask(1004)');assert.equal(tasks().length,2);
for(const id of both){
 setup(id,[],both,both);events=[];atThreshold();assert.equal(tasks().length,1);assert.equal(tasks()[0].replay,true);assert.equal(props().length,1);run('pauseRun(false,1001);maybeKelsieTask(1002)');assert.equal(tasks().length,1);
}
console.log('PASS approved groomer prop after unlock only, no collision, snowmaking separate, ordered same-run task update authenticated, replay:true and one encounter/route; props persist after task');
