const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||path.join(__dirname,'..');
const variants=['index.html','sprite-repair-v14.html','new-game.html'];
async function launch(name,fail=false){
 const html=fs.readFileSync(path.join(root,'dist',name),'utf8');
 const source=['dialogue-sheet','lift-ride-v35','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+html.split('<script>')[1].split('</script>')[0];
 assert.match(html,/<link rel="preload" href="assets\/fonts\/monogram-extended.ttf" as="font" type="font\/ttf" crossorigin>/);
 assert.match(html,/font-display:block/);assert.doesNotMatch(html,/font-display:swap/);
 assert.match(html,/main\[data-game-font-pending\]\{visibility:hidden\}/);
 assert.match(html,/aside\{font:[^}]+MonogramExtended/);
 assert.match(html,/footer button\{font:[^}]+MonogramExtended/);
 assert.match(html,/\.shop-list small\{font:[^}]+MonogramExtended/);
 const noop=()=>{},photos=[];
 const canvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 Object.assign(canvas,{fillText:(text,x,y)=>photos.push({text,x,y,font:canvas.font})});
 const elem=()=>({style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>canvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true});
 let fontResolve,fontReject,raf=0,fontsCalls=0;
 const fontAwait=new Promise((resolve,reject)=>{fontResolve=resolve;fontReject=reject});
 const elements=new Map(),saves=new Map(), removed=[];
 const main=elem(), error=elem();main.removeAttribute=k=>removed.push(k); error.hidden=true;
 elements.set('main',main);elements.set('.font-error',error);
 const document={querySelector:k=>elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k)),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop,fonts:{load:(face,text)=>{fontsCalls++;assert.equal(face,'400 24px MonogramExtended');assert.equal(text,'MENU ▲✓');return fontAwait}}};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)},requestAnimationFrame:()=>{raf++},navigator:{},performance:{now:()=>16},console});
 vm.runInContext(source,ctx);
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(fontsCalls,1);assert.equal(run('gameFontsReady'),false);assert.equal(raf,0);assert.deepEqual(removed,[]);
 run("setHeld('before-font','a')");assert.equal(run('held.size'),0);assert.equal(run('Object.values(equipped).some(Boolean)'),false);
 run("drawRoomSignText({name:'cafe',worldArtReady:true},ctx)");assert.deepEqual(photos,[]);
 if(fail)fontReject(new Error('offline missing font'));else fontResolve([{status:'loaded'}]);
 await new Promise(r=>setImmediate(r));
 if(fail){
   assert.equal(run('gameFontsReady'),false);assert.equal(raf,0);assert.deepEqual(removed,[]);assert.equal(error.hidden,false);
   assert.match(error.textContent,/font could not load/);return;
 }
 assert.equal(run('gameFontsReady'),true);assert.equal(raf,1);assert.deepEqual(removed,['data-game-font-pending','aria-busy']);assert.equal(error.hidden,true);
 run("drawRoomSignText({name:'cafe',worldArtReady:true},ctx);drawRoomSignText({name:'rentals',worldArtReady:true},ctx)");
 assert.deepEqual(photos.map(p=>p.text),['MENU','SHOP','SKI SHOP','UP']);assert.ok(photos.every(p=>p.font.endsWith(' MonogramExtended')));
 run('startGameWithBundledFont()');assert.equal(raf,1);
}
(async()=>{for(const n of variants){await launch(n);await launch(n,true)}console.log('PASS: 3 active entry pages, no startup/text draw/controls before font resolves, one startup on success, explicit nonpainting failure, and four room sign labels in Monogram. VM only; no physical browser.');})().catch(e=>{console.error(e);process.exitCode=1;});
