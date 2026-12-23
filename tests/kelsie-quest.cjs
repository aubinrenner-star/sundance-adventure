const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;
r("gotReady=true;enter('jakesLower',216,185);hasPass=true;reportDone=true;lessonDone=true;coins=0;saveProgress()");
assert.equal(r("valid(216,185)"),true);assert.equal(r("kelsieQuestEntities([])[0].type"),'kelsie');
r("kelsieTalk();responses[0].action();responses[0].action()");assert.equal(r('kelsieQuest.stage'),0);
r("kelsieTalk();responses[1].action();responses[1].action()");assert.equal(r('kelsieQuest.stage'),1);
assert.equal(r("kelsieQuestRows()[0].status"),'Active');
function stage(id,won=true,fail=false){r("downhillSession={frame:document.createElement('iframe'),route:{segments:[{id:'no-excuse'},{id:'snow-stake'}]},paused:false,paid:false};screen='downhill';offerKelsieTask(downhillSession,{segmentId:'"+id+"'});responses[0].action()");let frame=frames.at(-1);let token=r('kelsieSession.id');p.msg('handleKelsieTaskMessage',frame,{type:'sundance-kelsie-ready',session:token});failProgress=fail;p.msg('handleKelsieTaskMessage',frame,{type:'sundance-kelsie-result',session:token,result:won?'won':'quit'});failProgress=false;r('downhillSession=null;close()')}
stage('no-excuse',false);assert.equal(r('kelsieQuest.snow.length'),0);
stage('no-excuse',true,true);assert.equal(r('kelsieQuest.snow.length'),0);
stage('no-excuse');assert.equal(r('kelsieQuest.snow.length'),1);assert.equal(r('sunTotal()'),1);
stage('snow-stake');assert.equal(r('kelsieQuest.snow.length'),2);assert.equal(r('sunTotal()'),2);
p=boot();r=p.run;assert.equal(r('kelsieQuest.snow.length'),2);r("enter('jakesLower',216,185);kelsieTalk()");assert.equal(r('kelsieQuest.stage'),2);r('offerKelsieGroom();responses[1].action()');assert.equal(r('kelsieQuest.stage'),3);
stage('no-excuse');stage('snow-stake');assert.equal(r('sunTotal()'),4);
r("enter('jakesLower',216,185);kelsieTalk()");assert.equal(r('kelsieQuest.stage'),4);assert.equal(r('kelsieQuestRows().filter(q=>q.status==="Completed").length'),2);
console.log('PASS Kelsie encounter walkable, accepted/declined branches, both checklists, reload, no payout on quit or save failure, four one-time awards and separate reports');
