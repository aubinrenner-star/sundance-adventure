const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}

run("gotReady=true;saveFlag('sundance-v10-ready');equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.blackpants=true;equipped.jacket=true;saveGear();enter('jakesLower',200,184);close()");
function approach(type){
 const res=run(`(()=>{let orig={...player},start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;for(let i=0;i<q.length;i++){let [x,y]=q[i];if(entities.some(e=>e.type===${JSON.stringify(type)}&&Math.hypot(x-e.x,y-e.y)<30)){player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;if(nearest()?.type===${JSON.stringify(type)}){end=[x,y,f];break}}if(end)break}for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}Object.assign(player,orig);if(!end)return null;let cur=end.slice(0,2),path=[];while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();for(const [x,y] of path){let dx=x-player.x,dy=y-player.y;move(dx,dy,Math.hypot(dx,dy)/(isMountainHub()&&hasBoard()&&hasBindings()&&!hasSkis()?.63:1))}player.facing=end[2];return {near:nearest()?.type,path:path.length,valid:valid(player.x,player.y)};})()`);assert.ok(res,type+' reachable');assert.equal(res.near,type);assert.ok(res.valid);return res.path;
}

// Enter the actual room. A selects the nearest actor or the gear-inspection fallback.
run("enter('smoInterior',104,186);close();coins=17");
const probes=[
 ['Boots', [52,77,'u'], /rental boots|finding two/],
 ['Adult skis', [77,106,'l'], /skis to choose|lined them/],
 ['Snowboards',[137,108,'r'], /boards have|fresh coat/],
 ['Kids skis',[50,154,'l'], /Little skis|Ollie and RJ/],
];
for(const [label,[x,y,f],match] of probes){
 const pathLength=run(`(()=>{enter('smoInterior',104,186);close();const target=[${x},${y}],start=[player.x,player.y],q=[start],seen=new Map([[start.join(','),null]]);let end;
 for(let i=0;i<q.length;i++){const [a,b]=q[i];if(a===target[0]&&b===target[1]){end=[a,b];break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[a+dx,b+dy],k=n.join(',');if(!seen.has(k)&&valid(...n)){seen.set(k,[a,b]);q.push(n)}}}
 if(!end)return -1;const path=[];let cur=end;while(seen.get(cur.join(','))){path.push(cur);cur=seen.get(cur.join(','))}path.reverse();
 for(const [a,b] of path){move(a-player.x,b-player.y,Math.hypot(a-player.x,b-player.y));if(area!=='smoInterior'||screen!=='world')return -1}if(Math.hypot(target[0]-player.x,target[1]-player.y)>.02)return -1;player.facing=${JSON.stringify(f)};return path.length})()`);
 assert.ok(pathLength>0,label+' reachable by normal movement');
 assert.equal(run('valid(player.x,player.y)'),true,label+' accessible');
 assert.ok(!run('nearest()'),label+' no competing actor');
 run('select()');assert.equal(run('screen'),'dialog',label+' inspection speaks');
 assert.match(run('dialogue.join(" ")'),match,label);assert.match(run('dialogue[0]'),/^Blake:/);assert.equal(run('coins'),17);
 const first=run('dialogue[0]');run('close();select()');assert.notEqual(run('dialogue[0]'),first,label+' alternates lines');assert.equal(run('coins'),17);
 console.log('PASS',label,pathLength+' collision-safe steps, original A button dialogue and alternate line');
}
run("close();player.x=104;player.y=136;player.facing='u';select()");assert.equal(run('screen'),'world','empty floor is not interactive');
for(const page of ['new-game.html','sprite-repair-v14.html','finale-preview.html']){const h=fs.readFileSync('dist/'+page,'utf8');assert.match(h,/id:'smoBootRack',rect:/);assert.match(h,/id:'smoShortSkis',rect:/)}
console.log('PASS no phantom interaction, no currency changes, mirrored game pages');
