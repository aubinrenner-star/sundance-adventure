const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let t=1000,events=[],listener={},draws=[];const ctx2=new Proxy({drawImage:(im,...a)=>draws.push({image:im.src,rect:a})}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx2,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});return elements.get(id)};
const parent={postMessage:m=>events.push(JSON.parse(JSON.stringify(m)))};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{complete=true;naturalWidth=40;naturalHeight=40},parent,window:{},location:{origin:'https://example.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>t},console});
const run=s=>vm.runInContext(s,c);
for(const p of ['dist/downhill/game.js','dist/assets/trail-routes-v35.js'])vm.runInContext(fs.readFileSync(p,'utf8'),c);
const D=JSON.parse(run('JSON.stringify(SUNDANCE_TRAIL_ROUTES_V35)'));
const segments=Object.values(D).flatMap(r=>r.segments),find=id=>segments.find(s=>s.id===id);
function setup(id,tasks=[],snowTasks=[]){const route={id,name:id,startSegment:id,difficulty:'black',segments:[{...find(id),next:null,fork:null}]};
 run('initialized=false;exitSent=false;run=null;mode="set";paused=false;held.clear()');
 listener.message({origin:'https://example.test',source:parent,data:{type:'sundance-run-init',runId:id,route,kelsieTasks:tasks,kelsieSnowTasks:snowTasks,progress:{},health:5,equipment:{}}});
 run('start()');
}
for(const id of ['no-excuse','snow-stake']){
 setup(id);assert.equal(run('kelsieCannonProps().length'),0);draws=[];run('snow(130)');assert.equal(draws.filter(d=>d.image.endsWith('snow-cannon-fan.png')).length,0);
 setup(id,[id],[]);assert.equal(run('kelsieCannonProps().length'),0,'grooming never uses fan guns');
 setup(id,[],[id]);assert.equal(run('kelsieCannonProps().length'),0,'completed/ineligible task no fan guns');
 setup(id,[id],[id]);let props=JSON.parse(run('JSON.stringify(kelsieCannonProps())'));assert.equal(props.length,id==='no-excuse'?2:1);
 for(const p of props){
  assert.ok(run('Math.abs('+p.x+'-center('+p.y+'))>segment.trailHalfWidth+10'));
  draws=[];run('snow('+p.y+')');assert.ok(draws.some(d=>d.image.endsWith('snow-cannon-fan.png')));
  assert.equal(run('HAZARDS.some(h=>h.id.includes("cannon"))'),false);
  run('checkTerrain('+[p.x,p.y-5,p.x,p.y+5].join(',')+')');assert.equal(run('health'),5);
 }
 events=[];run('run.y=END;maybeKelsieTask(1000);maybeKelsieTask(1001)');assert.equal(events.filter(e=>e.type==='sundance-kelsie-task').length,1);assert.equal(run('kelsieCannonProps().length'),0);
}
assert.ok(fs.existsSync('dist/downhill/assets/snow-cannon-fan.png'));assert.match(fs.readFileSync('dist/index.html','utf8'),/kelsieSnowTasks:!d.clinic&&kelsieQuest.stage===1\?pendingKelsieTrails\(\):\[\]/);
console.log('PASS actual downhill draw paths: No Excuse two fan guns, Snow Stake one after stump, outside slope and non-colliding, only pending snowmaking; normal/groom/completed hidden, existing task triggers once.');
