const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n'+fs.readFileSync('dist/assets/inline-trail-map-v159.js','utf8')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let now=0;const noop=()=>{};const c2d=new Proxy({measureText:t=>({width:String(t).length*8})}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>c2d,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
let nav=elem(),overlay=elem(),cache=new Map(),uiElements=new Map();
const document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(uiElements.has(k)?uiElements.get(k):(uiElements.set(k,elem()),uiElements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
let ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
function event(x,y){return {pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault:noop}}
function frame(){now+=16;run('tick('+now+')')}
assert.equal(run('screen'),'dress');assert.equal(run('inventory().length'),8);assert.equal(run('Object.values(equipped).some(Boolean)'),false);assert.equal(run('hasBrochure'),false);
overlay.querySelector=s=>s==='.inline-trail-map'?elem():null;
run("area='raySummit';openMap('menu');renderOverlay()");
assert.equal(run('screen'),'dialog','menu map remains locked without a brochure');
run("close();boardOptions();responses.find(r=>r.label===dialogueText('boardOptions.reply.3')).action()");
assert.equal(run('hasBrochure'),true,'take the actual brochure from the board');
run("close();openMap('menu');renderOverlay()");
assert.equal(run('screen'),'map');assert.match(overlay.innerHTML,/inline-trail-map/);
assert.deepEqual(JSON.parse(run('JSON.stringify(currentMapMarker())')),JSON.parse(run('JSON.stringify(raySummitAnchor)')));
assert.equal(run('inlineMap.labels().length'),77);
const sig=()=>JSON.parse(run('JSON.stringify(inlineMap.signature())'));
run('select();select();select();renderOverlay()');assert.equal(sig()[0],3);
let x=sig()[1];nav.onpointerdown(event(105,60));assert.ok(sig()[1]>x);
for(let i=0;i<32;i++)frame();assert.ok(sig()[1]>x+10);nav.onpointerup(event(105,60));x=sig()[1];for(let i=0;i<24;i++)frame();assert.equal(sig()[1],x);
let y=sig()[2];nav.onpointerdown(event(60,15));assert.ok(sig()[2]<y);nav.onpointerup(event(60,15));
run('select();select();renderOverlay()');assert.equal(sig()[0],5);
let laid=JSON.parse(run('JSON.stringify(inlineMap.debugLayout())'));assert.equal(laid.length,68,'all printed names have a stable layout at maximum zoom');
for(let i=0;i<laid.length;i++)for(let j=i+1;j<laid.length;j++){const a=laid[i].box,b=laid[j].box;assert.ok(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y),'no label collision')}
run("change('l');change('u');renderOverlay()");assert.deepEqual(JSON.parse(run('JSON.stringify(inlineMap.debugLayout())')),laid,'pan does not reflow labels');
run("inlineMap.command('m')");assert.equal(sig()[3],true);
let names=JSON.parse(run('JSON.stringify(inlineMap.labels().map(l=>l.name))'));for(const name of names){if(name==='Wonderboy'){while(sig()[4]!==names.indexOf(name))run('change("d")');break}}
run('select();renderOverlay()');assert.equal(sig()[5],'Wonderboy');
assert.equal(run('inlineMap.labels().find(l=>l.name==="Wonderboy").difficulty'),'double-black');
while(sig()[0])run('back()');run('back()');assert.equal(run('screen'),'menu');assert.equal(run('cursor'),run('mainItems.indexOf("Map")'));
run("openMap('bag');back()");assert.equal(run('screen'),'bag');run("openMap('board');back()");assert.equal(run('screen'),'world','board closes with brochure already owned');
console.log('PASS actual game menu, board, Bag caller; 77 entries, 68 max-zoom stable positions, actual D-pad hold/release all axes, A/B zoom, Menu index selection');
run("runMarks={};runSunAwards={};health=5;downhillSession={id:'wonder-demo',route:SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],paid:false,started:true};");
let score=run('downhillSession.route.goal');assert.equal(run('bankDownhill({routeId:"bishops-bowl",score:'+score+',coins:0,health:5,sunEligible:true,stats:{visited:["wonderboy"],terminalId:"wonderboy"}})'),true);
assert.equal(run('runMarks.wonderboy'),true);assert.equal(run('runMarks["goal:wonderboy"]'),true);assert.equal(run('runSunAwards["bishops-bowl"]'),true);assert.equal(run('runSunAwards.wonderboy'),undefined);
assert.equal(run('inlineMapStar(inlineMap.labels().find(l=>l.name==="Wonderboy"))'),true);
assert.equal(run('inlineMapCompleted(inlineMap.labels().find(l=>l.name==="Wonderboy"))'),true);
let saved=JSON.parse(cache.get('sundance-v10-progress'));assert.equal(saved.runMarks['goal:wonderboy'],true);assert.equal(Object.values(saved.runSunAwards).filter(x=>x===true).length,1);
assert.equal(run('bankDownhill({routeId:"bishops-bowl",score:'+score+',coins:0,health:5,sunEligible:true,stats:{visited:["wonderboy"]}})'),false);
run("downhillSession={id:'vertigo-demo',route:SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],paid:false,started:true};");assert.equal(run('bankDownhill({routeId:"bishops-bowl",score:1,coins:0,health:5,sunEligible:false,stats:{visited:["vertigo"],terminalId:"vertigo"}})'),true);
assert.equal(run('runMarks.vertigo'),true);assert.equal(run('runMarks["goal:vertigo"]'),undefined);
assert.equal(run('inlineMapStar(inlineMap.labels().find(l=>l.name==="Vertigo"))'),false);assert.equal(run('inlineMapCompleted(inlineMap.labels().find(l=>l.name==="Vertigo"))'),true);
console.log('PASS qualified Wonderboy actual saved named score-goal star without extra Sun Dollar, Vertigo below-goal check, no duplicate payout');
const reload=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>now},console});
vm.runInContext(source,reload);const again=s=>vm.runInContext(s,reload);
assert.equal(again('inlineMapStar(inlineMap.labels().find(l=>l.name==="Wonderboy"))'),true);
assert.equal(again('inlineMapCompleted(inlineMap.labels().find(l=>l.name==="Vertigo"))'),true);
assert.equal(again('inlineMapStar(inlineMap.labels().find(l=>l.name==="Vertigo"))'),false);
again("openMap('menu');renderOverlay()");assert.match(again('mapHTML()'),/Wonderboy ★ score goal reached/);assert.match(again('mapHTML()'),/Vertigo ✓ completed/);
console.log('PASS actual fresh context reload preserves named marks and goal stars in map, with accessible summary.');
