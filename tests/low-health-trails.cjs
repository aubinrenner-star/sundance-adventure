const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=10;equipped.board=true;equipped.bindings=true;saveGear();enter('raySummit',340,140)");
const grades=[['beyond-edge',null],['bishops-bowl','wonderboy']];
for(const [trail,start] of grades)for(const hp of [1,2,3]){
 r('health='+hp+';firstAidCharges=0;saveProgress();launchDownhill("",'+JSON.stringify(trail)+','+JSON.stringify(start)+')');
 if(hp<=2){
  assert.equal(r('screen'),'choice');assert.match(r('dialogue[0]'),/pretty beat up.*first aid or Ski Patrol/);assert.equal(r('downhillSession'),null);
  assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(o=>o.label))')),['Ride anyway','Choose another']);
  r('cursor=1;select()');assert.equal(r('screen'),'world');assert.equal(r('area'),'raySummit');assert.equal(r('health'),hp);
  r('launchDownhill("",'+JSON.stringify(trail)+','+JSON.stringify(start)+');cursor=0;select()');
 }
 assert.equal(r('screen'),'downhill');assert.ok(r('downhillSession'));assert.equal(r('health'),hp);
 r('leaveDownhill()');
}
r('health=2;firstAidCharges=2;saveProgress();launchDownhill("","beyond-edge");cursor=2;select()');
assert.equal(r('health'),4);assert.equal(r('firstAidCharges'),1);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).health,4);assert.equal(JSON.parse(cache.get('sundance-v10-progress')).firstAidCharges,1);r('select()');assert.equal(r('screen'),'downhill');r('leaveDownhill()');
r('health=2;launchDownhill("","navajo-blue")');assert.equal(r('screen'),'downhill','blue route should not warn');r('leaveDownhill()');
function parentFork(route,segmentId,targetId,alternatives,health=2){
 r('health='+health+';launchDownhill("",'+JSON.stringify(route)+',null,true)');
 const f=frames.at(-1),id=r('downhillSession.id');p.msg('handleDownhillMessage',f,{type:'sundance-run-ready'});p.msg('handleDownhillMessage',f,{type:'sundance-run-start',runId:id});
 p.msg('handleDownhillMessage',f,{type:'sundance-trail-risk',runId:id,segmentId,targetId,alternatives});return {f,id};
}
let child=parentFork('bear-claw','bear-claw-snow-junction','snow-stake',true);
assert.equal(r('downhillSession.paused'),true);assert.equal(r('screen'),'choice');r('cursor=1;select()');assert.equal(r('screen'),'downhill');assert.equal(events.at(-1).m.decision,'another');assert.equal(child.f.hidden,false);r('leaveDownhill()');
child=parentFork('bishops-bowl','ridge-wonderboy','wonderboy',true,1);
assert.equal(r('screen'),'choice');r('cursor=2;select();select()');assert.equal(r('health'),3);assert.equal(r('firstAidCharges'),0);assert.equal(events.at(-1).m.decision,'ride');assert.equal(events.at(-1).m.health,3);assert.equal(r('screen'),'downhill');r('leaveDownhill()');
child=parentFork('bear-claw','snow-stake','roundup-east-lower',false,2); // blue target: reject a fabricated warning
assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.riskPending'),undefined);r('leaveDownhill()');
child=parentFork('bishops-cat-track','flathead-connector','flathead-ridge-access',false,2);assert.equal(r('screen'),'choice');r('cursor=1;select()');assert.equal(r('screen'),'world');assert.equal(r('downhillSession'),null);assert.equal(r('area'),'raySummit');assert.equal(r('health'),2);
console.log('PASS parent risk warnings on 1/2 not 3 hearts; black and double black start; safe decline, confirm, first aid charge/health saved, verified multi-fork, reject fabricated nonblack event');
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
 fork(grade,hp);tap('a');
 if(hp<=2){assert.equal(d('paused'),true);assert.equal(d('segment.id'),'start');assert.equal(downEvents.filter(e=>e.type==='sundance-trail-risk').length,1);
 send({type:'sundance-trail-risk-resolve',runId:'wrong',targetId:'hard',decision:'ride',health:hp});assert.equal(d('paused'),true);
 send({type:'sundance-trail-risk-resolve',runId:'risk',targetId:'hard',decision:'another',health:hp});assert.equal(d('paused'),false);assert.equal(d('mode'),'fork');assert.equal(d('forkChoice.limit'),null);d('updateFork(99999)');assert.equal(d('segment.id'),'start');tap('down');tap('a');assert.equal(d('segment.id'),'easy');
 fork(grade,hp);tap('a');send({type:'sundance-trail-risk-resolve',runId:'risk',targetId:'hard',decision:'ride',health:hp});assert.equal(d('paused'),false);assert.equal(downEvents.filter(e=>e.type==='sundance-trail-risk').length,1);
 }
 assert.equal(d('segment.id'),'hard');
}
fork('black',2);time=3200;d('updateFork(3200)');assert.equal(d('segment.id'),'hard');assert.equal(downEvents.filter(e=>e.type==='sundance-trail-risk').length,0,'automatic timeout not warned');
fork('double-black',1,true);tap('a');assert.equal(d('paused'),true);assert.equal(downEvents.find(e=>e.type==='sundance-trail-risk').alternatives,false);send({type:'sundance-trail-risk-resolve',runId:'risk',targetId:'hard',decision:'ride',health:3});assert.equal(d('health'),3);assert.equal(d('segment.id'),'hard');
console.log('PASS actual authenticated D-pad fork warning, cancel to unlocked choice, explicit confirm no repeat, timeout default stays automatic, single expert continuation and synchronized kit health');
