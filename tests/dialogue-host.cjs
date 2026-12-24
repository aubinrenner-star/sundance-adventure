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
 const ctx=vm.createContext({document,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}
const {run:r,overlay,document}=boot();r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();enter('ticketApproach',64,350);close();gameFontsReady=true;");
const screenEl=document.querySelector('.screen');screenEl.clientWidth=300;
r("dialogueMeasure=()=>text=>fitFont(text,document.querySelector('.screen').clientWidth)");
function literals(source){
 const out=[];let at=0;
 while((at=source.indexOf('say([',at))>=0){
  let i=at+5,depth=1;
  while(i<source.length&&depth){const c=source[i];
   if(c==="'"||c==='"'||c==='`'){let j=i+1,s='';while(j<source.length&&source[j]!==c){if(source[j]==='\\'){s+=source[j+1]==='n'?'\n':source[j+1];j+=2}else s+=source[j++]}
    if(s.length>3&&/ /.test(s)&&!/dialogueText\($/.test(source.slice(i-13,i)))out.push(c==='`'?s.replace(/\$\{[^}]*\}/g,'999'):s);i=j}
   else if(c==='[')depth++;else if(c===']')depth--;i++}
  at=i;
 }
 return out;
}

const sources=['dist/index.html',...fs.readdirSync('dist/assets').filter(f=>f.endsWith('.js')).map(f=>'dist/assets/'+f)].map(f=>fs.readFileSync(f,'utf8'));
const texts=[...new Set([...JSON.parse(r('JSON.stringify(Object.values(sundanceDialogueRows))')),...sources.flatMap(literals)])];
const extras=["Kenzie: I'm trying to plan our next Targhee trip, but getting everyone to agree on a date is turning into a nightmare. Apparently we’re all adults with responsibilities now.",'A line\nMore text on line two\nthird row must be in another box','A'.repeat(400),'Brett: Hey, D.Va!\fI have to tell you something about our lesson.','Pick up 123456 coins and a Commemorative Sundance Long Sleeve. +3 coins for you.'];
for(const width of [320,265,175]){screenEl.clientWidth=width;for(const t of [...texts,...extras]){const pages=JSON.parse(r('JSON.stringify(paginateText('+JSON.stringify(t)+',dialogueMeasure(false)))'));const clean=s=>s.replace(/\s+/g,'');const body=r('('+JSON.stringify(t)+').split("\\f").map(t=>t.trim().replace(DIALOGUE_SPEAKERS,"")).join(" ")');assert.equal(clean(pages.map(x=>x.text).join('')),clean(body),t);assert.ok(pages.every(p=>fitFont(p.text,width)),t)}}
screenEl.clientWidth=300;
r("var dialogHits=0,dialogDone=0;say(["+JSON.stringify(extras[0])+"],[{label:'Count me in',action:()=>{dialogHits++;say(['Done'],[],false,()=>{dialogDone++;close()})}},{label:'No',action:close}]);render()");
assert.ok(r('dialoguePages().length')>2);assert.equal(r('count()'),0);assert.match(overlay.innerHTML,/Kenzie/);assert.doesNotMatch(overlay.innerHTML,/Count me in/);
r("change('d')");assert.equal(r('cursor'),0);r('select()');assert.equal(r('dialogue.page'),1);r('back()');assert.equal(r('dialogue.page'),2);
while(r('dialogueMore()'))r('select()');assert.equal(r('dialogHits'),0);assert.equal(r('count()'),2);assert.match(overlay.innerHTML,/Count me in/);r('select()');assert.equal(r('dialogHits'),1);r('select()');assert.equal(r('dialogDone'),1);assert.equal(r('screen'),'world');
r("say(["+JSON.stringify(extras[0])+"],[],false,null,()=>{dialogDone++;close()});render();back()");assert.equal(r('dialogDone'),2);assert.equal(r('screen'),'world');
r("say(["+JSON.stringify(extras[0])+"]);render();revealUntil=10000;select()");assert.equal(r('dialogue.page||0'),0);r('select()');assert.equal(r('dialogue.page'),1);
screenEl.clientWidth=175;r('render()');assert.ok(r('dialogue.page<dialoguePages().length'));while(r('dialogueMore()'))r('select()');r('select()');assert.equal(r('screen'),'world');
console.log('PASS actual host choice ordering, cancel, callback once, reveal, rotation and '+(texts.length+extras.length)+' dialogue strings using bundled pixel font at three simulated screen widths');
