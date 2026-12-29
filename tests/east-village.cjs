const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;r("gotReady=true;equipped.jacket=true;equipped.blackpants=true;saveGear();saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');enter('schoolApproach',272,242);close();saveProgress()");
function walk(x,y){const path=r(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.hypot(x-${x},y-${y})<=1){end=[x,y];break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);assert.ok(path,'reachable '+x+','+y+' in '+r('area'));const area=r('area');for(const [a,b] of path){r('move('+a+'-player.x,'+b+'-player.y,Math.hypot('+a+'-player.x,'+b+'-player.y))');assert.equal(r('area'),area);assert.equal(r('screen'),'world')}}
assert.equal(r("entities.some(e=>e.type==='handleTowGate')"),false);
assert.equal(r("entities.some(e=>e.type==='cam')&&entities.some(e=>e.type==='firePit')"),true);
// Native border pines whose opaque pixels touch the painted East Village
// branch are omitted before rendering: no clipped canopy/stump or hidden
// collision remains. Ordinary perimeter trees on either side are kept.
const skipped=JSON.parse(r('JSON.stringify((()=>{let trees=[];for(let x=0;x<736;x+=16)if(fireForkTreeOverlap(x,368))trees.push([x,368]);for(let y=16;y<368;y+=16)if(fireForkTreeOverlap(720,y))trees.push([720,y]);return trees})())'));
assert.ok(!skipped.some(([x,y])=>y===368));assert.ok(skipped.some(([x,y])=>x===720&&y>=304&&y<=336));
for(const [x,y] of skipped){assert.equal(r('villageScene.obstacles.some(o=>o.x==='+(y===368?x:721)+'&&o.y==='+(y===368?371:y)+'&&o.w==='+ (y===368?16:15)+')'),false)}
assert.equal(r('villageScene.obstacles.some(o=>o.x===672&&o.y===371&&o.w===16)'),true,'unaffected bottom pine boundary retained');
assert.equal(r('villageScene.obstacles.some(o=>o.x===721&&o.y===64&&o.w===15)'),true,'unaffected right pine boundary retained');

// Keep the original Ray's loading approach open, including the former signpost column.
walk(364,200);for(let i=0;i<95;i++)r('move(0,-1,1)');
assert.equal(r('area'),'schoolApproach');assert.ok(r('player.y<=107'),'straight Ray’s approach no longer catches on the Handle Tow signpost');
walk(344,105);assert.equal(r('valid(player.x,player.y)'),true);
walk(344,89);assert.equal(r('nearest()?.type'),'lift');
walk(340,196);
// A straight traverse of the actual diagonal packed-snow centreline, not
// merely a BFS detour around the sign. Its full 11px central corridor stays open.
r("enter('schoolApproach',344,200);close()");
for(const [x,y] of [[357,224],[372,256],[386,302],[391,326],[400,326]]){
 assert.equal(r('valid('+x+','+y+')'),true);
 for(const offset of [-5,5])assert.equal(r('valid('+(x===400?x:x+offset)+','+(x===400?y+offset:y)+')'),true,'open corridor');
 r('move('+x+'-player.x,'+y+'-player.y,Math.hypot('+x+'-player.x,'+y+'-player.y))');
 assert.ok(Math.hypot(r('player.x')-x,r('player.y')-y)<1,'uninterrupted walk to '+x+','+y);
}
r("move(1,0,16)");assert.equal(r('area'),'landmarks');
walk(16,305);r('move(-1,0,16)');assert.equal(r('area'),'schoolApproach');
walk(372,259);assert.equal(r('nearest()?.type'),'eastVillageSign');r('select()');assert.match(r('dialogue[0]'),/East Village/);r('close()');
walk(340,196);
// The former south exit is removed: the bottom boundary is solid and cannot travel.
r("enter('schoolApproach',391,356);close();move(0,1,30)");assert.equal(r('area'),'schoolApproach');assert.equal(r('links.schoolApproach.down'),undefined);
walk(400,200);r('move(1,0,16)');assert.equal(r('area'),'handleTow');assert.equal(r('valid(player.x,player.y)'),true);
walk(20,239);r('move(-1,0,16)');assert.equal(r('area'),'schoolApproach');assert.equal(r('player.x'),392);
walk(400,200);r('move(1,0,16)');assert.equal(r('area'),'handleTow');walk(96,240);r('move(0,1,16)');assert.equal(r('area'),'handleTow','no East Village connection');walk(20,239);r('move(-1,0,16)');assert.equal(r('area'),'schoolApproach');
walk(400,326);r('move(1,0,16)');assert.equal(r('area'),'landmarks');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('scenes.landmarks.w'),480);
for(const [x,y] of [[170,225],[250,310]])assert.equal(r('valid('+x+','+y+')'),true,'bridge walkable');
assert.equal(r('valid(200,225)'),false,'river blocked');
for(const [name,inside] of [['owl','owlInterior'],['deli','deliInterior'],['gift','giftInterior']]){
 let [x,y]=r("(()=>{let e=entities.find(z=>z.type==='"+name+"');return [e.x,e.y]})()");walk(x,y+13);if(name==='owl')r('foundItems.owlIdShown=true');r('move(0,-1,14)');assert.equal(r('area'),inside);assert.equal(r('valid(player.x,player.y)'),true);if(name==='gift'){walk(175,80);r('select()');assert.ok(r("responses.some(x=>x.label==='View store items')"));r('close()');walk(128,178)}
 r('move(0,1,24)');assert.equal(r('area'),'landmarks');assert.equal(r('player.x'),x);assert.equal(r('player.y'),y+13);assert.equal(r('valid(player.x,player.y)'),true);
}
walk(16,305);r('move(-1,0,16)');assert.equal(r('area'),'schoolApproach');assert.equal(r('player.x'),392);assert.equal(r('player.y'),326);
cache.set('sundance-v10-location',JSON.stringify({area:'landmarks',x:100,y:100,facing:'d'}));assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'landmarks');assert.equal(r('player.x'),115);assert.equal(r('valid(player.x,player.y)'),true);
r("enter('landmarks',228,133);saveLocation()");p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('player.x'),228);assert.equal(r('player.y'),133);
console.log('PASS actual new fire fork, Handle Tow and East Village walking, bridges/river, all three doors/counter and returns, old save migration/new location persistence.');
// New east-side pullout: from the wooden store deck, walk to the shuttle,
// then back to the bridge, and prove the east road edge is not a hidden portal.
r("enter('landmarks',327,193);close()");
walk(466,292);assert.equal(r('nearest()?.type'),'shuttle');assert.equal(r('valid(player.x,player.y)'),true);
r("move(1,0,35)");assert.equal(r('area'),'landmarks');assert.equal(r('valid(player.x,player.y)'),true);
walk(250,310);assert.equal(r('valid(player.x,player.y)'),true);
walk(327,193);assert.equal(r('valid(player.x,player.y)'),true);
r("hasBrochure=false;boardOptions()");assert.ok(r("responses.some(x=>x.label===dialogueText('boardOptions.reply.3'))"));
r("hasBrochure=true;boardOptions()");assert.equal(r('screen'),'map');r('mapBack()');assert.equal(r('screen'),'world');
console.log('PASS East Village shuttle reachable from store and bridge, east road edge safe, owned map brochure option hidden.');
