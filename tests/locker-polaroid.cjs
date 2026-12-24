const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const lockerFx=[],lockerScenes=[];const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({SundanceAudio:{effect:id=>{lockerFx.push(id);return true},scene:id=>{lockerScenes.push(id);return true}},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
function fresh(){cache.clear();let p=boot();p.run("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');enter('lockerYurt',118,62);close();saveProgress()");return p}

let p=fresh(),r=p.run;
r("enter('lockerYurt',118,62);close()");
assert.equal(r('nearest()?.type'),'locker');
const toCombo=()=>{r('select()');assert.equal(r('screen'),'dialog');assert.match(r('dialogue.join()'),/here’s my locker/);r("while(screen==='dialog'){if(dialogueMore())nextDialoguePage();else select()}");assert.equal(r('screen'),'combo')};
const open=()=>{r('lockerUI.digits=[1,4,2,3];select()');r("while(screen==='dialog'){if(dialogueMore())nextDialoguePage();else select()}");assert.equal(r('screen'),'locker')};
const count=id=>r("inventory().filter(x=>x.id=== '"+id+"').length");
toCombo();
// D-pad turns dials; wrong codes never open and the third miss gives Blake the answer
r("change('u');change('r');change('d')");assert.equal(r('lockerUI.digits.join("")'),'1900');
for(let i=0;i<3;i++)r('select()');assert.equal(r('screen'),'combo');assert.match(r('lockerUI.msg'),/one, four, two, three/);assert.equal(r('pantsOwned'),false);
r('back()');assert.equal(r('screen'),'world');toCombo();
failProgress=true;r('lockerUI.digits=[1,4,2,3];select()');assert.equal(r('screen'),'combo');assert.equal(r('lockerUnlocked'),false);failProgress=false;
open();assert.equal(r('pantsOwned||skisOwned'),false,'nothing is taken until chosen');
assert.equal(r('lockerThingIds().join()'),'photo,pants,wallet,skis,shut');
// inspect the photo and leave it
r('select()');assert.match(r('lockerUI.msg'),/My darling, my love, my beautiful/);
r('select()');assert.equal(r('lockerUI.zoom'),true,'Look closer');assert.match(r('lockerViewHTML()'),/locker-zoom/);assert.equal(r('lockerChoices(lockerUI).join()'),'take,leave');r('back()');assert.equal(r('lockerUI.zoom'),false);
r("select();change('r');select()");assert.equal(r('lockerUI.zoom'),false,'left from the close view');assert.equal(count('aubin-polaroid'),0);
// failed save keeps the item in the locker
r("select();select()");failProgress=true;r('select()');failProgress=false;assert.equal(count('aubin-polaroid'),0);assert.equal(r('LOCKER_THINGS.photo.here()'),true);r('select()');assert.equal(count('aubin-polaroid'),1);
r("lockerUI.sel='pants';select();select()");assert.equal(r('equipped.pants'),true,'Put them on');
r("lockerUI.sel='wallet';select();select()");assert.equal(count('blake-wallet-id'),1);
r("lockerUI.sel='skis';select();change('r');select()");assert.equal(r('skisOwned'),false);
assert.equal(r('lockerThingIds().join()'),'skis,shut');r('back()');
p=boot();r=p.run;r('restoreLocation();close()');assert.equal(r('lockerUnlocked'),true);r('lockerMenu()');assert.equal(r('screen'),'locker','code is only needed once');assert.equal(r('skisOwned'),false);assert.equal(r('pantsOwned'),true);
assert.equal(r("categoryOf(inventory().find(x=>x.id==='aubin-polaroid'))"),'Key Items');assert.equal(r("sellList().some(x=>x.id==='aubin-polaroid'||x.id==='blake-wallet-id')"),false);
assert.match(r("itemIcon('aubin-polaroid',true)"),/aubin-polaroid\.png/);
for(const f of ['locker-inside','pants-folded','photo-taped','skis-boots','tape','wallet-shelf'])assert.ok(fs.existsSync('dist/assets/locker/'+f+'.png'));
console.log('PASS Blake’s locker: combination lock, inside view, take or leave each item, save rollback and reload.');

p=fresh();r=p.run;r("lockerMenu();while(screen==='dialog'){revealUntil=0;select()};updateWorldAudio()");assert.equal(lockerScenes.at(-1),'locker-search');
r("change('u');select();lockerUI.digits=[1,4,2,3];select();while(screen==='dialog'){revealUntil=0;select()};updateWorldAudio()");assert.equal(r('screen'),'locker');assert.equal(lockerScenes.at(-1),'locker-search');
r("select();select();updateWorldAudio()");assert.equal(lockerScenes.at(-1),'locker-polaroid');r('back();updateWorldAudio()');assert.equal(lockerScenes.at(-1),'locker-search');r('back();back();updateWorldAudio()');assert.notEqual(lockerScenes.at(-1),'locker-search');
for(const id of ['locker-dial','locker-stuck','locker-unlock','locker-open','locker-paper','locker-close'])assert.ok(lockerFx.includes(id),id);
console.log('PASS actual locker UI events select search/Polaroid music, wrong code and correct effects, B returns to area');
