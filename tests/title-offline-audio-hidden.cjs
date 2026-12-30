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
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();const page=boot(host),r=page.run;
 assert.deepEqual(JSON.parse(r('JSON.stringify(titleItems())')),['Load Game','New Game','Options']);
 r("openTitle();openTitleMenu();cursor=titleItems().indexOf('Options');select()");
 assert.equal(r('screen'),'options');
 const rows=JSON.parse(r('JSON.stringify(optionItems())'));
 {assert.ok(rows.includes('Offline audio'));r("cursor=optionItems().indexOf('Offline audio');select()");assert.equal(r('screen'),'local-audio');assert.equal(r('localAudioRows()[0]'),'Import ZIP or audio files');r('localAudioBack()');assert.equal(r('screen'),'options')}
 r("gotReady=true;saveFlag('sundance-v10-ready');saveProgress();openTitle();openTitleMenu()");
 assert.deepEqual(JSON.parse(r('JSON.stringify(titleItems())')),['Resume','Load Game','New Game','Options']);
 console.log('PASS',host,'offline audio hidden at title, options/backup/save title behavior retained');
}

assert.doesNotMatch(fs.readFileSync('dist/finale-preview.html','utf8').match(/function titleItems\(\)\{[^}]+}/)[0],/Offline audio/);
