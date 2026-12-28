const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false,failEquipment=false,failFlags=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if((failProgress&&k==='sundance-v10-progress')||(failEquipment&&k==='sundance-v10-equipment')||(failFlags&&['sundance-v10-pass','sundance-v10-ready','sundance-v10-trail-brochure','sundance-v10-pants-learned'].includes(k)))throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;const names=['Marmot Gulch','Roundup','Stampede','Lower Stampede','Ray’s Run'];
r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;saveProgress();enter('schoolApproach',344,105)");
function start(){r('close();startBootHillChase()');return {frame:frames.at(-1),session:r('chaseSession.session')}}
function msg(q,m,origin){p.msg('handleChaseMessage',q.frame,{session:q.session,...m},origin)}
function escape(q,counts){
 let total=0;for(let i=0;i<4;i++){total+=counts[i];const m={type:'sundance-chase-stage',cleared:i+1,name:names[i],mazeCoins:counts[i],totalMazeCoins:total};msg(q,m);assert.equal(r('chaseSession.stage'),i+2);msg(q,m);assert.equal(r('chaseSession.stage'),i+2)}
 const m={type:'sundance-chase-complete',outcome:'escaped',stage:5,mazeCoins:counts[4],totalMazeCoins:total+counts[4]};
 msg(q,{...m,totalMazeCoins:-1});assert.equal(r('chaseSession.stage'),5);msg(q,{...m,session:'wrong'});assert.equal(r('chaseSession.stage'),5);msg(q,m);assert.equal(r('chaseSession'),null);msg(q,m);
}
for(const [counts,expected] of [[[1,2,2,3,1],0],[[2,2,2,2,2],1],[[5,5,5,4,1],2],[[8,7,7,7,1],3],[[25,20,15,10,10],3]]){
 r('miniPay={}');const q=start(),before=r('coins'),sun=r('sunTotal()');msg(q,{type:'sundance-chase-complete',outcome:'escaped',stage:1,mazeCoins:100,totalMazeCoins:100});assert.equal(r('coins'),before);assert.equal(r('chaseSession.stage'),1);
 msg(q,{type:'sundance-chase-stage',cleared:1,name:names[0],mazeCoins:9999,totalMazeCoins:9999});assert.equal(r('chaseSession.stage'),1);
 msg(q,{type:'sundance-chase-stage',cleared:1,name:names[0],mazeCoins:3,totalMazeCoins:3},'https://evil.test');assert.equal(r('chaseSession.stage'),1);
 escape(q,counts);assert.equal(r('coins'),before+expected);assert.equal(r('sunTotal()'),sun);p=boot();r=p.run;assert.equal(r('coins'),before+expected);assert.equal(r('area'),'schoolApproach');
}
let q=start(),before=r('coins');msg(q,{type:'sundance-chase-stage',cleared:1,name:names[0],mazeCoins:15,totalMazeCoins:15});msg(q,{type:'sundance-chase-complete',outcome:'caught',stage:2,mazeCoins:99,totalMazeCoins:114});assert.equal(r('coins'),before);
q=start();before=r('coins');r('pauseChase();cursor=1;select()');assert.equal(r('coins'),before);assert.equal(r('chaseSession'),null);
const stale=q; r('miniPay={}');q=start();before=r('coins');msg(stale,{type:'sundance-chase-stage',cleared:1,name:names[0],mazeCoins:5,totalMazeCoins:5});assert.equal(r('chaseSession.stage'),1);failProgress=true;escape(q,[10,10,10,10,10]);assert.equal(r('coins'),before);failProgress=false;
p=boot();r=p.run;assert.equal(r('coins'),before);
console.log('PASS full chase 0/1/2/3 coin thresholds, cap, wrong origin/session/stage/count, stale/duplicate results, caught and quit keep coins, failed-save rollback and reload');
