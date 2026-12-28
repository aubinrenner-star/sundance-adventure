const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);

run("gotReady=true;saveFlag('sundance-v10-ready');coins=12;equipped.jacket=false;equipped.blackpants=false;equipped.pants=false;enter('ticketApproach',64,350);talk(entities.find(e=>e.type==='ticket'))");
assert.match(run('dialogue[0]'),/Welcome to Sundance/i);assert.match(run('dialogue[1]'),/forgot something/i);assert.equal(run('coins'),12);assert.equal(run('outfitWarnings.includes("ticket")'),true);
run('select();select()');assert.equal(run('screen'),'choice');run("close();talk(entities.find(e=>e.type==='ticket'))");assert.equal(run('screen'),'choice','repeat goes to normal dialogue');
assert.match(run('dialogue[0]'),/Hello|Back again/i);assert.doesNotMatch(run('dialogue.join(" ")'),/forgot something/i);assert.ok(run('responses.some(r=>r.label===dialogueText("ticket.reply.1"))'));assert.ok(run('responses.some(r=>r.label==="Ask about passes")'));

assert.equal(JSON.parse(cache.get('sundance-v10-progress')).outfitWarnings.includes('ticket'),true);
run("close();equipped.jacket=true;equipped.blackpants=true;talk(entities.find(e=>e.type==='ticket'))");assert.equal(run('outfitWarnings.length'),0);
run("close();equipped.blackpants=false;talk(entities.find(e=>e.type==='ticket'))");assert.equal(run('outfitWarnings.includes("ticket")'),true);
run("close();enter('yurt',104,135);const targetKid=entities.find(e=>e.type==='warmKid');player.x=targetKid.x;player.y=targetKid.y+5;player.facing='u'");
assert.equal(run("nearest()?.type"),'warmKid');run('select()');assert.equal(run('area'),'lockerYurt');assert.equal(run('coins'),7);assert.equal(run('valid(player.x,player.y)'),true);assert.equal(run('outfitPatrolEscort'),true);assert.match(run('dialogue[0]'),/Ski Patrol/);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,7);assert.equal(JSON.parse(cache.get('sundance-v10-location')).area,'lockerYurt');
run("select()");assert.match(run('dialogue[0]'),/5 coins/);run('select()');assert.equal(run('screen'),'dress');assert.equal(run('outfitPatrolEscort'),false);
run("equipped.blackpants=true;finishWardrobe();enter('yurt',104,135);talk(entities.find(e=>e.type==='warmKid'))");assert.equal(run('area'),'yurt');assert.equal(run('coins'),7);
run("close();coins=0;sold.jacket=true;sold.blackpants=true;equipped.jacket=false;equipped.blackpants=false;enter('handleTow',96,216);talk({type:'ollie-kid'})");assert.equal(run('area'),'lockerYurt');assert.equal(run('coins'),0);assert.equal(run('ownedGear().some(g=>g.id==="jacket")'),true);assert.equal(run('ownedGear().some(g=>g.id==="blackpants")'),true);assert.equal(run('sellOffer({id:"jacket"})'),null);
run("back();equipped.jacket=true;equipped.blackpants=true;finishWardrobe();purchased['gift-hoodie']=true;purchased.snow_pants=true;equipped.jacket=false;equipped.blackpants=false;equipped['gift-hoodie']=true;equipped.snow_pants=true;");assert.equal(run('appropriatelyDressed()'),true);
run("coins=2;equipped['gift-hoodie']=false;enter('cafe',104,137);talk({type:'rj-mom'})");assert.equal(run('coins'),0);assert.equal(run('area'),'lockerYurt');
const real=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw Error('full')};run("coins=8;enter('yurt',104,135);talk({type:'warmKid'})");ctx.localStorage.setItem=real;assert.equal(run('coins'),8);assert.equal(run('area'),'yurt');assert.match(run('dialogue[0]'),/Could not save/);
console.log('PASS adult reaction then usual interaction, once per outing, partial clothes, child A citation, wardrobe escort, no debt, free loan and no resale, alternate clothes, failed-save rollback');
