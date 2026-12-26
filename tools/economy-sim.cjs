// Economy simulation. Usage: node tools/economy-sim.cjs (run it from another checkout's folder to compare builds). Prices, pay formula and route caps are read from the game; times and skill levels are ASSUMPTIONS.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
const J=s=>JSON.parse(run('JSON.stringify('+s+')'));
const E=J('SUNDANCE_ECONOMY'),shop=Object.fromEntries(J('shopItems').map(i=>[i.id,i.price])),gifts=J('giftGoods'),routes=J('Object.values(SUNDANCE_TRAIL_ROUTES_V35)'),starter=J('starterOffers'),sun=J('sunRewards');
const caps=[...new Map(routes.map(r=>[r.id,r.coinCap])).values()],avgCap=caps.reduce((a,b)=>a+b,0)/caps.length;
const lesson=(n,level,ratio)=>{const gates=run(`lessonPlan(${level}).gates.length`);return run(`lessonPayout(${n},${level},${gates},${Math.round(n*gates*ratio)})`)};
// ASSUMPTIONS (minutes and skill). Change and rerun.
const MIN={lesson:1.5,run:3},COOLDOWN=1; // a group of four needs about a minute to refill
const repeatCap=E.repeatRunCap??5,oneTime=2+E.checkIn+E.bookReward+E.kidsReward+E.rjRescue+E.burnTheWorm+E.aubinBeer+E.calebShiftReward+2;
const need={'Cocoa tin':E.cocoaTin,'Wormie':shop.wormie,'Cards':gifts.find(g=>g.id==='gift-playing-cards').price,'Whiskey':E.robBottle,'Splitboard':shop.splitboard},required=Object.values(need).reduce((a,b)=>a+b,0);
const ids=[...new Map(routes.map(r=>[r.id,r])).values()].sort((a,b)=>a.coinCap-b.coinCap);
const gearAll=Object.entries(shop).filter(([k])=>!['wormie','pocket_wax','splitboard','avalanche_pack_kit'].includes(k)).reduce((a,[,v])=>a+v,0);
// fresh = trails ridden for the first time; quests = share of the one-time quest coins collected.
const players={
 'Early (first 45 min)':     {fresh:4, repeat:1, lessons:2, quests:.4,collect:.6,ratio:.6},
 'Middle (half the quests)': {fresh:10,repeat:5, lessons:5, quests:.7,collect:.65,ratio:.7},
 'Finale, story only':       {fresh:16,repeat:8, lessons:6, quests:1, collect:.65,ratio:.7},
 'Finale, no extra lessons': {fresh:16,repeat:8, lessons:1, quests:1, collect:.5,ratio:.5},
 'Completionist':            {fresh:26,repeat:25,lessons:20,quests:1, collect:.85,ratio:.95}
};
console.log(`Required purchases ${required}: ${Object.entries(need).map(([k,v])=>k+' '+v).join(', ')}. Optional ski-shop gear: ${gearAll}.`);
console.log(`Group-of-4 lesson pay, levels 0/1/3/9/23 at perfect: ${[0,1,3,9,23].map(l=>lesson(4,l,1)).join('/')}; repeat run pays up to ${repeatCap}.`);
console.log('stage | coins earned | after required purchases');
for(const [name,p] of Object.entries(players)){let c=oneTime*p.quests;for(let i=0;i<p.fresh;i++)c+=ids[i%ids.length].coinCap*p.collect;for(let i=0;i<p.repeat;i++)c+=Math.min(repeatCap,ids[i%ids.length].coinCap*p.collect);for(let i=0;i<p.lessons;i++)c+=lesson(4,i,p.ratio);console.log(`${name} | ${Math.round(c)} | ${Math.round(c-required)}`)}
console.log('repeatable income per hour, skilled player: '+[['group lessons',60/(MIN.lesson+COOLDOWN)*lesson(4,23,1)],['repeat black runs',60/MIN.run*Math.min(repeatCap,5)],['terrain park',6*E.miniGameCap]].map(([k,v])=>k+' '+Math.round(v)).join(', '));
let c=0,runs=0;while(c<shop.splitboard){c+=Math.min(repeatCap,2);runs++}console.log(`Zero coins, every trail already ridden, no lessons: ${runs} runs (or ${Math.ceil(shop.splitboard/lesson(4,1,1))} group lessons) to the splitboard.`);
console.log(`Sun Dollars: 7 found + ${ids.length} trail goals = ${7+ids.length}, plus Ski Utah bests up to 99 coins: ${run('typeof skiUtahTier')==='function'?run('skiUtahTier(99)'):99}.`);
console.log(`Sun Dollar rewards outside food and passes: ${sun.filter(r=>!r.food&&!['buddy','daypass'].includes(r.id)).map(r=>r.name+' '+r.cost).join(', ')}.`);
