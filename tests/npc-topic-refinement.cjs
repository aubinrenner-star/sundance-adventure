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
const cases=[
 ['cam','schoolApproach','cam','Splitboard run'],['brett','bearclawDeck','brett','Tame Dog challenge'],
 ['rob','raySummit','rob-hide','What’s the secret?'],['caleb','jakesUpper','caleb','Offer to cover'],
 ['kelsie','jakesLower','kelsie','About the snow'],
 ['kasey','flatheadLower','kasey','About the rumors'],['kenzie','deliInterior','kenzie','Targhee progress'],
 ['aubin','cafe','aubin','Talk about your day']
];
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 const legacy=host==='finale-preview.html';cache.clear();const {run:r,overlay}=boot(host);
 r("gotReady=true;gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;equipped.jacket=equipped.blackpants=equipped.boots=true;k2Noticed=true;saveGear();coins=37;close()");
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(x=>x.label))'));
 const snap=()=>r('JSON.stringify({coins,kenzieQuest,kaseyQuest,kelsieQuest,tomQuest,brettQuest,calebShift,calebRide,camTripState,camGearQuestStarted,camPackClaimed,robQuestStage,bookState,kidsCheck,foundItems:Object.fromEntries(Object.entries(foundItems).filter(([k])=>k!==\'banter\'))})');
 const choice=()=>{for(let i=0;i<50&&(r("screen==='dialog'")||r('dialogueMore()'));i++)r('revealUntil=0;select()');assert.equal(r('screen'),'choice',host);r('revealUntil=0;renderOverlay()')};
 function select(label){choice();if(label==='Talk'&&!labels().includes(label)&&r("dialogue.topicHubView==='topics'"))return;assert.ok(labels().includes(label),host+' missing '+label+': '+labels());assert.ok(overlay.innerHTML.includes('>'+r('htmlEscape('+JSON.stringify(label)+')')+'</span>'),host+' missing rendered '+label);r('cursor='+labels().indexOf(label)+';revealUntil=0;select()')}
 function talk(a,type,id){r('close();enter('+JSON.stringify(a)+',150,137);close();talk({type:'+JSON.stringify(type)+',name:'+JSON.stringify(id)+',x:150,y:137},true,true)')}
 for(const [id,a,type,topic] of cases){
  r("close();kenzieQuest={...kenzieQuest,offered:false,stage:0,asked:[],heard:[],date:null};foundItems['aubin-polaroid']=true");
  if(id==='kenzie'){
   talk(a,type,id);assert.match(r('dialogue[0]'),/^Kenzie: Hey, Blake!/);assert.ok(!labels().some(x=>/Targhee|Talk|How’s it going?/.test(x)));r('revealUntil=0;select()');assert.match(r('dialogue[0]'),/trying to plan our next Targhee trip/);
   choice();assert.ok(labels().includes('Not right now.'));select('Not right now.');assert.equal(r('kenzieQuest.stage'),0);
   r('close();kenzieQuest.stage=1;kenzieQuest.offered=true')
  }
  talk(a,type,id);choice();const prior=snap();assert.equal(r('dialogue.topicHubView'),'topics');assert.ok(!labels().includes('Talk'));
  const menus=labels();assert.ok(menus.includes(topic),host+' '+id+': '+menus);
  assert.ok(!menus.includes('How’s it going?'));assert.ok(!menus.includes('Chat'));assert.ok(!menus.includes('Talk'));assert.ok(!menus.includes('What’s new?'));assert.ok(!menus.includes('Show Polaroid'));assert.equal(snap(),prior);
  if(id==='cam'){select('Splitboard run');choice();assert.equal(r('dialogue[0]'),r("dialogueText('camFire.invite')"));assert.ok(!r("dialogue.join(' ').includes('Hey, Cam')"));assert.ok(labels().includes('Maybe later.'));select('Maybe later.');assert.equal(snap(),prior);talk(a,type,id);choice();select('Talk');choice()}
  assert.match(r("dialogue.join(' ')"),new RegExp(id,'i'));assert.equal(snap(),prior);
  r('back()');assert.equal(r('screen'),'world')
 }
 // Tom introduces Lost iPod within the first interaction, no topic menu needed.
 r("close();tomQuest=freshTom();kenzieQuest.stage=0;delete foundItems[ipodID]");
 talk('raySummit','tom','tom');assert.match(r('dialogue[0]'),/Hey, man/);choice();
 assert.deepEqual(labels(),['Yeah, sure.','Any idea where?','No, thanks.']);assert.equal(r('tomQuest.stage'),0);
 select('No, thanks.');assert.equal(r('tomQuest.stage'),0);
 talk('raySummit','tom','tom');choice();select('Any idea where?');choice();
 assert.ok(!r("dialogue.join(' ').includes('going first')"));select('Yeah, sure.');assert.equal(r('tomQuest.stage'),1);
 talk('raySummit','tom','tom');select('Talk');select('About the iPod');choice();assert.match(r('dialogue[0]'),/Any luck finding my iPod/);select('Any idea where?');assert.doesNotMatch(r("dialogue.join(' ')"),/going first/i);
 r("close();tomQuest=freshTom();kenzieQuest.stage=1;kenzieQuest.offered=true");talk('raySummit','tom','tom');choice();assert.ok(labels().includes('Ask about Targhee'));assert.ok(labels().includes('Yeah, sure.'));r('back()');
 assert.equal(r('tomQuest.stage'),0);assert.doesNotMatch(r("crewLine('tom','join')+' '+crewLine('tom','up')"),/first/i);
 assert.ok(r("BANTER_CHATS.tom.some(x=>x.id==='tom-first')"));
 console.log('PASS',host,'Tom direct first quest offer, decline, help and location follow-up, independent Targhee and occasional joke retained.');
 // A fresh Kelly conversation must not require staff check-in at the ticket booth.
 r("close();staffSent=false;reportDone=false;hasPass=false;lessonDone=false;loanerReminded=true");const kellyCoins=r('coins');talk('schoolApproach','kelly','Kelly');choice();assert.ok(r('reportDone&&lessonKnown&&foundItems.kellyDirectCheckIn'));assert.equal(r('coins'),kellyCoins);
 assert.ok(labels().some(x=>/ready|lesson/i.test(x)),host+' Kelly check-in choices '+labels());r('back()');
 talk('schoolApproach','npc','Kelly');choice();assert.equal(r('coins'),kellyCoins);r('back()');
 talk('ticketApproach','ticket','Ticket clerk');choice();assert.ok(!labels().some(x=>/staff member|I’m staff/i.test(x)),host+' staff offer returned after direct check-in');r('back()');r('staffPickup()');choice();assert.equal(r('staffSent'),false);r('back()');
 // A save that did check in at the ticket booth still receives its existing once-only reward.
 r("close();staffSent=true;reportDone=false;delete foundItems.kellyDirectCheckIn;lessonKnown=false");talk('schoolApproach','kelly','Kelly');choice();assert.equal(r('coins'),kellyCoins+r('SUNDANCE_ECONOMY.checkIn'));r('back()');talk('schoolApproach','kelly','Kelly');choice();assert.equal(r('coins'),kellyCoins+r('SUNDANCE_ECONOMY.checkIn'));r('back()');
 // The children keep their actual earned topic menus; no generic Chat prompt, no adult Targhee or Polaroid advertisement.
 r("ollieWormStage=4;foundItems.ollieShadowStage=4;rjState=2;rjDeparted=true;kenzieQuest.stage=1;kenzieQuest.offered=true");
 for(const [id,type,topic] of [['ollie','ollie-kid','Talk about skiing'],['rj','rj-mom','Talk about the rescue']]){
  talk('cafe',type,id);select('Talk');choice();assert.ok(labels().includes(topic));assert.ok(!labels().includes('How’s it going?'));assert.ok(!labels().some(x=>/Chat|Polaroid|Targhee/.test(x)));r('back();back()');
 }
 // Cam's direct topical invitation is one select from the topic list, not another generic greeting menu.
 r("camTripState='none';camTripCompleted=false;camTrickTaught=false;camGearQuestStarted=false;camPackClaimed=false;kenzieQuest.stage=1;kenzieQuest.offered=true");
 talk('schoolApproach','cam','cam');select('Talk');choice();assert.ok(labels().includes('Ask about Targhee'));
 const beforeCam=snap();select('Splitboard run');choice();assert.ok(labels().includes('Yeah, I’m down.'));assert.ok(labels().includes('Maybe later.'));assert.match(r("dialogue.join(' ')"),/splitboard Mandan together/);
 select('Maybe later.');assert.equal(snap(),beforeCam);assert.equal(r('camGearQuestStarted'),false);
 r("camTripState='summit'");talk('raySummit','cam','cam');select('Talk');choice();
 assert.ok(labels().includes('Let’s splitboard.'));assert.ok(labels().includes('Cancel the trip'));assert.ok(!labels().includes('How’s it going?'));
 if(labels().includes('Maybe later.')){const active=snap();select('Maybe later.');assert.equal(snap(),active);assert.equal(r('camTripState'),'summit')}else r('back();back()');
 r("camTripState='none';camTripCompleted=true;camTrickTaught=true;camTourUnlocked=true;camGearQuestStarted=true;camGearQuestCompleted=true");
 talk('landmarks','cam','cam');select('Talk');choice();assert.ok(!labels().includes('Splitboard run'));assert.ok(!labels().includes('Learn a trick'));assert.ok(!labels().includes('How’s it going?'));
 // Actual Bag selection, not a conversation menu shortcut: target a real Cam actor, show the secret keepsake, retain item.
 r("close();camTripCompleted=false;camTrickTaught=false;camTripState='none';enter('schoolApproach',294,262);close();foundItems['aubin-polaroid']=true");
 const stand=r(`(()=>{const goal=entities.find(e=>e.type==='cam');if(!goal)return false;for(let y=goal.y-24;y<=goal.y+24;y+=2)for(let x=goal.x-24;x<=goal.x+24;x+=2){if(!valid(x,y))continue;player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;if(nearest()?.type==='cam')return true}}return false})()`);
 assert.ok(stand);r('talk(nearest(),true,true)');select('Talk');choice();assert.ok(!labels().includes('Show Polaroid'));r("close();openBagAt('aubin-polaroid');select()");
 assert.equal(r('screen'),'item');assert.equal(r('selected'),'aubin-polaroid');
 r("cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf('Show photo');renderOverlay()");
 assert.ok(r('cursor>=0'));assert.match(overlay.innerHTML,/Show photo/);r('select()');
 assert.ok(r("dialogue.includes(PHOTO_LINES.cam)"));assert.equal(r("foundItems['aubin-polaroid']"),true);
 console.log('PASS',host,'11 contextual topic hubs; direct meaningful topics, no generic casual submenu, no advertised Polaroid; direct Cam invitation/active gates/decline preserved; Bag photo and exact response intact.');
}
