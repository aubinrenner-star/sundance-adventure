const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);r("gotReady=true;gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;equipped.jacket=equipped.blackpants=equipped.boots=true;saveGear();coins=37;enter('ticketApproach',234,160);close()");
 const reachable=r(`(()=>{const start=[Math.round(player.x),Math.round(player.y)],target=[288,126],key=(x,y)=>x+','+y,queue=[start],parent=new Map([[key(...start),null]]);let found=null;
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(Math.abs(x-target[0])<=2&&Math.abs(y-target[1])<=2){found=[x,y];break}
 for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const next=[x+dx,y+dy],k=key(...next);if(!parent.has(k)&&valid(...next)){parent.set(k,[x,y]);queue.push(next)}}}
 if(!found)return false;const path=[];for(let cur=found;cur;cur=parent.get(key(...cur)))path.push(cur);path.reverse();for(let i=1;i<path.length;i++){let [x,y]=path[i],[a,b]=path[i-1];move(Math.sign(x-a),Math.sign(y-b),2);if(area!=='ticketApproach'||!valid(player.x,player.y))return false}
 player.facing='r';return nearest()?.exploreId==='parking-river-car'} )()`);
 assert.equal(reachable,true,host+' car reachable from land by actual movement');assert.equal(r('valid(306,126)'),host==='finale-preview.html',host+' original river collision unchanged');const before=r("JSON.stringify({coins,foundItems,sold,quests:kelsieQuest})");
 r('select()');assert.match(r("dialogue.join(' ')"),/took the canyon a little too fast again/);assert.equal(r('responses.length'),0);
 assert.equal(r("JSON.stringify({coins,foundItems,sold,quests:kelsieQuest})"),before);r("close();select()");assert.match(r("dialogue.join(' ')"),/took the canyon/);assert.equal(r("JSON.stringify({coins,foundItems,sold,quests:kelsieQuest})"),before);
 console.log('PASS',host,'river car reached by land-side actual movement, A shows scenic comment, river collision and inventory unchanged, repeat safe');
}
