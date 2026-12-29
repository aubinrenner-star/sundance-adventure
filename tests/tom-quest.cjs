const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','kenzie-quest','tom-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;r("gotReady=true;enter('raySummit',282,122)");
const titles=()=>r("JSON.stringify(notices.map(n=>n.title))");
assert.equal(r('tomIpodOut()'),true);r('tomTalk()');assert.match(r('dialogue[0]'),/Hey, man/);
assert.equal(r('tomQuestRows().length'),0);r('tomDecline()');assert.equal(r('tomQuest.stage'),0);
failProgress=true;r('close();tomAccept()');assert.equal(r('tomQuest.stage'),0);failProgress=false;
r('close();tomAccept()');assert.equal(r('tomQuest.stage'),1);assert.match(titles(),/New Quest: Lost iPod/);
p=boot();r=p.run;assert.equal(r('tomQuest.stage'),1,'acceptance survives reload');
r("gotReady=true;enter('raySummit',282,122)");assert.equal(r('tomCollectIpod()'),true);assert.equal(r('tomCollectIpod()'),false);assert.equal(r('tomIpodOut()'),false);
assert.equal(r("inventory().filter(i=>i.id===ipodID).length"),1);assert.equal(r('sellOffer(ipodID)'),null);
r('tomReturn()');assert.equal(r('tomQuest.stage'),2);assert.equal(r('ownsIpod()'),true);assert.equal(r('!!foundItems[headphonesID]'),false,'returning does not grant headphones');
assert.equal(r('tomIpodOut()'),false);assert.equal(r('JSON.stringify(tomQuestRows()[0].checklist.map(c=>c.done))'),'[true,true,false,false]');
r('close()');assert.equal(r('tomWin()'),true);assert.equal(r('tomWin()'),false,'reward once');
assert.equal(r('tomQuest.stage'),3);assert.equal(r("inventory().filter(i=>i.id==='jib_saw').length"),1);assert.equal(r('equipped.jib_saw&&hasBoard()&&hasBindings()'),true);assert.equal(r('!!sold.bindings'),false);assert.equal(r("sellOffer('jib_saw')"),null);
assert.equal(r("tomWorldEntities(scenes.raySummit.entities).some(e=>e.type==='tom')"),false);
p=boot();r=p.run;assert.equal(r('tomQuest.stage'),3);assert.equal(r("inventory().filter(i=>i.id==='jib_saw'||i.id===ipodID).length"),2);
r("gotReady=true;enter('schoolApproach',352,112)");assert.equal(r("tomWorldEntities(scenes.schoolApproach.entities).filter(e=>e.type==='tom').length"),1);assert.equal(r('valid(352,112)'),true);
// The lifts never drop the iPod, however long Blake goes without it; headphones still do once he has it.
r("delete foundItems[ipodID];tomQuest=freshTom()");
const drops=()=>r("(()=>{const o=new Set();for(let i=0;i<4000;i++){const q=planLostFind(Object.values(SUNDANCE_TRAIL_ROUTES_V35)[i%20],Math.random);if(q)o.add(q.itemId)}return JSON.stringify([...o])})()");
assert.equal(JSON.parse(drops()).includes('found-ipod-classic'),false);
// An old save that found the iPod under a lift keeps it and can hand it straight to Tom.
r("foundItems[ipodID]=true");assert.equal(r('tomIpodOut()'),false);assert.equal(r('tomAccept(true)'),true);r('tomReturn()');assert.equal(r('tomQuest.stage'),2);assert.equal(r('ownsIpod()'),true);
assert.deepEqual(JSON.parse(r('JSON.stringify([sanitizeTom(null),sanitizeTom({stage:9}),sanitizeTom({stage:3})])')),[{stage:0,rode:false},{stage:0,rode:false},{stage:3,rode:true}]);
console.log('PASS Tom quest: accept/decline, save failure, reload, one iPod, return and loan, one-time Jib Saw, Tom moves to Ray’s Lift, no lift drop, old saves');
// Targhee (Kenzie) still gets first word with Tom, and hands back to Tom's own quest.
cache.clear();p=boot();r=p.run;r("gotReady=true;enter('raySummit',282,122);kenzieQuest.stage=1;talk({type:'tom',name:'Tom',x:300,y:120})");
// Build 225: a friend talks normally first; the Targhee question is offered once that ends.
function targhee(){for(let i=0;i<200&&r('!!kenziePending');i++){if(r("['dialog','choice'].includes(screen)")){if(r("screen==='choice'&&!dialogueMore()"))r('cursor=responses.length-1');r('select()')}else r('kenzieOfferAfterTalk()')}}
for(let i=0;i<8&&!r("responses.some(q=>q.label==='Ask about Targhee')");i++)r('select()');assert.match(r('dialogue[0]'),/Tom: What’s on your mind/);assert.equal(r('kenziePending'),null);assert.ok(r("responses.some(q=>q.label==='Ask about Targhee') && responses.some(q=>q.label==='Today’s runs')"));
console.log('PASS Targhee menu passes through to Tom');
cache.clear();p=boot();r=p.run;r("gotReady=true;enter('raySummit',212,152);tomQuest={stage:2,rode:false};foundItems[ipodID]=true;saveProgress();close()");
// The direct mountain quest entry cannot bypass the normal riding equipment guard.
r("hasPass=true;equipped.board=false;equipped.jib_saw=false;equipped.all_mountain_snowboard=false;equipped.splitboard=false;equipped.skis=false;equipped.shop_skis=false;equipped.boots=true;equipped.bindings=true");
assert.equal(r("tomStartRace()"),false,'Tom should not start a riding game with no board or skis');
assert.equal(r('rjSession'),null);assert.equal(r('tomQuest.rode'),false);assert.match(r('dialogue[0]'),/snowboard/i);
r("close();equipped.board=true;hasPass=false;dayPassDay=0");
assert.equal(r("tomStartRace()"),false,'Tom should respect the mountain pass gate');
r("close();hasPass=true;wornPass='pass';equipped.board=true;equipped.boots=true;equipped.bindings=true;saveGear()");
assert.equal(r("tomStartRace()"),true);let frame=r("rjSession.frame"),session=r("rjSession.session");
p.msg('handleRJMessage',frame,{type:'sundance-rj-ready'});
p.msg('handleRJMessage',frame,{type:'sundance-rj-complete',session,outcome:'quit'});
assert.equal(r('tomQuest.stage'),2,'quitting does not grant board');assert.equal(r('!!purchased.jib_saw'),false);
assert.equal(r('tomStartRace()'),true);frame=r('rjSession.frame');session=r('rjSession.session');p.msg('handleRJMessage',frame,{type:'sundance-rj-ready'});
const won={type:'sundance-tom-won',session,result:{game:'tom-goes-first',status:'win',success:true,levelsCleared:5,stars:[1,2,3,1,2]}};
p.msg('handleRJMessage',frame,won,'https://wrong.test');assert.equal(r('tomQuest.stage'),2);
p.msg('handleRJMessage',frame,{...won,result:{...won.result,levelsCleared:4}});assert.equal(r('tomQuest.stage'),2);
p.msg('handleRJMessage',frame,{...won,session:'wrong'});assert.equal(r('tomQuest.stage'),2);
p.msg('handleRJMessage',frame,won);assert.equal(r('tomQuest.stage'),3);assert.equal(r('!!foundItems.tomReplay'),true);
p.msg('handleRJMessage',frame,won);assert.equal(r("inventory().filter(i=>i.id==='jib_saw').length"),1);
p.msg('handleRJMessage',frame,{type:'sundance-rj-complete',session,outcome:'rescued'});assert.equal(r('area'),'schoolApproach');assert.equal(r("Math.hypot(player.x-TOM_BASE.tom.x,player.y-TOM_BASE.tom.y)<24"),true);
assert.equal(r("replayGames().some(g=>g.id==='tom-goes-first')"),true);
console.log('PASS actual embedded Tom host: decline/quit, reject foreign/wrong/short result, reward+replay after five levels only, one-time reward, both at base.');

// Loan access persists across saves, can be returned to Tom only, and never duplicates the item.
cache.clear();p=boot();r=p.run;r("gotReady=true;enter('raySummit',282,122);tomAccept(true);tomCollectIpod();tomReturn()");
assert.equal(r('tomQuest.stage'),2);assert.equal(r('ownsIpod()'),true);assert.match(r("inventory().find(i=>i.id===ipodID).desc"),/borrowed iPod/);
assert.equal(r('sellOffer(inventory().find(i=>i.id===ipodID))'),null);
r("close();enter('landmarks',150,250)");assert.equal(r('returnTomLoan()'),false);
assert.equal(r('ownsIpod()'),true);
r("tomWin();close();enter('schoolApproach',352,112);player.facing='r'");assert.equal(r("nearest()?.type"),'tom');
assert.ok(r("itemActionRows(inventory().find(i=>i.id===ipodID)).includes('Return to Tom')"));
failProgress=true;assert.equal(r('returnTomLoan()'),false);assert.equal(r('ownsIpod()'),true);failProgress=false;
r("close()");assert.equal(r('returnTomLoan()'),true);assert.equal(r('ownsIpod()'),false);assert.equal(r('tomQuest.stage'),3);assert.equal(r('tomIpodOut()'),false);
assert.equal(r('returnTomLoan()'),false);assert.equal(r('tomCollectIpod()'),false);
p=boot();r=p.run;r("enter('schoolApproach',352,112);player.facing='r'");assert.equal(r('ownsIpod()'),false);
assert.equal(r('borrowTomLoan()'),true);assert.equal(r('borrowTomLoan()'),false);assert.equal(r("inventory().filter(i=>i.id===ipodID).length"),1);
p=boot();r=p.run;assert.equal(r('ownsIpod()'),true);assert.equal(r('tomQuest.stage'),3);
console.log('PASS Tom iPod loan: usable item, return only beside Tom, failed save rollback, no duplicate, reborrow and persistence.');
