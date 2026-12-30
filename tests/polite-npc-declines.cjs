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
// Deliberately staged quest states; the actual host renders choices and selects via A/D-pad.
// All four hosts exercise the production dialogue renderer; this is not a fresh earned run.
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r,overlay}=boot(host);let verified=0;
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(x=>x.label))'));
 const snapshot=()=>r('JSON.stringify({coins,food,purchased,foundItems,robQuestStage,robTailgateState,cocoaState,cocoaStory,camTripState,camGearQuestStarted,camPackClaimed,brettQuest,kelsieQuest,kaseyQuest,kenzieQuest,downhillProgress,health})');
 const open=(a)=>r("close();gotReady=true;gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;equipped.jacket=true;equipped.pants=true;equipped.blackpants=true;k2Noticed=true;enter("+JSON.stringify(a)+",110,170);close()");
 function choice(){
  for(let i=0;i<60&&(r("screen==='dialog'")||r('dialogueMore()'));i++)r('revealUntil=0;select()');
  assert.equal(r('screen'),'choice',host+' expected choices: '+r("dialogue.join(' ')"));
  r("revealUntil=0;renderOverlay()");
 }
 function visible(label){
  choice();assert.ok(labels().includes(label),host+' missing '+label+': '+labels());
  const exact=r('htmlEscape('+JSON.stringify(label)+')');
  assert.ok(overlay.innerHTML.includes('>'+exact+'</span>'),host+' missing rendered '+label+': '+overlay.innerHTML.slice(0,400));verified++;
 }
 function select(label){if(label==='Talk'&&r("dialogue.topicHubView==='topics'"))return;visible(label);r('cursor='+labels().indexOf(label)+';revealUntil=0;select()')}
 function decline(opening,label,opts={}){
  r('close();'+opening);choice();const state=snapshot();select(label);
  assert.equal(snapshot(),state,host+' declining '+opening+' mutated state');if(opts.end)assert.equal(r('screen'),opts.end);
  r('close();'+opening);visible(label);r('revealUntil=0;back()');
  assert.equal(snapshot(),state,host+' B '+opening+' mutated state');
 }
 open('schoolApproach');
 decline('jerryTalk()','Maybe later.',{end:'world'});
 decline('daniTalk()','Maybe later.',{end:'world'});
 decline("hasPass=false;liftiePassCheck(true)",'Not now',{end:'world'});
 // Neither joking response to the liftie was a refusal. The new one must not accept a quest.
 r("close();for(const id of LIFT_OPS_IDS)foundItems['rode_'+id]=true;delete foundItems.liftOps");
 r('liftOpsGate("rays")');select('What’d they do now?');
 const preLift=snapshot();select('Not right now.');assert.equal(snapshot(),preLift);assert.equal(r('foundItems.liftOps'),undefined);
 r('liftOpsGate("rays")');select('Sounds about right.');visible('Not right now.');r('back()');assert.equal(r('foundItems.liftOps'),undefined);
 // Actual accepting path remains separately available.
 r('liftOpsGate("rays")');select('What’d they do now?');select('Yeah, alright.');assert.equal(r('foundItems.liftOps.stage'),1);r('close();delete foundItems.liftOps');
 open('yurt');r('cocoaState=0;delete foundItems.yurtCocoaOffer;food={};cocoaStory=false');
 decline('yurtMomOffer()','Maybe later.');assert.equal(r('cocoaState'),0);
 r('cocoaState=3;cocoaStory=false;yurtMomOffer()');const story=snapshot();select('No, thanks.');assert.equal(snapshot(),story);
 r('yurtMomOffer()');for(let i=0;i<5;i++)select('Sure.');select('No, thanks.');assert.equal(snapshot(),story);
 open('raySummit');r("tomQuest.stage=0;food.deli_coffee=1;foundItems.baileys=true;var tomNear=entities.find(e=>e.type==='tom');if(tomNear){player.x=tomNear.x;player.y=tomNear.y}else{foundItems.crewIds=['tom'];tomQuest.stage=3;foundItems.tomIndyTaught=true}selected='deli_coffee'");
 decline("coffeeWithTom('bag')",'Not now',{end:'item'});
 assert.equal(r('food.deli_coffee'),1);
 r("close();delete foundItems.crewIds");
 open('raySummit');r('robQuestStage=0');
 decline('robBaileysReply()','Maybe later.',{end:'world'});
 // Kelsie's initial and nested offers both retain their individual response and gate.
 r('kelsieQuest.stage=2');decline('offerKelsieGroom()','Maybe later.',{end:'world'});
 r('offerKelsieGroom()');select('No, I like it. It’s fine.');const groom=snapshot();select('Maybe later.');assert.equal(snapshot(),groom);
 open('flatheadLower');r('kaseyQuest={...freshKasey(),offered:true}');
 decline('kaseyTalk()','Maybe later.');assert.equal(r('kaseyQuest.stage'),0);
 open('jakesUpper');r('kenzieQuest={offered:true,stage:1,asked:[],heard:[],date:null};var clueAccepted=0');
 decline("kenzieAfter({type:'kq-friend'},'Want to talk about Targhee?','Yes',()=>clueAccepted++)",'Not now',{end:'world'});assert.equal(r('clueAccepted'),0);
 // Cam's actual standalone invitation + active choice. The modern topic hub directly uses the same list.
 open('schoolApproach');r("camTripCompleted=false;camTrickTaught=false;camGearQuestStarted=false;camTripState='none';camFire()");
 select('Hey, Cam.');const beforeCam=snapshot();select('Maybe later.');assert.equal(snapshot(),beforeCam);assert.equal(r('camGearQuestStarted'),false);
 open('raySummit');r("camTripState='summit';camMeetTalk()");const activeCam=snapshot();select('Maybe later.');assert.equal(snapshot(),activeCam);assert.equal(r('screen'),'world');
 if(host!=='finale-preview.html'){
  r("close();talk({type:'cam',name:'Cam',x:110,y:170})");select('Talk');visible('Cancel the trip');select('Maybe later.');assert.equal(r('camTripState'),'summit');assert.equal(r('screen'),'world');
 }
 // Preserve the completed reward and replay state, not a new quest acceptance.
 open('terrainParkBase');r("camTripState='none';brettQuest={...brettQuest,phase:'return',venue:null,wins:['green','blue','black'],outcome:'win'}");
 decline('brettTalk()','Maybe later.',{end:'world'});assert.equal(r('brettQuest.phase'),'return');assert.equal(r('brettQuest.venue'),null);
 r("brettQuest={...brettQuest,phase:'active',attempted:true,wins:['green'],outcome:null}");
 decline('brettTalk()','Maybe later.',{end:'world'});assert.equal(r('brettQuest.phase'),'active');
 // Paused Maverick gate: defer without selecting a venue, keep exact run and send resume to the child.
 r("close();brettQuest={...brettQuest,phase:'return',venue:null,wins:['green','blue','black'],outcome:'win'};var posted=[];downhillSession={id:'staged-run',parkGate:true,parkOffered:true,parkSuspended:true,paused:true,parkVisited:false,route:{name:'Maverick',segments:[]},frame:{hidden:true,contentWindow:{postMessage:m=>posted.push(m)}}};brettTalk()");
 const gateState=snapshot();select('Maybe later.');assert.equal(snapshot(),gateState);assert.equal(r('screen'),'downhill');assert.equal(r('downhillSession.paused'),false);assert.equal(r('downhillSession.frame.hidden'),false);assert.equal(r('posted.at(-1).type'),'sundance-maverick-park-resume');r('downhillSession=null;close()');
 open('redsSummit');r('foundItems.finaleComplete=true');
 decline('finaleOffer()','Not now',{end:'world'});assert.equal(r('foundItems.finaleComplete'),true);
 if(r("typeof haileyCanRepeatCookie==='function'")){
  open('owlInterior');r("foundItems.haileyVisits=2;delete food.hailey_cookie;delete foundItems.haileyCookiePending;baileysUntil=0");
  decline('haileyTalk()','Not now',{end:'world'});assert.equal(r('food.hailey_cookie'),undefined)
 }
 // No generic global changes: system cancel remains B-only, even in the same engine.
 r("close();say(['System confirmation'],[{label:'Confirm',action:close},{label:'Cancel',action:close}]);renderOverlay()");
 assert.deepEqual(labels(),['Confirm']);assert.ok(!overlay.innerHTML.includes('>Cancel</span>'));r('back()');assert.equal(r('screen'),'world');
 console.log('PASS',host,verified,'actual rendered choice rows, D-pad A/select and B, deferred returns, no quest/reward mutation; system Cancel unchanged.');
}
