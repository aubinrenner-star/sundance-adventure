const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[path==='finale-preview.html'?2:1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(path==="finale-preview.html"){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop;}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),time:(n)=>{time=n},frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}





const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
const pairs=[['reds-up','found-mardi-gras-beads','Throw beads?','redsBase','redsSummit'],['flathead-up','found-bra','Throw bra?','flatheadLower','flatheadUpper']];
function choose(r,label){r('while(dialogueMore())nextDialoguePage();cursor=responses.findIndex(x=>x.label==='+JSON.stringify(label)+');if(cursor<0)throw Error("Missing choice");revealUntil=0;select()')}
for(const host of hosts){
 let p,r,fail=null,activeHost;const bootHere=(h=host)=>{p=boot(h,'',k=>k===fail);r=p.run;activeHost=h;return p};
 function stage(phase,from,id,count,sold=false){cache.clear();fail=null;if(!p||activeHost!==host)bootHere();p.time(10);r(`gotReady=true;saveFlag('sundance-v10-ready');coins=10;bookState=0;foundItems={};sold={};if(${count})foundItems[${JSON.stringify(id)}]=${count};if(${sold})sold[${JSON.stringify(id)}]=true;enter('${from}',128,128);saveProgress();summonChair('${phase}')`);assert.equal(r('area'),'chair')}
 function at(t){p.time(t);r('advanceChairArrival('+t+')')}
 for(const [phase,id,label,from,to] of pairs){
  const count=()=>r('lostFindCount('+JSON.stringify(id)+')');
  stage(phase,from,id,0);at(5010);assert.equal(r('screen'),'world');assert.equal(count(),0);
  at(10010);assert.equal(r('chairPhase'),phase.replace('-up','-arrival'));at(12010);assert.equal(r('area'),to);
  stage(phase,from,id,1,true);at(5010);assert.equal(r('screen'),'world');assert.equal(count(),1);
  for(const how of ['keep','B','throw','quota','reload-before','reload-after','location-failure']){
   stage(phase,from,id,2);at(4000);assert.equal(r('screen'),'world');at(5010);assert.equal(r('screen'),'choice');
   r('while(dialogueMore())nextDialoguePage();revealUntil=0;render()');
   assert.ok(r('overlay.innerHTML').includes(label));assert.ok(r('overlay.innerHTML').includes('Keep riding'));
   assert.equal(r('chairTreeElapsed(15000)'),5000);assert.equal(count(),2);
   assert.equal(r('coins'),10);assert.equal(r('bookState'),0);
   r('var pending=chairTreePrompt;var oldAction=responses[0].action');
   if(how==='reload-before'){
    r('saveLocation()');bootHere(host==='new-game.html'?'index.html':host);assert.equal(r('restoreLocation()'),true);at(10);
    assert.equal(r('screen'),'choice');assert.equal(count(),2);choose(r,label);assert.equal(count(),1);
   } else if(how==='keep'){choose(r,'Keep riding');assert.equal(count(),2);r('oldAction()');assert.equal(count(),2)}
   else if(how==='B'){r('back()');assert.equal(count(),2);r('oldAction()');assert.equal(count(),2)}
   else {
    if(how==='quota')fail='sundance-v10-progress';
    if(how==='location-failure')fail='sundance-v10-location';
    choose(r,label);fail=null;assert.equal(count(),how==='quota'?2:1);
    assert.equal(r('screen'),'world');r('oldAction();oldAction()');assert.equal(count(),how==='quota'?2:1);if(how!=='quota'){r('select();select()');assert.equal(r('chairPhase'),phase);assert.equal(count(),1)}
    if(how==='reload-after'||how==='location-failure'){bootHere(host==='new-game.html'?'index.html':host);assert.equal(r('restoreLocation()'),true);at(10);assert.equal(r('screen'),'world');assert.equal(count(),1)}
   }
   assert.equal(r('coins'),10);assert.equal(r('bookState'),0);
   if(how!=='reload-after'&&how!=='location-failure'&&how!=='reload-before')at(5510);else at(510);
   assert.equal(r('screen'),'world');
  }
  stage(phase,from,id,1);at(5010);choose(r,label);assert.equal(count(),0);assert.ok(!r('inventory().some(x=>x.id==='+JSON.stringify(id)+')'));at(10010);at(12010);assert.equal(r('area'),to);
  // The same matching tree can be used on a genuinely new ride, not repeated on the old one.
  r('foundItems['+JSON.stringify(id)+']=1;saveProgress();enter('+JSON.stringify(from)+',128,128);summonChair('+JSON.stringify(phase)+')');at(17010);assert.equal(r('screen'),'choice');choose(r,label);assert.equal(count(),0);
 }
 // Other lift phases and downhill rides must never show these choices.
 stage('jakes-up','jakesLower','found-bra',1);at(5010);assert.equal(r('screen'),'world');
 console.log('PASS '+host+' both trees, prompt visibility, no item/sold, decline/B, one/two item stacks, stale action, quota rollback, reload before/after, failed location save receipt, fresh ride and transit.');
 // Real weighted plan includes both items in each existing under-lift segment; existing rates unchanged.
 assert.equal(r("lostFindById['found-bra'].weight"),4);assert.equal(r("lostFindById['found-mardi-gras-beads'].weight"),6);
 r("foundItems={};sold={};lastLostFindId=null;headphoneTries=0");
 for(const id of JSON.parse(r('JSON.stringify([...underLiftFindSegments])'))){
  const res=JSON.parse(r('JSON.stringify(Array.from({length:200},(_,i)=>planLostFind({segments:[{id:'+JSON.stringify(id)+'}]},()=>i/200)?.itemId))'));
  assert.ok(res.includes('found-bra')&&res.includes('found-mardi-gras-beads'),id);
 }
}
