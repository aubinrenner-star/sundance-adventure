const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=17;enter('ticketApproach',67,165);saveProgress()");
assert.equal(r('nearest().type'),'shuttle');r('select()');assert.equal(r('screen'),'choice');assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['East Village','Jake’s']);
r('cursor=1;select()');assert.equal(r('area'),'ticketApproach');assert.equal(r('pendingTravel'),null);assert.match(r('dialogue[0]'),/valid lift pass/);r('select();cursor=0;select()');
assert.equal(r('pendingTravel.to'),'landmarks');r('advanceTravel(1300)');assert.equal(r('area'),'landmarks');assert.equal(r('coins'),17);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('nearest().type'),'shuttle');
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'landmarks');assert.equal(r('nearest().type'),'shuttle');
r("hasPass=true;saveFlag('sundance-v10-pass');saveProgress();select();cursor=1;select()");assert.match(r('dialogue[0]'),/Check in/);assert.equal(r('pendingTravel'),null);
r("reportDone=true;saveProgress();select();cursor=1;select();advanceTravel(1300)");assert.equal(r('area'),'jakesLower');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('nearest().type'),'shuttle');assert.equal(r('coins'),17);assert.equal(r('reportDone'),true);assert.equal(r('lessonDone'),false);
// Jake's arrival is on the resort/lift (south) side of the road, and to
// the right of the bus's nose, rather than the far side of the crossing.
assert.equal(r('player.x'),142);assert.equal(r('player.y'),125);
assert.ok(r('player.x>shuttleStops.jakesLower.x+36&&player.y>112'));
assert.equal(r('valid(player.x,player.y)'),true);
r('saveLocation()');p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('player.x'),142);assert.equal(r('player.y'),125);assert.equal(r('nearest().type'),'shuttle');
// All six reciprocal choices, no charges, no new records or quest progress.
for(const a of ['ticketApproach','landmarks','jakesLower'])for(const b of ['ticketApproach','landmarks','jakesLower'])if(a!==b){
 r("{const q=shuttleArrival(shuttleStops["+JSON.stringify(a)+"]);enter("+JSON.stringify(a)+",q.x,q.y)}");
 assert.equal(r('nearest().type'),'shuttle');assert.equal(r('valid(player.x,player.y)'),true);
 r("select();cursor=responses.findIndex(x=>x.label===shuttleStops["+JSON.stringify(b)+"].name);select();advanceTravel(1300)");
 assert.equal(r('area'),b);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('coins'),17);if(b==='jakesLower'){assert.equal(r('player.x'),142);assert.equal(r('player.y'),125);assert.equal(r('nearest().type'),'shuttle')}
}
r("enter('jakesLower',132,86);kelsieOuting=1;kelsieFollower=null;saveProgress();shuttleMenu();cursor=0;select();advanceTravel(1300)");assert.equal(r('area'),'ticketApproach');assert.equal(r('kelsieOuting'),1);assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1);
r("kelsieOuting=2;shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('area'),'jakesLower');assert.equal(r('kelsieOuting'),2);
r("kelsieOuting=4;camTripState='lift';shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('camTripState'),'lift');
r("camTripState='none';brettQuest.phase='celebrate';brettQuest.venue='creekside';shuttleMenu();cursor=1;select();advanceTravel(1300)");assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1);
console.log('PASS three reciprocal free shuttle stops, actual D-pad menu, safe arrivals and reload, lift-pass/check-in guards, no charges, Kelsie/Cam/Brett preserved');

// From the Kelsie position, walk to the lower loading sign and board
// using the real A selection, rather than invoking mountainLiftTalk directly.
r("brettQuest.phase='complete';camTripState='none';kelsieOuting=0;hasPass=true;reportDone=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;enter('jakesLower',264,193)");
assert.equal(r('nearest().type'),'kelsie');r("move(-1,0,46/.63);move(0,-1,10/.63)");assert.equal(r('nearest().type'),'mountainLift');assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.equal(r('area'),'chair');assert.equal(r('chairPhase'),'jakes-up');
// Road crossing stays walkable, and both boarding platforms are functional.
r("enter('jakesLower',264,193);move(-1,0,56/.63);move(0,-1,138/.63)");assert.equal(r('area'),'jakesLower');assert.ok(r('player.y<70'));assert.equal(r('nearest()?.lift'),'jakes-mid');r('select()');assert.equal(r('area'),'jakesLower');assert.equal(r("entities.filter(e=>e.type==='mountainLift').length"),2);
r("enter('jakesLower',32,184);move(-1,0,80/.63)");assert.equal(r('area'),'jakesLower');assert.equal(r("entities.some(e=>e.type==='mountainWalk'&&e.to?.area==='ticketApproach')"),false);assert.equal(r('valid(12,184)'),false);
console.log('PASS actual walking from Kelsie to Jake’s lower sign, A boards lift; road crossing retained; removed fake left portal and closed boundary');

// New ticket pullout: the real pedestrian approach connects the bus and ticket
// window, and the road exits the picture without a fake walking portal.
r("enter('ticketApproach',67,165);close()");
assert.equal(r('nearest().type'),'shuttle');
r("move(0,1,20);move(1,0,93);player.facing='u'");
assert.equal(r('valid(player.x,player.y)'),true);
assert.equal(r('nearest().type'),'ticket');
r("move(-1,0,93);move(0,-1,20)");
assert.equal(r('nearest().type'),'shuttle');
r("move(-1,0,100)");
assert.equal(r('area'),'ticketApproach');
assert.equal(r('valid(player.x,player.y)'),true);
assert.ok(r('player.x<20'));
r("enter('ticketApproach',39,149)");
assert.equal(r('valid(player.x,player.y)'),true,'legacy saved position inside new bus is moved to clear foot space');
console.log('PASS ticket shuttle and booth connected by real walking, road edge safe, old saved bus footprint recovered.');


// Use real movement from both actual arrival points and A at terminal art,
// not only the old 21px point below the sign. Crosswalk remains the sole link.
function walkToXY(tx,ty){
 const path=JSON.parse(r(`JSON.stringify((()=>{const start=[Math.round(player.x),Math.round(player.y)];const q=[start],seen=new Map([[start.join(','),null]]);let end=null;for(let i=0;i<q.length;i++){const [x,y]=q[i];if(Math.hypot(x-${tx},y-${ty})<=2){end=[x,y];break}for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){q.push([a,b]);seen.set(k,[x,y])}}}if(!end)return null;const out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})())`));
 assert.ok(path,'walkable path to '+tx+','+ty);for(const [x,y] of path)r(`move(${x}-player.x,${y}-player.y,Math.hypot(${x}-player.x,${y}-player.y)/.63)`);
 assert.equal(r('area'),'jakesLower');assert.ok(Math.hypot(r('player.x')-tx,r('player.y')-ty)<=3);
}
r("enter('jakesLower',shuttleArrival(shuttleStops.jakesLower).x,shuttleArrival(shuttleStops.jakesLower).y);wornPass='pass';kelsieOuting=0");r('move(0,1,14/.63)');assert.ok(r('player.y>=138'));walkToXY(148,215);
assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.equal(r('chairPhase'),'jakes-up');
r("enter('jakesLower',shuttleArrival(shuttleStops.jakesLower).x,shuttleArrival(shuttleStops.jakesLower).y);wornPass='pass'");walkToXY(182,193);assert.equal(r('nearest().type'),'jakesLiftie');r('select();select()');assert.equal(r('chairPhase'),'jakes-up');
r("enter('jakesLower',352,24);wornPass='pass'");walkToXY(224,85);assert.equal(r('nearest()?.lift'),'jakes-mid');r('select();select()');assert.equal(r('chairPhase'),'jakes-mid-up');assert.equal(r('currentChairDuration()'),8000);r('finishChair();tick(2000)');assert.equal(r('area'),'jakesUpper');
r("enter('jakesLower',352,24);wornPass=''");walkToXY(148,215);assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.match(r('dialogue[0]'),/pass is valid/);r('select()');assert.equal(r('chairPhase'),'jakes-up');assert.equal(r('wornPass'),'pass');
r("enter('jakesLower',218,181);hasPass=false;dayPassDay=0;wornPass='';select();select()");assert.equal(r('area'),'jakesLower');assert.match(r('dialogue.join(" ")'),/pass/i);
r("close();hasPass=true;wornPass='pass';equipped.board=false;equipped.bindings=false;select();select()");assert.equal(r('area'),'jakesLower');assert.match(r('dialogue.join(" ")'),/snowboard|bindings/i);
console.log('PASS visible terminal zones, Jake’s lifty, run-return and shuttle walking, real crosswalk, explicit pass/gear gates and optional equip-to-board');

r("equipped.board=true;equipped.bindings=true;equipped.boots=true;hasPass=true;wornPass='pass';saveGear();saveProgress();enter('chair',80,90);chairPhase='jakes-mid-up';chairStarted=performance.now();saveLocation()");
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),'jakes-mid-up');r('finishChair();tick(2000)');assert.equal(r('area'),'jakesUpper');console.log('PASS saved Jake’s mid-load ride resumes and reaches the same upper station');

// Rough packed/slushy walkable road crossing slows ordinary movement, not
// routes, bus arrivals or the closed road elsewhere.
r("close();enter('jakesLower',208,105);move(1,0,8/.63)");const slushX=r('player.x');
r("close();enter('jakesLower',208,120);move(1,0,8/.63)");const dryX=r('player.x');
assert.ok(slushX>208&&dryX>slushX);assert.equal(r('valid(120,104)'),false);assert.equal(r('valid(208,105)'),true);
console.log('PASS Jake’s rough slush slows the legal crossing; original road boundaries unchanged.');
