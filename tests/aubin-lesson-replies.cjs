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
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}




const lessons=['Nobody cried. Much.','Everyone cried. Including me.'];
const replies={'Haven’t taught one yet!':'Aubin: Oh! Good luck out there, babe.','Nobody cried. Much.':'Aubin: Only a little? I’d call that a win.','Everyone cried. Including me.':'Aubin: Oh no, babe. You earned a break.','Still in one piece.':'Aubin: Good! I like you in one piece.','Pretty good!':'Aubin: Nice! I’m glad you had a good run.','It’s been a day.':'Aubin: Oh, babe. Take a minute to warm up.'};
function checkReply(r,label){assert.equal(r('dialogue[0]'),'Blake: '+label);assert.equal(r('dialogue[1]'),replies[label]);assert.match(r('dialogue.at(-1)'),/book/i)}
const json=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
function choose(r,label){
 r('while(dialogueMore())nextDialoguePage();cursor=responses.findIndex(x=>x.label==='+JSON.stringify(label)+');if(cursor<0)throw Error("Missing choice");revealUntil=0;select()');
}
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();let {run:r}=boot(host);
 r("gotReady=true;coins=10;bookState=0;foundItems.book=false;downhillProgress.total=0;enter('cafe',104,137);close()");
 // Before teaching, show a truthful response; choosing it must still offer the book quest.
 r("lessonDone=false;lessonCount=0;aubinTalk('topics');responses.find(q=>q.label==='Talk about your day').action()");
 assert.deepEqual(json(r,'responses.map(x=>x.label)'),['Haven’t taught one yet!']);choose(r,'Haven’t taught one yet!');checkReply(r,'Haven’t taught one yet!');assert.equal(r('bookState'),0);assert.equal(r('coins'),10);r('back()');
 r('lessonDone=true;lessonCount=1');
 const before=r("JSON.stringify({bookState,coins,kidsCheck,rjState,foundItems,downhillProgress})");
 function openLesson(){r("aubinTalk('topics');responses.find(q=>q.label==='Talk about your day').action()");assert.match(r("dialogue.join(' ')"),/How was your lesson/);assert.deepEqual(json(r,'responses.map(x=>x.label)'),lessons);r('while(dialogueMore())nextDialoguePage();revealUntil=0;render()');const rows=r('overlay.innerHTML');for(const label of lessons)assert.ok(rows.includes(label),host+' rendered visible choice '+label)}
 openLesson();r('back()');assert.equal(r('screen'),'world');assert.equal(r("JSON.stringify({bookState,coins,kidsCheck,rjState,foundItems,downhillProgress})"),before);
 for(const label of lessons){
  openLesson();choose(r,label);checkReply(r,label);
  assert.match(r("dialogue.join(' ')"),/book/i,host+' continues to book prompt');
  assert.equal(r('bookState'),0);assert.equal(r('coins'),10);
  r('back()');assert.equal(r('screen'),'world');
  assert.equal(r("JSON.stringify({bookState,coins,kidsCheck,rjState,foundItems,downhillProgress})"),before);
 }
 // Accepting the original quest (not commenting on the lesson) changes bookState.
 openLesson();choose(r,lessons[1]);const yes=r('responses[0].label');choose(r,yes);assert.equal(r('bookState'),1);assert.equal(r('coins'),10);assert.equal(r('kidsCheck'),0);
 r("close();aubinTalk('topics');responses.find(q=>q.label==='About your book').action()");assert.match(r("dialogue.join(' ')"),/van|front seat/i);assert.equal(r('bookState'),1);
 r("close();bookState=0;foundItems.book=true;downhillProgress.total=0");openLesson();choose(r,lessons[0]);assert.equal(r('bookState'),0);assert.equal(r('coins'),10);assert.match(r("responses[0].label"),/Already on top of it/);
 // Existing run question keeps its exact host-specific choices.
 r("close();bookState=0;downhillProgress.total=1;foundItems.book=false;aubinTalk('topics');responses.find(q=>q.label==='Talk about your day').action()");assert.match(r("dialogue.join(' ')"),/How was your run/);
 assert.deepEqual(json(r,'responses.map(x=>x.label)'),host==='finale-preview.html'?['Still in one piece.']:['Still in one piece.','Pretty good!','It’s been a day.']);
 const runs=json(r,'responses.map(x=>x.label)');for(const label of runs){r("close();aubinTalk('topics');responses.find(q=>q.label==='Talk about your day').action()");choose(r,label);checkReply(r,label);assert.equal(r('bookState'),0);assert.equal(r('coins'),10);r('back()')}

 console.log('PASS '+host+' honest pre-lesson reply and both completed-lesson jokes via actual select(), cancel/revisit, original book quest acceptance/early pickup, unchanged run replies and quest/reward state.');
}
