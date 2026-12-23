const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}


let p=boot(),r=p.run;
const selectRed=()=>r("enter('redsBase',hubPoint('redsBase').x,hubPoint('redsBase').y);mountainLiftTalk('reds');select()");
const tick=(ms)=>{now+=ms;r('tick('+now+')')};
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';equipped.board=true;equipped.bindings=true;saveGear();saveProgress()");
for(const companion of ['none','kelsie','brett']){
 r("kelsieOuting="+(companion==='kelsie'?1:0)+";brettQuest.phase='"+(companion==='brett'?'celebrate':'complete')+"';brettQuest.venue='creekside';saveProgress()");
 selectRed();assert.equal(r('chairPhase'),'reds-up');assert.equal(r('chairCompanion?.id||"none"'),companion);
 tick(10000);assert.equal(r('chairPhase'),'reds-arrival');assert.equal(r('screen'),'world');assert.equal(r('isLiftChoice()'),false);assert.equal(r('chairCompanion?.id||"none"'),companion);
 r('select();select()');assert.equal(r('area'),'chair');tick(500);r('saveLocation()');
 let saved=JSON.parse(cache.get('sundance-v10-location'));assert.equal(saved.chairPhase,'reds-arrival');assert.equal(saved.chairElapsed,500);
 p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('chairPhase'),'reds-arrival');assert.equal(r('chairCompanion?.id||"none"'),companion);assert.equal(r('screen'),'world');
 r('openMenu()');tick(600);assert.equal(r('area'),'chair');r('close()');tick(16);assert.equal(r('area'),'redsSummit');
 assert.equal(r('chairCompanion'),null);assert.equal(r('valid(player.x,player.y)'),true);
 if(companion==='kelsie'){assert.equal(r('kelsieOuting'),2);assert.equal(r("kelsieFollowerEntities(entities).filter(e=>e.type==='kelsie-follower').length"),1)}
 if(companion==='brett'){assert.equal(r('brettIsFollowing()'),true);assert.equal(r("brettWorldEntities(entities).filter(e=>e.type==='brett').length"),1)}
 assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'redsSummit');tick(2000);assert.equal(r('area'),'redsSummit');
}
r("enter('chair',80,90);chairPhase='continue';chairStarted=performance.now();finishChair()");assert.equal(r('screen'),'choice');assert.equal(r('responses.length'),2);assert.equal(r('chairPhase'),'summit');
r("enter('chair',80,90);chairPhase='jakes-up';chairStarted=performance.now();finishChair()");assert.equal(r('screen'),'choice');assert.equal(r('responses[0].label'),'Get off here');
console.log('PASS Red automatic terminal dwell, A ignored, save/reload/dwell preserved, menu resume, safe arrival, no duplicate Kelsie/Brett; Ray and Jake choices unchanged');
