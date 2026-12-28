const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let wallNow=1700000000000; class Clock extends Date{static now(){return wallNow}};
const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({Date:Clock,document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
let p=boot(),r=p.run;
const rows=id=>JSON.parse(r(`JSON.stringify(itemActionRows(inventory().find(i=>i.id==='${id}'))||[])`));
const use=(id,label)=>{r(`screen='item';selected='${id}';cursor=itemMenuRows(inventory().find(i=>i.id==='${id}')).indexOf('${label}');select()`)};
const flush=()=>{for(let i=0;i<12&&r("screen")!=='world';i++)r('revealUntil=0;select()')};
r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();coins=10;saveProgress();enter('landmarks',152,186);move(0,-1,22)");
assert.equal(r('area'),'landmarks','no ID, no entry');assert.equal(r('dialogue[0]'),'Bouncer: Hello!');assert.match(r("dialogue.join(' ')"),/Bouncer: ID, please/);
r("close();enter('lockerYurt',118,62);lockerMenu();while(screen==='dialog'){revealUntil=0;select()}");assert.equal(r('screen'),'combo');r("lockerUI.digits=[1,4,2,3];select();while(screen==='dialog'){revealUntil=0;select()}");assert.equal(r('screen'),'locker');
assert.equal(r("!!foundItems['blake-wallet-id']"),false,'wallet stays in locker until chosen');
r("lockerUI.sel='wallet';select();back()");assert.equal(r("!!foundItems['blake-wallet-id']"),false,'decline leaves wallet');
r("lockerUI.sel='wallet';select();select()");assert.equal(r("foundItems['blake-wallet-id']"),true);assert.equal(r("inventory().filter(i=>i.id==='blake-wallet-id').length"),1);r('back()');
assert.deepEqual(rows('blake-wallet-id'),['Show ID']);assert.equal(r("canToss(inventory().find(i=>i.id==='blake-wallet-id'))"),false);assert.equal(r("sellList().some(i=>i.id==='blake-wallet-id')"),false);
use('blake-wallet-id','Show ID');assert.match(r("dialogue.join(' ')"),/Nobody here/);
r("close();enter('landmarks',152,186)");use('blake-wallet-id','Show ID');assert.match(r("dialogue.join(' ')"),/Twenty-one/);
r("close();move(0,-1,22)");assert.equal(r('area'),'owlInterior','shown ID gets in');
r("leaveOwl();move(0,-1,22)");assert.equal(r('area'),'owlInterior','ID is only checked once');r('leaveOwl();owlBouncerTalk()');assert.equal(r('dialogue[0]'),'Bouncer: Hello!');assert.match(r('dialogue[1]'),/You’re good/);r('close()');
r("close();enter('owlInterior',97,84);player.facing='u'");assert.equal(r('nearest().exploreId'),'owl-rosewood');assert.equal(r('valid(97,84)'),true);
r('talk(nearest())');assert.match(r("dialogue.join(' ')"),/bullet hole/);
// snacks and flask
r("close();enter('landmarks',152,200);food.cookie=2;purchased['gift-flask']=true;foundItems.baileys=true;saveProgress()");
assert.ok(!rows('cookie').includes('Share snack'),'nobody to share with');assert.ok(!rows('gift-flask').includes('Share flask'));
r("ollieWormStage=4;ollieCompanion=true");assert.ok(rows('cookie').includes('Share snack'));assert.ok(!rows('gift-flask').includes('Share flask'),'never a child');
use('cookie','Share snack');assert.equal(r('food.cookie'),1);
r("close();snackOffer(inventory().find(x=>x.id==='cookie'))");assert.ok(r("responses.some(x=>x.label==='Share snack')"));r("close();saveWritesPaused=true");use('cookie','Share snack');assert.equal(r('food.cookie'),1,'failed save keeps snack');r("saveWritesPaused=false;close()");
r("brettIsFollowing=()=>true");use('gift-flask','Share flask');assert.match(r("dialogue.join(' ')"),/kid watching/,'blocked while Ollie tags along');r('close();ollieCompanion=false;ollieWormStage=0');assert.deepEqual(rows('gift-flask'),['Take a sip','Share flask']);use('gift-flask','Share flask');assert.match(r("dialogue.join(' ')"),/Brett/);assert.doesNotMatch(r("JSON.stringify(dialogue)"),/Ollie/);
r("close();brettIsFollowing=()=>false;kelsieIsFollowing=()=>true");use('gift-flask','Share flask');assert.doesNotMatch(r("dialogue.join(' ')"),/top up/,'existing refusals kept');
// coffee
r("close();kelsieIsFollowing=()=>false;food.deli_coffee=2;health=1;baileysUntil=0;saveProgress()");assert.deepEqual(rows('deli_coffee'),['Drink','Add Baileys']);
use('deli_coffee','Add Baileys');r('revealUntil=0;cursor=0;select()');assert.equal(r('food.deli_coffee'),1);assert.equal(r('woozy()'),true);assert.ok(r('health')>1);assert.match(r("dialogue.join(' ')"),/thinking/);
r("close();baileysUntil=0;saveWritesPaused=true");use('deli_coffee','Add Baileys');r('revealUntil=0;cursor=0;select()');assert.equal(r('food.deli_coffee'),1);assert.equal(r('woozy()'),false);
r("saveWritesPaused=false;close();food.deli_coffee=1;baileysUntil=0");use('deli_coffee','Drink');r("revealUntil=0;cursor=0;select()");assert.match(r("dialogue.join(' ')"),/if only this had some Baileys/);assert.equal(r('woozy()'),false);
r("close();saveLocation();saveProgress()");p=boot();r=p.run;r('restoreLocation()');assert.equal(r("foundItems['blake-wallet-id']"),true);
console.log('PASS wallet/ID door check, rosewood bar, snack and flask sharing, coffee with Baileys');
