const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const SCENARIO=process.env.SUNDANCE_PICKUP_FAILURE||'transient', BASELINE=process.env.SUNDANCE_PICKUP_BASELINE==='1';
const HOST=process.env.SUNDANCE_DAY_HOST||'index.html',OUT=process.env.SUNDANCE_DAY_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'sundance-repeat-descent-'));fs.mkdirSync(OUT,{recursive:true});
const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kenzie-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
const hostCode=host=>prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0];
let clock=1000;let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(host=HOST){const source=hostCode(host);const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>clock},location:{origin,search:'',pathname:'/'+host},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}





const logs=[],save=(name)=>fs.writeFileSync(path.join(OUT,name+'.json'),JSON.stringify(Object.fromEntries(cache),null,2));
let p=boot(),r=p.run;
const js=code=>JSON.parse(r('JSON.stringify('+code+')'));
function select(){r('revealUntil=0;select()')}
function advance(){for(let k=0;k<50&&['dialog','choice'].includes(r('screen'));k++){if(r('screen==="choice"&&!dialogueMore()'))break;select()}}
function choose(label){advance();assert.equal(r('screen'),'choice',JSON.stringify(js('dialogue')));r('cursor=responses.findIndex(q=>q.label.includes('+JSON.stringify(label)+'))');assert.ok(r('cursor>=0'),label+' '+JSON.stringify(js('responses.map(x=>x.label)')));select()}
function close(){for(let k=0;k<12&&['dialog','choice'].includes(r('screen'));k++)r('back()');if(r('screen')!=='world')r('close()');}
function tick(ms){clock+=ms;r('tick('+clock+')')}
function approach(type,id){
 const q=r(`(()=>{const saved={x:player.x,y:player.y,facing:player.facing},from=[Math.round(player.x),Math.round(player.y)],q=[from],seen=new Map([[from.join(','),null]]);let end;
 for(let i=0;i<q.length&&!end;i++){const [x,y]=q[i];player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;const e=nearest();if(e&&(${id?'e.id==='+JSON.stringify(id)+'||e.exploreId==='+JSON.stringify(id):'e.type==='+JSON.stringify(type)})){end=[x,y,f];break}}
 if(end)break;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 Object.assign(player,saved);if(!end)return null;const list=[];let cur=end.slice(0,2);while(seen.get(cur.join(','))){list.push(cur);cur=seen.get(cur.join(','))}return {path:list.reverse(),end};})()`);
 assert.ok(q,'reachable '+type+' '+id+' '+r('area'));const area=r('area');for(const [x,y] of q.path){r(`move(${x}-player.x,${y}-player.y,Math.hypot(${x}-player.x,${y}-player.y)/(isMountainHub()&&area!=="mandan"&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1))`);assert.equal(r('area'),area);assert.equal(r('screen'),'world')};
 r('player.facing='+JSON.stringify(q.end[2]));assert.ok(r(id?'nearest()?.id==='+JSON.stringify(id)+'||nearest()?.exploreId==='+JSON.stringify(id):'nearest()?.type==='+JSON.stringify(type)));select();return q.path.length;
}
// An existing earned staff-pass save and prior lost-find catalogue are staged
// as starting prerequisites. No following run position, inventory, reward or
// progression state is assigned during a descent. Deterministic RNG for repeat.
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';saveFlag('sundance-v10-pass');equipped.jacket=equipped.blackpants=equipped.board=equipped.bindings=equipped.boots=equipped.gloves=true;saveGear();coins=20;health=5;foundItems.liftOps={stage:2};for(const it of lostFindCatalog)if(!keepsakeFinds.includes(it.id)&&it.id!==KEY_ITEM)foundItems[it.id]=true;saveProgress();enter('ticketApproach',234,160);close();Math.random=()=>.001;saveLocation()");
save('initial-staged-save');
const baseline=r('lostFindCount("pole")'),initialWallet=r('coins');approach('car','car2');advance();close();assert.equal(r('lostFindCount("pole")'),baseline+1);assert.equal(r('carChecked.car2'),true);save('car-earned-save');
assert.equal(r('notices.some(n=>n.icon==="pole"&&n.title.includes("Loose Ski Pole"))'),true);
const carCount=r('lostFindCount("pole")'),priorNotices=r('noticeHistory.length');approach('car','car2');advance();close();assert.equal(r('lostFindCount("pole")'),carCount);assert.equal(r('coins'),initialWallet);assert.equal(r('noticeHistory.length'),priorNotices);
console.log('PASS existing-stack parking pickup through actual A and repeated inspection',carCount);
function rideToMidway(){
 if(r('area')!=='schoolApproach'){r("enter('schoolApproach',344,105);close();saveLocation()")}
 if(r('runArrival')){for(let i=0;i<30&&r('!!runArrival');i++)tick(50)}
 // Use the normal lift gate and the normal timed chair arrival menu.
 r("startRun('ray')");if(r('area')!=='chair')throw Error('ride gate '+r('screen')+' '+JSON.stringify(js('dialogue')));
 for(let i=0;i<500&&r('chairPhase')!=='midway';i++)tick(50);
 assert.equal(r('chairPhase'),'midway');choose('Get off');assert.equal(r('area'),'midway');close();
}
function descend(lap){
 const before=js('({coins,day,counts:Object.fromEntries(lostFindCatalog.map(it=>[it.id,lostFindCount(it.id)])),car:carChecked.car2,health})');
 r("mountainTrail({route:'stampede'})");choose('Start downhill');assert.equal(r('screen'),'downhill');const frame=frames.at(-1);
 let t=1000,childMessages=[],hooks={},nodeMap=new Map(),raf;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 const elem2=id=>{if(!nodeMap.has(id))nodeMap.set(id,{style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,innerHTML:'',hidden:false});return nodeMap.get(id)};
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);childMessages.push(JSON.parse(JSON.stringify(m)))}};
 const c=vm.createContext({document:{getElementById:elem2,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>hooks[k]=h,requestAnimationFrame:h=>raf=h,performance:{now:()=>t},console});
 vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const cr=s=>vm.runInContext(s,c);
 let ci=0,pi=0,failed=0;const trace=[],toasts=[],failures=[],rejections=[];const dispatch=m=>hooks.message({source:parent,origin,data:m});
 function pump(){for(let n=0;n<10;n++){let old=ci+pi;while(ci<childMessages.length){const m=childMessages[ci++];const fail=lap===1&&m.type==='sundance-run-found'&&(SCENARIO==='persistent'||failed===0);if(fail){const n=r('lostFindCount('+JSON.stringify(m.itemId)+')');const old=cache.get('sundance-v10-progress');failProgress=true;p.msg('handleDownhillMessage',frame,m);failProgress=false;failed++;assert.equal(r('lostFindCount('+JSON.stringify(m.itemId)+')'),n);assert.equal(cache.get('sundance-v10-progress'),old);assert.equal(r('downhillSession.found'),false);failures.push({m,n,childClaimed:cr('run.lostClaimed'),childPending:JSON.parse(cr('JSON.stringify(run.lostPending)')),childPosition:cr('lostPosition()'),toast:elem2('lost-toast').innerHTML})}else p.msg('handleDownhillMessage',frame,m)}while(pi<events.length){const e=events[pi++];if(e.frame===frame){dispatch(e.m);if(e.m.type==='sundance-run-found-rejected'){rejections.push({message:e.m,html:elem2('lost-toast').innerHTML});}if(e.m.type==='sundance-run-found-accepted'){const html=elem2('lost-toast').innerHTML;assert.match(html,/You found /);assert.ok(html.includes(e.m.name));const icon=e.m.itemId==='pole'?'loose-ski-pole':e.m.itemId==='mitten'?'loose-mitten':e.m.itemId.slice(6);assert.ok(html.includes('/'+icon+'.png'));toasts.push({item:e.m.itemId,html})}}}if(old===ci+pi)break}}
 pump();assert.ok(cr('initialized'));const rid=cr('runId');const planned=js('downhillSession.lostFind');
 function key(k,down){dispatch({type:'sundance-run-key',runId:rid,key:k,down});pump()}
 function tap(k){key(k,true);key(k,false)}
 if(cr('mode')==='skip-offer')tap('b');assert.equal(cr('mode'),'set');tap('b');assert.equal(cr('mode'),'ride');
 let steer=null,stop=false,framesRun=0;function change(next){if(next!==steer){if(steer)key(steer,false);if(next)key(next,true);steer=next}}
 for(;framesRun<8500&&!['finish','rescue'].includes(cr('mode'));framesRun++){
  const mode=cr('mode');if(mode==='fork'){change(null);t+=300;for(const k of JSON.parse(cr('JSON.stringify([...forkBlocked])')))key(k,false);let idx=cr('forkChoice.options.findIndex(o=>o.target==="stampede-main"||o.target==="rays-run"||o.target==="lower-stampede")');if(idx<0)idx=0;tap(cr('forkArrows(forkChoice.options.length)['+idx+'][0]'))}
  if(mode==='air'){change(null);tap('b')}
  if(mode==='ride'){
   const a=JSON.parse(cr(`JSON.stringify((()=>{let p=lostPosition(),want=center(run.y+20),h=HAZARDS.find(v=>v.y-run.y>=-8&&v.y-run.y<38);
   if(h)want=h.x<80?110:40;if(p&&p.y-run.y>=-4&&p.y-run.y<82)want=p.x;
   if(!h&&!p){const coin=COINS.find(v=>!run.collectedCoins?.has(v.id)&&v.y-run.y>=0&&v.y-run.y<30);if(coin)want=coin.x}
   let delta=want-run.x,stop=Math.abs(run.vx)**2/700;return {next:Math.abs(delta)>Math.max(2,stop)?delta>0?'right':'left':null,p,run:{x:run.x,y:run.y},segment:segment.id}})())`));
   change(a.next);if(framesRun%20===0)trace.push({frame:framesRun,...a});
  }
  if(mode==='perform')tap('b');
  t+=50;raf(t);pump();
 }
 change(null);assert.equal(cr('mode'),'finish','Lap '+lap+' path '+cr('segment?.id')+' health '+cr('health')+' mode '+cr('mode'));
 const receipts=childMessages.filter(m=>m.type==='sundance-run-found'),wins=childMessages.filter(m=>m.type==='sundance-run-complete');
 assert.equal(wins.length,1);assert.ok(receipts.length>=1);assert.equal(receipts[0].itemId,planned.itemId);
 const accepted=cr('!!run.lostAccepted'),after=js('({coins,day,counts:Object.fromEntries(lostFindCatalog.map(it=>[it.id,lostFindCount(it.id)])),car:carChecked.car2,health})'),finalChild=JSON.parse(cr('JSON.stringify({claimed:run.lostClaimed,pending:run.lostPending,missed:run.lostMissed,accepted:run.lostAccepted})'));
 assert.equal(r('downhillSession.paid'),true);assert.equal(after.coins,before.coins+wins[0].result.coins);assert.equal(after.day,before.day);assert.equal(after.car,true);
 if(lap===1){if(BASELINE){assert.equal(failed,1);assert.equal(receipts.length,1);assert.equal(toasts.length,0);assert.equal(rejections.length,0);assert.equal(accepted,false);assert.equal(finalChild.claimed,true);assert.ok(finalChild.pending);assert.equal(after.counts[planned.itemId],before.counts[planned.itemId]);}
 else if(SCENARIO==='transient'){assert.equal(failed,1);assert.equal(receipts.length,2);assert.equal(rejections.length,1);assert.equal(toasts.length,1);assert.equal(accepted,true);assert.equal(after.counts[planned.itemId],before.counts[planned.itemId]+1);}
 else {assert.equal(failed,2);assert.equal(receipts.length,2);assert.equal(rejections.length,2);assert.equal(toasts.length,0);assert.equal(accepted,false);assert.equal(finalChild.claimed,false);assert.equal(finalChild.missed,true);assert.equal(finalChild.pending,null);assert.ok(rejections.some(q=>q.html.includes('Could not save')));assert.equal(after.counts[planned.itemId],before.counts[planned.itemId]);}}
 else {assert.equal(failed,0);assert.equal(receipts.length,1);assert.equal(toasts.length,1);assert.equal(accepted,true);assert.equal(after.counts[planned.itemId],before.counts[planned.itemId]+1);}
 // Replayed authenticated child packets must not duplicate pickup or run receipt.
 p.msg('handleDownhillMessage',frame,receipts[0]);p.msg('handleDownhillMessage',frame,wins[0]);assert.equal(r('lostFindCount('+JSON.stringify(planned.itemId)+')'),after.counts[planned.itemId]);assert.equal(r('coins'),after.coins);
 tap('a');assert.equal(r('area'),'schoolApproach');assert.equal(r('downhillSession'),null);save('lap-'+lap+'-earned-save');
 fs.writeFileSync(path.join(OUT,'lap-'+lap+'-trace.json'),JSON.stringify({planned,before,after,receipts,wins,toasts,failures,rejections,finalChild,trace},null,2));
 console.log('PASS actual completed lap',lap,planned.itemId,'count',before.counts[planned.itemId],'→',after.counts[planned.itemId],'coins',wins[0].result.coins,'cap',cr('reward.coinCap'),'health',after.health,'day',after.day,'frames',framesRun,'visited',wins[0].result.stats.visited.join(','));
 return {item:planned.itemId,before,after,failures,rejections,finalChild,toasts,score:wins[0].result.score,cap:cr('reward.coinCap')};
}
// First start-location fixture; subsequent laps return from authentic child exits.
r("enter('schoolApproach',344,105);close();saveLocation()");
const laps=BASELINE?1:SCENARIO==='transient'?2:3;
for(let i=1;i<=laps;i++){rideToMidway();const a=descend(i);logs.push(a);if(i===1){p=boot(HOST==='new-game.html'||HOST==='sprite-repair-v14.html'?'index.html':HOST);r=p.run;assert.equal(r('restoreLocation()'),true);r("Math.random=()=>.001");assert.equal(r('area'),'schoolApproach');assert.equal(r('carChecked.car2'),true);assert.equal(r('lostFindCount('+JSON.stringify(a.item)+')'),a.after.counts[a.item]);}}
if(!BASELINE){assert.equal(r('heldKeyCount()'),1);if(SCENARIO==='persistent')assert.equal(logs[2].item,'found-car-keys');}
save('final-earned-save');fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify(logs,null,2));console.log(BASELINE?'REPRODUCED silent missing pickup after a single transient save failure':'PASS bounded rejection/retry and later normal descent',SCENARIO,HOST);
