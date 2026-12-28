const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+(process.env.BASELINE?require('node:child_process').execFileSync('git',['show','HEAD:dist/index.html'],{encoding:'utf8'}):fs.readFileSync('dist/index.html','utf8')).split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

const p=boot(),r=p.run,lines=()=>r("dialogue.join(' ')");
r("gotReady=true;saveFlag('sundance-v10-ready');bookState=2;coins=10;equipped.jacket=true;equipped.blackpants=true;saveGear();ollieWormStage=4;foundItems.ollieShadowStage=0;enter('handleTow',96,216);close();ollieFindsMom();close();enter('cafe',103,128);close()");
assert.equal(r("ollieWorldEntities(entities).filter(e=>e.type==='ollie-kid').length"),1,'Ollie visibly returned from normal dismissal');
assert.equal(r('ollieChecked'),false,'family quest not yet active');assert.equal(r('kidsCheck'),0);
r("aubinOriginalTalk()");
assert.match(lines(),/Can you find RJ for me/,'Aubin recognizes visible Ollie and asks only about RJ');assert.match(lines(),/find RJ/i);assert.doesNotMatch(lines(),/whether Ollie|check and see if Ollie and RJ/);
r("responses[0].action();close();aubinKidsReport()");
assert.match(lines(),/Have you found RJ/);assert.equal(r('ollieChecked'),true,'visible Ollie is enough for parent check-in');
r("responses[0].action();dialogueNext();close();enter('cafe',85,151);close();player.facing='u'");
assert.equal(r("nearest()?.type"),'ollie-kid');r('select()');
assert.equal(r('ollieChecked'),true,'visible presence remains checked after talking');assert.equal(r('kidsCheck'),1,'RJ rescue still needed');assert.equal(r('rjState'),0);
r("close();aubinKidsReport()");assert.match(lines(),/Have you found RJ/);assert.doesNotMatch(lines(),/glad Ollie’s okay/);
r("close();rjState=1;aubinKidsReport();dialogueNext();dialogueNext()");assert.match(lines(),/Go find him!/);assert.equal(r('kidsCheck'),1);
r("close();rjState=2;rjDeparted=true;aubinKidsReport()");assert.equal(r('kidsCheck'),2);assert.match(lines(),/See, I told you they were fine/);assert.equal(r('coins'),12);
r("close();aubinKidsReport()");assert.doesNotMatch(lines(),/glad.*kids are okay/i);assert.equal(r('coins'),12);
// Both children already home: safety is visible even if a legacy parent flag is unset.
r("close();kidsCheck=0;ollieChecked=false;rjState=2;rjDeparted=true;foundItems.aubinKidsThanked=false;saveWritesPaused=true;aubinOriginalTalk()");
assert.match(lines(),/Could not save/);assert.equal(r('kidsCheck'),0);assert.equal(r('ollieChecked'),false);assert.equal(r('coins'),12);
r("close();saveWritesPaused=false;aubinOriginalTalk()");
assert.equal(r('kidsCheck'),2);assert.equal(r('ollieChecked'),true);assert.equal(r('coins'),14);assert.match(lines(),/See, I told you they were fine/);assert.doesNotMatch(lines(),/go say hi|checked in with Ollie|find RJ/i);
r("close();aubinKidsReport()");assert.equal(r('coins'),14,'no repeat payout');
r("close();kidsCheck=1;ollieChecked=false;rjState=2;rjDeparted=true;aubinKidsReport()");assert.equal(r('kidsCheck'),2);assert.equal(r('ollieChecked'),true);assert.match(lines(),/They’re gonna sleep good tonight/);assert.equal(r('coins'),16);assert.equal(r('ollieWormStage'),4);
r("close();ollieCompanion=true;delete foundItems.ollieAtMom;foundItems.ollieShadowStage=0;kidsCheck=0;ollieChecked=false;aubinOriginalTalk()");assert.match(lines(),/check on Ollie/);
r("close();ollieCompanion=false;ollieWormStage=0;foundItems.ollieShadowStage=0;rjState=0;rjDeparted=false;kidsCheck=0;aubinOriginalTalk()");assert.match(lines(),/please check and see if Ollie and RJ/);
// A child in the world does not bypass the actual worm quest.
r("close();enter('handleTow',96,216);ollieCheckIn()");assert.match(lines(),/wormie/);assert.equal(r('ollieWormStage'),0);
console.log('PASS visible Creekside Ollie recognized without repeat check-in, absent child branches, RJ rescue, transactional reward, legacy state and wormie gate');
