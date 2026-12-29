const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[path==='finale-preview.html'?2:1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(path==="finale-preview.html"){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop;}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}



const H='blackhawk-flight-helmet';
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let fail=false;let {run:r}=boot(host,'',k=>fail&&k==='sundance-v10-progress');
 r("gotReady=true;if(typeof saveFlag==='function')saveFlag('sundance-v10-ready');enter('ticketApproach',110,170);close();carChecked={};bookTaken=false;foundItems.book=false");
 assert.equal(r("ownedGear().some(i=>i.id===FLIGHT_HELMET)"),false,host+' absent before search');
 r("inspectCar({id:'car1'})");assert.equal(r("responses.some(q=>q.label==='Keep searching')"),true,host+' book available without blocking new helmet');
 r("responses.find(q=>q.label==='Keep searching').action()");
 assert.match(r("dialogue.join(' ')"),/flight helmet/);
 fail=true;r("responses.find(q=>q.label==='Take it').action()");assert.equal(r("!!foundItems[FLIGHT_HELMET]"),false,'failed write rolls back');
 fail=false;r("close();inspectCar({id:'car1'});responses.find(q=>q.label==='Keep searching').action();responses.find(q=>q.label==='Take it').action()");
 assert.equal(r("ownedGear().filter(i=>i.id===FLIGHT_HELMET).length"),1);
 assert.equal(r("equipped[FLIGHT_HELMET]"),false,'never auto-equip');
 assert.equal(r("categoryOf(ownedGear().find(i=>i.id===FLIGHT_HELMET))"),'Accessories');
 assert.equal(r("sellOffer(ownedGear().find(i=>i.id===FLIGHT_HELMET))"),null);
 assert.match(r("itemIcon(FLIGHT_HELMET)"),/blackhawk-flight-helmet.png/);
 assert.equal(r("bookTaken"),false,'existing quest book untouched');
 r("inspectCar({id:'car1'});responses[0].action()");
 assert.equal(r("bookTaken"),true,'book still available independently');
 r("inspectCar({id:'car1'})");assert.equal(r("responses.some(q=>q.label==='Take it')"),false,'repeat search does not duplicate');
 assert.equal(r("collectFlightHelmet()"),false);
 r("equipped.helmet=true;equipped.goggles=true;useGear(ownedGear().find(i=>i.id===FLIGHT_HELMET))");
 assert.equal(r("equipped[FLIGHT_HELMET]"),true);assert.equal(r("equipped.helmet"),false);
 assert.equal(r("equipped.goggles"),true,'actual glasses state retained');assert.equal(r("gearLook(equipped).goggles"),true,'preserve existing gameplay equipment stats');
 assert.ok(r("SundanceSprites.visible('s-idle',gearLook(equipped)).includes(FLIGHT_HELMET)"));assert.ok(r("!SundanceSprites.visible('s-idle',gearLook(equipped)).includes('fog-machines-goggles')"));
 assert.ok(r("SundanceSprites.visible('n-idle',gearLook(equipped)).includes(FLIGHT_HELMET)"));
 assert.ok(r("SundanceSprites.visible('e-idle',gearLook(equipped)).includes(FLIGHT_HELMET)"));
 assert.ok(r("SundanceSprites.visible('ski-glide',gearLook(equipped)).includes(FLIGHT_HELMET)"));
 assert.ok(r("SundanceSprites.visible('snowboard-glide',gearLook(equipped)).includes(FLIGHT_HELMET)"));
 const saved=JSON.parse(cache.get('sundance-v10-progress'));assert.equal(saved.foundItems[H],true);
 let restored=boot("index.html").run;assert.equal(restored("equipped[FLIGHT_HELMET]"),true);assert.equal(restored("ownedGear().some(i=>i.id===FLIGHT_HELMET)"),true);
 restored("useGear(ownedGear().find(i=>i.id===FLIGHT_HELMET))");assert.equal(restored("equipped[FLIGHT_HELMET]"),false);assert.equal(restored("gearLook(equipped).goggles"),true);
 console.log('PASS '+host+' independent van acquisition, save rollback/reload, book, Bag, exclusive slot, goggles restore and five world pose selectors');
}
