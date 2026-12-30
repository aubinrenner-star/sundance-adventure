const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let wallNow=1700000000000; class Clock extends Date{static now(){return wallNow}};
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({Date:Clock,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();coins=10;saveProgress();enter('landmarks',152,186);foundItems.owlIdShown=true;move(0,-1,22)");assert.equal(r('area'),'owlInterior');assert.equal(r('player.x'),128);assert.equal(r('player.y'),178);assert.equal(r('valid(player.x,player.y)'),true);
assert.equal(r('valid(172,62)'),false,'bar blocked');assert.equal(r('valid(208,130)'),false,'stage blocked');assert.equal(r('valid(72,113)'),false,'table blocked');assert.equal(r('valid(80,177)'),false,'wall blocked');assert.equal(r('valid(150,128)'),true,'Brett meetup aisle valid');
function walk(x,y){const path=r(`(()=>{let start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.hypot(x-${x},y-${y})<=1){end=[x,y];break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}if(!end)return null;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}return out.reverse()})()`);assert.ok(path,'walkable '+x+','+y);for(const [a,b] of path)r('move('+a+'-player.x,'+b+'-player.y,Math.hypot('+a+'-player.x,'+b+'-player.y))')}
walk(150,128);walk(172,96);assert.equal(r('nearest().type'),'owlStaff');r('select();select();renderOverlay()');assert.match(r('overlay.innerHTML'),/OWL BAR MENU/);assert.deepEqual(JSON.parse(r('JSON.stringify(browseList().map(i=>[i.id,i.price]))')),[['beer',5],['owl_red',6],['owl_tequila_sunrise',7],['owl_gin_tonic',7],['owl_tom_collins',7],['rob_whiskey',12]]);
// Use public menus: inspect, cancel, and buy/drink in a single transaction.
r('select();select();back()');assert.equal(r('coins'),10);assert.equal(r('food.beer'),undefined);
r('select()');assert.deepEqual(JSON.parse(r('JSON.stringify(responses.map(x=>x.label))')),['Drink now']);
r('select()');assert.equal(r('coins'),5);assert.equal(r('food.beer'),undefined);
assert.equal(r('inventory().filter(x=>x.id==="beer").length'),0);assert.equal(r('woozy()'),false);
r("close();openNamedSaves();saveNamedSlot('Owl save')");
p=boot();r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'owlInterior');assert.equal(r('coins'),5);assert.equal(r('food.beer'),undefined);assert.equal(r('owlDrinkWindowUntil'),wallNow+180000);
r("close();openBrowse('owl');browseIndex=0;screen='browseDetail';confirmBrowse();select()");assert.equal(r('coins'),0);assert.equal(r('baileysUntil'),Number.MAX_SAFE_INTEGER);assert.equal(r('woozy()'),true);
r("close();saveLocation()");p=boot();r=p.run;r('restoreLocation()');assert.equal(r('woozy()'),true);wallNow+=59999;assert.equal(r('woozy()'),true);wallNow++;assert.equal(r('woozy()'),true);r('close()');walk(128,178);r('move(0,1,20)');assert.equal(r('area'),'landmarks');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r('nearest()?.type'),'owl');r('foundItems.owlIdShown=true;select()');assert.equal(r('area'),'owlInterior');
console.log('PASS Owl Bar walkable entry, counter, safe exit, purchase and immediate consumption, saved second-beer impairment, persistent impairment after reload');

for(const id of ['owl_tequila_sunrise','owl_gin_tonic','owl_tom_collins']){
 r("close();coins=30;owlDrinkWindowUntil=0;baileysUntil=0;openBrowse('owl');browseIndex=browseList().findIndex(i=>i.id==='"+id+"');screen='browseDetail';confirmBrowse()");
 r('saveWritesPaused=true;select();saveWritesPaused=false');assert.equal(r('coins'),30);assert.equal(r('baileysUntil'),0);assert.equal(r('food.'+id),undefined);
 r("close();openBrowse('owl');browseIndex=browseList().findIndex(i=>i.id==='"+id+"');screen='browseDetail';confirmBrowse();select()");
 assert.equal(r('coins'),23);assert.equal(r('food.'+id),undefined);assert.equal(r('baileysUntil'),Number.MAX_SAFE_INTEGER);
 assert.equal(r('inventory().some(i=>i.id==="'+id+'")'),false);
}
console.log('PASS each liquor cocktail immediately impairs, no Bag stock and full failed-save rollback');
r("close();enter('landmarks',152,186);coins=20;baileysUntil=0;openBrowse('owl');purchase(OWL_MENU[0])");assert.equal(r('coins'),20);assert.equal(r('baileysUntil'),0);
r("close();enter('owlInterior',128,178);coins=0;purchaseOwlDrink('owl_tom_collins')");assert.equal(r('coins'),0);assert.equal(r('baileysUntil'),0);

// Existing saves retain previously owned stock, which remains usable there.
r("close();food.owl_whiskey_ginger=1;food.owl_ginger_ale=1;food.owl_red=1;owlDrinkWindowUntil=0;baileysUntil=0;saveProgress();saveLocation()");
p=boot();r=p.run;r("restoreLocation();openBrowse('owl')");assert.equal(r('area'),'owlInterior');assert.equal(r("inventory().filter(i=>i.id.startsWith('owl_')).length"),3);
for(const id of ['owl_whiskey_ginger','owl_ginger_ale']){assert.equal(r("browseList().some(i=>i.id==='"+id+"')"),false);assert.equal(r("buyAvailable(OWL_DRINKS.find(i=>i.id==='"+id+"'))"),false)}
r("screen='item';selected='owl_ginger_ale';cursor=0");assert.deepEqual(JSON.parse(r("JSON.stringify(itemActionRows(inventory().find(i=>i.id===selected)))")),['Drink now']);r('select();select()');assert.equal(r('food.owl_ginger_ale'),undefined);assert.equal(r('woozy()'),false);
r("close();owlDrinkOffer('owl_red');saveWritesPaused=true;select();saveWritesPaused=false");assert.equal(r('food.owl_red'),1);assert.equal(r('woozy()'),false);
r("close();owlDrinkOffer('owl_red');cursor=1;select()");assert.equal(r('food.owl_red'),1);
r("close();owlDrinkOffer('owl_red');select()");assert.equal(r('food.owl_red'),undefined);assert.equal(r('woozy()'),true);
r("close();owlDrinkOffer('owl_whiskey_ginger');select()");assert.equal(r('food.owl_whiskey_ginger'),undefined);assert.equal(r('woozy()'),true);
console.log('PASS legacy stock retained, old drinks unavailable for sale, drink option only at bar, failed-save and refusal safe');
