const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();bookState=2;kidsCheck=2;rjState=2;ollieChecked=true;foundItems.aubinIdReturned=true;enter('cafe',104,137);close()");
assert.equal(r("crewJoin('aubin')"),true);r("close();robTailgateState=3;crewJoin('rob');close();camTripCompleted=true;camTrickTaught=true;camTripState='none';crewJoin('cam');close()");
r("var poseProof=[],origFollowerPose=followerPose;followerPose=function(...args){const q=origFollowerPose(...args);if(q?.id==='aubin')poseProof.push(q.frame);return q}");
for(const area of ['schoolApproach','raySummit']){
 r("enter("+JSON.stringify(area)+",140,120);close();poseProof=[];village()");
 for(let i=0;i<60;i++){r("move(1,0,1.5);village()");p.frame()}
 const frames=JSON.parse(r("JSON.stringify(poseProof)"));assert.ok(frames.includes(3)&&frames.includes(4),area+' '+frames);
}
r("enter('raySummit',212,152);close();launchDownhill('','navajo-green','rollers',true);let sent=[];downhillSession.frame.contentWindow={postMessage:m=>sent.push(m)};handleDownhillMessage({source:downhillSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-run-ready'}})");
const packet=JSON.parse(r("JSON.stringify(sent.find(m=>m.type==='sundance-run-init'))"));assert.ok(packet.crew.includes('aubin'));assert.equal(packet.crew.length,3);
fs.writeFileSync('/tmp/aubin-live-packet.json',JSON.stringify(packet));
console.log('PASS legitimate Aubin invitation, actual world follower kick/glide at School and lift summit, and embedded Rollers init packet');
