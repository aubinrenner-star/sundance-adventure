const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const SCENARIO=process.env.SUNDANCE_FINALE_FAILURE||'transient', BASELINE=process.env.SUNDANCE_FINALE_BASELINE==='1';
const HOST=process.env.SUNDANCE_DAY_HOST||'index.html',OUT=process.env.SUNDANCE_DAY_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'sundance-finale-recovery-'));fs.mkdirSync(OUT,{recursive:true});
const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','finale-art','finale-scene','caleb-quest','tom-quest','kenzie-quest','kasey-quest','baby-park'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
const hostCode=host=>prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0];
let clock=1000;let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
ctxCanvas.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)});ctxCanvas.createLinearGradient=()=>({addColorStop:noop});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(host=HOST){const source=hostCode(host);const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({Image:class{constructor(){this.complete=true;this.naturalWidth=34;this.naturalHeight=41}},window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>clock},location:{origin,search:'',pathname:'/'+host},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;
const js=code=>JSON.parse(r('JSON.stringify('+code+')'));
const save=name=>fs.writeFileSync(path.join(OUT,name+'.json'),JSON.stringify(Object.fromEntries(cache),null,2));
function select(){r('revealUntil=0;select()')}
function advance(){for(let k=0;k<50&&['dialog','choice'].includes(r('screen'));k++){if(r('screen==="choice"&&!dialogueMore()'))break;select()}}
function choose(label){advance();assert.equal(r('screen'),'choice',JSON.stringify(js('dialogue')));r('cursor=responses.findIndex(q=>q.label.includes('+JSON.stringify(label)+'))');assert.ok(r('cursor>=0'),label+' '+JSON.stringify(js('responses.map(x=>x.label)')));select()}

// Stage only prerequisites as in the existing finale test. From launch onward,
// every completion and exit is emitted by the real child engine via RAF/key input.
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');coins=21;equipped.board=true;equipped.boots=true;equipped.bindings=true;equipped.skis=false;equipped.shop_skis=false;camTripCompleted=true;camTrickTaught=true;camTripState='none';robTailgateState=3;calebShift=3;calebRide={trail:'jamies',phase:'completed',finish:null};foundItems.calebHelicopterTaught=true;kenzieQuest={...freshKenzie(),stage:2,asked:[...KENZIE_IDS],date:KENZIE_ANSWER};tomQuest={stage:3,rode:true};kaseyQuest={...freshKasey(),stage:2};kelsieQuest.stage=4;brettQuest.phase='complete';brettQuest.outcome='won';kidsCheck=2;bookState=2;ollieChecked=true;rjState=2;rjDeparted=false;rjFarewellLocation={area:'cafe',x:104,y:150};ollieWormStage=4;foundItems.ollieShadowStage=4;foundItems.aubinIdReturned=true;foundItems.crewIds=['rob'];enter('raySummit',210,117);close();saveProgress()");
assert.equal(r('finaleReady()'),true);
r("finaleInviteNotice();close();foundItems.crewIds=FINALE_RIDERS.slice();enter('redsSummit',205,150);close();saveProgress();saveLocation()");
assert.equal(r('finaleGathered()'),true);
const before=js('({coins,health,downhillProgress,crew:crewIds(),runMarks,area})');
save('prerequisites');
assert.equal(r('launchFinale()'),true);
const frame=frames.at(-1);
let t=1000,raf,childMessages=[],hooks={},nodeMap=new Map();
const g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const elem2=id=>{if(!nodeMap.has(id))nodeMap.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,innerHTML:'',hidden:false});return nodeMap.get(id)};
const parent={postMessage:(m,o)=>{assert.equal(o,origin);childMessages.push(JSON.parse(JSON.stringify(m)))}};
const c=vm.createContext({document:{getElementById:elem2,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>hooks[k]=h,requestAnimationFrame:h=>raf=h,performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);
const cr=s=>vm.runInContext(s,c);
let ci=0,pi=0,failures=0,completed,failed;
const dispatch=m=>hooks.message({source:parent,origin,data:m});
function pump(){for(let n=0;n<12;n++){let old=ci+pi;while(ci<childMessages.length){const m=childMessages[ci++];if(m.type==='sundance-run-complete'&&!failures){
  completed=m;const snapshot=cache.get('sundance-v10-progress');
  // Fault occurs only during the genuine result packet, not during route setup.
  failProgress=true;p.msg('handleDownhillMessage',frame,m);failProgress=false;failures++;
  assert.equal(cache.get('sundance-v10-progress'),snapshot);
  assert.equal(r('!!foundItems.finaleComplete'),false);assert.equal(r('!!foundItems.finaleArrivalReceipt'),false);assert.equal(r('downhillSession.paid'),false);
  failed=js('({paid:downhillSession.paid,pending:!!downhillSession.pendingBankResult,area,screen,notices:noticeHistory.slice(0,3)})');
 }else p.msg('handleDownhillMessage',frame,m)}while(pi<events.length){const e=events[pi++];if(e.frame===frame)dispatch(e.m)}if(old===ci+pi)break}}
pump();assert.equal(cr('initialized'),true);const rid=cr('runId');assert.equal(cr('crewRiders.length'),12);
function key(k,down){dispatch({type:'sundance-run-key',runId:rid,key:k,down});pump()}
function tap(k){key(k,true);key(k,false)}
assert.equal(cr('mode'),'set');tap('a');assert.equal(cr('mode'),'ride');
let i=0;
for(;i<8500&&cr('mode')!=='finish';i++){
 if(cr('mode')==='fork'){t+=350;for(const k of JSON.parse(cr('JSON.stringify([...forkBlocked])')))key(k,false);tap(cr('forkArrows(forkChoice.options.length)[0][0]'))}
 t+=50;raf(t);pump();
}
assert.equal(cr('mode'),'finish');assert.equal(failures,1);assert.equal(childMessages.filter(m=>m.type==='sundance-run-complete').length,1);
assert.equal(completed.result.routeId,'one-more-run');assert.equal(completed.result.stats.terminalId,'rays-run');assert.equal(completed.result.stats.visited.length,18);assert.equal(completed.result.coins,0);assert.equal(completed.result.score,0);
failed.childUI=elem2('ui').innerHTML;failed.childHint=elem2('hint').textContent;
if(!BASELINE){
 assert.ok(r('!!downhillSession.pendingBankResult'));assert.ok(cr('run.bankPending'));assert.match(failed.childUI,/SAVE PENDING/);assert.doesNotMatch(failed.childUI,/What a day|class="good"/);assert.match(failed.childHint,/retry/);
 const pending=js('downhillSession.pendingBankResult');assert.deepEqual(pending,completed.result);
 p.msg('handleDownhillMessage',frame,{...completed,result:{...completed.result,stats:{...completed.result.stats,visited:[]}}});
 p.msg('handleDownhillMessage',frame,{...completed,runId:'wrong-run'});
 p.msg('handleDownhillMessage',frame,completed,'https://other.local');
 assert.deepEqual(js('downhillSession.pendingBankResult'),pending);
 if(SCENARIO!=='transient')failProgress=true;
}
tap(SCENARIO==='persistent-retry'?'b':'a');failProgress=false;
if(BASELINE){assert.equal(r('area'),'redsSummit');assert.equal(r('downhillSession'),null);assert.equal(r('!!foundItems.finaleComplete'),false);assert.notEqual(r('screen'),'finale-credits')}
else if(SCENARIO!=='transient'){
 advance();assert.equal(r('screen'),'choice');assert.ok(r('!!downhillSession.pendingBankResult'));assert.equal(r('!!foundItems.finaleComplete'),false);
 r('back()');advance();assert.equal(r('screen'),'choice');assert.ok(r('!!downhillSession.pendingBankResult'));
 if(SCENARIO==='discard')choose('Leave without saving the finale');
 else {failProgress=true;choose('Try saving again');failProgress=false;advance();assert.equal(r('screen'),'choice');assert.ok(r('!!downhillSession.pendingBankResult'));choose('Try saving again')}
}
const earned=!BASELINE&&SCENARIO!=='discard';
assert.equal(r('area'),earned?'schoolApproach':'redsSummit');assert.equal(r('downhillSession'),null);
assert.equal(r('!!foundItems.finaleComplete'),earned);assert.equal(r('screen')==='finale-credits',earned);
assert.deepEqual(js('({coins,health,downhillProgress,crew:crewIds(),runMarks})'),{coins:before.coins,health:before.health,downhillProgress:before.downhillProgress,crew:before.crew,runMarks:before.runMarks});
p.msg('handleDownhillMessage',frame,completed);assert.equal(r('!!foundItems.finaleComplete'),earned);
const after=js('({coins,health,downhillProgress,crew:crewIds(),runMarks,area,screen,complete:!!foundItems.finaleComplete})');
save('after');
p=boot(HOST==='new-game.html'||HOST==='sprite-repair-v14.html'?'index.html':HOST);r=p.run;
assert.equal(r('!!foundItems.finaleComplete'),earned);assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),after.area);assert.equal(r('coins'),before.coins);
fs.writeFileSync(path.join(OUT,'trace.json'),JSON.stringify({host:HOST,scenario:SCENARIO,ticks:i,before,failed,completed,after},null,2));
console.log(BASELINE?'REPRODUCED completed finale lost after transient write failure':'PASS completed finale recovery',HOST,SCENARIO,'ticks',i,'destination',after.area,'credits',after.screen);
