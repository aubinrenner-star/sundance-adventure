const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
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

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let fail=false;const {run:r,document}=boot(host,'',k=>fail&&k==='sundance-v10-progress');
 r("gotReady=true;saveFlag('sundance-v10-ready');sunTutorialSeen=true;close();gameFontsReady=true;");
 const el=document.querySelector('.screen');el.clientWidth=265;
 r("dialogueMeasure=(trial,icon)=>text=>fitFont(text,document.querySelector('.screen').clientWidth-(icon?42:0))");
 for(const [car,id] of [['car1','book'],['car2','pole']]){
  if(id==="book"){fail=true;r("inspectCar({id:'car1'})");assert.equal(r("!!dialogue.pickupIcons"),false);assert.equal(r("!!foundItems.book"),false);fail=false;}
  r("inspectCar({id:"+JSON.stringify(car)+"})");
  assert.equal(r("dialogue.pickupIcons[0]"),id);
  assert.ok(r("dialogueHTML().includes(itemIcon("+JSON.stringify(id)+"))"));
  assert.equal(r("screen"),"dialog");assert.equal(r("responses.length"),0);assert.ok(r("!!foundItems["+JSON.stringify(id)+"]"));assert.ok(r("notices.some(n=>n.icon==="+JSON.stringify(id)+"&&noticeHTML(n).includes(itemIcon(n.icon)))"));
 }
 // At Jake's, walkable/facing coordinates are staged; use actual A input.
 r("enter('jakesLower',110,170);close()");
 for(const [spot,id] of [['boneyard-west-1','jakes-found-flask'],['boneyard-south-2','jakes-coffee-voucher']]){
  assert.ok(r(`(()=>{close();const e=entities.find(e=>e.exploreId===${JSON.stringify(spot)});if(!e)return false;
  for(let y=e.y-25;y<=e.y+35;y++)for(let x=e.x-35;x<=e.x+35;x++){if(!valid(x,y))continue;player.x=x;player.y=y;
  for(const f of ['u','d','l','r']){player.facing=f;if(nearest()?.exploreId===e.exploreId)return true}}return false})()`));
  fail=true;r("setHeld('pickup-test','a');release('pickup-test')");fail=false;
  assert.equal(r("!!dialogue.pickupIcons"),false);assert.equal(r("!!foundItems["+JSON.stringify(id)+"]"),false);
  r("close();setHeld('pickup-test','a');release('pickup-test')");
  assert.ok(r("dialogue.pickupIcons.includes("+JSON.stringify(id)+")"));
  assert.ok(r("!!foundItems["+JSON.stringify(id)+"]"));assert.equal(r("responses.length"),0);
  // Show the icon on the actual found-item page, not its preceding flavor text.
  r("dialogue.page=dialoguePages().findIndex(p=>p.icon==="+JSON.stringify(id)+")");
  assert.ok(r("dialogueHTML().includes(itemIcon("+JSON.stringify(id)+"))"));
  assert.ok(r("noticeHistory.some(n=>n.icon==="+JSON.stringify(id)+"&&noticeHTML(n).includes(itemIcon(n.icon)))"));
  r("close();setHeld('pickup-test','a');release('pickup-test')");
  assert.equal(r("!!dialogue.pickupIcons"),false);
  assert.equal(r("noticeHistory.filter(n=>n.icon==="+JSON.stringify(id)+"&&/added to Bag/.test(n.title)).length"),1);
 }
 assert.equal(r("itemIcon('jakes-found-flask')"),r("itemIcon('gift-flask')"),'approved flask art');
 r("inspectMicrowave()");assert.equal(r("dialogue.pickupIcons[0]"),'ramen');
 r("say(['Kelly: Welcome back!'])");assert.ok(!r("dialogueHTML().includes('item-found')"));
 for(const width of [175,265,320]){el.clientWidth=width;r("sayPickup('pole',['You found a loose ski pole!'])");const pages=JSON.parse(r("JSON.stringify(dialoguePages())"));assert.ok(pages.every(p=>p.icon==='pole'&&fitFont(p.text,width-42)));}
}
console.log('PASS matching discovery and Bag icons, no ordinary/failure icon, real pickup transactions, four hosts and mobile text fit');
