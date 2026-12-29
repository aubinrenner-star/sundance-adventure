const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}




for(const path of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();const p=boot(path),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');bookState=2;k2Noticed=true;enter('cafe',104,137);close()");
 const getLines=()=>JSON.parse(r('JSON.stringify(dialogue)'));
 const reset=()=>r("close();outfitWarnings=[];for(const k of Object.keys(equipped))equipped[k]=false;rental=null");
 const aubin=()=>r("talk(entities.find(e=>e.type==='aubin'))");
 const check=(pattern)=>{assert.equal(getLines()[0],'Aubin: Hey, babe!');assert.match(getLines().slice(1).join(' '),pattern);const n=getLines().length;r("responses.find(q=>q.label==='Talk').action()");assert.ok(r("responses.some(x=>x.label==='Catch up')&&responses.some(x=>x.label==='About your ID')"),'never force outfit change or remove dialogue options');assert.equal(r('screen'),'choice');return n};
 const dress=()=>r("equipped.jacket=equipped.blackpants=equipped.boots=equipped.gloves=equipped.helmet=equipped.goggles=true");
 reset();aubin();check(/Where your clothes at\?!.*boots.*gloves.*helmet.*goggles/);
 reset();dress();r("equipped.jacket=false");aubin();check(/Where’s your shirt\?! It’s freezing!/);
 reset();dress();r("equipped.blackpants=false");aubin();check(/Did you forget your pants, babe\?/);
 for(const gear of ['boots','gloves','helmet','goggles']){reset();dress();r('equipped.'+gear+'=false');aubin();assert.equal(check(new RegExp('Don’t forget your '+gear+'!')),2)}
 reset();dress();aubin();assert.deepEqual(getLines(),['Aubin: Hey, babe!']);
 for(const top of ['gift-hoodie','gift-tee-teal']){reset();dress();r("equipped.jacket=false;purchased["+JSON.stringify(top)+"]=true;equipped["+JSON.stringify(top)+"]=true");aubin();assert.deepEqual(getLines(),['Aubin: Hey, babe!'])}
 // Actual ski boot, ski helmet and goggles variants, casual knit gloves all count.
 reset();dress();r("equipped.boots=equipped.gloves=equipped.helmet=equipped.goggles=false;for(const id of ['skiboot_fulltilt','helm_bern_watts','gog_smith_io','gift-knit-gloves']){purchased[id]=true;equipped[id]=true}");aubin();assert.deepEqual(getLines(),['Aubin: Hey, babe!']);
 reset();dress();r("equipped.boots=false;purchased.boots_burton_moto=true;equipped.boots_burton_moto=true");aubin();assert.deepEqual(getLines(),['Aubin: Hey, babe!']);
 reset();dress();r("equipped.boots=equipped.helmet=false;rental={worn:['ski_boots','ski_helmet']}");aubin();assert.deepEqual(getLines(),['Aubin: Hey, babe!']);
 // Hats/sunglasses are distinct, not a substitute for protective riding gear; socks are not boots.
 reset();dress();r("equipped.boots=equipped.helmet=equipped.goggles=false;for(const id of ['gift-beanie','gift-sunglasses','gift-socks']){purchased[id]=equipped[id]=true}");aubin();assert.equal(check(/Don’t forget your boots, helmet and goggles!/),2);
 // Warnings reflect actual current equipment and do not hide early book topics.
 reset();dress();r("bookState=1;equipped.gloves=false");aubin();assert.match(getLines().join(' '),/gloves/);r("for(let i=0;i<12&&screen==='dialog';i++)select();if(screen==='moon'){aubinMoonEnd();back()}");assert.ok(r("responses.some(q=>q.label==='Talk')"));r("responses.find(q=>q.label==='Talk').action()");assert.ok(r("responses.some(x=>x.label==='About your book')"));r("bookState=2");
 reset();r("enter('schoolApproach',24,192);reportDone=true;lessonKnown=true;lessonCleared=true;pantsLearned=true;pantsOwned=true;equipped.pants=true;equipped.board=true;equipped.bindings=true;equipped.boots=true;teach()");assert.match(getLines().join(' '),/need to be in uniform/);assert.equal(r("lessonEligibility('snowboard')"),false);assert.match(getLines().join(' '),/need to be in uniform/);
 for(const top of ['gift-hoodie','gift-tee-teal','jacket']){
  r("close();equipped['gift-hoodie']=false;equipped['gift-tee-teal']=false;equipped.jacket=false;purchased["+JSON.stringify(top)+"]=true;equipped["+JSON.stringify(top)+"]=true;teach()");
  assert.match(getLines().join(' '),/Looking good!/);assert.equal(r("lessonEligibility('snowboard')"),true);
 }
 r("close();equipped.pants=false;equipped.blackpants=true;teach()");assert.match(getLines().join(' '),/need to be in uniform/);assert.equal(r("lessonEligibility('snowboard')"),false);
}
console.log('PASS all three hosts: Aubin greeting and nonblocking missing clothing/gear checks, variants, rentals, alternate casual apparel, Kelly shirtless rejection, staff-reds and tee/hoodie/jacket allowance');
