const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;
const board=(base,key)=>r(`enter('${base}',hubPoint('${base}').x,hubPoint('${base}').y);mountainLiftTalk('${key}');select()`);
const tick=(ms)=>{now+=ms;r('tick('+now+')')};
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;saveGear();saveProgress()");
for(const [base,key,destination] of [['redsBase','reds','redsSummit'],['jakesLower','jakes','jakesUpper'],['flatheadLower','flathead','flatheadUpper']])for(const companion of ['none','kelsie','brett']){
 r("kelsieOuting="+(companion==='kelsie'?1:0)+";brettQuest.phase='"+(companion==='brett'?'celebrate':'complete')+"';brettQuest.venue='creekside';saveProgress()");
 board(base,key);assert.equal(r('chairPhase'),key+'-up');assert.equal(r('chairCompanion?.id||"none"'),companion);
 tick(10000);assert.equal(r('chairPhase'),key+'-arrival');assert.equal(r('screen'),'world');assert.equal(r('isLiftChoice()'),false);assert.equal(r('chairCompanion?.id||"none"'),companion);
 r('select();select()');assert.equal(r('area'),'chair');tick(500);r('saveLocation()');
 let saved=JSON.parse(cache.get('sundance-v10-location'));assert.equal(saved.chairPhase,key+'-arrival');assert.equal(saved.chairElapsed,500);
 p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),key+'-arrival');assert.equal(r('chairCompanion?.id||"none"'),companion);assert.equal(r('screen'),'world');
 r('openMenu()');tick(600);assert.equal(r('area'),'chair');r('close()');tick(16);assert.equal(r('area'),destination);
 assert.equal(r('chairCompanion'),null);assert.equal(r('valid(player.x,player.y)'),true);
 if(companion==='kelsie'){assert.equal(r('kelsieOuting'),2);assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1)}
 if(companion==='brett'){assert.equal(r('brettIsFollowing()'),true);assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1)}
 assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,destination);tick(2000);assert.equal(r('area'),destination);
}
r("enter('chair',80,90);chairPhase='continue';chairStarted=performance.now();finishChair()");assert.equal(r('screen'),'choice');assert.equal(r('responses.length'),2);assert.equal(r('chairPhase'),'summit');
r("enter('chair',80,90);screen='world';chairPhase='flathead-up';chairStarted=performance.now();render()");assert.match(r('hint.textContent'),/Flathead Lift/);
r("finishChair();render()");assert.equal(r('screen'),'world');assert.match(r('hint.textContent'),/Flathead Upper/);tick(1000);assert.equal(r('area'),'flatheadUpper');
r("enter('jakesUpper',200,120)");assert.equal(r("mountainHub().art.some(a=>a.file.includes('closed_drive'))"),false);assert.equal(r('valid(180,55)'),false,'historically restored upper terminal is now solid');assert.equal(r('valid(200,120)'),true,'unload area remains walkable');assert.equal(r("entities.some(e=>e.type==='summitLiftie'&&e.name==='Summit liftie')"),true);assert.equal(r("entities.some(e=>e.type==='mountainLift')"),false);assert.equal(r("entities.some(e=>e.name==='Jake’s Upper Station')"),true);assert.equal(r('kelsieQuestEntities([]).length'),0);
console.log('PASS Red and Jake automatic terminal dwell, A ignored, save/reload/dwell preserved, menu resume, safe arrival, no duplicate Kelsie/Brett; Ray’s real continuation choice unchanged; Flathead terminal also unloads; historic upper terminal and clear arrival');

for(const companion of ['none','kelsie','brett','cam']){
 r("kelsieOuting="+(companion==='kelsie'?2:0)+";brettQuest.phase='"+(companion==='brett'?'celebrate':'complete')+"';camTripState='"+(companion==='cam'?'riding':'none')+"';foundItems.camDeparted="+(companion==='cam')+";chairCompanion="+(companion==='none'?'null':companion==='kelsie'?'kelsieChairCompanion()':"{id:'"+companion+"'}")+";saveProgress();enter('chair',80,90);summitChoice();cursor=1;select()");
 assert.equal(r('chairPhase'),'to-reds');tick(10000);assert.equal(r('chairPhase'),'reds-base');assert.equal(r('screen'),'world');assert.equal(r('isLiftChoice()'),false);r('select()');assert.equal(r('area'),'chair');
 tick(450);r('saveLocation()');p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),'reds-base');p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),'reds-base');assert.equal(r('chairCompanion?.id||"none"'),companion);
 r('openMenu()');tick(600);assert.equal(r('area'),'chair');r('close()');tick(16);assert.equal(r('area'),'redsBase');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('chairCompanion'),null);assert.equal(r('camTripState'),companion==='cam'?'lift':'none');if(companion==='cam')assert.equal(r("camWorldEntities(entities).filter(e=>e.type==='cam').length"),1);
 if(companion==='kelsie')assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1);
 if(companion==='brett')assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1);
}
r("kelsieOuting=0;camTripState='none';brettQuest.phase='complete';wornPass='';delete foundItems.rode_flathead;enter('redsBase',hubPoint('redsBase').x,hubPoint('redsBase').y)");
const walk=JSON.parse(r(`JSON.stringify((()=>{const start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]);let end;for(let i=0;i<q.length;i++){const [x,y]=q[i];if(Math.hypot(x-216,y-110)<3){end=[x,y];break}for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){q.push([a,b]);seen.set(k,[x,y])}}}if(!end)return null;const out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})())`));assert.ok(walk);
for(const [x,y] of walk)r(`move(${x}-player.x,${y}-player.y,Math.hypot(${x}-player.x,${y}-player.y)/.63)`);
assert.equal(r('nearest().type'),'mountainLiftie');r("select();for(let i=0;i<8&&screen==='dialog';i++)select()");assert.ok(r("responses.some(x=>x.label==='Board lift')"));r("responses.find(x=>x.label==='Board lift').action()");assert.match(r('dialogue[0]'),/pass is valid/);assert.equal(r('wornPass'),'');r("responses.find(x=>x.label==='Equip pass and board').action()");assert.equal(r('wornPass'),'pass');assert.equal(r('chairPhase'),'reds-up');assert.equal(r('area'),'chair');
console.log('PASS Ray back arrival with both legacy/optional choice, Red’s base timed unload and double reload, companion cleanup, reachable liftie and pass assist');

// Reverse QA: the actual mid-load boarding phase has its own station label.
r("close();enter('jakesLower',224,98);wornPass='pass';camTripState='none';mountainLiftTalk('jakes-mid');for(let i=0;i<8&&screen==='dialog';i++)select()");
assert.ok(r("responses.some(x=>x.label==='Board lift')"));
r("responses.find(x=>x.label==='Board lift').action();render()");
assert.equal(r('chairPhase'),'jakes-mid-up');
assert.match(r('hint.textContent'),/Jake’s Mid-load.*Riding uphill/);
assert.ok(!r('hint.textContent').includes('Ray’s'));
console.log('PASS distinct Jake’s mid-load ride label.');

// Validate every unique shipped downhill destination against the actual map collision.
// Some terminal positions are explicit (including the alternative branch returns).
const endpoints=JSON.parse(r("JSON.stringify([...new Map(Object.values(SUNDANCE_TRAIL_ROUTES_V35).flatMap(route=>route.segments).filter(s=>s.destination).map(s=>[s.id,s.destination])).entries()])"));
for(const [id,destination] of endpoints){
 const point=JSON.parse(r("JSON.stringify(mountainDestination("+JSON.stringify(destination)+","+JSON.stringify(id)+"))"));
 assert.ok(point?.area,id+' has a real destination');
 r("enter("+JSON.stringify(point.area)+","+point.x+","+point.y+");close()");
 assert.ok(r("valid(player.x,player.y)"),id+' arrived on a walkable tile');
 assert.equal(r("area"),point.area,id+' arrived in the correct mapped region');
}
console.log('PASS all '+endpoints.length+' unique downhill terminal coordinates against real host collisions.');
