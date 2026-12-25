const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
// Aubin asks for the book first; nothing else of hers is available until it is done.
let p=boot(),r=p.run;
r("gotReady=true;coins=10;enter('giftInterior',119,111);close()");
assert.equal(r("aubinEntities(entities).some(e=>e.type==='aubinIdPickup')"),false,'no lost ID before the book');
r("pickAubinId()");assert.ok(!r("foundItems['aubin-id']"));
for(const state of [0,1]){
 // An older save that already holds the ID and the cards.
 r("close();bookState="+state+";foundItems.book=false;foundItems['aubin-id']=true;purchased['gift-playing-cards']=true;enter('cafe',104,137);aubinTalk()");
 assert.ok(!r("responses.some(x=>/ID|Owl Bar|cards|Gin/.test(x.label))"),'only the book conversation');
 r("close();returnAubinId();giveAubinCards();aubinInvite()");
 assert.ok(r("foundItems['aubin-id']&&!foundItems.aubinIdReturned&&purchased['gift-playing-cards']&&!foundItems.aubinCardsGift&&!foundItems.aubinOwlVisit"));
 r("foundItems.aubinCardsGift=true");assert.equal(r("startGin()"),false);r("delete foundItems.aubinCardsGift");
}
// An older save that returned the ID first still gets asked for the book.
r("close();bookState=0;delete foundItems['aubin-id'];foundItems.aubinIdReturned=true;foundItems.aubinOwlVisit=true;enter('cafe',104,137)");
assert.equal(r("aubinHasDeparted()"),false);
assert.equal(r("aubinEntities(entities).filter(x=>x.type==='aubin').length"),1);
r("aubinTalk()");assert.ok(!r("responses.some(x=>/Owl Bar/.test(x.label))"));
// Once the book is done the lost ID and the cards work as before.
r("close();delete foundItems.aubinIdReturned;delete foundItems.aubinOwlVisit;bookState=2;foundItems['aubin-id']=true;enter('cafe',104,137);aubinTalk()");
assert.equal(r("responses[0].label"),'Return her ID');
assert.ok(r("responses.some(x=>x.label==='Give playing cards')"));
r("close();enter('giftInterior',119,111);delete foundItems['aubin-id']");
assert.equal(r("aubinEntities(entities).some(e=>e.type==='aubinIdPickup')"),true);
console.log('PASS book first: ID, Owl Bar, cards and Gin stay locked until the book is done, including older saves.');
