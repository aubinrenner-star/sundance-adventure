// Build 350 world audit: verify eligible stationary interactions using actual movement.
// Setup uses fresh/legacy-shaped save fixtures, not a personal player save.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','tom-quest','caleb-quest','kenzie-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;saveGear();saveProgress()");
const starts={ticketApproach:[234,160],schoolApproach:[24,192],handleTow:[24,239],rayBase:[24,132],landmarks:[16,305],giftInterior:[128,178],owlInterior:[128,178],deliInterior:[128,165],cafe:[128,214],rentals:[213,168],smoInterior:[104,186],yurt:[104,135],lockerYurt:[104,135]};
const scan=(where,xy)=>r('('+String((where,xy)=>{
 enter(where,...xy);close();
 const list=kenzieAvailable(rjWorldEntities(kelsieFollowerEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebEntities(aubinEntities(entities)))))))))).filter(e=>e.type!=='kelsie-follower'&&e.type!=='crew'&&(!nadiaDeparted||!['nadia','nadia-student'].includes(e.type))&&(e.type!=='student'||e.index>=studentsUsed[e.sport])&&(e.type!=='sunDollar'||!foundItems[e.sunId||'sundollar'])&&(e.type!=='floorGlove'||!foundItems['spot-wetBoot'])&&(e.type!=='bootDryer'||dryerReady()));
 const key=e=>e&&[e.type,e.name,e.x,e.y,e.exploreId||''].join('|'),remaining=new Map(list.map(e=>[key(e),e])),hits=new Map();
 const start=[player.x,player.y],q=[start],seen=new Map([[start.join(','),null]]);
 if(!valid(...start))return {blocked:start};
 for(let i=0;i<q.length;i++){const [x,y]=q[i];
  if([...remaining.values()].some(e=>Math.hypot(e.x-x,e.y-y)<=55 || e.zone || e.anchors)){player.x=x;player.y=y;
   for(const facing of ['u','d','l','r']){player.facing=facing;const k=key(nearest());if(remaining.has(k)){remaining.delete(k);hits.set(k,[x,y,facing]);}}
  }
  if(!remaining.size)break;
  for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy,k=a+','+b;// Avoid automatic interactions on the way to a different target; they are
   // separately exercised by game-flow and the door-specific tests.
   const auto=where==='schoolApproach'&&entities.some(e=>['yurt','lockerYurt'].includes(e.type)&&a>=e.x-8&&a<=e.x+4&&(dx<0?b>=e.y-15&&b<=e.y+12:dy<0&&b>e.y&&b<=e.y+12))
    ||where==='lockerYurt'&&((dx>0&&a>=150&&a<=155&&b>=105&&b<=118)||(dy<0&&a>=148&&a<=155&&b>=112&&b<=120))
    ||where==='deliInterior'&&dy<0&&(()=>{const px=player.x,py=player.y;player.x=a;player.y=b;const hit=nearDeliCounter();player.x=px;player.y=py;return hit})()&&b<=89;
   if(!auto&&!seen.has(k)&&valid(a,b)&&valid(a-.03,b-.03)&&valid(a+.03,b+.03)){seen.set(k,[x,y]);q.push([a,b]);}}
 }
 const misses=[...remaining.keys()];
 const failures=[];
 for(const [k,end] of hits){
  let path=[],cur=end.slice(0,2);while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
  enter(where,...xy);close();
  const factor=isMountainHub()&&area!=='mandan'&&area!=='mandanHikeBase'&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1;
  for(const [x,y] of path){move(x-player.x,y-player.y,Math.hypot(x-player.x,y-player.y)/(factor*worldSlushFactor()));if(area!==where||screen!=='world'||pendingTravel)break}
  player.facing=end[2];if(area!==where||screen!=='world'||pendingTravel||key(nearest())!==k)failures.push({k,got:key(nearest()),area,screen,position:[player.x,player.y],end});
  if(pendingTravel){pendingTravel=null;travelShade.style.opacity=0}
 }
 return {count:list.length,hits:hits.size,misses,start,failures,keys:[...hits.keys()]};
})+')('+JSON.stringify(where)+','+JSON.stringify(xy)+')');
for(const a of ['midway','raySummit','redsBase','redsSummit','jakesUpper','jakesLower','flatheadUpper','flatheadLower','mandan','mandanHikeBase']){
 const h=r('hubPoint('+JSON.stringify(a)+')');if(h)starts[a]=[h.x,h.y];
}
starts.bearclawInterior=[90,151];starts.bearclawDeck=[120,150];
let walks=0;
function check(label,where,xy=starts[where]){
 const result=scan(where,xy);assert.ok(!result.blocked,label+' blocked arrival');
 assert.equal(result.hits,result.count,label+' '+where+' target count');assert.deepEqual(Array.from(result.misses),[],label+' missing targets');assert.deepEqual(Array.from(result.failures),[],JSON.stringify({label,...result}));
 walks+=result.hits;console.log(label,where,result.hits+'/'+result.count);
 return Array.from(result.keys);
}
const fresh={};for(const [where,xy] of Object.entries(starts))fresh[where]=check('fresh',where,xy);
assert.ok(fresh.jakesLower.some(k=>k.startsWith('kelsie|')));
assert.ok(fresh.flatheadUpper.some(k=>k.startsWith('rob-hide|')));
assert.ok(!fresh.giftInterior.some(k=>k.startsWith('aubinIdPickup|')));

r("foundItems.looseBootWon=true;robQuestStage=2;robDeparted=true;rjState=2;rjDeparted=true;bookState=2;saveProgress()");
// Legacy-shaped progress/location: omit later quest fields unrelated to this fixture.
const old=JSON.parse(cache.get('sundance-v10-progress'));delete old.kelsieQuest;delete old.kelsieOuting;
cache.set('sundance-v10-progress',JSON.stringify(old));cache.set('sundance-v10-location',JSON.stringify({area:'yurt',x:62,y:83,facing:'u'}));
p=boot();r=p.run;assert.equal(r('area'),'lockerYurt','legacy yurt save migrates to locker room');assert.ok(r('foundItems.looseBootWon&&robQuestStage===2&&rjDeparted'),'older quest-state save reloaded');
const older={};for(const where of ['ticketApproach','lockerYurt','cafe','schoolApproach','giftInterior','jakesLower','flatheadUpper'])older[where]=check('legacy',where);
assert.ok(older.ticketApproach.some(k=>k.startsWith('rob-parking|')));
assert.ok(!older.flatheadUpper.some(k=>k.startsWith('rob-hide|')));
assert.ok(older.lockerYurt.some(k=>k.startsWith('kelsie|')));
assert.ok(!older.jakesLower.some(k=>k.startsWith('kelsie|')));
assert.ok(older.cafe.some(k=>k.startsWith('rj-mom|')));
assert.ok(older.giftInterior.some(k=>k.startsWith('aubinIdPickup|')));
console.log('PASS '+walks+' actual movement replays across '+Object.keys(starts).length+' fresh scene starts and 7 legacy quest-state starts');
