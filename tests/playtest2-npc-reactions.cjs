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

const hosts=['index.html','new-game.html','sprite-repair-v14.html'];
const contexts=[
 ['ticketApproach','ticket'],['ticketApproach','shuttle'],
 ['schoolApproach','kelly'],['schoolApproach','dani'],['schoolApproach','cam'],['schoolApproach','lift'],['schoolApproach','student'],
 ['handleTow','handleTowLifty'],['handleTow','ollie-kid'],['rayBase','lift'],
 ['landmarks','owlBouncer'],['giftInterior','giftStaff'],['owlInterior','hailey'],['owlInterior','owlStaff'],['deliInterior','deliStaff'],['deliInterior','kenzie'],
 ['cafe','cafeStaff'],['cafe','aubin'],['rentals','rentalStaff'],['rentals','jerry'],['smoInterior','smoRentalStaff'],
 ['yurt','yurtMom'],['yurt','yurtCareMom'],['yurt','warmKid'],['midway','nadia'],['midway','nadia-student'],['raySummit','summitPatroller'],['raySummit','tom'],
 ['redsBase','mountainLiftie'],['redsSummit','summitPatroller'],['jakesUpper','summitLiftie'],['jakesLower','jakesLiftie'],['jakesLower','ticket'],['jakesLower','jakesMidLiftie'],['jakesLower','shuttle'],['flatheadUpper','summitLiftie'],['flatheadLower','flatheadLiftie'],['flatheadLower','kasey'],['bearclawInterior','bearclawCounter'],['bearclawDeck','brett'],['jakesUpper','caleb'],['jakesLower','kelsie'],['flatheadUpper','rob-hide']
];
const parsed=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
function setup(r,active=false){
 r("close();gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';reportDone=true;lessonKnown=true;lessonCleared=true;lessonDone=true;visited=true;foundItems={};equipped.board=true;equipped.bindings=false;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;equipped.pants=true;coins=50;saveGear();k2Noticed=true;baileysUntil="+(active?'Number.MAX_SAFE_INTEGER':'0'));
}
const greeting=s=>/^(?:[A-Z][A-Za-z0-9 .'-]*: )?(?:hey|hi|hello|morning|welcome|good to see|back again)\b/i.test(s);
for(const host of hosts){
 cache.clear();let {run:r}=boot(host);let n=0;
 for(const [a,type] of contexts){
  setup(r,true);r('enter('+JSON.stringify(a)+',80,120);close();var target=kenzieAvailable(rjWorldEntities(kelsieFollowerEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebEntities(aubinEntities(entities)))))))))).find(e=>e.type==='+JSON.stringify(type)+');if(target){player.x=target.x;player.y=target.y+10;player.facing="u"}');
  assert.ok(r('target'),host+' '+a+' '+type);
  const label=host+' '+a+' '+type;
  r("talk(target)");
  if(type==='nadia'&&!r('dialogue.npcSpeech?.reacted'))r('select()');
  const scope=parsed(r,'dialogue.npcSpeech?{who:dialogue.npcSpeech.who,reacted:dialogue.npcSpeech.reacted}:null');
  assert.ok(scope?.reacted,label+' no hindrance response: '+r("dialogue.join(' | ')"));
  const text=parsed(r,'dialogue');if(type==='hailey'){assert.equal(text.filter(l=>l==='Hailey: Hehehehehe.').length,1,label+' special reaction');assert.equal(text.filter(l=>l==='Blake: Huhuhuhuhuh.').length,1,label+' shared response');assert.equal(text.filter(l=>r('npcSpeechReaction(dialogue.npcSpeech)')===l).length,0,label+' replaced generic reaction')}else assert.equal(text.filter(l=>r('npcSpeechReaction(dialogue.npcSpeech)')===l).length,1,label);
  assert.ok(text.some(greeting)||type==='nadia',label+' greeting');
  assert.ok(r('woozy()'),label);
  // No repeated reaction when a continuation constructs a second line through the same active scope.
  r("var priorSpeech=dialogue.npcSpeech;npcSpeechRun(priorSpeech,()=>say([priorSpeech.who+': Hey, Blake!','Blake: Okay.'],[],false,close,close))");
  assert.equal(r("dialogue.filter(s=>s===npcSpeechReaction(priorSpeech)).length"),0,label+' repeated reaction');
  assert.doesNotMatch(r("dialogue.join(' ')"),/Hey, Blake!/);
  n++;
 }
 // On the real Cam offer branch, the outfit warning is followed by the actual hub and no second greeting.
 setup(r,true);r("enter('schoolApproach',84,120);close();equipped.jacket=false;equipped.pants=false;equipped.blackpants=false;outfitWarnings=[];talk(entities.find(e=>e.type==='cam'))");
 let history=[];
 for(let i=0;i<15;i++){history.push(...parsed(r,'dialogue'));if(r("screen==='choice'"))break;r('select()')}
 assert.equal(history.filter(greeting).length,1,host+' Cam duplicate greeting: '+history.join(' | '));
 assert.equal(history.filter(s=>/Are you good, bro/.test(s)).length,1);
 assert.ok(history.findIndex(s=>/snow, remember/i.test(s))<history.findIndex(s=>/Are you good, bro/i.test(s)),host+' clothing before woozy');
 r("responses.find(q=>q.label==='Talk').action()");assert.ok(r("responses.some(q=>q.label==='Splitboard Mandan')"));
 // Kelly checks outer clothing first; still preserves the teaching flow and initial greeting.
 setup(r,true);r("enter('schoolApproach',84,120);close();equipped.jacket=false;equipped.pants=false;equipped.blackpants=true;outfitWarnings=[];lessonDone=false;talk(entities.find(e=>e.type==='kelly'))");
 history=[];for(let i=0;i<15;i++){history.push(...parsed(r,'dialogue'));if(r("screen==='choice'"))break;r('select()')}
 assert.equal(history.filter(greeting).length,1,host+' Kelly duplicate greeting: '+history.join(' | '));
 assert.equal(history.filter(s=>/Are you good, bro/.test(s)).length,1);
 assert.ok(history.findIndex(s=>/forgot your jacket/i.test(s))<history.findIndex(s=>/Are you good, bro/i.test(s)));
 assert.ok(r("responses.some(q=>q.label==='Ask about lessons')"));
 // Dialogue topic return: actual Cam hub Talk then next/back must not create a second greeting or reaction.
 setup(r,true);r("enter('schoolApproach',84,120);close();talk(entities.find(e=>e.type==='cam'));responses.find(x=>x.label==='Talk').action();responses.find(x=>x.label==='Chat').action()");
 let opened=parsed(r,'dialogue');
 assert.ok(!opened.some(greeting),host+' returned Talk duplicate '+opened.join(' | '));assert.ok(!opened.some(s=>/Are you good, bro/.test(s)));
 r('select()');assert.ok(!parsed(r,'dialogue').some(greeting),host+' return hub greeting');
 // New conversation while actively affected gets a fresh reaction exactly once.
 r("close();talk(entities.find(e=>e.type==='cam'))");assert.ok(r('dialogue.npcSpeech.reacted'));
 // Persisted active status still gives only one new reaction, cookie pending effect gives none.
 r('saveProgress()');r=boot(host==='new-game.html'?'index.html':host).run;r("enter('schoolApproach',84,120);close();talk(entities.find(e=>e.type==='cam'))");
 assert.ok(r("woozy()&&dialogue.npcSpeech.reacted"));
 r("close();baileysUntil=0;foundItems.haileyCookiePending=true;talk(entities.find(e=>e.type==='cam'))");assert.equal(r("woozy()"),false);assert.equal(r('dialogue.npcSpeech.reacted'),false);
 // Physical trail sign, room shelf, locker, and map are not speaking NPCs.
 r("close();baileysUntil=Number.MAX_SAFE_INTEGER;enter('midway',80,120);close();talk({type:'trailPost'})");
 assert.ok(!r('dialogue.npcSpeech'));assert.doesNotMatch(r("dialogue.join(' ')"),/Are you feeling okay/);
 console.log('PASS',host,n,'actual map NPC context interactions while active; no same-scope repeat; Cam/Kelly clothes before hindrance, normal options and topic return; repeated/reloaded active interaction, pending-cookie and physical-sign negatives');
}
