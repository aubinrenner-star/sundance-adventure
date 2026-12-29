const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','ski-tricks'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}




function approach(r){r("close();enter('schoolApproach',300,174);player.facing='u'");assert.equal(r("nearest()?.type"),'dani');r("select()");assert.ok(r("responses.some(q=>q.label==='Yeah, teach me!')"))}
function lesson(r,move='Ollie'){approach(r);r("responses.find(q=>q.label==='Yeah, teach me!').action()");assert.ok(r("responses.some(q=>q.label.startsWith("+JSON.stringify(move)+"))"));r("responses.find(q=>q.label.startsWith("+JSON.stringify(move)+")).action()")}
function setup(r){r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';k2Noticed=true;equipped.jacket=true;equipped.blackpants=true;equipped.board=true;equipped.boots=true;equipped.bindings=true;saveGear();saveProgress()")}
function read(r){for(let i=0;i<12&&r("screen==='dialog'");i++)r('select()')}
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();const p=boot(host),r=p.run;setup(r);
 // Ineligible gear uses existing denial instead of consuming a lesson.
 r("equipped.boots=false");lesson(r);assert.match(r("dialogue.join(' ')"),/Bring your snowboard and bindings/);assert.equal(r("!!foundItems.daniCarveLesson"),false);assert.equal(r("downhillSession"),null);
 r("equipped.boots=true");lesson(r);assert.match(r("dialogue.join(' ')"),/left and right.*carve.*Hold B.*faster/);assert.equal(r("downhillSession"),null);
 r("back()");assert.equal(r("!!foundItems.daniCarveLesson"),false,'back before reading does not consume tutorial');
 lesson(r);read(r);assert.equal(r("downhillSession?.clinic"),'ollie');assert.equal(r("foundItems.daniCarveLesson"),true);assert.equal(r("clinicLandings.ollie||0"),0);assert.equal(r("downhillProgress.learned.includes('ollie')"),false);
 r("leaveDownhill();close()");lesson(r,'Tail Press');assert.equal(r("downhillSession?.clinic"),'tailpress','subsequent clinic skips new tutorial');
 r("leaveDownhill();close();saveProgress()");const reload=boot().run;assert.equal(reload("foundItems.daniCarveLesson"),true);lesson(reload,'Frontside 180');assert.equal(reload("downhillSession?.clinic"),'front180');
 // Legacy clinic progress without the new flag counts as experienced.
 cache.clear();const legacy=boot(host).run;setup(legacy);legacy("clinicLandings.ollie=1;saveProgress()");const migrated=boot().run;lesson(migrated,'Tail Press');assert.equal(migrated("downhillSession?.clinic"),'tailpress');assert.equal(migrated("!!foundItems.daniCarveLesson"),false);
}
console.log('PASS Dani first clinic guidance through actual world A-button NPC menus, gear denial, cancel, first launch, subsequent clinics, reload and legacy clinic progress on all three hosts.');
