const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();saveProgress()");
for(const [type,area,x,y] of [['tom','raySummit',184,120],['kasey','flatheadLower',200,120],['kenzie','deliInterior',128,165]]){
 r(`enter('${area}',${x},${y})`);
 let result=JSON.parse(r(`JSON.stringify((()=>{const target=entities.find(e=>e.type==='${type}');if(!target)return {error:'missing'};const q=[[player.x,player.y]],seen=new Set(q.map(p=>p.join(',')));for(let i=0;i<q.length;i++){const [x,y]=q[i];if(Math.hypot(x-target.x,y-target.y)<21){player.x=x;player.y=y;player.facing='u';if(nearest()?.type==='${type}')return {x,y,target}}for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}return {error:'unreachable'}})())`));
 assert.ok(!result.error,JSON.stringify(result));assert.equal(r("nearest().type"),type);r("select()");assert.equal(r("screen"),"dialog");assert.ok(r("dialogue[0]").includes('Hey, Blake!'));r("close();saveLocation()");p=boot();r=p.run;assert.equal(r("area"),area);assert.equal(r("entities.filter(e=>e.type==='"+type+"').length"),1);console.log('PASS '+type+' reachable, talks, reload preserves placement',result);
}
r("enter('raySummit',184,120);robQuestStage=0;robDeparted=false;robTailgateState=0");assert.equal(r("robWorldEntities(entities).some(e=>e.type==='rob-hide')"),false);
r("enter('flatheadUpper',184,120)");assert.equal(r("robWorldEntities(entities).filter(e=>e.type==='rob-hide').length"),1);
console.log('PASS no duplicate Rob across first locations');
