const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



const p=boot(), r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=true;equipped.bindings=true;saveGear();saveProgress()");
const destinations=JSON.parse(r(`JSON.stringify([...new Map(Object.values(SUNDANCE_TRAIL_ROUTES_V35).flatMap(route=>route.segments.filter(s=>s.destination).map(s=>[JSON.stringify(s.destination),s.destination]))).values()])`));

const extra=['raySummit','midway',...JSON.parse(r('JSON.stringify(Object.keys(SUNDANCE_HUBS))'))].map(area=>JSON.parse(r('JSON.stringify(hubPoint('+JSON.stringify(area)+'))'))).filter(Boolean);
const entries=[...new Map([...destinations,...extra].map(d=>[JSON.stringify(d),d])).values()];
let results=[],walked=0;
for(const d of entries) {
 r(`enter(${JSON.stringify(d.area)},${d.x},${d.y})`);
 const res=JSON.parse(r(`JSON.stringify((()=>{
 const from=[Math.round(player.x),Math.round(player.y)];const initialValid=valid(...from);
 let q=[from],seen=new Map([[from.join(','),null]]);let targets=entities.filter(e=>['summitTrail','mountainTrail','mountainLiftie','mountainLift','redsReturn','mountainWalk','lift','rayLift','trail','board','mountainCabin','shuttle','jakesLiftie','flatheadLiftie','jakesMidLiftie','summitLiftie','bearclawDeck','summitPatrolDoor','trailPost'].includes(e.type));
 // Reachability uses actual collision and nearest interaction semantics, not just straight-line distance.
 let eligible=targets.map(e=>({name:e.name,type:e.type,x:e.x,y:e.y,route:e.route||e.trail||e.key||'',hit:false,path:null,facing:null}));
 const old={...player};for(let i=0;i<q.length;i++){
  const [x,y]=q[i];
  for(let j=0;j<eligible.length;j++){const a=eligible[j];if(a.hit||Math.hypot(a.x-x,a.y-y)>25)continue;
   player.x=x;player.y=y;for(const facing of ['u','d','l','r']){player.facing=facing;const n=nearest();if(n&&n.type===a.type&&n.x===a.x&&n.y===a.y){a.hit=true;let path=[],point=[x,y];while(seen.get(point.join(','))){path.push(point);point=seen.get(point.join(','))}a.path=path.reverse();a.facing=facing;break}}
  }
  for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(valid(nx,ny)&&!seen.has(k)){seen.set(k,[x,y]);q.push([nx,ny])}}
 }
 Object.assign(player,old);return {area,from,initialValid,count:q.length,targets:eligible};
})())`));
 results.push(res);
 for(const target of res.targets.filter(t=>t.hit)){
  r(`enter(${JSON.stringify(d.area)},${d.x},${d.y});close()`);
  const factor=r("isMountainHub()&&area!=='mandan'&&area!=='mandanHikeBase'&&hasBoard()&&hasBindings()&&!hasSkis()?0.63:1");
  for(const [x,y] of target.path){r(`move(${x}-player.x,${y}-player.y,Math.hypot(${x}-player.x,${y}-player.y)/${factor}/(hubSlush(area,player.x,player.y)?.7:1))`);if(r('screen')!=='world'||r('area')!==d.area)break;}
  assert.equal(r('screen'),'world',d.area+' '+target.name+' movement interrupted');assert.equal(r('area'),d.area);
  {r(`player.facing=${JSON.stringify(target.facing)}`);let matched=r(`(()=>{const n=nearest();return n&&n.type===${JSON.stringify(target.type)}&&n.x===${target.x}&&n.y===${target.y}})()`);assert.ok(matched,d.area+' '+target.name+' nearest interaction mismatch');walked++;}
 }
 console.log(res.area,res.from.join(','),res.initialValid?'ok':'BLOCKED',res.count,'reachable cells,',res.targets.filter(t=>t.hit).length+'/'+res.targets.length,'targets',res.targets.filter(t=>!t.hit));
}
const bad=results.filter(r=>!r.initialValid||r.targets.some(t=>!t.hit));
assert.equal(bad.length,0,JSON.stringify(bad));
console.log('PASS '+entries.length+' arrival/spawn positions, '+walked+' real movement-path replays reaching nearest interaction targets using collision and door logic.');
