const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const effects=[];const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem();overlay.querySelector=k=>{if(k!=='.dialogue p')return null;const p=overlay.innerHTML?.match(/class="panel dialogue[^"]*"[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/);return p?{textContent:p[1].replace(/<[^>]*>/g,'')}:null};const probeText={offsetHeight:20,scrollWidth:200,clientWidth:200},probeBox={classList:{toggle:noop},firstElementChild:probeText},screenEl={clientWidth:302,appendChild:noop};const elements=new Map(),document={body:{append:noop},querySelector:k=>k==='.screen'?screenEl:k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:()=>({...elem(),firstElementChild:probeBox}),getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({getComputedStyle:()=>({lineHeight:'20px'}),window:{SundanceAudio:{effect:id=>(effects.push(id),true),stopMurmur:()=>effects.push('stop-murmur')},addEventListener:noop},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {effects,run:s=>{time+=100;return vm.runInContext(s,ctx)},frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}





for(const path of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();const p=boot(path),r=p.run,m=()=>p.effects.filter(x=>/^murmur-[abc]$/.test(x)).length;
 r("gotReady=true;saveFlag('sundance-v10-ready');bookState=2;k2Noticed=true;enter('cafe',104,137);close();for(const k of Object.keys(equipped))equipped[k]=false");
 let n=m();r("talk(entities.find(e=>e.type==='aubin'));renderOverlay()");assert.equal(m(),n+1,path+' actual Aubin greeting');assert.match(p.overlay.innerHTML,/Hey, babe!/);
 r("renderOverlay();renderOverlay()");assert.equal(m(),n+1,'repeat paint does not play a murmur');r("select();renderOverlay()");assert.equal(m(),n+2,'actual next line murmurs');assert.match(p.overlay.innerHTML,/Where your clothes at/);
 r("close();renderOverlay()");assert.equal(p.effects.at(-1),'stop-murmur');n=m();r("talk(entities.find(e=>e.type==='aubin'));renderOverlay()");assert.equal(m(),n+1,'return conversation speaks its greeting again');
 r("close();renderOverlay();enter('schoolApproach',24,192);reportDone=true;lessonKnown=true;lessonCleared=true;pantsLearned=true;pantsOwned=true;equipped.pants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true");n=m();r("teach();renderOverlay()");assert.equal(m(),n+1,'actual Kelly uniform dialogue murmurs');r("close();renderOverlay();say(['Kelly: Hello!','Kelly: Looking good!'],[]);renderOverlay()");n=m();r("select();renderOverlay()");assert.equal(m(),n+1,'same dialogue system next page speaks');
 r("close();renderOverlay();say(['Blake: Short line.','Blake: This is a medium length conversational sentence for a real test.','Blake: This is an intentionally long dialogue sentence that has enough words to select the longest murmur in the actual page system.']);renderOverlay()");assert.equal(p.effects.filter(x=>/^murmur-[abc]$/.test(x)).at(-1),'murmur-a');r('select();renderOverlay()');assert.equal(p.effects.filter(x=>/^murmur-[abc]$/.test(x)).at(-1),'murmur-b');r('select();renderOverlay()');assert.equal(p.effects.filter(x=>/^murmur-[abc]$/.test(x)).at(-1),'murmur-c');
 for(const id of p.effects.filter(x=>/^murmur-/.test(x)))assert.ok(['murmur-a','murmur-b','murmur-c'].includes(id));
 console.log('PASS '+path+' actual Aubin greeting and warning, repeat conversation, Kelly tagged dialogue beats and no redraw repeats');
}
