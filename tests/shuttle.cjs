const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=17;enter('ticketApproach',132,213);saveProgress()");
assert.equal(r('nearest().type'),'shuttle');r('select()');assert.equal(r('screen'),'choice');assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['East Village','Jake’s base','Leave']);
r('cursor=1;select()');assert.equal(r('area'),'ticketApproach');assert.equal(r('pendingTravel'),null);assert.match(r('dialogue[0]'),/valid lift pass/);r('select();cursor=0;select()');
assert.equal(r('pendingTravel.to'),'landmarks');r('advanceTravel(1300)');assert.equal(r('area'),'landmarks');assert.equal(r('coins'),17);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('nearest().type'),'shuttle');
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'landmarks');assert.equal(r('nearest().type'),'shuttle');
r("hasPass=true;saveFlag('sundance-v10-pass');saveProgress();select();cursor=1;select()");assert.match(r('dialogue[0]'),/Check in/);assert.equal(r('pendingTravel'),null);
r("reportDone=true;saveProgress();select();cursor=1;select();advanceTravel(1300)");assert.equal(r('area'),'jakesLower');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('nearest().type'),'shuttle');assert.equal(r('coins'),17);assert.equal(r('reportDone'),true);assert.equal(r('lessonDone'),false);
// All six reciprocal choices, no charges, no new records or quest progress.
for(const a of ['ticketApproach','landmarks','jakesLower'])for(const b of ['ticketApproach','landmarks','jakesLower'])if(a!==b){
 r("enter("+JSON.stringify(a)+",shuttleStops["+JSON.stringify(a)+"].x+28,shuttleStops["+JSON.stringify(a)+"] .y+12)");
 assert.equal(r('nearest().type'),'shuttle');assert.equal(r('valid(player.x,player.y)'),true);
 r("select();cursor=responses.findIndex(x=>x.label===shuttleStops["+JSON.stringify(b)+"].name);select();advanceTravel(1300)");
 assert.equal(r('area'),b);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('coins'),17);
}
r("enter('jakesLower',318,162);kelsieOuting=1;kelsieFollower=null;saveProgress();shuttleMenu();cursor=0;select();advanceTravel(1300)");assert.equal(r('area'),'ticketApproach');assert.equal(r('kelsieOuting'),1);assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1);
r("kelsieOuting=2;shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('area'),'jakesLower');assert.equal(r('kelsieOuting'),2);
r("kelsieOuting=4;camTripState='lift';shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('camTripState'),'lift');
r("camTripState='none';brettQuest.phase='celebrate';brettQuest.venue='creekside';shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1);
console.log('PASS three reciprocal free shuttle stops, actual D-pad menu, safe arrivals and reload, lift-pass/check-in guards, no charges, Kelsie/Cam/Brett preserved');

// From the old Kelsie position, now empty, walk to the lower loading sign and board
// using the real A selection, rather than invoking mountainLiftTalk directly.
r("brettQuest.phase='complete';camTripState='none';kelsieOuting=0;hasPass=true;reportDone=true;wornPass='pass';equipped.board=true;equipped.bindings=true;enter('jakesLower',264,193)");
assert.equal(r('kelsieQuestEntities([]).length'),0);r("move(-1,0,46/.63);move(0,-1,10/.63)");assert.equal(r('nearest().type'),'mountainLift');assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.equal(r('area'),'chair');assert.equal(r('chairPhase'),'jakes-up');
// Walk across the marked gap in the road to the mid-load sign.
r("enter('jakesLower',264,193);move(-1,0,56/.63);move(0,-1,138/.63)");assert.equal(r('area'),'jakesLower');assert.ok(r('player.y<70'));assert.equal(r('nearest().type'),'mountainLift');assert.equal(r('nearest().lift'),'jakes-mid');r('select();select()');assert.equal(r('area'),'chair');assert.equal(r('chairPhase'),'jakes-mid-up');
r("enter('jakesLower',32,184);move(-1,0,80/.63)");assert.equal(r('area'),'jakesLower');assert.equal(r("entities.some(e=>e.type==='mountainWalk'&&e.to?.area==='ticketApproach')"),false);assert.equal(r('valid(12,184)'),false);
console.log('PASS actual walking from old Kelsie position to Jake’s lower and mid-load signs, A boards each real lift; removed fake left portal and closed boundary');
