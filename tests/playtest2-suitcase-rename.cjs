const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','gear-catalog','tom-quest','kenzie-quest','kasey-quest','caleb-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
const noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){return {style:{},classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
const oldProgress={coins:71,tomQuest:{stage:3,rode:true},foundItems:{tomIndyTaught:true},downhillProgress:{version:8,learned:['ollie','nosepress','tailpress','indy'],slots:['ollie','indy','nosepress','tailpress'],landings:{indy:6,ollie:2},best:653,total:1141,sunAwards:{}}};
function boot(host,cache=new Map()){
 const elements=new Map(),document={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},console});
 vm.runInContext(prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0],ctx);
 return s=>vm.runInContext(s,ctx);
}
const j=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 let r=boot(host);
 assert.deepEqual(j(r,"trickLog.find(m=>m[0]==='indy')"),['indy','Suitcase Grab',65]);
 // Real teaching callback and quest log, not just a renamed static string.
 r("tomQuest={stage:3,rode:true};delete foundItems.tomIndyTaught;tomIndyLesson()");
 const spoken=[];for(let i=0;i<30&&r("screen==='dialog'");i++){spoken.push(r("dialogue.join(' ')"));r('select()')}
 assert.match(spoken.join(" "),/suitcase grab/i);
 assert.ok(r("foundItems.tomIndyTaught&&downhillProgress.learned.includes('indy')"));
 assert.equal(r("noticeHistory[0].title"),'New Trick: Suitcase Grab');
 assert.match(r("tomQuestRows()[0].reward"),/Suitcase Grab/);
 assert.equal(r('tomTeachIndy()'),false,'no duplicate teaching');
 r("trickView=0;screen='tricks';statsTab=2");assert.match(r('trickLogHTML()'),/Suitcase Grab/);
 assert.ok(r("statsRows().some(row=>row[0]==='Suitcase Grab')"));
 if(host!=='new-game.html'){
  const cache=new Map([['sundance-v10-progress',JSON.stringify(oldProgress)],['sundance-v10-ready','yes']]);
  r=boot(host,cache);
  assert.equal(r('coins'),71);
  assert.deepEqual(j(r,'downhillProgress.slots'),oldProgress.downhillProgress.slots);
  assert.equal(r('downhillProgress.landings.indy'),6);
  assert.equal(r('downhillProgress.best'),653);
  assert.equal(r('downhillProgress.total'),1141);
  r('statsTab=2');assert.ok(r("statsRows().some(row=>row[0]==='Suitcase Grab'&&row[1]==='★ Mastered')"));
  r('saveProgress()');r=boot(host,cache);
  assert.deepEqual(j(r,'downhillProgress.slots'),oldProgress.downhillProgress.slots);
  assert.equal(r('downhillProgress.landings.indy'),6);assert.equal(r('tomTeachIndy()'),false);
 }
 console.log('PASS',host,'named log, stats, Tom dialogue, one-time unlock, notice/reward, unchanged stable id/points and legacy state.');
}
// Ordinary run entry via its actual authenticated iframe handshake.
const events=[],listener={},elements=new Map(),el=k=>elements.get(k)||elements.set(k,elem()).get(k),parent={postMessage:(m,o)=>events.push(m)};
const child=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin:'https://game.test'},addEventListener:(k,h)=>listener[k]=h,requestAnimationFrame:noop,performance:{now:()=>1000},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),child);
const run=s=>vm.runInContext(s,child);
listener.message({origin:'https://game.test',source:parent,data:{type:'sundance-run-init',runId:'old-id',route:{id:'verified-run',name:'Verified Run',difficulty:'green'},progress:oldProgress.downhillProgress,equipment:{board:true,pants:true},woozy:false}});
assert.equal(run("get('indy').name"),'Suitcase Grab');assert.equal(run("get('indy').points"),65);
assert.deepEqual(j(run,'state.slots'),oldProgress.downhillProgress.slots);assert.equal(run('state.landings.indy'),6);
assert.match(el('ui').innerHTML,/Suitcase Grab/);assert.match(run("directionTile('indy',1)"),/Suitcase Grab/);
assert.doesNotMatch(el('ui').innerHTML,/Indy Grab/i);
for(const [file,score] of [['../dist/pipeline/engine.js','points'],['../dist/terrain-park/park-engine.js','score'],['../dist/terrain-park/baby-park-engine.js','score']]){
 const E=require(file),m=E.TRICKS.find(t=>t.id==='indy');
 assert.equal(m.name,'Suitcase Grab');assert.equal(m[score],65);
}
const finale=vm.createContext({});vm.runInContext(fs.readFileSync('dist/assets/finale-ride.js','utf8'),finale);
assert.equal(vm.runInContext("FinaleRide.SIGNATURES.find(t=>t.id==='tom').name",finale),'Suitcase Grab');
for(const file of ['dist/trail-lab/rider.js','dist/mogul-review/rider.js'])assert.match(fs.readFileSync(file,'utf8'),/id:'indy',name:'Suitcase Grab',type:'GRAB',points:65,window:1\.45/);
console.log('PASS ordinary authenticated trick picker and preserved legacy slots/mastery; Pipeline, Terrain Park, Baby Park, finale signature and review riders retain id and 65 points with updated display name.');
