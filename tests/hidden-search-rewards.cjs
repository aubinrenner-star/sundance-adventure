const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}



for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let fail=false;const {run:r}=boot(host,'',k=>fail&&k==='sundance-v10-progress');
 r("gotReady=true;saveFlag('sundance-v10-ready');sunTutorialSeen=true;enter('lockerYurt',104,135);close()");
 const spots=JSON.parse(r("JSON.stringify(entities.filter(e=>e.type==='emptyLocker'||e.type==='searchSpot'||e.type==='floorGlove').map(e=>({type:e.type,x:e.x,y:e.y,key:e.type==='emptyLocker'?e.x+','+e.y:e.type==='floorGlove'?'wetBoot':e.spot})))"));
 assert.equal(spots.length,8);
 for(const spot of [...spots,{type:'searchSpot',key:'yurtTable',x:142,y:118,room:'yurt'}]){
  const id=r("SPOT_LOOT["+JSON.stringify(spot.key)+"]"),mark=r('spotRewardMark('+JSON.stringify(spot.key)+')');
  assert.ok(id,'each searchable spot has a real drop: '+spot.key);
  r("enter("+JSON.stringify(spot.room||'lockerYurt')+",104,135);close()");
  const action="talk(entities.find(e=>e.type==="+JSON.stringify(spot.type)+"&&e.x==="+spot.x+"&&e.y==="+spot.y+"))";
  let initial=r("lostFindCount("+JSON.stringify(id)+")");fail=true;r(action);assert.equal(r("lostFindCount("+JSON.stringify(id)+")"),initial);assert.equal(r("!!foundItems["+JSON.stringify(mark)+"]"),false);fail=false;r('close();'+action);
  assert.equal(r("lostFindCount("+JSON.stringify(id)+")"),initial+1);assert.equal(r("!!foundItems["+JSON.stringify(mark)+"]"),true);assert.equal(r("dialogue.pickupIcons[0]"),id);
  r('close();'+action);assert.equal(r("lostFindCount("+JSON.stringify(id)+")"),initial+1);
 }
 r("enter('lockerYurt',104,135);close();talk(entities.find(e=>e.type==='baileysLocker'));responses[0].action()");assert.ok(r('foundItems.baileys'));r("close();talk(entities.find(e=>e.type==='baileysLocker'))");assert.equal(r('responses.length'),0);
 r("close();talk(entities.find(e=>e.type==='otherLocker'));responses[0].action()");assert.ok(r('foundItems.yurtDollar'));r("close();talk(entities.find(e=>e.type==='otherLocker'))");assert.equal(r('responses.length'),0);
 r("close();inspectMicrowave()");assert.equal(r('food.ramen'),1);r('close();inspectMicrowave()');assert.equal(r('food.ramen'),1);
 const stored=JSON.parse(cache.get('sundance-v10-progress'));for(const spot of [...spots,{key:'yurtTable'}])assert.ok(stored.foundItems[r('spotRewardMark('+JSON.stringify(spot.key)+')')]);
 // Legacy marker follows the goggles, even if already sold or lost from inventory.
 r("close();delete foundItems['found-goggles'];sold['found-goggles']=true;enter('lockerYurt',104,135);talk(entities.find(e=>e.type==='emptyLocker'&&e.x===165&&e.y===34))");
 assert.equal(r("lostFindCount('found-goggles')"),0);assert.equal(r("!!foundItems['spot-165,62']"),true);assert.equal(r('!!dialogue.pickupIcons'),false);
 console.log('PASS '+host+' six unassigned staff lockers, bench, floor glove, yurt table, Baileys, Sun Dollar and microwave: one-time reward, icon, failure rollback, persistence');
}
