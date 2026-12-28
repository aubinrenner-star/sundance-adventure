const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},ctxCanvas=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);on?classes.add(k):classes.delete(k)}},dataset:{},children:[],append:noop,appendChild:noop,remove:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,querySelector:()=>elem(),querySelectorAll:()=>[],getContext:()=>ctxCanvas,focus:noop,click:noop,innerHTML:'',textContent:'',value:''}}
function boot(cache,fail=()=>false){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},addEventListener:noop,document:doc,localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail(k,String(v),'set'))throw Error('quota');cache.set(k,String(v))},removeItem:k=>{if(fail(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console,setTimeout:noop,clearTimeout:noop,setInterval:noop});vm.runInContext(source,c);return s=>vm.runInContext(s,c)}
const flags=()=>[['sundance-v10-ready','yes'],['sundance-v10-pass','yes']];
const auto=(coins,updated)=>JSON.stringify({data:{'sundance-v10-ready':'yes','sundance-v10-pass':'yes','sundance-v10-progress':JSON.stringify({coins,kidGift:true})},coins,updated});

// Unreadable progress restores the newest readable autosave, keeps the damaged copy and both autosaves.
for(const bad of ['{"coins":13','','null','[]']){
 const cache=new Map([...flags(),['sundance-v10-progress',bad],['sundance-autosave-v1',auto(88,2000)],['sundance-autosave-prev-v1',auto(77,1000)]]),r=boot(cache);
 assert.equal(r('coins'),88,'newest autosave restored from '+JSON.stringify(bad));assert.equal(r('kidGift'),true);
 const recovery=[...cache.keys()].find(k=>k.startsWith('sundance-recovery-v1-'));assert.ok(recovery,'damaged copy kept');assert.equal(JSON.parse(cache.get(recovery)).data['sundance-v10-progress'],bad);assert.equal(cache.get('sundance-autosave-v1'),auto(88,2000));assert.equal(cache.get('sundance-autosave-prev-v1'),auto(77,1000));
}
// The newest autosave is itself damaged: the previous one is used.
let r=boot(new Map([...flags(),['sundance-v10-progress','{'],['sundance-autosave-v1','{'],['sundance-autosave-prev-v1',auto(77,1000)]]));assert.equal(r('coins'),77);
// No autosave at all still boots, but the damaged original is archived before any save.
const noAuto=new Map([...flags(),['sundance-v10-progress','{']]);r=boot(noAuto);assert.equal(r('coins'),0);assert.equal(JSON.parse(noAuto.get([...noAuto.keys()].find(k=>k.startsWith('sundance-recovery-v1-')))).data['sundance-v10-progress'],'{');

// Recovery must not modify active saves or either autosave if storage refuses the archive,
// its index, or an active replacement. A refusal after non-progress writes is rolled back.
for(const blocked of ['archive','index','progress','location']){
 const bad='{"coins":',before=new Map([...flags(),['sundance-v10-progress',bad],['sundance-v10-location',JSON.stringify({area:'rentals',x:42,y:80})],['sundance-v10-equipment','{"jacket":true}'],['sundance-autosave-v1',auto(88,2000)],['sundance-autosave-prev-v1',auto(77,1000)]]);
 const cache=new Map(before),key=blocked==='location'?'sundance-v10-location':'sundance-v10-progress';let once=false;
 r=boot(cache,(k,v,kind)=>{if(blocked==='archive')return k.startsWith('sundance-recovery-v1-');if(blocked==='index')return k==='sundance-recovery-index-v1';if(!once&&k===key&&(blocked==='location'?kind==='remove':v!==bad)){once=true;return true}return false});
 assert.equal(r('saveWritesPaused'),true,blocked);assert.equal(r('canAutosave()'),false);assert.equal(r('saveProgress()'),false);assert.equal(r('writeAutosave()'),false);
 for(const [k,v] of before)assert.equal(cache.get(k),v,blocked+' retained '+k);
 if(blocked==='progress'||blocked==='location'){const recovery=[...cache.keys()].find(k=>k.startsWith('sundance-recovery-v1-'));assert.equal(JSON.parse(cache.get(recovery)).data['sundance-v10-progress'],bad)}
}
// A persistent quota failure during rollback leaves the unreadable progress marker in place
// for the next recovery attempt and preserves the original bytes in the verified archive.
{
 const bad='{',cache=new Map([...flags(),['sundance-v10-progress',bad],['sundance-v10-equipment','{"jacket":true}'],['sundance-autosave-v1',auto(88,2000)],['sundance-autosave-prev-v1',auto(77,1000)]]);
 let attempted=false;r=boot(cache,(k,v,kind)=>{if(k==='sundance-v10-progress'&&v!==bad){attempted=true;return true}return attempted&&kind==='set'&&k==='sundance-v10-equipment'});
 assert.equal(r('saveWritesPaused'),true);assert.equal(cache.get('sundance-v10-progress'),bad);assert.equal(cache.get('sundance-autosave-v1'),auto(88,2000));
 const recovery=[...cache.keys()].find(k=>k.startsWith('sundance-recovery-v1-'));assert.equal(JSON.parse(cache.get(recovery)).data['sundance-v10-equipment'],'{"jacket":true}');
}

// One wrong-typed container costs only itself.
for(const key of ['downhillProgress','purchased','food','foundItems','lessonProgress','miniPay'])for(const value of ['x',-3,true,[],null]){
 r=boot(new Map([...flags(),['sundance-v10-progress',JSON.stringify({coins:41,kidGift:true,[key]:value})]]));
 assert.equal(r('coins'),41,key+'='+JSON.stringify(value));assert.equal(r('kidGift'),true);assert.equal(r('typeof '+key),'object');assert.equal(r('downhillProgress.slots.length'),4);
}
r=boot(new Map([...flags(),['sundance-v10-progress',JSON.stringify({coins:5,downhillProgress:{version:3,learned:{},landings:'x'}})]]));assert.equal(r('coins'),5);

// A saved position inside a wall steps to open ground; a good position is left alone.
for(const [area,x,y] of [['cafe',16,30],['rentals',16,30],['ticketApproach',68,58],['cafe',1e100,-1e100]]){
 const cache=new Map([...flags(),['sundance-v10-location',JSON.stringify({area,x,y,facing:'d'})]]);r=boot(cache);r('gotReady=true');
 assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),area);
 assert.equal(r('valid(player.x,player.y)'),true,area+' center is valid');assert.equal(r('[[3,0],[-3,0],[0,3],[0,-3]].some(([a,b])=>valid(player.x+a,player.y+b))'),true,area+' can move');
 const stored=JSON.parse(cache.get('sundance-v10-location'));assert.equal(stored.x,r('player.x'));assert.equal(stored.y,r('player.y'));
}
// The old parking lot is 400px tall; V5 intentionally migrates old saves.
const parkingLegacy=new Map([...flags(),['sundance-v10-location',JSON.stringify({area:'ticketApproach',x:64,y:350,facing:'d'})]]);
r=boot(parkingLegacy);r('gotReady=true;restoreLocation()');
assert.equal(r('area'),'ticketApproach');assert.equal(r('player.x+"," +player.y'),'234,160');assert.ok(r('valid(player.x,player.y)'));
assert.equal(JSON.parse(parkingLegacy.get('sundance-v10-location')).parkingLayoutVersion,5);
const current=new Map([...flags(),['sundance-v10-location',JSON.stringify({area:'ticketApproach',x:200,y:160,facing:'d',parkingLayoutVersion:5})]]);
r=boot(current);r('gotReady=true;restoreLocation()');
assert.equal(r('player.x+"," +player.y'),'200,160','a good current parking location must not teleport to the migration spawn');
console.log('PASS save recovery: autosave restore, exact archived bytes, quota/rollback faults, wrong-typed fields, saved position inside/outside walls');
