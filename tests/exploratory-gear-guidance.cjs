const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);

run("gotReady=true;hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=false;equipped.snowboard_boots=false;equipped.skis=false");
for (const [area, expected] of [['jakesLower', /SMO 2\.0/],['schoolApproach', /locker or ski shop/],['raySummit', /locker or ski shop/],['handleTow', /locker or ski shop/],['smoInterior', /Check your Bag/],['lockerYurt', /Check your Bag/]]){
 run("area="+JSON.stringify(area)+";close()");
 assert.equal(run('ridingCheck()'),false);
 assert.ok(run('dialogue.some(v=>v.includes("snowboard boots"))'));
 assert.ok(run('dialogue.some(v=>'+expected.toString()+'.test(v))'),area+' missing recovery direction');
 assert.match(run('ridingGearHelp()'),expected);
 assert.ok(run('dialogue.includes(ridingGearHelp())'));
}
run("area='jakesLower';close()");
assert.equal(run("ridingCheck('Rob')"),false);
assert.ok(run('dialogue.some(v=>v.startsWith("Rob: Get your snowboard boots ready first."))'));
assert.ok(run('dialogue.includes(ridingGearHelp())'));
assert.match(run("gearBlockLines(ownedGear().find(g=>g.id==='boots'))[0]"),/Locker Yurt or the ski shop/);
run("area='smoInterior';close()");
assert.equal(run("gearBlockLines(ownedGear().find(g=>g.id==='boots'))"),null);
run("equipped.boots=true;close()");
assert.equal(run('ridingCheck()'),true);
run("hasPass=false;close()");
assert.equal(run('ridingCheck()'),false);
assert.ok(!run('dialogue.includes(ridingGearHelp())'));
run("area='handleTow';equipped.boots=false;close()");
assert.equal(run('handleTowGear()'),false);
assert.ok(run('dialogue.includes(ridingGearHelp())'));
console.log('PASS missing gear warning directs Jake’s visitors to SMO 2.0, elsewhere to approved changing locations; indoor Bag advice, original restrictions, valid pass, and Handle Tow remain intact.');
