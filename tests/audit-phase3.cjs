const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const page=fs.readFileSync('dist/index.html','utf8');
assert.match(page,/@media \(orientation:landscape\) and \(max-height:520px\)\{main\{width:min\(100vw,52dvh,448px\)\}\}/);
const code=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+page.split('<script>')[1].split('</script>')[0];
const cache=new Map(),noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const elem=()=>({style:{},classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true});
const els=new Map(),document={querySelector:k=>els.get(k)||els.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
const ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console});
vm.runInContext(code,ctx);const run=s=>vm.runInContext(s,ctx);
// Someone 17px ahead must win over Brett trailing 14px behind.
run("gotReady=true;brettQuest={version:2,phase:'celebrate',wins:[],venue:'bearclaw',outcome:'win',attempted:true,deckDeparturePending:false};enter('yurt',104,135);entities=[{type:'yurtMom',name:'Mom',x:104,y:118}];player.facing='u';brettFollower={area:'yurt',type:'brett',name:'Brett',x:104,y:149}");
assert.equal(run('nearest()?.type'),'yurtMom');
run("entities=[];brettFollower={area:'yurt',type:'brett',name:'Brett',x:104,y:149}");
assert.equal(run('nearest()?.type'),'brett');
console.log('PASS landscape fit rule present and Brett no longer outranks the person ahead.');
