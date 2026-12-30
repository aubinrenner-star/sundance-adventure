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
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);
 r("gotReady=true;close();foundItems['aubin-id']=true;bookState=2;enter('landmarks',152,186);close();saveProgress()");
 const item="inventory().find(i=>i.id==='aubin-id')";
 assert.ok(r("atOwlDoor()"));
 function use(id){r("close();openBagAt("+JSON.stringify(id)+");select()");assert.equal(r('screen'),'item');r("cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf('Show ID')");assert.ok(r('cursor>=0'));r('select()')}
 assert.ok(r("itemActionRows("+item+").includes('Show ID')"));
 use('aubin-id');assert.match(r("dialogue.join(' ')"),/bowl cut/i);assert.match(r("dialogue.join(' ')"),/own ID/i);
 assert.ok(!r("foundItems.owlIdShown"));assert.ok(r("foundItems['aubin-id']"));assert.ok(!r("foundItems.aubinIdReturned"));
 r("close()");assert.equal(r("enterOwl()"),false);assert.equal(r("area"),'landmarks');
 r("close();foundItems[WALLET_ID]=true");use('aubin-id');assert.ok(!r("foundItems.owlIdShown"));
 use(r('WALLET_ID'));assert.ok(r("foundItems.owlIdShown"));assert.ok(r("foundItems['aubin-id']"));
 use('aubin-id');assert.match(r("dialogue.join(' ')"),/already checked your ID/i);assert.ok(r("foundItems.owlIdShown"));
 r("close();enterOwl()");assert.equal(r('area'),'owlInterior');
 r("close();enter('cafe',152,150);close()");assert.equal(r("showAubinId()"),false);assert.ok(!r("itemActionRows("+item+").includes('Show ID')"));
 r("enter('cafe',152,150);close();returnAubinId()");assert.ok(r('foundItems.aubinIdReturned'));assert.ok(!r("inventory().some(i=>i.id==='aubin-id')"));
 console.log('PASS',host,'actual Bag choice, bowl-cut response, wrong ID denied, own ID grants access, correct ID remains valid, Aubin ID retained and return quest unchanged');
}
