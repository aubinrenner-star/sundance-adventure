const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const effects=[];let time=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{SundanceAudio:{effect:id=>(effects.push(id),true)},addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>{time+=100;return vm.runInContext(s,c)},msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=17;enter('ticketApproach',200,160);saveProgress()");
assert.equal(r('nearest().type'),'shuttle');r('select()');assert.equal(r('screen'),'choice');assert.match(r('dialogue[0]'),/Hello!/);assert.match(r('dialogue.join(" ")'),/Where to\?/);assert.doesNotMatch(r('dialogue.join(" ")'),/Free Sundance shuttle/);assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['East Village','Jake’s']);
r('cursor=1;select()');assert.equal(r('pendingTravel.to'),'jakesLower');r('advanceTravel(performance.now()+5300)');assert.equal(r('area'),'jakesLower');assert.equal(r('hasPass'),false);assert.equal(r('reportDone'),false);assert.equal(r('lessonDone'),false);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('coins'),17);
r("select();cursor=1;select();advanceTravel(performance.now()+5300)");assert.equal(r('area'),'landmarks');assert.equal(r('nearest().type'),'shuttle');
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'landmarks');assert.equal(r('nearest().type'),'shuttle');
r("hasPass=true;saveFlag('sundance-v10-pass');saveProgress();select();cursor=1;select();advanceTravel(performance.now()+5300)");assert.equal(r('area'),'jakesLower');assert.equal(r('reportDone'),false);assert.equal(r('lessonDone'),false);assert.equal(r('coins'),17);
r("reportDone=true;saveProgress()");
// Approved historical Jake's layout V10 arrives at the bus roundabout.
assert.equal(r('player.x'),300);assert.equal(r('player.y'),410);
assert.ok(r('player.x===shuttleArrival(shuttleStops.jakesLower).x&&player.y===shuttleArrival(shuttleStops.jakesLower).y'));
assert.equal(r('valid(player.x,player.y)'),true);
r('saveLocation()');p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('player.x'),300);assert.equal(r('player.y'),410);assert.equal(r('nearest().type'),'shuttle');
// All six reciprocal choices, no charges, no new records or quest progress.
for(const a of ['ticketApproach','landmarks','jakesLower'])for(const b of ['ticketApproach','landmarks','jakesLower'])if(a!==b){
 r("{const q=shuttleArrival(shuttleStops["+JSON.stringify(a)+"]);enter("+JSON.stringify(a)+",q.x,q.y)}");
 assert.equal(r('nearest().type'),'shuttle');assert.equal(r('valid(player.x,player.y)'),true);
 r("select();cursor=responses.findIndex(x=>x.label===shuttleStops["+JSON.stringify(b)+"].name);select();advanceTravel(performance.now()+5300)");
 assert.equal(r('area'),b);assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('coins'),17);if(b==='jakesLower'){assert.equal(r('player.x'),300);assert.equal(r('player.y'),410);assert.equal(r('nearest().type'),'shuttle')}
}
r("enter('jakesLower',300,410);kelsieOuting=1;kelsieFollower=null;saveProgress();shuttleMenu();cursor=0;select();advanceTravel(performance.now()+5300)");assert.equal(r('area'),'ticketApproach');assert.equal(r('kelsieOuting'),1);assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1);
r("kelsieOuting=2;shuttleMenu();cursor=1;select();advanceTravel(performance.now()+5300)");assert.equal(r('area'),'jakesLower');assert.equal(r('kelsieOuting'),2);
r("kelsieOuting=4;camTripState='lift';shuttleMenu();cursor=1;select();advanceTravel(performance.now()+5300)");assert.equal(r('camTripState'),'lift');
r("camTripState='none';brettQuest.phase='celebrate';brettQuest.venue='creekside';shuttleMenu();cursor=1;select();advanceTravel(performance.now()+5300)");assert.equal(r('brettQuest.phase'),'celebrate');assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1);
console.log('PASS three reciprocal free shuttle stops, actual D-pad menu, safe arrivals and reload, no pass or check-in needed for village travel, no charges, Kelsie/Cam/Brett preserved');

// Follow an actual collision-checked path to a landmark's current interaction
// extent. No obsolete station sprite coordinate assumptions.
function walkToTarget(type,lift=''){
 const result=JSON.parse(r(`JSON.stringify((()=>{const e=entities.find(e=>e.type===${JSON.stringify(type)}&&(!${JSON.stringify(lift)}||e.lift===${JSON.stringify(lift)}));if(!e)return null;
 const same=q=>q&&q.type===e.type&&(!e.lift||q.lift===e.lift);
 const st=[Math.round(player.x),Math.round(player.y)],q=[st],seen=new Map([[st.join(','),null]]);let end=null,face=null;
 function facing(x,y){const prev=[player.x,player.y,player.facing];let f;for(const d of ['u','d','l','r']){player.x=x;player.y=y;player.facing=d;if(same(nearest())){f=d;break}}[player.x,player.y,player.facing]=prev;return f}
 const anchors=[[e.x,e.y],...(e.anchors||[])];
 for(let i=0;i<q.length;i++){const[x,y]=q[i];if(anchors.some(([a,b])=>Math.hypot(x-a,y-b)<=35)&&(face=facing(x,y))){end=[x,y];break}for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;const route=[];while(seen.get(end.join(','))){route.push(end);end=seen.get(end.join(','))}for(const[x,y]of route.reverse()){for(let i=0;i<12&&Math.hypot(x-player.x,y-player.y)>.05;i++)move(x-player.x,y-player.y,Math.hypot(x-player.x,y-player.y))}player.facing=face;return{same:same(nearest()),valid:valid(player.x,player.y),area,route:route.length}})())`));
 assert.ok(result&&result.same&&result.valid&&result.area==='jakesLower',JSON.stringify(result));
}
// From the Kelsie position, walk to the lower loading sign and board
// using the real A selection, rather than invoking mountainLiftTalk directly.
r("brettQuest.phase='complete';camTripState='none';kelsieOuting=0;hasPass=true;reportDone=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;enter('jakesLower',264,193)");
assert.equal(r('nearest().type'),'kelsie');r("move(-1,0,46/.63);move(0,-1,10/.63)");assert.equal(r('nearest().type'),'mountainLift');assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.equal(r('area'),'chair');assert.equal(r('chairPhase'),'jakes-up');
// Road crossing stays walkable, and both boarding platforms are functional.
r("enter('jakesLower',264,193);move(-1,0,56/.63);move(0,-1,138/.63)");assert.equal(r('area'),'jakesLower');assert.ok(r('player.y<70'));walkToTarget('mountainLift','jakes-mid');assert.equal(r('nearest()?.lift'),'jakes-mid');r('select()');assert.equal(r('area'),'jakesLower');assert.equal(r("entities.filter(e=>e.type==='mountainLift').length"),2);
r("enter('jakesLower',32,184);move(-1,0,80/.63)");assert.equal(r('area'),'jakesLower');assert.equal(r("entities.some(e=>e.type==='mountainWalk'&&e.to?.area==='ticketApproach')"),false);assert.equal(r('valid(12,184)'),false);
console.log('PASS actual walking from Kelsie to Jake’s lower sign, A boards lift; road crossing retained; removed fake left portal and closed boundary');

// V5 parking: native road and shuttle offer, native Van options, no duplicate book.
r("enter('ticketApproach',234,160);close();player.facing='r'");
assert.equal(r('nearest().id'),'car1');r('select()');
assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')),['Get Ready','Search']);
r('select()');assert.equal(r('screen'),'dress');r('back()');assert.equal(r('screen'),'world');
r("enter('ticketApproach',234,160);player.facing='r';select();cursor=1;select();select()");
assert.equal(r('foundItems.book'),true);let bookCoins=r('coins');
r("close();select();cursor=1;select();select()");assert.equal(r('coins'),bookCoins);assert.equal(r("inventory().filter(i=>i.id==='book').length"),1);
const honks=()=>effects.filter(x=>x==='shuttle-honk').length,bus=()=>effects.filter(x=>x==='bus').length;const h0=honks();r("enter('ticketApproach',42,259);close();move(0,1,15)");assert.equal(honks(),h0+1);
assert.match(r('dialogue[0]'),/Shuttle Driver/);r('cursor=1;select()');assert.equal(r('screen'),'world');r('move(0,1,10)');assert.equal(r('screen'),'world');assert.equal(honks(),h0+1);
r('move(0,-1,25);move(0,1,35)');assert.match(r('dialogue[0]'),/Shuttle Driver/);assert.equal(honks(),h0+2);
const b0=bus();r("hasPass=false;dayPassDay=0;wornPass='';reportDone=false;cursor=0;select()");assert.equal(bus(),b0+1);assert.equal(r('pendingTravel.shuttle'),true);r('advanceTravel(performance.now()+4900)');assert.equal(r('area'),'ticketApproach');r('select();back();advanceTravel(performance.now()+5300)');assert.equal(r('area'),'jakesLower');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('hasPass'),false);assert.equal(r('reportDone'),false);r("hasPass=true;reportDone=true");
r("enter('ticketApproach',250,145)");assert.equal(r('valid(player.x,player.y)'),true);
console.log('PASS V5 van wardrobe, repeat search, road honk latch and decline, native shuttle cutscene and arrival');

// Use real movement from both actual arrival points and A at terminal art,
// not only the old 21px point below the sign. Crosswalk remains the sole link.

r("enter('jakesLower',shuttleArrival(shuttleStops.jakesLower).x,shuttleArrival(shuttleStops.jakesLower).y);wornPass='pass';kelsieOuting=0");walkToTarget('mountainLift','jakes');
assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.equal(r('chairPhase'),'jakes-up');
r("enter('jakesLower',shuttleArrival(shuttleStops.jakesLower).x,shuttleArrival(shuttleStops.jakesLower).y);wornPass='pass'");walkToTarget('jakesLiftie');assert.equal(r('nearest().type'),'jakesLiftie');r('select();select()');assert.equal(r('chairPhase'),'jakes-up');
r("enter('jakesLower',300,410);wornPass='pass'");walkToTarget('mountainLift','jakes-mid');assert.equal(r('nearest()?.lift'),'jakes-mid');r('select();select()');assert.equal(r('chairPhase'),'jakes-mid-up');assert.equal(r('currentChairDuration()'),8000);r('finishChair();tick(performance.now()+1000)');assert.equal(r('area'),'jakesUpper');
r("enter('jakesLower',300,410);wornPass=''");walkToTarget('mountainLift','jakes');assert.equal(r('nearest().lift'),'jakes');r('select();select()');assert.match(r('dialogue[0]'),/pass is valid/);r('select()');assert.equal(r('chairPhase'),'jakes-up');assert.equal(r('wornPass'),'pass');
r("enter('jakesLower',300,410);hasPass=false;dayPassDay=0;wornPass=''");walkToTarget('mountainLift','jakes');r('select();select()');assert.equal(r('area'),'jakesLower');assert.match(r('dialogue.join(" ")'),/pass/i);
r("close();hasPass=true;wornPass='pass';equipped.board=false;equipped.bindings=false;select();select()");assert.equal(r('area'),'jakesLower');assert.match(r('dialogue.join(" ")'),/snowboard|bindings/i);
console.log('PASS visible terminal zones, Jake’s lifty, run-return and shuttle walking, real crosswalk, explicit pass/gear gates and optional equip-to-board');

r("equipped.board=true;equipped.bindings=true;equipped.boots=true;hasPass=true;wornPass='pass';saveGear();saveProgress();enter('chair',80,90);chairPhase='jakes-mid-up';chairStarted=performance.now();saveLocation()");
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),'jakes-mid-up');r('finishChair();tick(performance.now()+1000)');assert.equal(r('area'),'jakesUpper');console.log('PASS saved Jake’s mid-load ride resumes and reaches the same upper station');

// Rough packed/slushy walkable road crossing slows ordinary movement, not
// routes, bus arrivals or the closed road elsewhere.
r("close();enter('jakesLower',208,105);move(1,0,8/.63)");const slushX=r('player.x');
r("close();enter('jakesLower',208,120);move(1,0,8/.63)");const dryX=r('player.x');
assert.ok(slushX>208&&dryX>slushX);assert.equal(r('valid(120,104)'),false);assert.equal(r('valid(208,105)'),true);
console.log('PASS Jake’s rough slush slows the legal crossing; original road boundaries unchanged.');

// Real parking collision footprint covers the shuttle body and the map board, not
// just the wheels/post. Approach points remain reachable and arrows are cosmetic.
r("enter('ticketApproach',200,160);close()");
for(let y=117;y<=158;y+=3)for(let x=122;x<=192;x+=3)assert.equal(r('valid('+x+','+y+')'),false,'shuttle footprint '+x+','+y);
for(let y=52;y<=103;y+=3)for(let x=228;x<=290;x+=3)assert.equal(r('valid('+x+','+y+')'),false,'map board footprint '+x+','+y);
assert.ok(r('valid(200,160)&&valid(261,110)&&valid(194,114)&&valid(163,26)'));
r('move(-1,0,40)');assert.ok(r('player.x>=197'));r("enter('ticketApproach',261,112);move(0,-1,16)");assert.ok(r('player.y>=108'));assert.equal(r('nearest().type'),'board');
console.log('PASS full shuttle and map footprint, normal front-side interaction, north exit and ticket approach reachable');
for(const line of ['Shuttle Driver: Where to?', "Shuttle Driver: That's a long walk, buddy! Hop on. I'll take you up."]){
 const pages=JSON.parse(r('JSON.stringify(paginateText('+JSON.stringify(line)+',()=>true))'));
 assert.equal(pages[0].speaker,'Shuttle Driver');assert.equal(pages[0].text,line.replace('Shuttle Driver: ',''));
 const html=r('dialogueBox('+JSON.stringify(pages[0].speaker)+','+JSON.stringify(pages[0].text)+')');
 assert.match(html,/<span class="speaker">Shuttle Driver<\/span>/);assert.doesNotMatch(html,/<p>Shuttle Driver:/);
}
console.log('PASS Shuttle Driver named dialogue box, no literal speaker colon in speech, menu and road messages');
