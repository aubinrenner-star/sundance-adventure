const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}



let fail=false;let p=boot('index.html','',k=>fail&&k==='sundance-v10-trail-brochure'),r=p.run;
for(const place of ['ticketApproach','jakesLower'])for(const state of ['first','pending','staff','day']){
 r(`close();enter('${place}',100,110);close();hasPass=${state==='staff'};staffSent=${state==='pending'};boothMet=${state!=='first'};dayPassDay=${state==='day'?'day':'-1'};ticket()`);assert.ok(r("responses.some(q=>q.label==='Ask for directions')"),place+' '+state);r("responses.find(q=>q.label==='Ask for directions').action();while(screen==='dialog')select()");assert.ok(r("responses.some(q=>q.label==='Take a trail map')"));r("responses.find(q=>q.label==='Maybe later.').action()");assert.equal(r('hasBrochure'),false)}
r("close();hasPass=false;staffSent=false;boothMet=false;dayPassDay=-1;ticket()");assert.match(r('dialogue[0]'),/Welcome to Sundance/i);r("responses.find(q=>q.label==='Ask for directions').action();while(screen==='dialog')select()");const coins=r('coins');fail=true;r("responses.find(q=>q.label==='Take a trail map').action()");assert.equal(r('hasBrochure'),false);fail=false;r("close();ticketDirections();while(screen==='dialog')select();responses.find(q=>q.label==='Take a trail map').action()");assert.equal(r('hasBrochure'),true);assert.equal(r('coins'),coins);r('close();ticketDirections()');assert.match(r('dialogue[0]'),/Trail Map Brochure in your Bag/);p=boot();r=p.run;assert.equal(r('hasBrochure'),true);r('ticketDirections()');assert.match(r('dialogue[0]'),/Trail Map Brochure in your Bag/);console.log('PASS both booth locations, all four ticket states, decline, failed save and single no-cost brochure, reload, revised undressed text');

// Ticket clerks do not know the player's name, even after direct staff check-in.
for(const booth of ['ticketApproach','jakesLower'])for(const dressed of [false,true])for(const pass of [false,true]){
 r("close();enter("+JSON.stringify(booth)+",100,110);boothMet=true;equipped.jacket="+dressed+";equipped.blackpants="+dressed+";hasPass="+pass+";staffSent=false;outfitWarnings=[];ticket()");
 assert.doesNotMatch(r("dialogue.join(' ')"),/\bBlake\b/);
 assert.match(r('dialogue[0]'),/Hello|Back again|Morning/);
}
console.log('PASS both ticket booth attendants use neutral greetings without knowing Blake’s name, dressed and undressed, before and after pass');
