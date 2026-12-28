const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kenzie-quest','kasey-quest','baby-park'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}





const p=boot(),r=p.run;
const expected=(expr,label)=>{r(expr+';updateConsoleLocation()');assert.equal(r("document.querySelector('#consoleLocation').textContent"),label)};
expected("screen='title'",'Sundance');
expected("screen='world';area='cafe'",'Creekside Café');
const sceneIds=JSON.parse(r("JSON.stringify(Object.keys(scenes))"));
for(const id of sceneIds){r("area="+JSON.stringify(id));assert.ok(r("consoleLocationLabel()").trim());}
for(const [key,label] of Object.entries({landmarks:'East Village',ticketApproach:'Parking Lot',schoolApproach:'Ski School',rentals:'Ski Shop',giftInterior:'General Store',deliInterior:'East Village Deli',bearclawInterior:'Bearclaw Cabin',bearclawDeck:'Bearclaw Deck',owlInterior:'Owl Bar',smoInterior:'SMO',raySummit:'Ray’s Summit',redsSummit:'Red’s Summit',terrainParkBase:'Terrain Park',bunnyLesson:'Bunny Hill',lockerYurt:'Locker Yurt'}))expected("area="+JSON.stringify(key),label);
expected("area='chair';chairPhase='jakes-up'",'Jake’s Lift');
expected("chairPhase='continue'",'Ray’s Lift');
expected("area='landmarks';downhillSession={id:'run-1',ready:true,frame:document.createElement('iframe'),route:{name:'Rollers',startSegment:'rollers',segments:[{id:'rollers',name:'Rollers'},{id:'roundup',name:'Roundup'},{id:'wonderboy',name:'Wonderboy'}]}}",'Rollers');
const frame=r("downhillSession.frame");
p.msg('handleDownhillMessage',frame,{type:'sundance-run-segment',runId:'run-1',segmentId:'roundup'});assert.equal(r('consoleLocationLabel()'),'Roundup');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-activity',runId:'wrong',activity:'pipeline'});assert.equal(r('consoleLocationLabel()'),'Roundup');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-activity',runId:'run-1',activity:'pipeline'});assert.equal(r('consoleLocationLabel()'),'Pipeline');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-segment',runId:'run-1',segmentId:'wonderboy'});assert.equal(r('consoleLocationLabel()'),'Wonderboy');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-activity',runId:'run-1',activity:'avalanche'});assert.equal(r('consoleLocationLabel()'),'Avalanche Escape');
p.msg('handleDownhillMessage',frame,{type:'sundance-run-activity',runId:'run-1',activity:''});assert.equal(r('consoleLocationLabel()'),'Wonderboy');
for(const [name,value,label] of [['babySession','{}','Baby Park'],['parkSession','{}','Terrain Park'],['ginSession','{}','Gin Rummy'],['kelsieSession',"{mode:'snow'}",'Snow Cannon'],['kelsieSession',"{mode:'groom'}",'Snowcat Grooming'],['calebSession','{}','Rental Sort'],['ollieSession','{}','Pizza / Fries'],['rjSession','{}','RJ Rescue'],['rjSession','{snake:true}','Ski Utah'],['rjSession','{tom:true}','Tom Goes First'],['nachoSession','{}','Nacho Stack'],['hikeSession','{}','Mandan Hike'],['robRaceSession','{}','Rob’s Race'],['chaseSession','{}','Boot Hill Chase'],['replaySession',"{label:'Lift Operator'}",'Lift Operator'],['replaySession','{race:true}','Loose Boot']]){
 expected(name+'='+value,label);expected(name+'=null','Wonderboy');
}
expected("downhillSession=null;area='deliInterior'",'East Village Deli');
expected("screen='menu'",'East Village Deli');expected("screen='map'",'East Village Deli');
for(const file of ['index.html','new-game.html','sprite-repair-v14.html']){
 const html=fs.readFileSync('dist/'+file,'utf8');assert.match(html,/id="consoleLocation">SUNDANCE/);assert.match(html,/class="console-build">BUILD 352/);assert.match(html,/RED PANTS CREW/);assert.doesNotMatch(html,/SNOW CLUB/);
}
console.log('PASS all world scenes, title, lifts, actual authenticated downhill segment and nested minigame messages, quest and replay labels, return/menu/map, version stamp and canonical mirrors');
