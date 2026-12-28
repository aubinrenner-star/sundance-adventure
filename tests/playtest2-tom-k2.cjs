const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','gear-catalog','rentals','kenzie-quest','tom-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


const fixtures={
 worn:'equipped.bindings=true',
 sold:'sold.bindings=true;equipped.bindings=true;purchased.snowboard_bindings=true;equipped.snowboard_bindings=true',
 unequipped:'equipped.bindings=false;purchased.snowboard_bindings=true;equipped.snowboard_bindings=true',
 alternate:'equipped.bindings=false;purchased.bind_burton_custom=true;equipped.bind_burton_custom=true;SundanceGear.sync(equipped)',
 ski:'equipped.bindings=true;equipped.skis=true;skisOwned=true;equipped.loanerboots=true',
 rental:"rental={worn:['bindings'],pieces:['board','bindings'],package:'basic',sport:'snowboard',until:1000,prior:{}};equipped.bindings=true"
};
for(const [label,setup] of Object.entries(fixtures)){
 cache.clear();failProgress=false;let p=boot(),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');enter('raySummit',212,152);hasPass=true;wornPass='pass';reportDone=true;equipped.board=equipped.boots=equipped.jacket=equipped.blackpants=true;tomQuest={stage:2,rode:false};close();"+setup+";saveGear();saveProgress()");
 const eligible=label==='worn';assert.equal(r('tomK2Equipped()'),eligible,label);
 const before=r("JSON.stringify({q:tomQuest,gear:equipped,owned:ownedGear().map(i=>i.id),broken:foundItems.tomK2Broken})");
 failProgress=true;assert.equal(r('tomWin()'),false,label);failProgress=false;
 assert.equal(r("JSON.stringify({q:tomQuest,gear:equipped,owned:ownedGear().map(i=>i.id),broken:foundItems.tomK2Broken})"),before,label);
 assert.equal(r('tomWin()'),true,label);assert.equal(r('tomWin()'),false,label);
 assert.equal(r('!!foundItems.tomK2Broken'),eligible,label);assert.equal(r("ownedGear().some(i=>i.id==='bindings')"),!eligible&&label!=='sold',label);
 assert.equal(r("inventory().filter(i=>i.id==='jib_saw').length"),1);
 if(eligible){assert.equal(r('equipped.bindings'),false);assert.equal(r('!!sold.bindings'),false);assert.equal(r("buybackItems().some(i=>i.id==='bindings')"),false);assert.equal(r('hasBindings()'),true)}
 r("tomFinishRace({frame:{remove(){}}},'rescued')");
 assert.equal(r('dialogue[0]'),'Tom: Nice run, man.');r('select()');if(eligible){assert.match(r('dialogue[0]'),/K2s are toast/);r('select()')}assert.match(r('dialogue[0]'),/need an upgrade/);r('select()');assert.match(r('dialogue[0]'),/Rossignol Jib Saw/);
 p=boot();r=p.run;assert.equal(r('!!foundItems.tomK2Broken'),eligible,label+' persists');
 assert.equal(r("ownedGear().some(i=>i.id==='bindings')"),!eligible&&label!=='sold',label+' ownership persists');
 if(eligible){r("equipped.bindings=true;equipped.jib_saw=false;equipped.snowboard_bindings=false");assert.equal(r('hasBindings()'),false,'even stale equipped flag cannot use broken bindings');
  r("equipped.bindings=false;purchased.snowboard_bindings=true;toggleGear(ownedGear().find(i=>i.id==='board'));toggleGear(ownedGear().find(i=>i.id==='snowboard_bindings'))");assert.ok(r('equipped.board&&equipped.snowboard_bindings&&hasBindings()&&!equipped.jib_saw'));
  r("toggleGear(ownedGear().find(i=>i.id==='jib_saw'))");assert.ok(r('equipped.jib_saw&&hasBindings()&&!equipped.board'));assert.equal(r("ownedGear().some(i=>i.id==='bindings')"),false);
 }
 console.log('PASS',label,'conditional break, rollback, reward once, dialogue, reload');
}
for(const worn of [true,false]){
 cache.clear();let p=boot(),r=p.run;
 r("gotReady=true;enter('raySummit',212,152);hasPass=true;wornPass='pass';equipped.board=equipped.boots=equipped.jacket=equipped.blackpants=true;tomQuest={stage:2,rode:false};close();"+(worn?"equipped.bindings=true":"equipped.bindings=false;purchased.snowboard_bindings=true;equipped.snowboard_bindings=true")+";saveGear();saveProgress()");
 assert.equal(r('tomStartRace()'),true);const frame=r('rjSession.frame'),session=r('rjSession.session');
 p.msg('handleRJMessage',frame,{type:'sundance-rj-ready'});assert.equal(events.at(-1).m.k2BreakEligible,worn);
 // Quitting cannot break the item; only authenticated winning completion can.
 p.msg('handleRJMessage',frame,{type:'sundance-rj-complete',session,outcome:'quit'});assert.equal(r('!!foundItems.tomK2Broken'),false);
 assert.equal(r('tomStartRace()'),true);const f2=r('rjSession.frame'),s2=r('rjSession.session');p.msg('handleRJMessage',f2,{type:'sundance-rj-ready'});
 p.msg('handleRJMessage',f2,{type:'sundance-tom-won',session:s2,result:{success:true,levelsCleared:5,game:'tom-goes-first',status:'win',stars:[3,3,3,3,3]},k2BreakEligible:!worn});
 assert.equal(r('!!foundItems.tomK2Broken'),worn);assert.equal(r('tomQuest.stage'),3);
 console.log('PASS embedded actual protocol and quit/retry, host not trusting client flag',worn);
}
