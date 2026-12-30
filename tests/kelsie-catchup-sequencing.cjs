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
 cache.clear();const {run:r}=boot(host);r("gotReady=true;gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;equipped.jacket=equipped.blackpants=equipped.boots=true;saveGear();coins=37;close()");
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(x=>x.label))'));
 const choice=()=>{for(let i=0;i<50&&(r("screen==='dialog'")||r('dialogueMore()'));i++)r('revealUntil=0;select()');assert.equal(r('screen'),'choice',host);r('revealUntil=0;renderOverlay()')};
 const select=label=>{choice();assert.ok(labels().includes(label),host+' missing '+label+' '+labels());r('cursor='+labels().indexOf(label)+';revealUntil=0;select()')};
 const talk=()=>r("close();enter('jakesLower',150,137);close();talk({type:'kelsie',name:'Kelsie',x:150,y:137},true,true)");
 const snap=()=>r("JSON.stringify({coins,kelsieQuest,learned:downhillProgress.learned,crew:foundItems.crewIds})");
 for(let stage=0;stage<=4;stage++){
  r("kelsieQuest={stage:"+stage+",snow:"+(stage>=2?"['no-excuse','snow-stake']":"[]")+",groom:"+(stage===4?"['no-excuse','snow-stake']":"[]")+"}; kelsieOuting=0;banterMemory().at.kelsie=playSeconds");
  talk();choice();if(labels().includes('Talk'))select('Talk');choice();const state=snap();assert.ok(!labels().includes('How’s it going?'));
  const line=r("dialogue.join(' ')");assert.match(line,stage<2?/run with you later if the snow gets better/:stage<4?/Once the runs are groomed/:/Glad the snow shaped up/);
  assert.doesNotMatch(line,/wind|What\?/i);assert.equal(snap(),state,host+' catch-up does not advance quest or award reward');
  assert.ok(labels().includes('About the snow'));
  if(stage===0){select('About the snow');choice();assert.match(r("dialogue.join(' ')"),/The snow sucks this year/);assert.doesNotMatch(r("dialogue.join(' ')"),/Hey Kels/);assert.ok(labels().some(x=>/totally/.test(x)));assert.ok(labels().some(x=>/good time/.test(x)));assert.equal(snap(),state)}
 }
 r("close();kelsieQuest={stage:0,snow:[],groom:[]};kelsieTalk()");assert.match(r("dialogue.join(' ')"),/Hey Kels/);
 console.log('PASS',host,'five snow/grooming stages catch-up; correct quest encouragement, no wind, no duplicate topic greeting, original direct flow and choices intact.');
}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 const branches=[['That’s the idea.','Well, it’s working!'],['It’s my lucky jacket.','Then you better keep it!'],['You jealous?','Of the confidence? Maybe. Of the jacket? No.']];
 for(const [label,reply] of branches){
  cache.clear();const {run:r}=boot(host);
  r("gotReady=true;gameFontsReady=true;dialogueMeasure=()=>()=>true;document.querySelector('.screen').clientWidth=300;equipped.jacket=true;saveGear();coins=37;close();enter('flatheadLower',229,116);close();mountainLiftTalk('flathead',true)");
  assert.match(r("dialogue.join(' ')"),/jacket’s so bright/);
  for(let i=0;i<20&&r("screen==='dialog'||dialogueMore()");i++)r('revealUntil=0;select()');
  const labels=JSON.parse(r('JSON.stringify(responses.map(x=>x.label))'));assert.deepEqual(labels,branches.map(x=>x[0]));
  r('cursor='+labels.indexOf(label)+';revealUntil=0;select()');
  assert.equal(r('dialogue[0]'),'Blake: '+label);assert.equal(r('dialogue[1]'),'Liftie: '+reply);
  for(let i=0;i<20&&r("screen==='dialog'||dialogueMore()");i++)r('revealUntil=0;select()');
  assert.ok(r("responses.some(x=>x.label==='Board lift')"),host+' regular lift options return');assert.equal(r('coins'),37);assert.equal(r('foundItems.liftieJacketSeen'),true);
  r("close();mountainLiftTalk('flathead',true)");assert.doesNotMatch(r("dialogue.join(' ')"),/jacket’s so bright/);
  console.log('PASS',host,label,'clear sequence and original lift choice, no repeat or reward');
 }
}
