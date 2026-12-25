const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=1000,drawCalls=[],failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||(k==='drawImage'?(...args)=>drawCalls.push(args):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):noop),set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
class ImageMock {set src(v){this.url=v;let w=64,h=64;try{const b=fs.readFileSync('dist/'+v.split('?')[0]);if(b[0]===137){w=b.readUInt32BE(16);h=b.readUInt32BE(20)}}catch{};this.complete=true;this.naturalWidth=w;this.naturalHeight=h;this.width=w;this.height=h;if(this.onload)this.onload()}};
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},Image:ImageMock,performance:{now:()=>now},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}

const p=boot(),r=p.run;
r("enter('owlInterior',128,178);gotReady=true;foundItems.baileys=true;player.facing='l';equipped.jacket=true;equipped.helmet=true;equipped.gloves=true;drinkBaileys();select()");
assert.equal(r('drinkAnimation.kind'),'baileys');
assert.equal(r('drinkAnimation.west'),true);
assert.equal(r('drinkAnimationPhase().up'),false);
now=1150;assert.equal(r('drinkAnimationPhase().up'),true);
now=1500;assert.equal(r('drinkAnimationPhase().up'),false);
now=1650;assert.equal(r('drinkAnimationPhase()'),null);
assert.equal(r('screen'),'dialog');
assert.equal(r('foundItems.baileys'),true);
r("close();enter('owlInterior',128,178);food.beer=2;owlDrinkOffer('beer')");
failProgress=true;r('select()');failProgress=false;
assert.equal(r('food.beer'),2);assert.equal(r('drinkAnimation'),null);
r("close();owlDrinkOffer('beer');select()");
assert.equal(r('food.beer'),1);assert.equal(r('drinkAnimation.kind'),'beer');
r("close();enter('ticketApproach',270,321);robQuestStage=3;robDeparted=true;robTailgateState=0;robTailgateDrink()");
assert.equal(r('drinkAnimation.kind'),'whiskey');assert.equal(r('robTailgateState'),1);
assert.equal(r('robTailgateDrink()'),false);assert.equal(r('robTailgateState'),1);
assert.match(r('robCoolerArt.url'),/rob-tailgate-cooler-v2.png$/);
r("close();Object.keys(equipped).forEach(k=>equipped[k]=false);equipped['gift-hoodie-olive']=true;equipped.riding_gloves=true;equipped.ski_helmet=true;equipped.ski_goggles=true;equipped.pants=true");
drawCalls=[];assert.ok(r("SundanceSprites.drinkComposite('beer',true,equipped)"));
const urls=drawCalls.map(a=>a[0]?.url).filter(Boolean);
assert.ok(urls.some(k=>k.endsWith('/sleeve-up-gift-hoodie-olive.png')));
assert.ok(urls.some(k=>k.endsWith('/hands-up-riding_gloves.png')));
assert.ok(urls.some(k=>k.endsWith('/staff-issued-reds.png')));
assert.ok(urls.some(k=>k.endsWith('/ski-helmet.png')));
assert.ok(urls.some(k=>k.endsWith('/ski-goggles.png')));
assert.ok(urls.some(k=>k.endsWith('/drink-beer-up.png')));
assert.ok(!urls.some(k=>k.endsWith('/gift-hoodie-olive.png')||k.endsWith('/riding-gloves.png')));
drawCalls=[];r("Object.keys(equipped).forEach(k=>equipped[k]=false);SundanceSprites.drinkComposite('whiskey',true,equipped)");
assert.ok(drawCalls.some(a=>a[0]?.url?.endsWith('/sleeve-up-bare.png')));
assert.ok(drawCalls.some(a=>a[0]?.url?.endsWith('/hands-up-bare.png')));
assert.ok(r("SundanceSprites.drinkComposite('whiskey',false,equipped)"));
console.log('PASS 650ms profile sip with original gear and correct visible slot overlays, unconsumed reusable Bailey’s, beer save rollback, one whiskey toast, and approved red cooler');

// Each drink has its own hand-held prop, same correct gear layers and timed phase.
// The source artwork is derived from the already approved menu icons.
for(const id of ['beer','owl_red','owl_tequila_sunrise','owl_gin_tonic','owl_tom_collins','owl_whiskey_ginger','owl_ginger_ale']){
 r("close();enter('owlInterior',128,178);coins=100;food={};baileysUntil=0;owlDrinkWindowUntil=0");
 if(id==='owl_whiskey_ginger'||id==='owl_ginger_ale')r("food."+id+"=1;owlDrinkOffer('"+id+"');select()");
 else r("purchaseOwlDrink('"+id+"')");
 assert.equal(r('drinkAnimation.kind'),id);
 assert.equal(r('food.'+id),undefined);
 for(const raised of [false,true]){
  drawCalls=[];assert.ok(r("SundanceSprites.drinkComposite('"+id+"',"+raised+",equipped)"));
  const urls=drawCalls.map(a=>a[0]?.url).filter(Boolean);
  assert.ok(urls.some(k=>k.endsWith('/drink-'+id+'-'+(raised?'up':'down')+'.png')),id+' prop');
 }
}
r("close();enter('owlInterior',150,128);foundItems.aubinOwlVisit=true;delete foundItems.aubinOwlCheers;coins=11;baileysUntil=0;owlDrinkWindowUntil=Date.now()+1000");
failProgress=true;r('aubinCheers()');failProgress=false;
assert.equal(r('foundItems.aubinOwlCheers'),undefined);assert.equal(r('baileysUntil'),0);assert.equal(r('coins'),11);assert.equal(r('drinkAnimation'),null);
r('aubinCheers()');assert.equal(r('foundItems.aubinOwlCheers'),true);assert.equal(r('woozy()'),true);assert.equal(r('drinkAnimation.kind'),'beer');assert.equal(r('food.beer'),undefined);assert.equal(r('coins'),11);
const beforeToast=r('baileysUntil');r('close();aubinCheers()');assert.equal(r('baileysUntil'),beforeToast);assert.equal(r('drinkAnimation'),null);
console.log('PASS all five approved drinks and two legacy drinks animate with distinct props; Aubin toast consumes in place, persists only after safe save, and never duplicates');

r("close();enter('deliInterior',128,150);health=3;food.deli_coffee=3;player.facing='r';snackOffer(inventory().find(i=>i.id==='deli_coffee'));select()");
assert.equal(r('drinkAnimation.kind'),'deli_coffee');assert.equal(r('food.deli_coffee'),2);assert.equal(r('health'),4);
r("close();purchased['gift-thermos']=true;basis['gift-thermos']=5");
assert.ok(r("itemActionRows(inventory().find(i=>i.id==='gift-thermos')).includes('Fill with coffee')"));
assert.equal(r('fillThermos()'),true);assert.equal(r('food.deli_coffee'),1);assert.equal(r("foundItems.thermos"),'coffee');
r("close();drinkThermos()");
assert.equal(r('drinkAnimation.kind'),'gift-thermos');assert.equal(r('food.deli_coffee'),1);assert.equal(r('health'),5);assert.equal(r('ownsThermos()'),true);
r("close();fillThermos()");failProgress=true;r('drinkThermos()');failProgress=false;
assert.equal(r('foundItems.thermos'),'coffee');assert.equal(r('drinkAnimation'),null);assert.equal(r('ownsThermos()'),true);
r("close();foundItems.baileys=true;spikeThermos();close();drinkThermos()");
assert.equal(r('drinkAnimation.kind'),'gift-thermos');assert.equal(r('foundItems.thermos'),undefined);assert.equal(r('ownsThermos()'),true);
r("close();food.deli_coffee=1;mixCoffee();select()");
assert.equal(r('drinkAnimation.kind'),'deli_coffee');assert.equal(r('food.deli_coffee'),undefined);
r("close();drinkThermos()");assert.equal(r('drinkAnimation'),null);assert.equal(r('food.deli_coffee'),undefined);
for(const id of ['deli_coffee','gift-thermos'])for(const up of [false,true]){const file='dist/assets/characters/drink-v2/drink-'+id+'-'+(up?'up':'down')+'.png';assert.ok(fs.existsSync(file));drawCalls=[];assert.ok(r("SundanceSprites.drinkComposite('"+id+"',"+up+",{jacket:true,gloves:true,helmet:true,pants:true})"))}
console.log('PASS coffee and reusable thermos sip, fill/spike/drink, heal, optional Baileys cup, empty bottle and failed-save rollback');
r("close();enter('landmarks',170,200);tomQuest.stage=3;robTailgateState=3;foundItems.crewIds=['tom','rob'];food.deli_coffee=2;foundItems.baileys=true;purchased['gift-flask']=true");
assert.deepEqual(JSON.parse(r('JSON.stringify(coffeeFriends())')),['tom','rob']);
r("shareCoffee();responses.find(q=>q.label==='Tom').action()");assert.equal(r('food.deli_coffee'),1);assert.equal(r('friendDrinkAnimation.id'),'tom');assert.equal(r('friendDrinkAnimation.kind'),'coffee');
assert.equal(r('friendDrinkPhase().frame'),'hold');now+=150;assert.equal(r('friendDrinkPhase().frame'),'sip');now+=500;assert.equal(r('friendDrinkPhase()'),null);
r("close();shareFriendBottle();responses.find(q=>q.label==='Tom').action()");assert.equal(r('friendDrinkAnimation.kind'),'liquor');
r("close();shareFlask();responses.find(q=>q.label==='Rob').action()");assert.equal(r('friendDrinkAnimation.id'),'rob');assert.equal(r('friendDrinkAnimation.kind'),'flask');
drawCalls=[];assert.equal(r("drawFriendDrink({type:'crew',who:'rob',x:160,y:200})"),true);assert.ok(drawCalls.some(a=>a[0]?.url?.includes('rob-flask-hold.png')));
r("close();ollieWormStage=4;ollieCompanion=true;shareFlask()");assert.equal(r('friendDrinkAnimation'),null);assert.match(r("dialogue.join(' ')"),/kid watching/);
console.log('PASS both friends have timed native coffee/bottle/flask poses, render at real actors, and child guard stops liquor');

r("close();ollieCompanion=false;ollieWormStage=0;foundItems.baileys=false;food.deli_coffee=1;health=3;coffeeWithTom('cup')");
assert.equal(r('food.deli_coffee'),undefined);assert.equal(r('health'),4);assert.equal(r('drinkAnimation.kind'),'deli_coffee');assert.equal(r('friendDrinkAnimation.id'),'tom');assert.equal(r('friendDrinkAnimation.kind'),'coffee');
r("close();foundItems.baileys=true;foundItems.thermos='coffee';coffeeWithTom('thermos');responses.find(q=>q.label==='Add Baileys').action()");
assert.equal(r('foundItems.thermos'),undefined);assert.equal(r('drinkAnimation.kind'),'gift-thermos');assert.equal(r('friendDrinkAnimation.id'),'tom');
r("close();foundItems.thermos='baileys';ollieWormStage=4;ollieCompanion=true;coffeeWithTom('thermos')");assert.equal(r('foundItems.thermos'),'baileys');assert.equal(r('friendDrinkAnimation'),null);assert.match(r("dialogue.join(' ')"),/kid watching/);
console.log('PASS Coffee with Tom plain and spiked, correct simultaneous props, child block preserves drink');
