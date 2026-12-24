const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=10;equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();enter('raySummit',340,140)");
const grades=[['beyond-edge',null],['bishops-bowl','wonderboy']];
for(const [trail,start] of grades)for(const hp of [1,2,3]){
 r('health='+hp+';firstAidCharges=0;saveProgress();launchDownhill("",'+JSON.stringify(trail)+','+JSON.stringify(start)+')');
 if(hp<=2){
  assert.equal(r('screen'),'choice');assert.match(r('dialogue[0]'),/pretty beat up.*first aid or Ski Patrol/);assert.equal(r('downhillSession'),null);
  assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(o=>o.label))')),['Ride anyway','Go back','Bag']);
  r('cursor=1;select()');assert.equal(r('screen'),'world');assert.equal(r('area'),'raySummit');assert.equal(r('health'),hp);
  r('launchDownhill("",'+JSON.stringify(trail)+','+JSON.stringify(start)+');cursor=0;select()');
 }
 assert.equal(r('screen'),'downhill');assert.ok(r('downhillSession'));assert.equal(r('health'),hp);
 r('leaveDownhill()');
}
// Open the real Bag even with no first aid; B returns to the same warning.
r('health=2;firstAidCharges=0;saveProgress();launchDownhill("","beyond-edge");cursor=2;select()');assert.equal(r('screen'),'bag');assert.equal(r('bagCategory'),3);assert.equal(r('health'),2);assert.equal(r('downhillSession'),null);r('back()');assert.equal(r('screen'),'choice');r('cursor=1;select()');assert.equal(r('screen'),'world');
r('health=2;firstAidCharges=2;saveProgress();launchDownhill("","beyond-edge");cursor=2;select()');
assert.equal(r('screen'),'bag');assert.equal(r('health'),2);assert.equal(r('firstAidCharges'),2);assert.equal(r('bagItems()[cursor].id'),r('FIRST_AID_ID'));r('select()');assert.equal(r('screen'),'item');assert.equal(r('health'),2);r('select()');assert.equal(r('screen'),'dialog');assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),1);assert.equal(r('downhillSession'),null);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,5);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).firstAidCharges,1);
r('select();back();back()');assert.equal(r('screen'),'choice');assert.equal(r('dialogue[0]'),'Ready to ride?');assert.equal(r('downhillSession'),null);r('cursor=1;select()');assert.equal(r('screen'),'world');
p=boot();r=p.run;assert.equal(r('health'),5);assert.equal(r('firstAidCharges'),1);assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'raySummit');assert.equal(r('downhillSession'),null);
r('health=2;launchDownhill("","navajo-blue")');assert.equal(r('screen'),'downhill','blue route should not warn');r('leaveDownhill()');
r('health=2;enter("mandanHikeBase",100,90);launchDownhill("","boot-hill")');assert.equal(r('screen'),'downhill','hike continuation is not a station start');r('leaveDownhill()');
console.log('PASS station-only risk warnings 1/2 not 3; exact three choices; real Bag, explicit first aid use, no automatic descent, reload preserves health/uses, safe go back');
// Child actual D-pad choice and timeout behaviour, independent of host mocks.
const vmSource=fs.readFileSync('dist/downhill/game.js','utf8'),downEvents=[],nodes=new Map();let time=1000,listener={};
const el=id=>nodes.get(id)||nodes.set(id,elem()).get(id);
const parent={postMessage:m=>downEvents.push(m)};
const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame(){},performance:{now:()=>time},console});
vm.runInContext(vmSource,c);const d=s=>vm.runInContext(s,c),send=m=>listener.message({source:parent,origin,data:m});
const make=(grade,single=false)=>({id:'risk-route',name:'risk route',difficulty:'blue',segments:[{id:'start',name:'start',length:100,difficulty:'blue',fork:{at:90,confirm:single,options:[{label:'Hard run',difficulty:grade,target:'hard',direction:'right'},...(!single?[{label:'Easy run',difficulty:'blue',target:'easy',direction:'left'}]:[])],defaultTarget:'hard'}},{id:'hard',name:'Hard run',difficulty:grade,length:100},{id:'easy',name:'Easy run',difficulty:'blue',length:100}]});
function fork(grade,hp,single=false){d('initialized=false;exitSent=false;paused=false;run=null;mode="set"');time=1000;downEvents.length=0;send({type:'sundance-run-init',runId:'risk',route:make(grade,single),health:hp});d('start();maybeFork(88,93,1000)');assert.equal(d('mode'),'fork');}
function tap(key){send({type:'sundance-run-key',runId:'risk',key,down:true});send({type:'sundance-run-key',runId:'risk',key,down:false})}
for(const grade of ['black','double-black'])for(const hp of [1,2,3]){
 fork(grade,hp);tap('a');assert.equal(d('paused'),false);assert.equal(d('segment.id'),'hard');assert.equal(downEvents.filter(e=>e.type==='sundance-trail-risk').length,0);
}
fork('black',2);time=3200;d('updateFork(3200)');assert.equal(d('segment.id'),'hard');assert.equal(downEvents.filter(e=>e.type==='sundance-trail-risk').length,0);
fork('double-black',1,true);assert.equal(d('forkChoice.limit'),null);tap('a');assert.equal(d('paused'),false);assert.equal(d('health'),1);assert.equal(d('segment.id'),'hard');
fork('black',2);tap('down');tap('a');assert.equal(d('segment.id'),'easy');
console.log('PASS real D-pad forks at 1/2/3 hearts, deliberate black/double-black selection and automatic timeout continue uninterrupted; single confirmation remains untimed');
