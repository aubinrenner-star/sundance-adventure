// Economy simulation. Prices, pay formula and route caps are read from the game; times and skill levels are ASSUMPTIONS.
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
const MIN={lesson:1.5,run:3,park:0.75};
const required=E.cocoaTin+shop.wormie+E.robBottle+shop.splitboard;           // Cam gives the avalanche pack free
const catalog=Object.values(shop).reduce((a,b)=>a+b,0)-shop.wormie;          // one of each, list price
const everything=catalog+required-shop.splitboard+shop.wormie+gifts.reduce((a,g)=>a+g.price,0);
const players={
 'Casual':          {ratio:.5, collect:.4, mix:{lesson:.4,run:.6,park:0}, extra:12, cars:1},
 'Explorer':        {ratio:.6, collect:.7, mix:{lesson:.2,run:.8,park:0}, extra:5,  cars:2},
 'Skilled':         {ratio:1,  collect:.85,mix:{lesson:.6,run:.2,park:.2},extra:0,  cars:2},
 'Quest-focused':   {ratio:.7, collect:.5, mix:{lesson:.7,run:.3,park:0}, extra:0,  cars:1},
 'Impulsive spender':{ratio:.6,collect:.5, mix:{lesson:.4,run:.6,park:0}, extra:60, cars:2},
 'Completionist':   {ratio:.85,collect:.75,mix:{lesson:.5,run:.4,park:.1},extra:everything-required, cars:2},
 'Unusual order (no lessons)':{ratio:0,collect:.6,mix:{lesson:0,run:1,park:0},extra:0,cars:2},
};
console.log(`Required coin spend ${required} (tin ${E.cocoaTin}, Wormie ${shop.wormie}, bottle ${E.robBottle}, splitboard ${shop.splitboard}); all ski-shop stock ${catalog}; buy everything once ${everything}`);
console.log(`Group-of-4 lesson pay, levels 0/1/3/9 at perfect: ${[0,1,3,9].map(l=>lesson(4,l,1)).join('/')}; solo: ${[0,1,3,9].map(l=>lesson(1,l,1)).join('/')}; average route cap ${avgCap.toFixed(1)}`);
console.log('player | minutes to afford required | minutes for required + their extras');
for(const [name,p] of Object.entries(players)){
 const solve=goal=>{let coins=p.cars+E.checkIn+E.bookReward+E.kidsReward,t=0,level=0;
  while(coins<goal&&t<2000){const perMin=(p.mix.lesson?p.mix.lesson*lesson(4,level,p.ratio)/MIN.lesson:0)+p.mix.run*avgCap*p.collect/MIN.run+p.mix.park*3*p.collect/MIN.park;coins+=perMin;t+=1;if(p.mix.lesson)level=Math.min(23,Math.floor(t*p.mix.lesson/MIN.lesson))}return t};
 console.log(`${name} | ${solve(required)} | ${solve(required+p.extra)}`);
}
const fixed=4,kelsie=4,stars=new Set(routes.map(r=>r.id)).size;
console.log(`Sun Dollars: ${fixed} fixed + ${kelsie} Kelsie + ${stars} trail goals = ${fixed+kelsie+stars} max. One-time rewards cost ${sun.filter(r=>r.merch&&r.counter==='gift').reduce((a,r)=>a+r.cost,2)}.`);
console.log('Starter-gear liquidation (one time, buy back at same price):',Object.entries(starter).filter(([k])=>!['pole','mitten'].includes(k)).reduce((a,[,v])=>a+v,0));
