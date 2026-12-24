const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// The Ski Patrol clothing fine must never pay off a debt (Kelly's loaner charge can leave coins below zero).
const bare="for(const it of allGear)if(it.slot==='Jacket'||it.slot==='Pants')equipped[it.id]=false";
for(const [start,end] of [[-12,-12],[0,0],[3,0],[20,15]]){
 cache.clear();const p=boot(),r=p.run;r("gotReady=true;enter('rentals',100,120);coins="+start+";"+bare);
 r('escortForOutfit()');assert.equal(r('coins'),end,'fine with '+start+' coins');
 assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,end,'saved coins');
}
// Selling, buying back and trading may never raise net worth.
cache.clear();const p=boot(),r=p.run;r("gotReady=true;enter('rentals',100,120);pantsOwned=skisOwned=true;coins=200;loanerOwed=0;for(const f of lostFindCatalog)foundItems[f.id]=2;foundItems.pole=true;foundItems.mitten=true");
const worth="(coins-loanerOwed+inventory().reduce((a,it)=>a+(sellOffer(it)||0)*(lostFindById[it.id]?lostFindCount(it.id):1),0))";
let seed=7;const rnd=n=>(seed=(seed*48271)%2147483647)%n;
for(let i=0;i<600;i++){r("enter('rentals',100,120);browseMode='buy'");const before=r(worth),k=rnd(3),lists=r('[browseList().length,sellList().length]');
 if(k===0)r('purchase(browseList()['+rnd(lists[0])+'],null)');else if(lists[1]&&k===1)r('commitSell(sellList()['+rnd(lists[1])+'])');
 else if(lists[1]){const a=rnd(lists[0]),b=rnd(lists[1]);r("{const it=browseList()["+a+"],t=sellList()["+b+"];if(it.kind==='gear'||it.buyback||it.id==='bundle')purchase(it,t)}")}
 assert.ok(r(worth)<=before,'step '+i+' raised net worth');r('clear()')}
console.log('PASS patrol fine keeps debt; 600 buy/sell/trade steps never raise net worth.');
