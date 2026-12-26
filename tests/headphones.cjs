const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['rentals','gear-catalog','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// Headphones: sold on the General Store shelf at any time, and dropped under the lifts once Blake has the iPod.
{
 const p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;foundItems={};sold={};enter('giftInterior',123,72)");
 assert.equal(r('ownsIpod()'),false);r('openGiftBrowse("rear-gifts");cursor=browseList().findIndex(i=>i.id==="found-headphones")');
 assert.ok(r('cursor')>=0,'on the shelf without the iPod');assert.equal(r('counterPrice(browseList()[cursor])'),'8 coins');
 failProgress=true;assert.equal(r('purchase(headphonesStoreItem,null)'),false);failProgress=false;assert.equal(r('coins'),20);assert.equal(r('ownsHeadphones()'),false);
 r('openGiftBrowse("rear-gifts")');assert.equal(r('purchase(headphonesStoreItem,null)'),true);
 assert.equal(r('coins'),12);assert.equal(r('ownsHeadphones()'),true);assert.ok(!r("food['found-headphones']"),'not filed as food');
 assert.equal(r("inventory().filter(i=>i.id==='found-headphones').length"),1);
 r('openGiftBrowse("rear-gifts")');assert.equal(r('purchase(headphonesStoreItem,null)'),false,'one pair only');assert.match(r('counterPrice(headphonesStoreItem)'),/Owned/);
 const q=boot();assert.equal(q.run('ownsHeadphones()'),true,'kept after reload');
}
// Every route that passes under a lift can deliver them, by the fourth ride at the latest, and the pickup is saved.
{
 const p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready')");
 const routes=JSON.parse(r("JSON.stringify(Object.keys(SUNDANCE_TRAIL_ROUTES_V35).filter(k=>SUNDANCE_TRAIL_ROUTES_V35[k].segments.some(s=>underLiftFindSegments.has(s.id))))"));assert.ok(routes.length>10);
 for(const k of routes){
  r(`foundItems={'found-ipod-classic':true};sold={};headphoneTries=0;lastLostFindId=null`);
  let ride=0,plan;do{ride++;plan=JSON.parse(r(`JSON.stringify(planLostFind(SUNDANCE_TRAIL_ROUTES_V35['${k}'],()=>.9))`));if(plan.itemId!=='found-headphones')r(`headphoneTries++;lastLostFindId='${plan.itemId}'`)}while(plan.itemId!=='found-headphones'&&ride<9);
  assert.ok(ride<=4,k+' took '+ride);
  r(`var dd={route:SUNDANCE_TRAIL_ROUTES_V35['${k}'],lostFind:planLostFind(SUNDANCE_TRAIL_ROUTES_V35['${k}'],()=>.9),started:true}`);
  assert.equal(r("collectLostFind(dd,{itemId:'found-headphones',segmentId:dd.lostFind.segmentIds[0]})"),true,k);assert.equal(r('ownsHeadphones()'),true);
  assert.notEqual(r(`planLostFind(SUNDANCE_TRAIL_ROUTES_V35['${k}'],()=>.9).itemId`),'found-headphones','no second pair');
 }
 console.log('PASS headphones: General Store sale and rollback, under-lift drops on '+routes.length+' routes');
}
