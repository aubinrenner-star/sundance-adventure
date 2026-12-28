const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const origin='https://game.local',noop=()=>{},cx=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const hostScripts=['tom-quest','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','kasey-quest','baby-park'];
function fixture(host){
 const cache=new Map(),frames=[],toChild=[];let failKey=null;
 function elem(tag){const classes=new Set();let e={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>on===undefined?(classes.has(k)?classes.delete(k):classes.add(k)):on?classes.add(k):classes.delete(k)},getContext:()=>cx,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){e.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);toChild.push({f:e,m})}};e.remove=()=>e.removed=true;frames.push(e)}return e}
 const boot=(file=host)=>{const nodes=new Map(),doc={querySelector:k=>nodes.get(k)||nodes.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failKey===k)throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/'+file},console});
 const source=hostScripts.map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+file,'utf8').split('<script>').at(-1).split('</script>')[0];
 vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(frame,m)=>{c.evt={source:frame.contentWindow,origin,data:m};vm.runInContext('handleDownhillMessage(evt)',c)}}};
 let h=boot(),r=h.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');equipped.jacket=equipped.blackpants=equipped.board=equipped.boots=equipped.bindings=true;coins=12;saveGear();saveProgress();enter('midway',224,96);close()");
 // Exercise the real world invitation, host launch and embedded child handshake.
 function launch(trail='stampede',at='midway',initial=true){
 const begin=toChild.length;
 r(`enter('${at}',180,100);close();mountainTrail({route:'${trail}'});responses.find(q=>q.label==='Start downhill').action()`);
 assert.ok(r('downhillSession'));const f=frames.at(-1);
 const nodes=new Map(),el=id=>nodes.get(id)||nodes.set(id,elem()).get(id),posts=[],listeners={};
 const listen=(k,fn)=>{const prev=listeners[k];listeners[k]=prev?e=>{prev(e);fn(e)}:fn};
 const parent={postMessage:(m,o)=>{assert.equal(o,origin);posts.push(m)}};
 const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake:noop},Image:class{},parent,window:{},location:{origin},addEventListener:listen,requestAnimationFrame:noop,performance:{now:()=>1000},console});
 vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);let childAt=0,parentAt=begin;
 const pump=()=>{for(let pass=0;pass<10;pass++){while(childAt<posts.length)h.msg(f,posts[childAt++]);while(parentAt<toChild.length){const {f:target,m}=toChild[parentAt++];if(target===f)listeners.message({source:parent,origin,data:m})}}};
 pump();const cr=q=>vm.runInContext(q,c),tap=k=>{r(`setHeld('test','${k}');release('test')`);pump()};
 assert.equal(cr('mode'),initial?'skip-offer':'set');
 return {f,cr,tap,pump,posts,el}
 }
 return {get r(){return r},cache,launch,fail:k=>failKey=k,reload:()=>{h=boot(host==='new-game.html'?'index.html':host);r=h.run},send:(f,m)=>h.msg(f,m)}
}
for(const name of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 const t=fixture(name);let r=t.r, d=t.launch();
 assert.match(d.el('ui').innerHTML,/Skip for 2 coins/);assert.match(d.el('ui').innerHTML,/Keep riding/);assert.match(d.el('ui').innerHTML,/B Dismiss/);
 assert.equal(d.cr('skipSelection'),0);assert.equal(d.cr('run'),null);
 d.tap('b');assert.equal(d.cr('mode'),'set');assert.equal(r('canSkipRun(downhillSession)'),false);assert.equal(r('coins'),12);
 d.tap('a');assert.equal(d.cr('mode'),'ride');assert.equal(r('downhillSession.started'),true);r('toggleDownhillPause()');assert.equal(r("responses.some(q=>q.label==='Skip to Bottom')"),false);r('leaveDownhill()');
 d=t.launch('navajo','raySummit');d.tap('a');assert.equal(d.cr('mode'),'set');assert.equal(r('coins'),12);r('leaveDownhill()');
 d=t.launch('bear-claw','redsSummit');d.tap('d');assert.equal(d.cr('skipSelection'),1);assert.equal(r('coins'),12);
 t.fail('sundance-v10-location');d.tap('a');t.fail(null);
 assert.equal(r('coins'),12);assert.equal(d.cr('mode'),'skip-offer');assert.match(d.el('ui').innerHTML,/Could not save/);
 t.fail('sundance-v10-progress');d.tap('a');t.fail(null);
 assert.equal(r('coins'),12);assert.equal(d.cr('mode'),'skip-offer');assert.match(d.el('ui').innerHTML,/Could not save/);
 d.tap('a');assert.equal(r('coins'),10);assert.equal(r('downhillSession'),null);assert.ok(d.f.removed);
 assert.equal(d.posts.filter(m=>m.type==='sundance-run-start').length,0);
 assert.equal(d.posts.filter(m=>m.type==='sundance-run-complete').length,0);
 const destination=r('area');t.reload();r=t.r;assert.equal(r('coins'),10);assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),destination);
 r('coins=1');d=t.launch();assert.match(d.el('ui').innerHTML,/You need 2 coins/);d.tap('d');d.tap('a');assert.equal(r('coins'),1);assert.equal(d.cr('mode'),'skip-offer');assert.equal(d.posts.filter(m=>m.type==='sundance-run-skip-request').length,0);d.tap('b');assert.equal(d.cr('mode'),'set');r('leaveDownhill()');
 r("coins=12;kaseyQuest={...kaseyQuest,stage:1,kids:'escort'}");d=t.launch('stampede','midway',false);assert.equal(r('canSkipRun(downhillSession)'),false);r('leaveDownhill()');
 r("kaseyQuest={...kaseyQuest,stage:1,kids:'found'}");d=t.launch('grizzly-bowl','raySummit',false);assert.equal(r('canSkipRun(downhillSession)'),false);r('leaveDownhill()');
 r("kaseyQuest={...kaseyQuest,stage:1,kids:'done'}");d=t.launch('grizzly-bowl','raySummit',true);d.tap('b');r('leaveDownhill()');
 console.log('PASS',name,'actual host-child initial modal, A keep/B dismiss, normal start, failed location/progress persistence, fee, arrival reload, insufficient funds');
}
